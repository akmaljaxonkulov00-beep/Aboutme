import Link from "next/link";
import type { Metadata } from "next";
import { and, asc, desc, eq } from "drizzle-orm";
import { ArrowRight, Clock, Eye, Quote } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { TranslationNotice } from "@/components/TranslationNotice";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { normalizeLocale, pickStrictTranslation, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";
import { getCategoriesByScope, isLiveStatusCondition } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/thoughts", title: messages.thoughts.title, description: messages.thoughts.subtitle });
}

export default async function ThoughtsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ kind?: string; category?: string; sort?: string; page?: string }>;
}) {
  const locale: Locale = normalizeLocale((await params).locale);
  const sp = await searchParams;
  const messages = getMessages(locale);
  const db = await getDb();

  const kind = sp.kind === "article" || sp.kind === "short_thought" ? sp.kind : "all";
  const categorySlug = sp.category || "";
  const sort = sp.sort === "popular" || sp.sort === "oldest" ? sp.sort : "newest";
  const page = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);
  const perPage = 9;

  const categories = await getCategoriesByScope("thought");
  const selectedCategory = categories.find((c) => c.slug === categorySlug);

  const filters = [isLiveStatusCondition(schema.thoughts)];
  if (kind !== "all") filters.push(eq(schema.thoughts.kind, kind));
  if (selectedCategory) filters.push(eq(schema.thoughts.categoryId, selectedCategory.id));

  const orderBy =
    sort === "popular"
      ? [desc(schema.thoughts.viewCount), desc(schema.thoughts.publishedAt)]
      : sort === "oldest"
        ? [asc(schema.thoughts.publishedAt), asc(schema.thoughts.createdAt)]
        : [desc(schema.thoughts.publishedAt), desc(schema.thoughts.createdAt)];

  const allItems = await db
    .select()
    .from(schema.thoughts)
    .where(and(...filters))
    .orderBy(...orderBy);

  const totalPages = Math.max(1, Math.ceil(allItems.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const items = allItems.slice((currentPage - 1) * perPage, currentPage * perPage);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const buildUrl = (overrides: Record<string, string>) => {
    const p = new URLSearchParams();
    const next = {
      kind,
      category: categorySlug,
      sort,
      page: "1",
      ...overrides,
    };
    if (next.kind && next.kind !== "all") p.set("kind", next.kind);
    if (next.category) p.set("category", next.category);
    if (next.sort && next.sort !== "newest") p.set("sort", next.sort);
    if (next.page && next.page !== "1") p.set("page", next.page);
    const qs = p.toString();
    return `/${locale}/thoughts${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageViewTracker path={`/${locale}/thoughts`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.thoughts}
        title={messages.thoughts.title}
        subtitle={messages.thoughts.subtitle}
      />

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: messages.thoughts.allTab },
            { id: "article", label: messages.thoughts.articlesTab },
            { id: "short_thought", label: messages.thoughts.shortThoughtsTab },
          ].map((tab) => (
            <Link
              key={tab.id}
              href={buildUrl({ kind: tab.id })}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm transition ${
                kind === tab.id
                  ? "bg-[#c9a24b] text-[#09090b] font-medium"
                  : "border border-white/10 text-[#c9c4b8] hover:border-[#c9a24b]/40"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            { id: "newest", label: messages.common.sortNewest },
            { id: "popular", label: messages.common.sortPopular },
            { id: "oldest", label: messages.common.sortOldest },
          ].map((s) => (
            <Link
              key={s.id}
              href={buildUrl({ sort: s.id })}
              className={`px-3 py-1.5 rounded-full transition ${
                sort === s.id
                  ? "text-[#e6cb85] bg-[#c9a24b]/15 border border-[#c9a24b]/35"
                  : "text-[#9d988d] border border-white/10 hover:text-[#f5f2eb]"
              }`}
            >
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Category Chips */}
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={buildUrl({ category: "" })}
            className={`px-3.5 py-1.5 rounded-full text-xs transition ${
              !categorySlug
                ? "bg-white/10 text-[#f5f2eb]"
                : "text-[#9c978c] hover:text-[#f5f2eb] border border-white/[0.07]"
            }`}
          >
            {messages.common.allCategories}
          </Link>
          {categories.map((cat) => {
            const ct = pickStrictTranslation(cat.translations, locale, "name");
            const label = ct.content?.name || cat.slug;
            return (
              <Link
                key={cat.id}
                href={buildUrl({ category: cat.slug })}
                className={`px-3.5 py-1.5 rounded-full text-xs transition ${
                  categorySlug === cat.slug
                    ? "bg-[#c9a24b]/20 text-[#e6cb85] border border-[#c9a24b]/40"
                    : "text-[#9c978c] hover:text-[#f5f2eb] border border-white/[0.07]"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      )}

      {/* List */}
      {items.length === 0 ? (
        <EmptyState title={messages.common.comingSoon} description={messages.common.comingSoonDetail} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => {
            const t = pickStrictTranslation(item.translations, locale, "title");
            const cat = item.categoryId ? categoryMap.get(item.categoryId) : undefined;
            const catName = cat ? pickStrictTranslation(cat.translations, locale, "name").content?.name : undefined;

            if (item.kind === "short_thought") {
              return (
                <article
                  key={item.id}
                  className="luxury-card rounded-2xl p-7 border-l-2 border-l-[#c9a24b] flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#c9a24b]">
                      <span className="inline-flex items-center gap-1.5">
                        <Quote className="w-3.5 h-3.5" />
                        {messages.thoughts.shortThoughtLabel}
                      </span>
                      {catName && <span className="text-[#8d887d]">{catName}</span>}
                    </div>
                    {t.isAvailable && t.content ? (
                      <Link href={`/${locale}/thoughts/${item.slug}`} className="block group">
                        <p className="font-serif italic text-xl sm:text-2xl text-[#f5f2eb] group-hover:text-[#e6cb85] transition leading-relaxed">
                          {t.content.excerpt || t.content.title}
                        </p>
                      </Link>
                    ) : (
                      <TranslationNotice
                        variant="inline"
                        availableLocales={t.availableLocales}
                        buildHref={(loc) => `/${loc}/thoughts/${item.slug}`}
                        messages={messages}
                      />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#888378]">
                    <span>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : ""}</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> {item.viewCount}
                    </span>
                  </div>
                </article>
              );
            }

            return (
              <article key={item.id} className="luxury-card rounded-2xl overflow-hidden flex flex-col">
                {item.coverImageUrl && (
                  <Link href={`/${locale}/thoughts/${item.slug}`} className="block aspect-[16/10] bg-[#0e0e12] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.coverImageUrl} alt={t.content?.title || ""} loading="lazy" className="w-full h-full object-cover hover:scale-105 transition duration-500" />
                  </Link>
                )}
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#8f8a7f]">
                      {catName && <span className="text-[#c9a24b]">{catName}</span>}
                      <span>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : ""}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {item.readingTimeMinutes} {messages.common.minutes}
                      </span>
                    </div>
                    {t.isAvailable && t.content ? (
                      <>
                        <h2 className="font-serif text-2xl text-[#f5f2eb] leading-snug">
                          <Link href={`/${locale}/thoughts/${item.slug}`} className="hover:text-[#e6cb85] transition">
                            {t.content.title}
                          </Link>
                        </h2>
                        {t.content.excerpt && (
                          <p className="text-sm text-[#9e998d] line-clamp-3 leading-relaxed">
                            {t.content.excerpt}
                          </p>
                        )}
                      </>
                    ) : (
                      <TranslationNotice
                        variant="inline"
                        availableLocales={t.availableLocales}
                        buildHref={(loc) => `/${loc}/thoughts/${item.slug}`}
                        messages={messages}
                      />
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-xs">
                    <Link href={`/${locale}/thoughts/${item.slug}`} className="inline-flex items-center gap-1.5 text-[#c9a24b] hover:text-[#f0d894] transition">
                      {messages.common.readMore} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <span className="inline-flex items-center gap-1 text-[#888378]">
                      <Eye className="w-3.5 h-3.5" /> {item.viewCount}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-6">
          {currentPage > 1 && (
            <Link
              href={buildUrl({ page: String(currentPage - 1) })}
              className="px-4 py-2 rounded-full border border-white/15 text-xs text-[#d6d1c6] hover:border-[#c9a24b]"
            >
              ← {messages.common.previous}
            </Link>
          )}
          <span className="text-xs text-[#8f8a7f]">
            {messages.common.page} {currentPage} {messages.common.of} {totalPages}
          </span>
          {currentPage < totalPages && (
            <Link
              href={buildUrl({ page: String(currentPage + 1) })}
              className="px-4 py-2 rounded-full border border-white/15 text-xs text-[#d6d1c6] hover:border-[#c9a24b]"
            >
              {messages.common.next} →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
