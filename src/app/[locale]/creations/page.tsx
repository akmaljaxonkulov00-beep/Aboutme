import Link from "next/link";
import type { Metadata } from "next";
import { and, desc, eq } from "drizzle-orm";
import { Eye, Feather, Headphones, Video } from "lucide-react";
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
  return buildPageMetadata({ locale, path: "/creations", title: messages.creations.title, description: messages.creations.subtitle });
}

export default async function CreationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ genre?: string }>;
}) {
  const locale: Locale = normalizeLocale((await params).locale);
  const sp = await searchParams;
  const messages = getMessages(locale);
  const db = await getDb();

  const validGenres = ["poem", "story", "essay", "other"] as const;
  const genre = validGenres.includes(sp.genre as (typeof validGenres)[number])
    ? (sp.genre as (typeof validGenres)[number])
    : null;

  const filters = [isLiveStatusCondition(schema.creations)];
  if (genre) filters.push(eq(schema.creations.genre, genre));

  const items = await db
    .select()
    .from(schema.creations)
    .where(and(...filters))
    .orderBy(desc(schema.creations.publishedAt), desc(schema.creations.createdAt));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageViewTracker path={`/${locale}/creations`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.creations}
        title={messages.creations.title}
        subtitle={messages.creations.subtitle}
      />

      <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-white/[0.08]">
        <Link
          href={`/${locale}/creations`}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm transition ${
            !genre ? "bg-[#c9a24b] text-[#09090b] font-medium" : "border border-white/10 text-[#c9c4b8] hover:border-[#c9a24b]/40"
          }`}
        >
          {messages.creations.allGenres}
        </Link>
        {validGenres.map((g) => (
          <Link
            key={g}
            href={`/${locale}/creations?genre=${g}`}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm transition ${
              genre === g ? "bg-[#c9a24b] text-[#09090b] font-medium" : "border border-white/10 text-[#c9c4b8] hover:border-[#c9a24b]/40"
            }`}
          >
            {messages.creations.genres[g]}
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState title={messages.common.comingSoon} description={messages.common.comingSoonDetail} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => {
            const t = pickStrictTranslation(item.translations, locale, "title");
            return (
              <article key={item.id} className="luxury-card rounded-2xl overflow-hidden flex flex-col">
                {item.coverImageUrl && (
                  <Link href={`/${locale}/creations/${item.slug}`} className="block aspect-[16/10] bg-[#0e0e12] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.coverImageUrl} alt={t.content?.title || ""} loading="lazy" className="w-full h-full object-cover hover:scale-105 transition duration-500" />
                  </Link>
                )}
                <div className="p-7 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#c9a24b]">
                      <span className="inline-flex items-center gap-1.5">
                        <Feather className="w-3.5 h-3.5" />
                        {messages.creations.genres[item.genre]}
                      </span>
                      <span className="flex items-center gap-2 text-[#8d887d]">
                        {item.audioUrl && <Headphones className="w-3.5 h-3.5" />}
                        {item.videoUrl && <Video className="w-3.5 h-3.5" />}
                      </span>
                    </div>
                    {t.isAvailable && t.content ? (
                      <>
                        <h2 className="font-serif text-2xl sm:text-3xl text-[#f5f2eb] leading-snug">
                          <Link href={`/${locale}/creations/${item.slug}`} className="hover:text-[#e6cb85] transition">
                            {t.content.title}
                          </Link>
                        </h2>
                        {t.content.excerpt && (
                          <p className="font-serif italic text-base text-[#aba69b] line-clamp-4 leading-relaxed">
                            {t.content.excerpt}
                          </p>
                        )}
                      </>
                    ) : (
                      <TranslationNotice
                        variant="inline"
                        availableLocales={t.availableLocales}
                        buildHref={(loc) => `/${loc}/creations/${item.slug}`}
                        messages={messages}
                      />
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-xs text-[#888378]">
                    <span>{item.writtenAt || (item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : "")}</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> {item.viewCount}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
