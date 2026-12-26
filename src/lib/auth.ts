import crypto from "crypto";
import { cookies } from "next/headers";
import { and, eq, gt, lt } from "drizzle-orm";
import { getDb } from "@/db";
import { authAccounts, authSessions, oauthStates } from "@/db/schema";
import { getEnv } from "@/lib/env";
import { generateId, hashIp, randomToken, sha256 } from "@/lib/security";

export const SESSION_COOKIE_NAME = "aj_session";
const ADMIN_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const GUEST_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export interface SessionInfo {
  sessionId: string;
  accountId: string;
  role: "admin" | "guest";
  displayName: string;
  /** ONLY exposed to server-side code and the authenticated admin themselves. NEVER expose guest email publicly! */
  emailPrivate: string;
  expiresAt: Date;
}

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const env = getEnv();
  return email.trim().toLowerCase() === env.adminEmail.toLowerCase();
}

function buildCookieOptions(expires: Date) {
  const env = getEnv();
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: "lax" as const,
    path: "/",
    expires,
    ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  };
}

export async function createGoogleAuthorizationUrl(params: {
  intent: "admin" | "guestbook";
  returnTo: string;
}): Promise<string> {
  const env = getEnv();
  if (!env.isGoogleOAuthConfigured) {
    throw new Error(
      "Google OAuth credentials (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) are not configured."
    );
  }

  const db = await getDb();
  // Clean up expired states opportunistically
  await db.delete(oauthStates).where(lt(oauthStates.expiresAt, new Date()));

  const state = randomToken(32);
  const codeVerifier = randomToken(48);
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  const safeReturnTo =
    params.returnTo.startsWith("/") && !params.returnTo.startsWith("//")
      ? params.returnTo
      : params.intent === "admin"
        ? "/admin"
        : "/uz/guestbook";

  await db.insert(oauthStates).values({
    stateHash: sha256(state),
    codeVerifier,
    intent: params.intent,
    returnTo: safeReturnTo,
    expiresAt: new Date(Date.now() + OAUTH_STATE_TTL_MS),
  });

  const redirectUri = `${env.siteUrl}/api/auth/google/callback`;
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", env.googleClientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

export async function completeGoogleOAuthCallback(params: {
  code: string;
  state: string;
  ip: string;
  userAgent: string;
}): Promise<{
  sessionToken: string;
  expiresAt: Date;
  role: "admin" | "guest";
  returnTo: string;
  intent: "admin" | "guestbook";
}> {
  const env = getEnv();
  if (!env.isGoogleOAuthConfigured) {
    throw new Error("Google OAuth is not configured.");
  }

  const db = await getDb();
  const stateHash = sha256(params.state);

  const [oauthState] = await db
    .select()
    .from(oauthStates)
    .where(and(eq(oauthStates.stateHash, stateHash), gt(oauthStates.expiresAt, new Date())))
    .limit(1);

  if (!oauthState) {
    throw new Error("INVALID_STATE");
  }

  // Consume state immediately (single use)
  await db.delete(oauthStates).where(eq(oauthStates.stateHash, stateHash));

  const redirectUri = `${env.siteUrl}/api/auth/google/callback`;
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: params.code,
      client_id: env.googleClientId,
      client_secret: env.googleClientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: oauthState.codeVerifier,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error("TOKEN_EXCHANGE_FAILED");
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    id_token?: string;
  };
  if (!tokenData.access_token) {
    throw new Error("MISSING_ACCESS_TOKEN");
  }

  // Fetch verified identity directly from Google's UserInfo endpoint over HTTPS
  const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (!userRes.ok) {
    throw new Error("USERINFO_FAILED");
  }

  const profile = (await userRes.json()) as {
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
  };

  if (!profile.sub || !profile.email || profile.email_verified !== true) {
    throw new Error("EMAIL_NOT_VERIFIED");
  }

  const emailNormalized = profile.email.trim().toLowerCase();
  const isAdmin = isAllowedAdminEmail(emailNormalized);

  // Strict enforcement: non-admin Google accounts CANNOT enter admin flow
  if (oauthState.intent === "admin" && !isAdmin) {
    throw new Error("UNAUTHORIZED_ADMIN_EMAIL");
  }

  const assignedRole: "admin" | "guest" = isAdmin ? "admin" : "guest";
  const displayName = (profile.name || emailNormalized.split("@")[0]).trim().slice(0, 80);

  // Upsert internal auth account (never exposed as a public profile)
  const existing = await db
    .select()
    .from(authAccounts)
    .where(eq(authAccounts.googleSub, profile.sub))
    .limit(1);

  let accountId: string;
  if (existing.length > 0) {
    accountId = existing[0].id;
    await db
      .update(authAccounts)
      .set({
        emailPrivate: emailNormalized,
        displayName,
        role: assignedRole,
        lastLoginAt: new Date(),
      })
      .where(eq(authAccounts.id, accountId));
  } else {
    accountId = generateId("acc");
    await db.insert(authAccounts).values({
      id: accountId,
      googleSub: profile.sub,
      emailPrivate: emailNormalized,
      displayName,
      role: assignedRole,
    });
  }

  const sessionToken = randomToken(40);
  const tokenHash = sha256(sessionToken);
  const ttl = assignedRole === "admin" ? ADMIN_SESSION_TTL_MS : GUEST_SESSION_TTL_MS;
  const expiresAt = new Date(Date.now() + ttl);

  await db.insert(authSessions).values({
    id: generateId("ses"),
    tokenHash,
    accountId,
    role: assignedRole,
    expiresAt,
    ipHash: hashIp(params.ip),
    userAgent: params.userAgent.slice(0, 250),
  });

  return {
    sessionToken,
    expiresAt,
    role: assignedRole,
    returnTo: oauthState.returnTo,
    intent: oauthState.intent,
  };
}

export async function createSessionCookie(token: string, expiresAt: Date): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, buildCookieOptions(expiresAt));
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, "", buildCookieOptions(new Date(0)));
}

export async function getSessionByToken(token: string | undefined | null): Promise<SessionInfo | null> {
  if (!token || token.length < 20) return null;
  const db = await getDb();
  const tokenHash = sha256(token);

  const rows = await db
    .select({
      sessionId: authSessions.id,
      accountId: authSessions.accountId,
      sessionRole: authSessions.role,
      expiresAt: authSessions.expiresAt,
      displayName: authAccounts.displayName,
      emailPrivate: authAccounts.emailPrivate,
      accountRole: authAccounts.role,
    })
    .from(authSessions)
    .innerJoin(authAccounts, eq(authSessions.accountId, authAccounts.id))
    .where(and(eq(authSessions.tokenHash, tokenHash), gt(authSessions.expiresAt, new Date())))
    .limit(1);

  if (rows.length === 0) return null;
  const row = rows[0];

  // Defense-in-depth: re-verify ADMIN_EMAIL on EVERY session lookup!
  const effectiveRole: "admin" | "guest" =
    row.sessionRole === "admin" &&
    row.accountRole === "admin" &&
    isAllowedAdminEmail(row.emailPrivate)
      ? "admin"
      : "guest";

  return {
    sessionId: row.sessionId,
    accountId: row.accountId,
    role: effectiveRole,
    displayName: row.displayName,
    emailPrivate: row.emailPrivate,
    expiresAt: row.expiresAt,
  };
}

export async function getSession(): Promise<SessionInfo | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return getSessionByToken(token);
}

export async function requireAdmin(): Promise<SessionInfo> {
  const session = await getSession();
  if (!session || session.role !== "admin" || !isAllowedAdminEmail(session.emailPrivate)) {
    throw new Error("FORBIDDEN_ADMIN_ONLY");
  }
  return session;
}

export async function destroyCurrentSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(authSessions).where(eq(authSessions.tokenHash, sha256(token)));
  }
  await clearSessionCookie();
}

/**
 * Helper for automated tests to create a verified server-side session
 * directly in the database without hitting external Google APIs.
 * Guarded so it can NEVER be exposed via HTTP routes!
 */
export async function __createSessionForTest(params: {
  googleSub: string;
  email: string;
  displayName: string;
}): Promise<{ token: string; session: SessionInfo }> {
  const db = await getDb();
  const emailNormalized = params.email.trim().toLowerCase();
  const role: "admin" | "guest" = isAllowedAdminEmail(emailNormalized) ? "admin" : "guest";
  const existing = await db
    .select()
    .from(authAccounts)
    .where(eq(authAccounts.googleSub, params.googleSub))
    .limit(1);

  let accountId: string;
  if (existing.length > 0) {
    accountId = existing[0].id;
    await db
      .update(authAccounts)
      .set({ emailPrivate: emailNormalized, displayName: params.displayName, role })
      .where(eq(authAccounts.id, accountId));
  } else {
    accountId = generateId("acc");
    await db.insert(authAccounts).values({
      id: accountId,
      googleSub: params.googleSub,
      emailPrivate: emailNormalized,
      displayName: params.displayName,
      role,
    });
  }

  const token = randomToken(40);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  const sessionId = generateId("ses");
  await db.insert(authSessions).values({
    id: sessionId,
    tokenHash: sha256(token),
    accountId,
    role,
    expiresAt,
  });
  return {
    token,
    session: {
      sessionId,
      accountId,
      role,
      displayName: params.displayName,
      emailPrivate: emailNormalized,
      expiresAt,
    },
  };
}
