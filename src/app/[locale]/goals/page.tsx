import Link from "next/link";
import type { Metadata } from "next";
import { and, asc, eq } from "drizzle-orm";
import { CheckCircle2, Clock, Target } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { TranslationNotice } from "@/components/TranslationNotice";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { normalizeLocale, pickStrictTranslation, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/goals", title: messages.goals.title, description: messages.goals.subtitle });
}

export default async function GoalsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const locale: Locale = normalizeLocale((await params).locale);
  const sp = await searchParams;
  const messages = getMessages(locale);
  const db = await getDb();

  const validCats = ["personal", "education", "career", "creative", "financial", "long_term"] as const;
  const cat = validCats.includes(sp.category as (typeof validCats)[number])
    ? (sp.category as (typeof validCats)[number])
    : null;

  const filters = [eq(schema.goals.status, "published")];
  if (cat) filters.push(eq(schema.goals.category, cat));

  const rows = await db
    .select()
    .from(schema.goals)
    .where(and(...filters))
    .orderBy(asc(schema.goals.sortOrder), asc(schema.goals.createdAt));

  const statusConfig = {
    planned: { icon: Target, cls: "bg-white/5 text-[#b5b0a5] border-white/15" },
    in_progress: { icon: Clock, cls: "bg-[#c9a24b]/15 text-[#e6cb85] border-[#c9a24b]/40" },
    completed: { icon: CheckCircle2, cls: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30" },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageViewTracker path={`/${locale}/goals`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.goals}
        title={messages.goals.title}
        subtitle={messages.goals.subtitle}
      />

      <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-white/[0.08]">
        <Link
          href={`/${locale}/goals`}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm transition ${
            !cat ? "bg-[#c9a24b] text-[#09090b] font-medium" : "border border-white/10 text-[#c9c4b8] hover:border-[#c9a24b]/40"
          }`}
        >
          {messages.goals.allCategories}
        </Link>
        {validCats.map((c) => (
          <Link
            key={c}
            href={`/${locale}/goals?category=${c}`}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm transition ${
              cat === c ? "bg-[#c9a24b] text-[#09090b] font-medium" : "border border-white/10 text-[#c9c4b8] hover:border-[#c9a24b]/40"
            }`}
          >
            {messages.goals.categories[c]}
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState title={messages.common.comingSoon} description={messages.common.comingSoonDetail} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rows.map((goal) => {
            const t = pickStrictTranslation(goal.translations, locale, "title");
            const sCfg = statusConfig[goal.goalStatus];
            const SIcon = sCfg.icon;
            return (
              <article key={goal.id} className="luxury-card rounded-2xl p-6 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#c9a24b]">
                    {messages.goals.categories[goal.category]}
                  </span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs ${sCfg.cls}`}>
                    <SIcon className="w-3.5 h-3.5" />
                    {messages.goals.statuses[goal.goalStatus]}
                  </span>
                </div>

                {t.isAvailable && t.content ? (
                  <>
                    <h2 className="font-serif text-2xl text-[#f5f2eb] leading-snug">
                      {t.content.title}
                    </h2>
                    {t.content.description && (
                      <p className="text-sm text-[#b2ada2] leading-relaxed">{t.content.description}</p>
                    )}
                    {t.content.outcomeNote && (
                      <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.07] text-xs text-[#c9c4b8]">
                        <span className="text-[#c9a24b] uppercase tracking-wider block mb-1">
                          {messages.goals.outcome}
                        </span>
                        {t.content.outcomeNote}
                      </div>
                    )}
                  </>
                ) : (
                  <TranslationNotice
                    variant="inline"
                    availableLocales={t.availableLocales}
                    buildHref={(loc) => `/${loc}/goals`}
                    messages={messages}
                  />
                )}

                {(goal.startDate || goal.targetDate) && (
                  <div className="flex flex-wrap gap-5 pt-3 border-t border-white/[0.06] text-xs text-[#8e897f]">
                    {goal.startDate && <span>{messages.goals.startDate}: {goal.startDate}</span>}
                    {goal.targetDate && <span>{messages.goals.targetDate}: {goal.targetDate}</span>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
