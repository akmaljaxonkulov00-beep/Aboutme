import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { EmptyState } from "@/components/EmptyState";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { TranslationNotice } from "@/components/TranslationNotice";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { normalizeLocale, pickStrictTranslation, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";
import { sanitizeRichHtml } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/principles", title: messages.principles.title, description: messages.principles.subtitle });
}

export default async function PrinciplesPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.principles)
    .where(eq(schema.principles.status, "published"))
    .orderBy(asc(schema.principles.sortOrder), asc(schema.principles.createdAt));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <PageViewTracker path={`/${locale}/principles`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.principles}
        title={messages.principles.title}
        subtitle={messages.principles.subtitle}
      />

      {rows.length === 0 ? (
        <EmptyState title={messages.common.comingSoon} description={messages.common.comingSoonDetail} />
      ) : (
        <div className="space-y-8">
          {rows.map((item, idx) => {
            const t = pickStrictTranslation(item.translations, locale, "title");
            return (
              <article key={item.id} className="luxury-card rounded-3xl p-7 sm:p-10 space-y-5 relative overflow-hidden">
                <div className="flex items-start justify-between gap-4">
                  <span className="font-serif text-5xl sm:text-6xl text-[#c9a24b]/25 leading-none select-none">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {item.principleDate && (
                    <span className="text-xs text-[#8d887d]">{item.principleDate}</span>
                  )}
                </div>

                {t.isAvailable && t.content ? (
                  <>
                    <h2 className="font-serif text-3xl sm:text-4xl text-[#f5f2eb] leading-snug">
                      {t.content.title}
                    </h2>
                    {t.content.shortThought && (
                      <p className="font-serif italic text-xl text-[#e6cb85]/90 border-l-2 border-[#c9a24b] pl-5 leading-relaxed">
                        {t.content.shortThought}
                      </p>
                    )}
                    {item.imageUrl && (
                      <div className="rounded-2xl overflow-hidden border border-white/10 max-h-[380px]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.imageUrl} alt={t.content.title || ""} className="w-full h-full object-cover" loading="lazy" />
                      </div>
                    )}
                    {t.content.explanationHtml && (
                      <div
                        className="prose-gold"
                        dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(t.content.explanationHtml) }}
                      />
                    )}
                  </>
                ) : (
                  <TranslationNotice
                    variant="inline"
                    availableLocales={t.availableLocales}
                    buildHref={(loc) => `/${loc}/principles`}
                    messages={messages}
                  />
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
