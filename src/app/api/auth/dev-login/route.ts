import { NextResponse } from "next/server";
import { __createSessionForTest, createSessionCookie } from "@/lib/auth";
import { getEnv } from "@/lib/env";

// Local development helper ONLY.
// Works only when NODE_ENV !== "production" AND Google OAuth is not configured.
// In production (or when OAuth is configured) this route always returns 403.
export async function GET(request: Request) {
  const env = getEnv();
  if (env.isProd || env.isGoogleOAuthConfigured) {
    return NextResponse.json(
      { ok: false, error: "Dev login is disabled." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const intent = searchParams.get("intent") === "guestbook" ? "guestbook" : "admin";
  const rawReturnTo = searchParams.get("returnTo") || "";
  const safeReturnTo =
    rawReturnTo.startsWith("/") && !rawReturnTo.startsWith("//")
      ? rawReturnTo
      : intent === "admin"
        ? "/admin"
        : "/uz/guestbook";

  try {
    const { token, session } = await __createSessionForTest({
      googleSub: "dev-local-admin",
      email: env.adminEmail,
      displayName: "Admin (lokal)",
    });
    await createSessionCookie(token, session.expiresAt);
    return NextResponse.redirect(new URL(safeReturnTo, request.url));
  } catch {
    const dest =
      intent === "admin"
        ? "/admin/login?error=dev_login_failed"
        : `${safeReturnTo}?authError=dev_login_failed`;
    return NextResponse.redirect(new URL(dest, request.url));
  }
}
