import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { and, eq } from "drizzle-orm";
import { ArrowLeft, Calendar, Clock, Eye } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { PageViewTracker } from "@/components/PageViewTracker";
import { ShareButtons } from "@/components/ShareButtons";
import { TranslationNotice } from "@/components/TranslationNotice";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { getEnv } from "@/lib/env";
import { normalizeLocale, pickStrictTranslation, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";
import { isLiveStatusCondition } from "@/lib/queries";
import { sanitizeRichHtml } from "@/lib/security";

export const dynamic = "force-dynamic";

async function loadThought(slug: string) {
  const db = await getDb();
  const [item] = await db
    .select()
    .from(schema.thoughts)
    .where(and(eq(schema.thoughts.slug, slug), isLiveStatusCondition(schema.thoughts)))
    .limit(1);
  return item ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const p = await params;
  const locale = normalizeLocale(p.locale);
  const item = await loadThought(p.slug);
  if (!item) return {};
  const t = pickStrictTranslation(item.translations, locale, "title");
  return buildPageMetadata({
    locale,
    path: `/thoughts/${item.slug}`,
    title: t.content?.seoTitle || t.content?.title || "Falsafiy fikrlar",
    description: t.content?.seoDescription || t.content?.excerpt || "",
    ogImageUrl: item.coverImageUrl,
    type: "article",
  });
}

export default async function ThoughtDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const p = await params;
  const locale: Locale = normalizeLocale(p.locale);
  const messages = getMessages(locale);
  const item = await loadThought(p.slug);
  if (!item) notFound();

  const env = getEnv();
  const t = pickStrictTranslation(item.translations, locale, "title");
  const fullUrl = `${env.siteUrl}/${locale}/thoughts/${item.slug}`;

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <PageViewTracker
        path={`/${locale}/thoughts/${item.slug}`}
        locale={locale}
        contentType="thought"
        contentId={item.id}
      />

      {t.isAvailable && t.content && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: t.content.title,
            description: t.content.excerpt || "",
            author: { "@type": "Person", name: "Akmal Jaxonkulov" },
            datePublished: item.publishedAt?.toISOString(),
            dateModified: item.updatedAt.toISOString(),
            inLanguage: locale,
            mainEntityOfPage: fullUrl,
            ...(item.coverImageUrl ? { image: item.coverImageUrl } : {}),
          }}
        />
      )}

      <Link
        href={`/${locale}/thoughts`}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#c9a24b] hover:text-[#f0d894] transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        {messages.nav.thoughts}
      </Link>

      {!t.isAvailable || !t.content ? (
        <TranslationNotice
          availableLocales={t.availableLocales}
          buildHref={(loc) => `/${loc}/thoughts/${item.slug}`}
          messages={messages}
        />
      ) : (
        <>
          <header className="space-y-5">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#9c978c]">
              {item.publishedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#c9a24b]" />
                  {new Date(item.publishedAt).toLocaleString()}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#c9a24b]" />
                {item.readingTimeMinutes} {messages.common.minutes}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#c9a24b]" />
                {item.viewCount} {messages.common.views}
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-medium leading-[1.12] text-[#f5f2eb]">
              {t.content.title}
            </h1>

            {t.content.excerpt && (
              <p className="font-serif italic text-xl text-[#c5bfb3] leading-relaxed">
                {t.content.excerpt}
              </p>
            )}

            {t.availableLocales.length > 1 && (
              <TranslationNotice
                variant="inline"
                availableLocales={t.availableLocales}
                buildHref={(loc) => `/${loc}/thoughts/${item.slug}`}
                messages={messages}
              />
            )}

            <div className="gold-divider" />
          </header>

          {item.coverImageUrl && (
            <div className="rounded-3xl overflow-hidden border border-white/10 bg-[#0e0e12]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.coverImageUrl}
                alt={t.content.title || ""}
                className="w-full h-auto max-h-[520px] object-cover"
              />
            </div>
          )}

          <div
            className="prose-gold"
            dangerouslySetInnerHTML={{
              __html: sanitizeRichHtml(t.content.bodyHtml || t.content.excerpt || ""),
            }}
          />

          <div className="gold-divider" />

          <footer className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <ShareButtons title={t.content.title || ""} url={fullUrl} messages={messages} />
            <p className="text-xs text-[#847f75]">
              {messages.common.updated}: {item.updatedAt.toLocaleDateString()}
            </p>
          </footer>
        </>
      )}
    </article>
  );
}
