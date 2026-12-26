import { NextResponse } from "next/server";
import { createGoogleAuthorizationUrl } from "@/lib/auth";
import { getEnv } from "@/lib/env";
import { logError } from "@/lib/security";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const intentParam = searchParams.get("intent");
  const intent: "admin" | "guestbook" = intentParam === "admin" ? "admin" : "guestbook";
  const returnTo =
    searchParams.get("returnTo") || (intent === "admin" ? "/admin" : "/uz/guestbook");

  const env = getEnv();
  if (!env.isGoogleOAuthConfigured) {
    const dest =
      intent === "admin"
        ? `/admin/login?error=oauth_not_configured`
        : `${returnTo.startsWith("/") ? returnTo : "/uz/guestbook"}?authError=oauth_not_configured`;
    return NextResponse.redirect(new URL(dest, request.url));
  }

  try {
    const url = await createGoogleAuthorizationUrl({ intent, returnTo });
    return NextResponse.redirect(url);
  } catch (err) {
    await logError({
      source: "api.auth.google.start",
      message: err instanceof Error ? err.message : "OAuth start failed",
    });
    const dest =
      intent === "admin"
        ? `/admin/login?error=oauth_start_failed`
        : `/uz/guestbook?authError=oauth_start_failed`;
    return NextResponse.redirect(new URL(dest, request.url));
  }
}
