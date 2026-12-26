import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { Briefcase, Compass, GraduationCap, Milestone, User } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { TranslationNotice } from "@/components/TranslationNotice";
import { getDb } from "@/db";
import { aboutEntries } from "@/db/schema";
import { normalizeLocale, pickStrictTranslation, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";
import { getAllSettings } from "@/lib/settings";
import { sanitizeHref, sanitizeRichHtml } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({
    locale,
    path: "/about",
    title: messages.about.title,
    description: messages.about.subtitle,
  });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  const settings = await getAllSettings();
  const db = await getDb();
  const entries = await db
    .select()
    .from(aboutEntries)
    .where(eq(aboutEntries.status, "published"))
    .orderBy(asc(aboutEntries.sortOrder), asc(aboutEntries.createdAt));

  const profile = settings.aboutProfile;
  const portraitUrl = sanitizeHref(profile.portraitUrl) || sanitizeHref(settings.general.portraitUrl);
  const bioHtml = sanitizeRichHtml(profile.biography[locale]?.html || "");
  const journeyHtml = sanitizeRichHtml(profile.lifeJourney[locale]?.html || "");

  const infoRows = [
    { label: messages.about.fullName, value: profile.fullName || settings.general.ownerName },
    { label: messages.about.birthDate, value: profile.birthDate },
    { label: messages.about.birthPlace, value: profile.birthPlace },
    { label: messages.about.origin, value: profile.origin },
    { label: messages.about.currentEducation, value: profile.currentEducation[locale]?.text || "" },
    { label: messages.about.currentActivity, value: profile.currentActivity[locale]?.text || "" },
  ];

  const grouped = {
    education: entries.filter((e) => e.kind === "education"),
    milestone: entries.filter((e) => e.kind === "milestone"),
    project: entries.filter((e) => e.kind === "project"),
    direction: entries.filter((e) => e.kind === "direction"),
  };

  const sectionMeta = [
    { key: "education" as const, title: messages.about.education, icon: GraduationCap },
    { key: "milestone" as const, title: messages.about.milestones, icon: Milestone },
    { key: "project" as const, title: messages.about.projects, icon: Briefcase },
    { key: "direction" as const, title: messages.about.futureDirections, icon: Compass },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      <PageViewTracker path={`/${locale}/about`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.about}
        title={messages.about.title}
        subtitle={messages.about.subtitle}
      />

      {/* Profile Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4">
          <div className="luxury-card rounded-3xl overflow-hidden border border-[#c9a24b]/25">
            <div className="aspect-[4/5] bg-[#0e0e12] flex items-center justify-center">
              {portraitUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={portraitUrl} alt={profile.fullName} className="w-full h-full object-cover object-top" />
              ) : (
                <div className="text-center space-y-3 p-6">
                  <div className="mx-auto w-20 h-20 rounded-full border border-[#c9a24b]/30 bg-[#c9a24b]/5 flex items-center justify-center text-[#c9a24b]">
                    <User className="w-8 h-8 stroke-[1.4]" />
                  </div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#7f7b72]">
                    {messages.home.portraitPlaceholder}
                  </p>
                </div>
              )}
            </div>
            <div className="p-6 space-y-4">
              <h2 className="text-xs uppercase tracking-[0.22em] text-[#c9a24b]">
                {messages.about.personalInfo}
              </h2>
              <dl className="space-y-3 text-sm">
                {infoRows.map((row) => (
                  <div key={row.label} className="flex flex-col gap-0.5 pb-2.5 border-b border-white/[0.06] last:border-0 last:pb-0">
                    <dt className="text-xs text-[#847f75]">{row.label}</dt>
                    <dd className="text-[#f0ece3]">
                      {row.value ? (
                        row.value
                      ) : (
                        <span className="italic text-[#6f6b63]">{messages.about.notProvidedYet}</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-8">
          <div className="luxury-card rounded-3xl p-7 sm:p-10 space-y-4">
            <h2 className="font-serif text-3xl text-[#f5f2eb]">{messages.about.biography}</h2>
            {bioHtml ? (
              <div className="prose-gold" dangerouslySetInnerHTML={{ __html: bioHtml }} />
            ) : (
              <p className="text-sm text-[#8d887d] italic">{messages.common.comingSoon}</p>
            )}
          </div>

          <div className="luxury-card rounded-3xl p-7 sm:p-10 space-y-4">
            <h2 className="font-serif text-3xl text-[#f5f2eb]">{messages.about.lifeJourney}</h2>
            {journeyHtml ? (
              <div className="prose-gold" dangerouslySetInnerHTML={{ __html: journeyHtml }} />
            ) : (
              <p className="text-sm text-[#8d887d] italic">{messages.common.comingSoon}</p>
            )}
          </div>
        </div>
      </div>

      {/* Education, Milestones, Projects, Future Directions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {sectionMeta.map(({ key, title, icon: Icon }) => (
          <section key={key} className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl border border-[#c9a24b]/30 bg-[#c9a24b]/10 flex items-center justify-center text-[#e6cb85]">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#f5f2eb]">{title}</h2>
            </div>

            {grouped[key].length === 0 ? (
              <EmptyState compact title={messages.common.comingSoon} />
            ) : (
              <div className="space-y-4">
                {grouped[key].map((item) => {
                  const t = pickStrictTranslation(item.translations, locale, "title");
                  return (
                    <div key={item.id} className="luxury-card rounded-2xl p-6 space-y-2 border-l-2 border-l-[#c9a24b]/60">
                      {item.periodLabel && (
                        <p className="text-xs uppercase tracking-[0.2em] text-[#c9a24b]">
                          {item.periodLabel}
                        </p>
                      )}
                      {t.isAvailable && t.content ? (
                        <>
                          <h3 className="font-serif text-xl sm:text-2xl text-[#f5f2eb]">
                            {t.content.title}
                          </h3>
                          {(t.content.organization || t.content.location) && (
                            <p className="text-xs text-[#9c978c]">
                              {[t.content.organization, t.content.location].filter(Boolean).join(" · ")}
                            </p>
                          )}
                          {t.content.description && (
                            <p className="text-sm text-[#c4bfb3] leading-relaxed pt-1">
                              {t.content.description}
                            </p>
                          )}
                        </>
                      ) : (
                        <TranslationNotice
                          variant="inline"
                          availableLocales={t.availableLocales}
                          buildHref={(loc) => `/${loc}/about`}
                          messages={messages}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
