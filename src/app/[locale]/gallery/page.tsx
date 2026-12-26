import Link from "next/link";
import type { Metadata } from "next";
import { and, asc, desc, eq } from "drizzle-orm";
import { EmptyState } from "@/components/EmptyState";
import { LightboxGallery } from "@/components/LightboxImage";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { normalizeLocale, pickStrictTranslation, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/gallery", title: messages.gallery.title, description: messages.gallery.subtitle });
}

export default async function GalleryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ album?: string }>;
}) {
  const locale: Locale = normalizeLocale((await params).locale);
  const sp = await searchParams;
  const messages = getMessages(locale);
  const db = await getDb();

  const albums = await db
    .select()
    .from(schema.galleryAlbums)
    .where(eq(schema.galleryAlbums.status, "published"))
    .orderBy(asc(schema.galleryAlbums.sortOrder), desc(schema.galleryAlbums.createdAt));

  const selectedAlbum = sp.album ? albums.find((a) => a.slug === sp.album) : null;

  const photoFilters = [eq(schema.galleryPhotos.status, "published")];
  if (selectedAlbum) photoFilters.push(eq(schema.galleryPhotos.albumId, selectedAlbum.id));

  const photos = await db
    .select()
    .from(schema.galleryPhotos)
    .where(and(...photoFilters))
    .orderBy(asc(schema.galleryPhotos.sortOrder), desc(schema.galleryPhotos.createdAt));

  const lightboxItems = photos.map((p) => {
    const t = pickStrictTranslation(p.translations, locale);
    return {
      src: p.imageUrl,
      title: t.content?.title || undefined,
      caption: [t.content?.caption, p.takenAt].filter(Boolean).join(" · ") || undefined,
      alt: t.content?.alt || t.content?.title || "",
    };
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageViewTracker path={`/${locale}/gallery`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.gallery}
        title={messages.gallery.title}
        subtitle={messages.gallery.subtitle}
      />

      {albums.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-white/[0.08]">
          <Link
            href={`/${locale}/gallery`}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm transition ${
              !selectedAlbum ? "bg-[#c9a24b] text-[#09090b] font-medium" : "border border-white/10 text-[#c9c4b8] hover:border-[#c9a24b]/40"
            }`}
          >
            {messages.gallery.allPhotos}
          </Link>
          {albums.map((alb) => {
            const t = pickStrictTranslation(alb.translations, locale, "title");
            return (
              <Link
                key={alb.id}
                href={`/${locale}/gallery?album=${alb.slug}`}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm transition ${
                  selectedAlbum?.id === alb.id
                    ? "bg-[#c9a24b] text-[#09090b] font-medium"
                    : "border border-white/10 text-[#c9c4b8] hover:border-[#c9a24b]/40"
                }`}
              >
                {t.content?.title || alb.slug}
              </Link>
            );
          })}
        </div>
      )}

      {selectedAlbum && (
        <div className="luxury-card rounded-2xl p-6 space-y-1">
          <p className="font-serif text-2xl text-[#f5f2eb]">
            {pickStrictTranslation(selectedAlbum.translations, locale, "title").content?.title || selectedAlbum.slug}
          </p>
          {selectedAlbum.eventDate && (
            <p className="text-xs text-[#c9a24b]">{selectedAlbum.eventDate}</p>
          )}
          {pickStrictTranslation(selectedAlbum.translations, locale).content?.description && (
            <p className="text-sm text-[#a6a095] pt-1">
              {pickStrictTranslation(selectedAlbum.translations, locale).content?.description}
            </p>
          )}
        </div>
      )}

      {lightboxItems.length === 0 ? (
        <EmptyState title={messages.common.comingSoon} description={messages.common.comingSoonDetail} />
      ) : (
        <LightboxGallery items={lightboxItems} />
      )}
    </div>
  );
}
