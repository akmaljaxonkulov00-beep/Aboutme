import Link from "next/link";
import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { ArrowRight, CalendarDays } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { TranslationNotice } from "@/components/TranslationNotice";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { normalizeLocale, pickStrictTranslation, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";
import { isLiveStatusCondition } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/annual-reviews", title: messages.annualReviews.title, description: messages.annualReviews.subtitle });
}

export default async function AnnualReviewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.annualReviews)
    .where(isLiveStatusCondition(schema.annualReviews))
    .orderBy(desc(schema.annualReviews.year));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <PageViewTracker path={`/${locale}/annual-reviews`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.annualReviews}
        title={messages.annualReviews.title}
        subtitle={messages.annualReviews.subtitle}
      />

      {rows.length === 0 ? (
        <EmptyState title={messages.common.comingSoon} description={messages.common.comingSoonDetail} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rows.map((item) => {
            const t = pickStrictTranslation(item.translations, locale, "title");
            return (
              <Link
                key={item.id}
                href={`/${locale}/annual-reviews/${item.year}`}
                className="luxury-card rounded-3xl overflow-hidden group flex flex-col"
              >
                {item.coverImageUrl && (
                  <div className="aspect-[16/9] bg-[#0e0e12] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.coverImageUrl} alt={String(item.year)} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
                  </div>
                )}
                <div className="p-7 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-[#c9a24b]">
                      <CalendarDays className="w-4 h-4" />
                      <span className="font-serif text-3xl font-medium">
                        {item.year}
                      </span>
                    </div>
                    {t.isAvailable && t.content ? (
                      <>
                        <h2 className="font-serif text-xl text-[#f5f2eb] group-hover:text-[#e6cb85] transition">
                          {t.content.title}
                        </h2>
                        {t.content.summary && (
                          <p className="text-sm text-[#9e998d] line-clamp-3 leading-relaxed">
                            {t.content.summary}
                          </p>
                        )}
                      </>
                    ) : (
                      <TranslationNotice
                        variant="inline"
                        availableLocales={t.availableLocales}
                        buildHref={(loc) => `/${loc}/annual-reviews/${item.year}`}
                        messages={messages}
                      />
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#c9a24b]">
                    {messages.common.readMore} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
