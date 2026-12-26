import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Award,
  BookOpen,
  Feather,
  MessageSquareHeart,
  Quote,
  Sparkles,
  User,
} from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { JsonLd } from "@/components/JsonLd";
import { PageViewTracker } from "@/components/PageViewTracker";
import { TranslationNotice } from "@/components/TranslationNotice";
import { getEnv } from "@/lib/env";
import {
  normalizeLocale,
  pickStrictTranslation,
  type Locale,
} from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";
import { getHomeData } from "@/lib/queries";
import { getAllSettings } from "@/lib/settings";
import { sanitizeHref } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const settings = await getAllSettings();
  const title =
    settings.seo.defaultTitle[locale]?.text ||
    "Akmal Jaxonkulov | Hayot, tafakkur va ijod";
  const description =
    settings.seo.defaultDescription[locale]?.text ||
    settings.general.coreIdea[locale]?.text ||
    "";
  return buildPageMetadata({
    locale,
    path: "",
    title,
    description,
    ogImageUrl: settings.seo.ogImageUrl || settings.general.portraitUrl || null,
  });
}

function SectionHeading({
  title,
  href,
  ctaLabel,
}: {
  title: string;
  href: string;
  ctaLabel: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-8">
      <div className="space-y-2.5">
        <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#f5f2eb] tracking-tight">
          {title}
        </h2>
        <div className="h-px w-16 bg-gradient-to-r from-[#c9a24b] to-transparent" />
      </div>
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#c9a24b] hover:text-[#f0d894] transition shrink-0"
      >
        {ctaLabel}
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale: Locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  const [settings, home] = await Promise.all([getAllSettings(), getHomeData()]);
  const env = getEnv();

  const ownerName = settings.general.ownerName;
  const slogan = settings.general.slogan[locale]?.text || messages.brand.slogan;
  const coreIdea = settings.general.coreIdea[locale]?.text || messages.brand.tagline;
  const heroIntro = settings.general.heroIntro[locale]?.text || "";
  const portraitUrl =
    sanitizeHref(settings.general.portraitUrl) ||
    sanitizeHref(settings.aboutProfile.portraitUrl);

  const socials = [
    { label: "Telegram", url: sanitizeHref(settings.contact.telegramUrl) },
    { label: "Instagram", url: sanitizeHref(settings.contact.instagramUrl) },
    { label: "LinkedIn", url: sanitizeHref(settings.contact.linkedinUrl) },
    { label: "YouTube", url: sanitizeHref(settings.contact.youtubeUrl) },
    { label: "GitHub", url: sanitizeHref(settings.contact.githubUrl) },
    { label: "X", url: sanitizeHref(settings.contact.xUrl) },
  ].filter((s) => s.url);

  const hasAnyContent =
    home.latestArticles.length > 0 ||
    home.latestCreations.length > 0 ||
    home.selectedShortThoughts.length > 0 ||
    home.featuredAchievements.length > 0 ||
    home.librarySamples.length > 0 ||
    home.galleryPreview.length > 0;

  return (
    <div className="space-y-24 sm:space-y-32 pb-8">
      <PageViewTracker path={`/${locale}`} locale={locale} contentType="page" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Person",
              name: ownerName,
              url: `${env.siteUrl}/${locale}`,
              description: coreIdea,
              ...(portraitUrl ? { image: portraitUrl } : {}),
              sameAs: socials.map((s) => s.url),
            },
            {
              "@type": "WebSite",
              name: settings.general.siteTitle,
              url: `${env.siteUrl}/${locale}`,
              inLanguage: locale,
              author: { "@type": "Person", name: ownerName },
            },
          ],
        }}
      />

      {/* HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-12 lg:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left editorial intro */}
          <div className="lg:col-span-7 space-y-7 animate-fade-up">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#c9a24b]/30 bg-[#c9a24b]/[0.07] text-[11px] uppercase tracking-[0.28em] text-[#e6cb85]">
              <Sparkles className="w-3 h-3" />
              {messages.home.eyebrow}
            </div>

            <div className="space-y-3">
              <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl xl:text-[5rem] font-medium tracking-tight leading-[1.03] text-[#f5f2eb]">
                {ownerName.split(" ")[0]}{" "}
                <span className="gold-text-gradient">
                  {ownerName.split(" ").slice(1).join(" ")}
                </span>
              </h1>
              <p className="font-serif italic text-xl sm:text-2xl lg:text-3xl text-[#c9a24b]/90">
                {slogan}
              </p>
            </div>

            <div className="h-px w-24 bg-gradient-to-r from-[#c9a24b] to-transparent" />

            <p className="text-base sm:text-lg text-[#c7c2b6] leading-relaxed max-w-2xl">
              “{coreIdea}”
            </p>

            {heroIntro && (
              <p className="text-sm sm:text-base text-[#9a958a] leading-relaxed max-w-2xl">
                {heroIntro}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href={`/${locale}/about`}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#c9a24b] to-[#b18936] text-[#09090b] font-semibold text-sm tracking-wide hover:brightness-110 transition shadow-[0_10px_30px_-10px_rgba(201,162,75,0.5)]"
              >
                {messages.home.aboutCta}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={`/${locale}/thoughts`}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#c9a24b]/35 bg-[#111115]/80 text-[#f0ece3] hover:border-[#c9a24b] hover:bg-[#c9a24b]/10 transition text-sm"
              >
                {messages.home.thoughtsCta}
              </Link>
            </div>

            {socials.length > 0 && (
              <div className="pt-3 flex flex-wrap items-center gap-3">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-1.5 rounded-full border border-white/10 text-xs text-[#b5b0a5] hover:border-[#c9a24b]/50 hover:text-[#e6cb85] transition"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right portrait frame */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[360px] sm:max-w-[400px]">
              <div className="absolute -inset-3 rounded-[2rem] border border-[#c9a24b]/20 pointer-events-none" />
              <div className="relative aspect-[4/5] rounded-[1.75rem] overflow-hidden border border-[#c9a24b]/35 bg-gradient-to-b from-[#16161b] via-[#0e0e12] to-[#08080a] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] flex items-center justify-center">
                {portraitUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={portraitUrl}
                    alt={ownerName}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="text-center px-8 space-y-5">
                    <div className="mx-auto w-24 h-24 rounded-full border border-[#c9a24b]/35 bg-[#c9a24b]/[0.06] flex items-center justify-center text-[#c9a24b]/80">
                      <User className="w-10 h-10 stroke-[1.3]" />
                    </div>
                    <div className="space-y-2">
                      <p className="font-serif text-2xl text-[#e6cb85] tracking-wider">
                        AJ
                      </p>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#7f7b72]">
                        {messages.home.portraitPlaceholder}
                      </p>
                    </div>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060607]/90 to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {!hasAnyContent && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="luxury-card rounded-3xl p-8 sm:p-10 text-center border border-[#c9a24b]/25 space-y-3">
            <p className="text-xs uppercase tracking-[0.28em] text-[#c9a24b]">
              {messages.home.eyebrow}
            </p>
            <p className="text-sm sm:text-base text-[#b8b3a7] leading-relaxed max-w-2xl mx-auto">
              {messages.home.emptyArchiveNote}
            </p>
          </div>
        </section>
      )}

      {/* LATEST ARTICLES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title={messages.home.latestArticles}
          href={`/${locale}/thoughts`}
          ctaLabel={messages.common.viewAll}
        />
        {home.latestArticles.length === 0 ? (
          <EmptyState
            compact
            title={messages.common.comingSoon}
            description={messages.common.comingSoonDetail}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {home.latestArticles.map((item) => {
              const t = pickStrictTranslation(item.translations, locale, "title");
              return (
                <article key={item.id} className="luxury-card rounded-2xl overflow-hidden flex flex-col">
                  {item.coverImageUrl && (
                    <Link href={`/${locale}/thoughts/${item.slug}`} className="block aspect-[16/10] overflow-hidden bg-[#0e0e12]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.coverImageUrl} alt={t.content?.title || ""} className="w-full h-full object-cover hover:scale-105 transition duration-500" loading="lazy" />
                    </Link>
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#8f8a7f]">
                        <span>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : ""}</span>
                        <span>{item.readingTimeMinutes} {messages.common.minutes}</span>
                      </div>
                      {t.isAvailable && t.content ? (
                        <>
                          <h3 className="font-serif text-2xl font-medium text-[#f5f2eb] leading-snug">
                            <Link href={`/${locale}/thoughts/${item.slug}`} className="hover:text-[#e6cb85] transition">
                              {t.content.title}
                            </Link>
                          </h3>
                          {t.content.excerpt && (
                            <p className="text-sm text-[#9c978c] line-clamp-3 leading-relaxed">
                              {t.content.excerpt}
                            </p>
                          )}
                        </>
                      ) : (
                        <div className="space-y-2 py-2">
                          <p className="text-sm text-[#a8a397]">{messages.common.notTranslatedTitle}</p>
                          <TranslationNotice
                            variant="inline"
                            availableLocales={t.availableLocales}
                            buildHref={(loc) => `/${loc}/thoughts/${item.slug}`}
                            messages={messages}
                          />
                        </div>
                      )}
                    </div>
                    <Link href={`/${locale}/thoughts/${item.slug}`} className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#c9a24b] hover:text-[#f0d894] transition">
                      {messages.common.readMore} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* SELECTED PHILOSOPHICAL SHORT THOUGHTS */}
      {home.selectedShortThoughts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title={messages.home.selectedThoughts}
            href={`/${locale}/thoughts?kind=short_thought`}
            ctaLabel={messages.common.viewAll}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {home.selectedShortThoughts.map((item) => {
              const t = pickStrictTranslation(item.translations, locale, "title");
              return (
                <blockquote key={item.id} className="luxury-card rounded-2xl p-7 border-l-2 border-l-[#c9a24b] space-y-4">
                  <Quote className="w-5 h-5 text-[#c9a24b]/70" />
                  {t.isAvailable && t.content ? (
                    <>
                      <p className="font-serif italic text-xl sm:text-2xl text-[#f2eee5] leading-relaxed">
                        {t.content.excerpt || t.content.title}
                      </p>
                      <footer className="text-xs text-[#8e897f] pt-2">
                        — {ownerName}
                      </footer>
                    </>
                  ) : (
                    <TranslationNotice
                      variant="inline"
                      availableLocales={t.availableLocales}
                      buildHref={(loc) => `/${loc}/thoughts/${item.slug}`}
                      messages={messages}
                    />
                  )}
                </blockquote>
              );
            })}
          </div>
        </section>
      )}

      {/* LATEST POEMS & CREATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title={messages.home.latestPoems}
          href={`/${locale}/creations`}
          ctaLabel={messages.common.viewAll}
        />
        {home.latestCreations.length === 0 ? (
          <EmptyState compact title={messages.common.comingSoon} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {home.latestCreations.map((item) => {
              const t = pickStrictTranslation(item.translations, locale, "title");
              return (
                <Link
                  key={item.id}
                  href={`/${locale}/creations/${item.slug}`}
                  className="luxury-card rounded-2xl p-7 flex flex-col justify-between gap-5 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#c9a24b]">
                      <Feather className="w-3.5 h-3.5" />
                      {messages.creations.genres[item.genre]}
                    </div>
                    {t.isAvailable && t.content ? (
                      <>
                        <h3 className="font-serif text-2xl sm:text-3xl text-[#f5f2eb] group-hover:text-[#e6cb85] transition leading-snug">
                          {t.content.title}
                        </h3>
                        {t.content.excerpt && (
                          <p className="font-serif italic text-base text-[#aba69b] line-clamp-3 leading-relaxed">
                            {t.content.excerpt}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-[#9e998d]">{messages.common.notTranslatedTitle}</p>
                    )}
                  </div>
                  <span className="text-xs text-[#8d887d]">
                    {item.writtenAt || (item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : "")}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* ACHIEVEMENTS & LIBRARY SPLIT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <SectionHeading
            title={messages.home.featuredAchievements}
            href={`/${locale}/achievements`}
            ctaLabel={messages.common.viewAll}
          />
          {home.featuredAchievements.length === 0 ? (
            <EmptyState compact title={messages.common.comingSoon} />
          ) : (
            <div className="space-y-4">
              {home.featuredAchievements.map((item) => {
                const t = pickStrictTranslation(item.translations, locale, "title");
                return (
                  <div key={item.id} className="luxury-card rounded-2xl p-5 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#c9a24b]/10 border border-[#c9a24b]/25 flex items-center justify-center text-[#e6cb85] shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-xl text-[#f5f2eb]">
                        {t.content?.title || messages.common.notTranslatedTitle}
                      </p>
                      <p className="text-xs text-[#8e897f] mt-1">
                        {[item.issuer, item.achievedAt].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <SectionHeading
            title={messages.home.librarySamples}
            href={`/${locale}/library`}
            ctaLabel={messages.common.viewAll}
          />
          {home.librarySamples.length === 0 ? (
            <EmptyState compact title={messages.common.comingSoon} />
          ) : (
            <div className="space-y-4">
              {home.librarySamples.map((book) => {
                const t = pickStrictTranslation(book.translations, locale, "title");
                return (
                  <div key={book.id} className="luxury-card rounded-2xl p-5 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#c9a24b]/10 border border-[#c9a24b]/25 flex items-center justify-center text-[#e6cb85] shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-xl text-[#f5f2eb]">
                        {t.content?.title || messages.common.notTranslatedTitle}
                      </p>
                      <p className="text-xs text-[#8e897f] mt-1">
                        {book.author} · {messages.library.statuses[book.readingStatus]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title={messages.home.galleryPreview}
          href={`/${locale}/gallery`}
          ctaLabel={messages.common.viewAll}
        />
        {home.galleryPreview.length === 0 ? (
          <EmptyState compact title={messages.common.comingSoon} />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {home.galleryPreview.map((photo) => {
              const t = pickStrictTranslation(photo.translations, locale);
              return (
                <Link
                  key={photo.id}
                  href={`/${locale}/gallery`}
                  className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 hover:border-[#c9a24b]/50 transition bg-[#0e0e12]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.imageUrl}
                    alt={t.content?.alt || t.content?.title || ""}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  />
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* GUESTBOOK / CONNECT BAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="luxury-card rounded-3xl p-8 sm:p-12 lg:p-14 border border-[#c9a24b]/25 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.28em] text-[#c9a24b]">
              {messages.home.connectTitle}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#f5f2eb]">
              {messages.guestbook.title}
            </h2>
            <p className="text-sm sm:text-base text-[#9d988d] leading-relaxed">
              {messages.contact.guestbookInvite}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/${locale}/guestbook`}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#c9a24b] text-[#09090b] font-semibold text-sm hover:bg-[#dfc070] transition"
            >
              <MessageSquareHeart className="w-4 h-4" />
              {messages.home.guestbookCta}
            </Link>
            <Link
              href={`/${locale}/contact`}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/15 text-sm text-[#e8e4db] hover:border-[#c9a24b]/50 transition"
            >
              {messages.nav.contact}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
