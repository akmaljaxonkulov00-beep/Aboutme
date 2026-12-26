import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { Sparkles } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { TranslationNotice } from "@/components/TranslationNotice";
import { getDb } from "@/db";
import { interests } from "@/db/schema";
import { normalizeLocale, pickStrictTranslation, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";
import { sanitizeRichHtml } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/interests", title: messages.interests.title, description: messages.interests.subtitle });
}

export default async function InterestsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  const db = await getDb();
  const rows = await db
    .select()
    .from(interests)
    .where(eq(interests.status, "published"))
    .orderBy(asc(interests.sortOrder), asc(interests.createdAt));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <PageViewTracker path={`/${locale}/interests`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.interests}
        title={messages.interests.title}
        subtitle={messages.interests.subtitle}
      />

      {rows.length === 0 ? (
        <EmptyState title={messages.common.comingSoon} description={messages.common.comingSoonDetail} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rows.map((item) => {
            const t = pickStrictTranslation(item.translations, locale, "title");
            return (
              <article key={item.id} className="luxury-card rounded-2xl overflow-hidden flex flex-col">
                {item.imageUrl ? (
                  <div className="aspect-[16/10] bg-[#0e0e12] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.imageUrl} alt={t.content?.title || ""} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                ) : (
                  <div className="px-6 pt-6">
                    <div className="w-11 h-11 rounded-xl border border-[#c9a24b]/30 bg-[#c9a24b]/10 flex items-center justify-center text-[#e6cb85]">
                      <Sparkles className="w-5 h-5" />
                    </div>
                  </div>
                )}
                <div className="p-6 space-y-3 flex-1">
                  {t.isAvailable && t.content ? (
                    <>
                      <h2 className="font-serif text-2xl text-[#f5f2eb]">{t.content.title}</h2>
                      {t.content.shortDescription && (
                        <p className="text-sm text-[#a6a095] leading-relaxed">{t.content.shortDescription}</p>
                      )}
                      {t.content.detailsHtml && (
                        <details className="pt-2 group">
                          <summary className="text-xs uppercase tracking-[0.18em] text-[#c9a24b] cursor-pointer list-none hover:text-[#f0d894]">
                            {messages.interests.details} +
                          </summary>
                          <div
                            className="prose-gold text-sm mt-3 pt-3 border-t border-white/[0.06]"
                            dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(t.content.detailsHtml) }}
                          />
                        </details>
                      )}
                    </>
                  ) : (
                    <TranslationNotice
                      variant="inline"
                      availableLocales={t.availableLocales}
                      buildHref={(loc) => `/${loc}/interests`}
                      messages={messages}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
