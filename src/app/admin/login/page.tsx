import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { getSession, isAllowedAdminEmail } from "@/lib/auth";
import { getEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (session && session.role === "admin" && isAllowedAdminEmail(session.emailPrivate)) {
    redirect("/admin");
  }

  const sp = await searchParams;
  const env = getEnv();

  const errorMessages: Record<string, string> = {
    unauthorized_email:
      "Kirish rad etildi! Ushbu Google akkaunt administrator sifatida ruxsat etilmagan.",
    oauth_not_configured:
      "Google OAuth kalitlari (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) hali serverda sozlanmagan. .env.local yoki hosting sozlamalarini tekshiring.",
    oauth_start_failed: "Google kirish sahifasini boshlashda xatolik yuz berdi.",
    missing_code: "Google javobi to‘liq emas. Qayta urinib ko‘ring.",
    INVALID_STATE: "Xavfsizlik tekshiruvi muddati tugadi. Qayta urinib ko‘ring.",
    EMAIL_NOT_VERIFIED: "Google akkauntingiz email manzili tasdiqlanmagan.",
  };

  const errText = sp.error ? errorMessages[sp.error] || `Kirish xatoligi: ${sp.error}` : null;

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md luxury-card rounded-3xl p-8 sm:p-10 space-y-7 border border-[#c9a24b]/30">
        <div className="text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl border border-[#c9a24b]/40 bg-[#c9a24b]/10 flex items-center justify-center text-[#e6cb85]">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-3xl text-[#f5f2eb]">Administrator paneli</h1>
          <p className="text-xs uppercase tracking-[0.25em] text-[#c9a24b]">
            Akmal Jaxonkulov
          </p>
        </div>

        <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] flex items-start gap-3 text-xs text-[#a6a095] leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#c9a24b] shrink-0 mt-0.5" />
          <p>
            Boshqaruv paneliga faqat egasining tasdiqlangan Google akkaunti
            orqali kirish mumkin. Barcha amallar serverda tekshiriladi va
            audit jurnalida qayd etiladi.
          </p>
        </div>

        {errText && (
          <div className="p-4 rounded-2xl border border-red-500/35 bg-red-500/10 flex items-start gap-3 text-xs sm:text-sm text-red-200 leading-relaxed">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>{errText}</p>
          </div>
        )}

        <div className="space-y-3">
          <a
            href="/api/auth/google/start?intent=admin&returnTo=/admin"
            className={`w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-full font-semibold text-sm transition ${
              env.isGoogleOAuthConfigured
                ? "bg-[#f5f2eb] text-[#09090b] hover:bg-white"
                : "bg-white/10 text-[#9c978c] border border-white/10 pointer-events-none"
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Google orqali kirish
          </a>

          {!env.isGoogleOAuthConfigured && (
            <p className="text-[11px] text-amber-300/90 text-center leading-relaxed">
              OAuth sozlanmagan: <code>GOOGLE_CLIENT_ID</code> va{" "}
              <code>GOOGLE_CLIENT_SECRET</code> qiymatlarini environment
              variables ga qo‘shing.
            </p>
          )}

          {!env.isGoogleOAuthConfigured && !env.isProd && (
            <a
              href="/api/auth/dev-login?intent=admin&returnTo=/admin"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-[#c9a24b]/40 bg-[#c9a24b]/10 text-[#e6cb85] hover:bg-[#c9a24b]/20 transition text-sm"
            >
              Lokal admin sifatida kirish (dev)
            </a>
          )}
        </div>

        <div className="pt-2 text-center">
          <Link
            href="/uz"
            className="inline-flex items-center gap-1.5 text-xs text-[#9c978c] hover:text-[#e6cb85] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Asosiy saytga qaytish
          </Link>
        </div>
      </div>
    </main>
  );
}
