"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Loader2, ShieldCheck, Sparkles, X } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";

interface VisitorWelcomeModalProps {
  locale: Locale;
  ownerName: string;
  initiallyAcknowledged: boolean;
}

const STORAGE_KEY = "aj_visitor_ack_v1";

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    firstName: string;
    firstNamePlaceholder: string;
    lastName: string;
    lastNamePlaceholder: string;
    submit: string;
    submitting: string;
    skip: string;
    privacyNote: string;
    errorRequired: string;
    errorGeneric: string;
  }
> = {
  uz: {
    eyebrow: "Xush kelibsiz",
    title: "Tanishishdan mamnunman",
    subtitle:
      "Ixtiyoriy ravishda ism va familiyangizni qoldirishingiz mumkin. Saytdan bemalol mehmon sifatida ham foydalanishingiz mumkin.",
    firstName: "Ism",
    firstNamePlaceholder: "Ismingiz",
    lastName: "Familiya",
    lastNamePlaceholder: "Familiyangiz",
    submit: "Kirish",
    submitting: "Saqlanmoqda...",
    skip: "Mehmon sifatida davom etish",
    privacyNote:
      "Bu ma’lumot faqat sayt egasiga ko‘rinadi, ommaga chiqarilmaydi va tizimga kirish huquqini bermaydi.",
    errorRequired: "Iltimos, ism va familiyangizni kiriting.",
    errorGeneric: "Saqlashda xatolik yuz berdi. Qayta urinib ko‘ring.",
  },
  ru: {
    eyebrow: "Добро пожаловать",
    title: "Приятно познакомиться",
    subtitle:
      "При желании вы можете указать имя и фамилию. Вы также можете свободно продолжить как гость.",
    firstName: "Имя",
    firstNamePlaceholder: "Ваше имя",
    lastName: "Фамилия",
    lastNamePlaceholder: "Ваша фамилия",
    submit: "Войти",
    submitting: "Сохранение...",
    skip: "Продолжить как гость",
    privacyNote:
      "Эти данные видны только владельцу сайта, не публикуются и не дают доступа к панели администратора.",
    errorRequired: "Пожалуйста, введите имя и фамилию.",
    errorGeneric: "Не удалось сохранить. Попробуйте ещё раз.",
  },
  en: {
    eyebrow: "Welcome",
    title: "Glad to have you here",
    subtitle:
      "You may optionally introduce yourself with your first and last name, or continue browsing as a guest.",
    firstName: "First name",
    firstNamePlaceholder: "Your first name",
    lastName: "Last name",
    lastNamePlaceholder: "Your last name",
    submit: "Continue",
    submitting: "Saving...",
    skip: "Continue as guest",
    privacyNote:
      "This information is visible only to the site owner, never displayed publicly, and grants no admin access.",
    errorRequired: "Please enter both your first and last name.",
    errorGeneric: "Could not save right now. Please try again.",
  },
};

function markAcknowledgedClient() {
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Ignore storage errors (private mode)
  }
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `aj_visitor_ack=1; path=/; max-age=31536000; SameSite=Lax${secure}`;
  } catch {
    // Ignore cookie errors
  }
}

export function VisitorWelcomeModal({
  locale,
  ownerName,
  initiallyAcknowledged,
}: VisitorWelcomeModalProps) {
  const pathname = usePathname() || `/${locale}`;
  const [open, setOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = COPY[locale] || COPY.uz;

  useEffect(() => {
    if (initiallyAcknowledged) return;
    if (pathname.startsWith("/admin")) return;
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") return;
      if (document.cookie.includes("aj_visitor_ack=1")) return;
    } catch {
      // Ignore storage access errors
    }
    if (/bot|crawler|spider|lighthouse|headless/i.test(navigator.userAgent)) {
      return;
    }
    // Slight delay so hero content renders cleanly first
    const timer = window.setTimeout(() => setOpen(true), 450);
    return () => window.clearTimeout(timer);
  }, [initiallyAcknowledged, pathname]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        markAcknowledgedClient();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open) return null;

  const handleSkip = () => {
    markAcknowledgedClient();
    setOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const fn = firstName.trim();
    const ln = lastName.trim();
    if (!fn || !ln) {
      setError(t.errorRequired);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/visitors/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: fn,
          lastName: ln,
          locale,
          entryPath: pathname,
          website,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || t.errorGeneric);
        return;
      }
      markAcknowledgedClient();
      setOpen(false);
    } catch {
      setError(t.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visitor-welcome-title"
    >
      <div className="relative w-full max-w-md luxury-card rounded-3xl p-7 sm:p-9 border border-[#c9a24b]/35 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.95)] space-y-6 animate-fade-up">
        <button
          type="button"
          onClick={handleSkip}
          className="absolute top-4 right-4 w-9 h-9 rounded-full border border-white/10 text-[#9c978c] hover:text-[#f5f2eb] hover:border-[#c9a24b]/40 flex items-center justify-center transition cursor-pointer"
          aria-label={t.skip}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-3 text-center">
          <div className="mx-auto inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#c9a24b]/30 bg-[#c9a24b]/[0.08] text-[10px] uppercase tracking-[0.28em] text-[#e6cb85]">
            <Sparkles className="w-3 h-3" />
            {t.eyebrow}
          </div>
          <h2
            id="visitor-welcome-title"
            className="font-serif text-3xl text-[#f5f2eb] leading-tight"
          >
            {t.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#9e998d] leading-relaxed">
            {t.subtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="visitor-first-name"
              className="block text-[11px] uppercase tracking-[0.18em] text-[#a9a499] mb-1.5"
            >
              {t.firstName}
            </label>
            <input
              id="visitor-first-name"
              type="text"
              required
              maxLength={80}
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder={t.firstNamePlaceholder}
              className="w-full px-4 py-3 rounded-xl bg-[#0c0c0f] border border-white/12 text-sm text-[#f5f2eb] placeholder:text-[#66625a] focus:outline-none focus:border-[#c9a24b]/60 transition"
            />
          </div>

          <div>
            <label
              htmlFor="visitor-last-name"
              className="block text-[11px] uppercase tracking-[0.18em] text-[#a9a499] mb-1.5"
            >
              {t.lastName}
            </label>
            <input
              id="visitor-last-name"
              type="text"
              required
              maxLength={80}
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder={t.lastNamePlaceholder}
              className="w-full px-4 py-3 rounded-xl bg-[#0c0c0f] border border-white/12 text-sm text-[#f5f2eb] placeholder:text-[#66625a] focus:outline-none focus:border-[#c9a24b]/60 transition"
            />
          </div>

          {/* Honeypot */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          {error && (
            <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/25 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#c9a24b] to-[#b18936] text-[#09090b] font-semibold text-sm hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
              {submitting ? t.submitting : t.submit}
            </button>

            <button
              type="button"
              onClick={handleSkip}
              className="w-full py-2.5 rounded-full text-xs text-[#9c978c] hover:text-[#f5f2eb] transition cursor-pointer"
            >
              {t.skip}
            </button>
          </div>
        </form>

        <div className="flex items-start gap-2 pt-3 border-t border-white/[0.08] text-[11px] text-[#847f75] leading-relaxed">
          <ShieldCheck className="w-3.5 h-3.5 text-[#c9a24b]/80 shrink-0 mt-0.5" />
          <p>
            {ownerName} — {t.privacyNote}
          </p>
        </div>
      </div>
    </div>
  );
}
