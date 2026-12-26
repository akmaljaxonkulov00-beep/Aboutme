import Link from "next/link";
import type { Metadata } from "next";
import { and, asc, desc, eq } from "drizzle-orm";
import { BookOpen, Search, Star } from "lucide-react";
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
  return buildPageMetadata({ locale, path: "/library", title: messages.library.title, description: messages.library.subtitle });
}

export default async function LibraryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const locale: Locale = normalizeLocale((await params).locale);
  const sp = await searchParams;
  const messages = getMessages(locale);
  const db = await getDb();

  const validStatuses = ["read", "reading", "planned"] as const;
  const statusFilter = validStatuses.includes(sp.status as (typeof validStatuses)[number])
    ? (sp.status as (typeof validStatuses)[number])
    : null;
  const q = (sp.q || "").trim().toLowerCase();

  const filters = [eq(schema.books.status, "published")];
  if (statusFilter) filters.push(eq(schema.books.readingStatus, statusFilter));

  const rows = await db
    .select()
    .from(schema.books)
    .where(and(...filters))
    .orderBy(desc(schema.books.featured), asc(schema.books.sortOrder), desc(schema.books.createdAt));

  const filtered = q
    ? rows.filter((b) => {
        const title = b.translations?.[locale]?.title || "";
        return (
          b.author.toLowerCase().includes(q) ||
          title.toLowerCase().includes(q)
        );
      })
    : rows;

  const statusBadgeClass: Record<(typeof validStatuses)[number], string> = {
    read: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    reading: "bg-[#c9a24b]/15 text-[#e6cb85] border-[#c9a24b]/40",
    planned: "bg-white/5 text-[#b5b0a5] border-white/15",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageViewTracker path={`/${locale}/library`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.library}
        title={messages.library.title}
        subtitle={messages.library.subtitle}
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/${locale}/library${q ? `?q=${encodeURIComponent(q)}` : ""}`}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm transition ${
              !statusFilter ? "bg-[#c9a24b] text-[#09090b] font-medium" : "border border-white/10 text-[#c9c4b8] hover:border-[#c9a24b]/40"
            }`}
          >
            {messages.library.allStatuses}
          </Link>
          {validStatuses.map((s) => (
            <Link
              key={s}
              href={`/${locale}/library?status=${s}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm transition ${
                statusFilter === s ? "bg-[#c9a24b] text-[#09090b] font-medium" : "border border-white/10 text-[#c9c4b8] hover:border-[#c9a24b]/40"
              }`}
            >
              {messages.library.statuses[s]}
            </Link>
          ))}
        </div>

        <form method="GET" action={`/${locale}/library`} className="relative w-full md:w-72">
          {statusFilter && <input type="hidden" name="status" value={statusFilter} />}
          <Search className="w-4 h-4 text-[#8d887d] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            name="q"
            defaultValue={sp.q || ""}
            placeholder={messages.common.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 rounded-full bg-[#111115] border border-white/12 text-sm text-[#f5f2eb] placeholder:text-[#78746a] focus:outline-none focus:border-[#c9a24b]/60"
          />
        </form>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={rows.length === 0 ? messages.common.comingSoon : messages.common.noResults}
          description={rows.length === 0 ? messages.common.comingSoonDetail : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((book) => {
            const t = pickStrictTranslation(book.translations, locale, "title");
            return (
              <article key={book.id} className="luxury-card rounded-2xl overflow-hidden flex flex-col">
                <div className="flex gap-5 p-6">
                  <div className="w-24 aspect-[2/3] rounded-lg overflow-hidden border border-white/10 bg-[#0e0e12] shrink-0 flex items-center justify-center">
                    {book.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={book.coverImageUrl} alt={t.content?.title || book.author} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <BookOpen className="w-7 h-7 text-[#c9a24b]/60" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full border text-[11px] ${statusBadgeClass[book.readingStatus]}`}>
                      {messages.library.statuses[book.readingStatus]}
                    </span>
                    {t.isAvailable && t.content ? (
                      <h2 className="font-serif text-xl sm:text-2xl text-[#f5f2eb] leading-snug">
                        {t.content.title}
                      </h2>
                    ) : (
                      <TranslationNotice
                        variant="inline"
                        availableLocales={t.availableLocales}
                        buildHref={(loc) => `/${loc}/library`}
                        messages={messages}
                      />
                    )}
                    <p className="text-xs text-[#9c978c]">{book.author}</p>
                    {book.publishedYear && (
                      <p className="text-[11px] text-[#7c776e]">{messages.library.year}: {book.publishedYear}</p>
                    )}
                    {book.rating && (
                      <div className="flex items-center gap-0.5 pt-1 text-[#c9a24b]">
                        {Array.from({ length: book.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {t.content?.reviewHtml && (
                  <details className="px-6 pb-6">
                    <summary className="text-xs uppercase tracking-[0.18em] text-[#c9a24b] cursor-pointer list-none hover:text-[#f0d894]">
                      {messages.library.review} +
                    </summary>
                    <div
                      className="prose-gold text-sm mt-3 pt-3 border-t border-white/[0.06]"
                      dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(t.content.reviewHtml) }}
                    />
                  </details>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
