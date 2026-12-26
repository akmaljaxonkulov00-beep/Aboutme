import Link from "next/link";
import { Globe } from "lucide-react";
import { LOCALE_LABELS, type Locale } from "@/lib/i18n/config";
import type { Messages } from "@/lib/i18n/messages";

interface TranslationNoticeProps {
  availableLocales: Locale[];
  buildHref: (targetLocale: Locale) => string;
  messages: Messages;
  variant?: "inline" | "full";
}

/**
 * Explicitly communicates available languages when an item lacks a translation
 * in the active locale. NEVER silently substitutes another language!
 */
export function TranslationNotice({
  availableLocales,
  buildHref,
  messages,
  variant = "full",
}: TranslationNoticeProps) {
  if (availableLocales.length === 0) return null;

  if (variant === "inline") {
    return (
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#a59f93]">
        <Globe className="w-3.5 h-3.5 text-[#c9a24b]" />
        <span>{messages.common.availableIn}</span>
        {availableLocales.map((loc) => (
          <Link
            key={loc}
            href={buildHref(loc)}
            className="px-2 py-0.5 rounded-full border border-[#c9a24b]/35 text-[#e6cb85] hover:bg-[#c9a24b]/15 transition"
          >
            {LOCALE_LABELS[loc].nativeName}
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="luxury-card rounded-2xl p-8 sm:p-10 text-center space-y-5 border border-[#c9a24b]/30">
      <div className="mx-auto w-12 h-12 rounded-full border border-[#c9a24b]/40 bg-[#c9a24b]/10 flex items-center justify-center text-[#e6cb85]">
        <Globe className="w-5 h-5" />
      </div>
      <h2 className="font-serif text-2xl sm:text-3xl text-[#f5f2eb]">
        {messages.common.notTranslatedTitle}
      </h2>
      <p className="text-sm text-[#9c978c] max-w-lg mx-auto leading-relaxed">
        {messages.common.notTranslatedDesc}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {availableLocales.map((loc) => (
          <Link
            key={loc}
            href={buildHref(loc)}
            className="px-5 py-2.5 rounded-full border border-[#c9a24b]/45 bg-[#c9a24b]/10 text-[#e6cb85] hover:bg-[#c9a24b]/20 transition text-sm font-medium"
          >
            {messages.common.openIn} {LOCALE_LABELS[loc].nativeName}
          </Link>
        ))}
      </div>
    </div>
  );
}
