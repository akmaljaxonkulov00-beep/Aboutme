import Link from "next/link";
import { Eye } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Messages } from "@/lib/i18n/messages";
import type { AllSiteSettings } from "@/lib/settings";

interface FooterProps {
  locale: Locale;
  messages: Messages;
  settings: AllSiteSettings;
  totalViews: number;
}

export function Footer({ locale, messages, settings, totalViews }: FooterProps) {
  const year = new Date().getFullYear();
  const slogan = settings.general.slogan[locale]?.text || messages.brand.slogan;
  const copyright =
    settings.general.copyrightNote[locale]?.text ||
    (locale === "uz"
      ? "Barcha huquqlar himoyalangan."
      : locale === "ru"
        ? "Все права защищены."
        : "All rights reserved.");

  return (
    <footer className="relative mt-24 border-t border-[#c9a24b]/20 bg-[#08080a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Identity */}
          <div className="md:col-span-5 space-y-4">
            <Link href={`/${locale}`} className="inline-block">
              <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-wide gold-text-gradient">
                {settings.general.ownerName}
              </h2>
            </Link>
            <p className="text-xs uppercase tracking-[0.25em] text-[#c9a24b]/80">
              {slogan}
            </p>
            <p className="text-sm text-[#9c978c] leading-relaxed max-w-md">
              {settings.general.coreIdea[locale]?.text || messages.brand.tagline}
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-[#8b867b]">
              <Eye className="w-3.5 h-3.5 text-[#c9a24b]/75" />
              <span>
                {messages.footer.totalViewsLabel}:{" "}
                <strong className="text-[#d8d3c8] font-medium">
                  {totalViews.toLocaleString("en-US")}
                </strong>
              </span>
            </div>
          </div>

          {/* Explore */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#c9a24b]">
              {messages.footer.explore}
            </h3>
            <ul className="space-y-2 text-sm text-[#9c978c]">
              <li><Link href={`/${locale}`} className="hover:text-[#f5f2eb] transition">{messages.nav.home}</Link></li>
              <li><Link href={`/${locale}/about`} className="hover:text-[#f5f2eb] transition">{messages.nav.about}</Link></li>
              <li><Link href={`/${locale}/interests`} className="hover:text-[#f5f2eb] transition">{messages.nav.interests}</Link></li>
              <li><Link href={`/${locale}/thoughts`} className="hover:text-[#f5f2eb] transition">{messages.nav.thoughts}</Link></li>
              <li><Link href={`/${locale}/creations`} className="hover:text-[#f5f2eb] transition">{messages.nav.creations}</Link></li>
              <li><Link href={`/${locale}/principles`} className="hover:text-[#f5f2eb] transition">{messages.nav.principles}</Link></li>
            </ul>
          </div>

          {/* Archive */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#c9a24b]">
              {messages.footer.archive}
            </h3>
            <ul className="space-y-2 text-sm text-[#9c978c]">
              <li><Link href={`/${locale}/achievements`} className="hover:text-[#f5f2eb] transition">{messages.nav.achievements}</Link></li>
              <li><Link href={`/${locale}/library`} className="hover:text-[#f5f2eb] transition">{messages.nav.library}</Link></li>
              <li><Link href={`/${locale}/goals`} className="hover:text-[#f5f2eb] transition">{messages.nav.goals}</Link></li>
              <li><Link href={`/${locale}/annual-reviews`} className="hover:text-[#f5f2eb] transition">{messages.nav.annualReviews}</Link></li>
              <li><Link href={`/${locale}/gallery`} className="hover:text-[#f5f2eb] transition">{messages.nav.gallery}</Link></li>
              <li><Link href={`/${locale}/guestbook`} className="hover:text-[#f5f2eb] transition">{messages.nav.guestbook}</Link></li>
              <li><Link href={`/${locale}/contact`} className="hover:text-[#f5f2eb] transition">{messages.nav.contact}</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#c9a24b]">
              {messages.footer.legal}
            </h3>
            <ul className="space-y-2 text-sm text-[#9c978c]">
              <li><Link href={`/${locale}/privacy`} className="hover:text-[#f5f2eb] transition">{messages.footer.privacy}</Link></li>
              <li><Link href={`/${locale}/terms`} className="hover:text-[#f5f2eb] transition">{messages.footer.terms}</Link></li>
              <li><Link href={`/${locale}/cookies`} className="hover:text-[#f5f2eb] transition">{messages.footer.cookies}</Link></li>
              <li className="pt-2">
                <Link href="/admin" className="text-xs text-[#6f6b63] hover:text-[#c9a24b] transition">
                  {messages.nav.admin} →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="gold-divider my-10 opacity-50" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#7c776e]">
          <p>
            © {year} {settings.general.ownerName}. {copyright}
          </p>
          <p>{messages.footer.digitalArchiveNote}</p>
        </div>
      </div>
    </footer>
  );
}
