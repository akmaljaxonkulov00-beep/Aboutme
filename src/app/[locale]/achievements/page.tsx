import type { Metadata } from "next";
import { asc, desc, eq } from "drizzle-orm";
import { Award, ExternalLink, FileText } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { LightboxGallery } from "@/components/LightboxImage";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { TranslationNotice } from "@/components/TranslationNotice";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { normalizeLocale, pickStrictTranslation, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";
import { sanitizeHref } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/achievements", title: messages.achievements.title, description: messages.achievements.subtitle });
}

export default async function AchievementsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.achievements)
    .where(eq(schema.achievements.status, "published"))
    .orderBy(desc(schema.achievements.featured), asc(schema.achievements.sortOrder), desc(schema.achievements.createdAt));

  const imageItems = rows
    .filter((r) => r.documentUrl && r.documentType === "image")
    .map((r) => {
      const t = pickStrictTranslation(r.translations, locale, "title");
      return {
        src: sanitizeHref(r.documentUrl),
        title: t.content?.title || "",
        caption: [r.issuer, r.achievedAt].filter(Boolean).join(" · "),
        alt: t.content?.title || "",
      };
    })
    .filter((i) => i.src);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <PageViewTracker path={`/${locale}/achievements`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.achievements}
        title={messages.achievements.title}
        subtitle={messages.achievements.subtitle}
      />

      {rows.length === 0 ? (
        <EmptyState title={messages.common.comingSoon} description={messages.common.comingSoonDetail} />
      ) : (
        <div className="space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rows.map((item) => {
              const t = pickStrictTranslation(item.translations, locale, "title");
              const docUrl = sanitizeHref(item.documentUrl);
              return (
                <article key={item.id} className="luxury-card rounded-2xl overflow-hidden flex flex-col">
                  {docUrl && item.documentType === "image" ? (
                    <div className="aspect-[4/3] bg-[#0e0e12] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={docUrl} alt={t.content?.title || ""} loading="lazy" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="px-6 pt-6">
                      <div className="w-11 h-11 rounded-xl border border-[#c9a24b]/30 bg-[#c9a24b]/10 flex items-center justify-center text-[#e6cb85]">
                        <Award className="w-5 h-5" />
                      </div>
                    </div>
                  )}
                  <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#c9a24b]">
                        <span>{messages.achievements.kinds[item.kind]}</span>
                        {item.achievedAt && <span className="text-[#8e897f]">{item.achievedAt}</span>}
                      </div>
                      {t.isAvailable && t.content ? (
                        <>
                          <h2 className="font-serif text-2xl text-[#f5f2eb] leading-snug">{t.content.title}</h2>
                          {item.issuer && (
                            <p className="text-xs text-[#9c978c]">
                              {messages.achievements.issuer}: <span className="text-[#d6d1c6]">{item.issuer}</span>
                            </p>
                          )}
                          {t.content.description && (
                            <p className="text-sm text-[#b2ada2] leading-relaxed">{t.content.description}</p>
                          )}
                        </>
                      ) : (
                        <TranslationNotice
                          variant="inline"
                          availableLocales={t.availableLocales}
                          buildHref={(loc) => `/${loc}/achievements`}
                          messages={messages}
                        />
                      )}
                    </div>

                    {docUrl && item.documentType !== "image" && (
                      <a
                        href={docUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#c9a24b] hover:text-[#f0d894] pt-2"
                      >
                        {item.documentType === "pdf" ? <FileText className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
                        {messages.common.openDocument}
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {imageItems.length > 0 && (
            <section className="space-y-5">
              <h2 className="font-serif text-2xl text-[#e6cb85]">
                {messages.achievements.zoomHint}
              </h2>
              <LightboxGallery items={imageItems} zoomHint={messages.achievements.zoomHint} />
            </section>
          )}
        </div>
      )}
    </div>
  );
}
