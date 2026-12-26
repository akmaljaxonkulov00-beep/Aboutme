import { NextResponse } from "next/server";
import { completeGoogleOAuthCallback, createSessionCookie } from "@/lib/auth";
import { getClientIp, hashIp, logAudit, logError } from "@/lib/security";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const oauthError = searchParams.get("error");

  if (oauthError) {
    return NextResponse.redirect(
      new URL(`/admin/login?error=${encodeURIComponent(oauthError)}`, request.url)
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(new URL("/admin/login?error=missing_code", request.url));
  }

  try {
    const ip = getClientIp(request.headers);
    const userAgent = request.headers.get("user-agent") || "";
    const result = await completeGoogleOAuthCallback({
      code,
      state,
      ip,
      userAgent,
    });

    await createSessionCookie(result.sessionToken, result.expiresAt);

    if (result.role === "admin") {
      await logAudit({
        actorEmail: "admin-oauth",
        action: "ADMIN_LOGIN",
        entityType: "auth",
        details: { intent: result.intent },
        ipHash: hashIp(ip),
      });
    }

    const safeTarget =
      result.returnTo.startsWith("/") && !result.returnTo.startsWith("//")
        ? result.returnTo
        : result.role === "admin" && result.intent === "admin"
          ? "/admin"
          : "/uz/guestbook";

    return NextResponse.redirect(new URL(safeTarget, request.url));
  } catch (err) {
    const codeMsg = err instanceof Error ? err.message : "oauth_failed";
    if (codeMsg === "UNAUTHORIZED_ADMIN_EMAIL") {
      await logAudit({
        actorEmail: "blocked-google-account",
        action: "ADMIN_LOGIN_DENIED",
        entityType: "auth",
        details: { reason: "email_mismatch" },
        ipHash: hashIp(getClientIp(request.headers)),
      });
      return NextResponse.redirect(
        new URL("/admin/login?error=unauthorized_email", request.url)
      );
    }

    await logError({
      source: "api.auth.google.callback",
      message: codeMsg,
    });
    return NextResponse.redirect(
      new URL(`/admin/login?error=${encodeURIComponent(codeMsg)}`, request.url)
    );
  }
}
