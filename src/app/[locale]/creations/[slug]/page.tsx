import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { and, eq } from "drizzle-orm";
import { ArrowLeft, Calendar, Eye, Feather } from "lucide-react";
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
import { sanitizeHref, sanitizeRichHtml } from "@/lib/security";

export const dynamic = "force-dynamic";

async function loadCreation(slug: string) {
  const db = await getDb();
  const [item] = await db
    .select()
    .from(schema.creations)
    .where(and(eq(schema.creations.slug, slug), isLiveStatusCondition(schema.creations)))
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
  const item = await loadCreation(p.slug);
  if (!item) return {};
  const t = pickStrictTranslation(item.translations, locale, "title");
  return buildPageMetadata({
    locale,
    path: `/creations/${item.slug}`,
    title: t.content?.seoTitle || t.content?.title || "Ijod",
    description: t.content?.seoDescription || t.content?.excerpt || "",
    ogImageUrl: item.coverImageUrl,
    type: "article",
  });
}

export default async function CreationDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const p = await params;
  const locale: Locale = normalizeLocale(p.locale);
  const messages = getMessages(locale);
  const item = await loadCreation(p.slug);
  if (!item) notFound();

  const env = getEnv();
  const t = pickStrictTranslation(item.translations, locale, "title");
  const fullUrl = `${env.siteUrl}/${locale}/creations/${item.slug}`;
  const isPoem = item.genre === "poem";
  const audioUrl = sanitizeHref(item.audioUrl);
  const videoUrl = sanitizeHref(item.videoUrl);

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <PageViewTracker
        path={`/${locale}/creations/${item.slug}`}
        locale={locale}
        contentType="creation"
        contentId={item.id}
      />

      {t.isAvailable && t.content && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: t.content.title,
            genre: item.genre,
            author: { "@type": "Person", name: "Akmal Jaxonkulov" },
            datePublished: item.publishedAt?.toISOString(),
            inLanguage: locale,
            url: fullUrl,
          }}
        />
      )}

      <Link
        href={`/${locale}/creations`}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#c9a24b] hover:text-[#f0d894] transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        {messages.nav.creations}
      </Link>

      {!t.isAvailable || !t.content ? (
        <TranslationNotice
          availableLocales={t.availableLocales}
          buildHref={(loc) => `/${loc}/creations/${item.slug}`}
          messages={messages}
        />
      ) : (
        <>
          <header className={`space-y-4 ${isPoem ? "text-center" : ""}`}>
            <div className={`flex flex-wrap items-center gap-4 text-xs text-[#9c978c] ${isPoem ? "justify-center" : ""}`}>
              <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.2em] text-[#c9a24b]">
                <Feather className="w-3.5 h-3.5" />
                {messages.creations.genres[item.genre]}
              </span>
              {item.writtenAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> {item.writtenAt}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" /> {item.viewCount} {messages.common.views}
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#f5f2eb] leading-[1.1]">
              {t.content.title}
            </h1>

            {t.availableLocales.length > 1 && (
              <div className={isPoem ? "flex justify-center" : ""}>
                <TranslationNotice
                  variant="inline"
                  availableLocales={t.availableLocales}
                  buildHref={(loc) => `/${loc}/creations/${item.slug}`}
                  messages={messages}
                />
              </div>
            )}

            <div className="gold-divider" />
          </header>

          {item.coverImageUrl && (
            <div className="rounded-3xl overflow-hidden border border-white/10 bg-[#0e0e12]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.coverImageUrl} alt={t.content.title || ""} className="w-full h-auto max-h-[500px] object-cover" />
            </div>
          )}

          {audioUrl && (
            <div className="luxury-card rounded-2xl p-5 space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#c9a24b]">
                {messages.creations.audioAvailable}
              </p>
              <audio controls className="w-full" src={audioUrl} preload="metadata" />
            </div>
          )}

          {videoUrl && (
            <div className="luxury-card rounded-2xl overflow-hidden">
              <video controls className="w-full max-h-[480px]" src={videoUrl} preload="metadata" />
            </div>
          )}

          <div
            className={
              isPoem
                ? "luxury-card rounded-3xl px-7 sm:px-14 py-12 text-center poetry-body"
                : "prose-gold"
            }
            dangerouslySetInnerHTML={{
              __html: sanitizeRichHtml(t.content.bodyHtml || t.content.excerpt || ""),
            }}
          />

          <div className="gold-divider" />

          <footer className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <ShareButtons title={t.content.title || ""} url={fullUrl} messages={messages} />
            <p className="text-xs text-[#847f75]">— Akmal Jaxonkulov</p>
          </footer>
        </>
      )}
    </article>
  );
}
