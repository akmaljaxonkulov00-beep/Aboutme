import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, Mail, MessageSquareHeart, Send } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";
import { getAllSettings } from "@/lib/settings";
import { sanitizeHref } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/contact", title: messages.contact.title, description: messages.contact.subtitle });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  const settings = await getAllSettings();
  const c = settings.contact;

  const links = [
    { label: "Telegram", url: sanitizeHref(c.telegramUrl), icon: Send },
    { label: "Instagram", url: sanitizeHref(c.instagramUrl), icon: ArrowUpRight },
    { label: "LinkedIn", url: sanitizeHref(c.linkedinUrl), icon: ArrowUpRight },
    { label: "YouTube", url: sanitizeHref(c.youtubeUrl), icon: ArrowUpRight },
    { label: "GitHub", url: sanitizeHref(c.githubUrl), icon: ArrowUpRight },
    { label: "X / Twitter", url: sanitizeHref(c.xUrl), icon: ArrowUpRight },
    ...(c.otherLinks || [])
      .filter((l) => l.label && sanitizeHref(l.url))
      .map((l) => ({ label: l.label, url: sanitizeHref(l.url), icon: ArrowUpRight })),
  ].filter((l) => l.url);

  const publicEmail = (c.publicEmail || "").trim();
  const noteText = c.note[locale]?.text || "";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <PageViewTracker path={`/${locale}/contact`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.contact}
        title={messages.contact.title}
        subtitle={messages.contact.subtitle}
      />

      {noteText && (
        <p className="text-base text-[#b7b2a7] leading-relaxed max-w-2xl">
          {noteText}
        </p>
      )}

      {links.length === 0 && !publicEmail ? (
        <EmptyState title={messages.common.comingSoon} description={messages.contact.noContactsYet} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {publicEmail && (
            <a
              href={`mailto:${publicEmail}`}
              className="luxury-card rounded-2xl p-6 flex items-center justify-between gap-4 group"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-11 h-11 rounded-xl border border-[#c9a24b]/30 bg-[#c9a24b]/10 flex items-center justify-center text-[#e6cb85] shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#8f8a7f]">
                    {messages.contact.email}
                  </p>
                  <p className="text-sm sm:text-base text-[#f5f2eb] truncate mt-0.5">
                    {publicEmail}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#c9a24b] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition shrink-0" />
            </a>
          )}

          {links.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={`${item.label}-${item.url}`}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="luxury-card rounded-2xl p-6 flex items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-xl border border-[#c9a24b]/30 bg-[#c9a24b]/10 flex items-center justify-center text-[#e6cb85] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-serif text-xl text-[#f5f2eb]">{item.label}</p>
                    <p className="text-xs text-[#8f8a7f] truncate mt-0.5">
                      {item.url.replace(/^https?:\/\//, "")}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#c9a24b] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition shrink-0" />
              </a>
            );
          })}
        </div>
      )}

      <div className="luxury-card rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 border border-[#c9a24b]/25">
        <p className="text-sm sm:text-base text-[#c4bfb3]">{messages.contact.guestbookInvite}</p>
        <Link
          href={`/${locale}/guestbook`}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#c9a24b] text-[#09090b] font-semibold text-sm hover:bg-[#dfc070] transition shrink-0"
        >
          <MessageSquareHeart className="w-4 h-4" />
          {messages.nav.guestbook}
        </Link>
      </div>
    </div>
  );
}
