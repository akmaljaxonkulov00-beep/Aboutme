import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { and, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { LightboxGallery } from "@/components/LightboxImage";
import { PageViewTracker } from "@/components/PageViewTracker";
import { TranslationNotice } from "@/components/TranslationNotice";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { normalizeLocale, pickStrictTranslation, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";
import { isLiveStatusCondition } from "@/lib/queries";
import { sanitizeRichHtml } from "@/lib/security";

export const dynamic = "force-dynamic";

async function loadReview(yearParam: string) {
  const year = Number.parseInt(yearParam, 10);
  if (Number.isNaN(year) || year < 1990 || year > 2100) return null;
  const db = await getDb();
  const [item] = await db
    .select()
    .from(schema.annualReviews)
    .where(and(eq(schema.annualReviews.year, year), isLiveStatusCondition(schema.annualReviews)))
    .limit(1);
  return item ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; year: string }>;
}): Promise<Metadata> {
  const p = await params;
  const locale = normalizeLocale(p.locale);
  const messages = getMessages(locale);
  const item = await loadReview(p.year);
  if (!item) return {};
  const t = pickStrictTranslation(item.translations, locale, "title");
  return buildPageMetadata({
    locale,
    path: `/annual-reviews/${item.year}`,
    title: t.content?.title || `${item.year}${messages.annualReviews.yearSuffix}`,
    description: t.content?.summary || messages.annualReviews.subtitle,
    ogImageUrl: item.coverImageUrl,
  });
}

export default async function AnnualReviewDetailPage({
  params,
}: {
  params: Promise<{ locale: string; year: string }>;
}) {
  const p = await params;
  const locale: Locale = normalizeLocale(p.locale);
  const messages = getMessages(locale);
  const item = await loadReview(p.year);
  if (!item) notFound();

  const t = pickStrictTranslation(item.translations, locale, "title");
  const c = t.content;

  const sections = c
    ? [
        { title: messages.annualReviews.sections.achievements, html: c.achievementsHtml },
        { title: messages.annualReviews.sections.events, html: c.eventsHtml },
        { title: messages.annualReviews.sections.lessons, html: c.lessonsHtml },
        { title: messages.annualReviews.sections.knowledge, html: c.knowledgeHtml },
        { title: messages.annualReviews.sections.completedWork, html: c.completedWorkHtml },
        { title: messages.annualReviews.sections.challenges, html: c.challengesHtml },
        { title: messages.annualReviews.sections.nextYearPlans, html: c.nextYearPlansHtml },
      ].filter((s) => s.html && s.html.trim())
    : [];

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageViewTracker
        path={`/${locale}/annual-reviews/${item.year}`}
        locale={locale}
        contentType="annual_review"
        contentId={item.id}
      />

      <Link
        href={`/${locale}/annual-reviews`}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#c9a24b] hover:text-[#f0d894]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        {messages.nav.annualReviews}
      </Link>

      {!t.isAvailable || !c ? (
        <TranslationNotice
          availableLocales={t.availableLocales}
          buildHref={(loc) => `/${loc}/annual-reviews/${item.year}`}
          messages={messages}
        />
      ) : (
        <>
          <header className="space-y-4">
            <p className="font-serif text-6xl sm:text-7xl gold-text-gradient font-medium">
              {item.year}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl text-[#f5f2eb] leading-tight">
              {c.title}
            </h1>
            {c.summary && (
              <p className="text-base sm:text-lg text-[#b7b2a7] leading-relaxed">
                {c.summary}
              </p>
            )}
            <div className="gold-divider" />
          </header>

          {item.coverImageUrl && (
            <div className="rounded-3xl overflow-hidden border border-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.coverImageUrl} alt={c.title || String(item.year)} className="w-full h-auto max-h-[520px] object-cover" />
            </div>
          )}

          <div className="space-y-7">
            {sections.map((sec) => (
              <section key={sec.title} className="luxury-card rounded-3xl p-7 sm:p-9 space-y-4">
                <h2 className="font-serif text-2xl sm:text-3xl text-[#e6cb85]">{sec.title}</h2>
                <div
                  className="prose-gold"
                  dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(sec.html || "") }}
                />
              </section>
            ))}
          </div>

          {Array.isArray(item.galleryImageUrls) && item.galleryImageUrls.length > 0 && (
            <section className="space-y-5">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#f5f2eb]">
                {messages.annualReviews.sections.photos}
              </h2>
              <LightboxGallery
                items={item.galleryImageUrls.map((src) => ({ src, alt: String(item.year) }))}
              />
            </section>
          )}
        </>
      )}
    </article>
  );
}
