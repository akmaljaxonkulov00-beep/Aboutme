import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { parsePublishDates } from "@/lib/http";
import {
  estimateReadingTimeMinutes,
  generateId,
  sanitizePlainText,
  sanitizeRichHtml,
  slugify,
} from "@/lib/security";
import {
  aboutEntrySchema,
  achievementSchema,
  albumSchema,
  annualReviewSchema,
  bookSchema,
  categorySchema,
  creationSchema,
  goalSchema,
  interestSchema,
  photoSchema,
  principleSchema,
  thoughtSchema,
} from "@/lib/validation";
import type { TranslationMap } from "@/lib/i18n/config";

export const ADMIN_RESOURCES = [
  "categories",
  "thoughts",
  "creations",
  "about-entries",
  "interests",
  "achievements",
  "books",
  "principles",
  "goals",
  "annual-reviews",
  "albums",
  "photos",
] as const;

export type AdminResource = (typeof ADMIN_RESOURCES)[number];

export function isAdminResource(value: string): value is AdminResource {
  return (ADMIN_RESOURCES as readonly string[]).includes(value);
}

function firstTitle<T extends Record<string, unknown>>(
  translations: TranslationMap<T>,
  key: keyof T = "title" as keyof T
): string {
  for (const loc of ["uz", "ru", "en"] as const) {
    const val = translations[loc]?.[key];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function sanitizeTranslationFields<T extends Record<string, unknown>>(
  translations: TranslationMap<T>,
  htmlFields: string[],
  plainFields: string[]
): TranslationMap<T> {
  const out: Record<string, Record<string, string>> = {};
  for (const loc of ["uz", "ru", "en"] as const) {
    const entry = translations[loc];
    if (!entry || typeof entry !== "object") continue;
    const clean: Record<string, string> = {};
    for (const f of plainFields) {
      const v = entry[f];
      if (typeof v === "string") clean[f] = sanitizePlainText(v, 4000);
    }
    for (const f of htmlFields) {
      const v = entry[f];
      if (typeof v === "string") clean[f] = sanitizeRichHtml(v);
    }
    if (Object.values(clean).some((v) => v.trim().length > 0)) {
      out[loc] = clean;
    }
  }
  return out as TranslationMap<T>;
}

async function ensureUniqueSlug(
  resource: AdminResource,
  candidate: string,
  excludeId?: string
): Promise<string> {
  const db = await getDb();
  const base = slugify(candidate);
  const checkExists = async (s: string): Promise<boolean> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tableMap: Partial<Record<AdminResource, any>> = {
      thoughts: schema.thoughts,
      creations: schema.creations,
      interests: schema.interests,
      achievements: schema.achievements,
      books: schema.books,
      principles: schema.principles,
      goals: schema.goals,
      albums: schema.galleryAlbums,
    };
    const tbl = tableMap[resource];
    if (!tbl) return false;
    const rows = await db
      .select({ id: tbl.id })
      .from(tbl)
      .where(eq(tbl.slug, s))
      .limit(1);
    return rows.length > 0 && rows[0].id !== excludeId;
  };

  if (!(await checkExists(base))) return base;
  for (let i = 2; i < 50; i++) {
    const next = `${base}-${i}`;
    if (!(await checkExists(next))) return next;
  }
  return `${base}-${generateId("s").slice(-6)}`;
}

export async function listResource(resource: AdminResource) {
  const db = await getDb();
  switch (resource) {
    case "categories":
      return db.select().from(schema.categories).orderBy(asc(schema.categories.scope), asc(schema.categories.sortOrder));
    case "thoughts":
      return db.select().from(schema.thoughts).orderBy(desc(schema.thoughts.updatedAt));
    case "creations":
      return db.select().from(schema.creations).orderBy(desc(schema.creations.updatedAt));
    case "about-entries":
      return db.select().from(schema.aboutEntries).orderBy(asc(schema.aboutEntries.kind), asc(schema.aboutEntries.sortOrder));
    case "interests":
      return db.select().from(schema.interests).orderBy(asc(schema.interests.sortOrder), desc(schema.interests.updatedAt));
    case "achievements":
      return db.select().from(schema.achievements).orderBy(asc(schema.achievements.sortOrder), desc(schema.achievements.updatedAt));
    case "books":
      return db.select().from(schema.books).orderBy(asc(schema.books.sortOrder), desc(schema.books.updatedAt));
    case "principles":
      return db.select().from(schema.principles).orderBy(asc(schema.principles.sortOrder), desc(schema.principles.updatedAt));
    case "goals":
      return db.select().from(schema.goals).orderBy(asc(schema.goals.sortOrder), desc(schema.goals.updatedAt));
    case "annual-reviews":
      return db.select().from(schema.annualReviews).orderBy(desc(schema.annualReviews.year));
    case "albums":
      return db.select().from(schema.galleryAlbums).orderBy(asc(schema.galleryAlbums.sortOrder), desc(schema.galleryAlbums.updatedAt));
    case "photos":
      return db.select().from(schema.galleryPhotos).orderBy(asc(schema.galleryPhotos.sortOrder), desc(schema.galleryPhotos.createdAt));
  }
}

export async function createResourceItem(resource: AdminResource, rawBody: unknown) {
  const db = await getDb();

  switch (resource) {
    case "categories": {
      const data = categorySchema.parse(rawBody);
      const translations = sanitizeTranslationFields(data.translations, [], ["name", "description"]);
      const slug = slugify(data.slug || firstTitle(translations, "name") || "cat");
      const [row] = await db
        .insert(schema.categories)
        .values({
          id: generateId("cat"),
          slug,
          scope: data.scope,
          sortOrder: data.sortOrder,
          translations,
        })
        .returning();
      return row;
    }
    case "thoughts": {
      const data = thoughtSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        ["bodyHtml"],
        ["title", "excerpt", "seoTitle", "seoDescription"]
      );
      const slug = await ensureUniqueSlug("thoughts", data.slug || firstTitle(translations) || "thought");
      const longestBody = Object.values(translations)
        .map((t) => t?.bodyHtml || t?.excerpt || "")
        .sort((a, b) => b.length - a.length)[0];
      const { publishedAt, scheduledAt } = parsePublishDates(data);
      const [row] = await db
        .insert(schema.thoughts)
        .values({
          id: generateId("th"),
          slug,
          kind: data.kind,
          categoryId: data.categoryId || null,
          coverImageUrl: data.coverImageUrl || null,
          status: data.status,
          featured: data.featured,
          readingTimeMinutes: data.readingTimeMinutes || estimateReadingTimeMinutes(longestBody),
          publishedAt,
          scheduledAt,
          translations,
        })
        .returning();
      return row;
    }
    case "creations": {
      const data = creationSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        ["bodyHtml"],
        ["title", "excerpt", "seoTitle", "seoDescription"]
      );
      const slug = await ensureUniqueSlug("creations", data.slug || firstTitle(translations) || "work");
      const { publishedAt, scheduledAt } = parsePublishDates(data);
      const [row] = await db
        .insert(schema.creations)
        .values({
          id: generateId("cr"),
          slug,
          genre: data.genre,
          categoryId: data.categoryId || null,
          coverImageUrl: data.coverImageUrl || null,
          audioUrl: data.audioUrl || null,
          videoUrl: data.videoUrl || null,
          writtenAt: data.writtenAt || null,
          status: data.status,
          featured: data.featured,
          publishedAt,
          scheduledAt,
          translations,
        })
        .returning();
      return row;
    }
    case "about-entries": {
      const data = aboutEntrySchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        [],
        ["title", "organization", "location", "description"]
      );
      const [row] = await db
        .insert(schema.aboutEntries)
        .values({
          id: generateId("abt"),
          kind: data.kind,
          periodLabel: data.periodLabel || null,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
        })
        .returning();
      return row;
    }
    case "interests": {
      const data = interestSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        ["detailsHtml"],
        ["title", "shortDescription"]
      );
      const slug = await ensureUniqueSlug("interests", data.slug || firstTitle(translations) || "interest");
      const [row] = await db
        .insert(schema.interests)
        .values({
          id: generateId("int"),
          slug,
          iconName: data.iconName,
          imageUrl: data.imageUrl || null,
          categoryId: data.categoryId || null,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
        })
        .returning();
      return row;
    }
    case "achievements": {
      const data = achievementSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(data.translations, [], ["title", "description"]);
      const slug = await ensureUniqueSlug("achievements", data.slug || firstTitle(translations) || "achievement");
      const [row] = await db
        .insert(schema.achievements)
        .values({
          id: generateId("ach"),
          slug,
          kind: data.kind,
          categoryId: data.categoryId || null,
          achievedAt: data.achievedAt || null,
          issuer: data.issuer || null,
          documentUrl: data.documentUrl || null,
          documentType: data.documentType,
          featured: data.featured,
          status: data.status,
          sortOrder: data.sortOrder,
          translations,
        })
        .returning();
      return row;
    }
    case "books": {
      const data = bookSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(data.translations, ["reviewHtml"], ["title"]);
      const slug = await ensureUniqueSlug("books", data.slug || firstTitle(translations) || data.author);
      const [row] = await db
        .insert(schema.books)
        .values({
          id: generateId("bk"),
          slug,
          author: sanitizePlainText(data.author, 200),
          categoryId: data.categoryId || null,
          coverImageUrl: data.coverImageUrl || null,
          readingStatus: data.readingStatus,
          rating: data.rating ?? null,
          publishedYear: data.publishedYear || null,
          featured: data.featured,
          status: data.status,
          sortOrder: data.sortOrder,
          translations,
        })
        .returning();
      return row;
    }
    case "principles": {
      const data = principleSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        ["explanationHtml"],
        ["title", "shortThought"]
      );
      const slug = await ensureUniqueSlug("principles", data.slug || firstTitle(translations) || "principle");
      const [row] = await db
        .insert(schema.principles)
        .values({
          id: generateId("prn"),
          slug,
          principleDate: data.principleDate || null,
          imageUrl: data.imageUrl || null,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
        })
        .returning();
      return row;
    }
    case "goals": {
      const data = goalSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        [],
        ["title", "description", "outcomeNote"]
      );
      const slug = await ensureUniqueSlug("goals", data.slug || firstTitle(translations) || "goal");
      const [row] = await db
        .insert(schema.goals)
        .values({
          id: generateId("gl"),
          slug,
          category: data.category,
          startDate: data.startDate || null,
          targetDate: data.targetDate || null,
          goalStatus: data.goalStatus,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
        })
        .returning();
      return row;
    }
    case "annual-reviews": {
      const data = annualReviewSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        [
          "achievementsHtml",
          "eventsHtml",
          "lessonsHtml",
          "knowledgeHtml",
          "completedWorkHtml",
          "challengesHtml",
          "nextYearPlansHtml",
        ],
        ["title", "summary"]
      );
      const { publishedAt, scheduledAt } = parsePublishDates(data);
      const [row] = await db
        .insert(schema.annualReviews)
        .values({
          id: generateId("ar"),
          year: data.year,
          coverImageUrl: data.coverImageUrl || null,
          galleryImageUrls: data.galleryImageUrls,
          status: data.status,
          publishedAt,
          scheduledAt,
          translations,
        })
        .returning();
      return row;
    }
    case "albums": {
      const data = albumSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(data.translations, [], ["title", "description"]);
      const slug = await ensureUniqueSlug("albums", data.slug || firstTitle(translations) || "album");
      const [row] = await db
        .insert(schema.galleryAlbums)
        .values({
          id: generateId("alb"),
          slug,
          categoryId: data.categoryId || null,
          eventDate: data.eventDate || null,
          coverImageUrl: data.coverImageUrl || null,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
        })
        .returning();
      return row;
    }
    case "photos": {
      const data = photoSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(data.translations, [], ["title", "caption", "alt"]);
      const [row] = await db
        .insert(schema.galleryPhotos)
        .values({
          id: generateId("pho"),
          albumId: data.albumId || null,
          imageUrl: data.imageUrl,
          mediaId: data.mediaId || null,
          takenAt: data.takenAt || null,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
        })
        .returning();
      return row;
    }
  }
}

export async function updateResourceItem(resource: AdminResource, id: string, rawBody: unknown) {
  const db = await getDb();
  const now = new Date();

  switch (resource) {
    case "categories": {
      const data = categorySchema.parse(rawBody);
      const translations = sanitizeTranslationFields(data.translations, [], ["name", "description"]);
      const slug = slugify(data.slug || firstTitle(translations, "name") || "cat");
      const [row] = await db
        .update(schema.categories)
        .set({ slug, scope: data.scope, sortOrder: data.sortOrder, translations, updatedAt: now })
        .where(eq(schema.categories.id, id))
        .returning();
      return row ?? null;
    }
    case "thoughts": {
      const data = thoughtSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        ["bodyHtml"],
        ["title", "excerpt", "seoTitle", "seoDescription"]
      );
      const slug = await ensureUniqueSlug("thoughts", data.slug || firstTitle(translations) || "thought", id);
      const longestBody = Object.values(translations)
        .map((t) => t?.bodyHtml || t?.excerpt || "")
        .sort((a, b) => b.length - a.length)[0];
      const { publishedAt, scheduledAt } = parsePublishDates(data);
      const [row] = await db
        .update(schema.thoughts)
        .set({
          slug,
          kind: data.kind,
          categoryId: data.categoryId || null,
          coverImageUrl: data.coverImageUrl || null,
          status: data.status,
          featured: data.featured,
          readingTimeMinutes: data.readingTimeMinutes || estimateReadingTimeMinutes(longestBody),
          publishedAt,
          scheduledAt,
          translations,
          updatedAt: now,
        })
        .where(eq(schema.thoughts.id, id))
        .returning();
      return row ?? null;
    }
    case "creations": {
      const data = creationSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        ["bodyHtml"],
        ["title", "excerpt", "seoTitle", "seoDescription"]
      );
      const slug = await ensureUniqueSlug("creations", data.slug || firstTitle(translations) || "work", id);
      const { publishedAt, scheduledAt } = parsePublishDates(data);
      const [row] = await db
        .update(schema.creations)
        .set({
          slug,
          genre: data.genre,
          categoryId: data.categoryId || null,
          coverImageUrl: data.coverImageUrl || null,
          audioUrl: data.audioUrl || null,
          videoUrl: data.videoUrl || null,
          writtenAt: data.writtenAt || null,
          status: data.status,
          featured: data.featured,
          publishedAt,
          scheduledAt,
          translations,
          updatedAt: now,
        })
        .where(eq(schema.creations.id, id))
        .returning();
      return row ?? null;
    }
    case "about-entries": {
      const data = aboutEntrySchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        [],
        ["title", "organization", "location", "description"]
      );
      const [row] = await db
        .update(schema.aboutEntries)
        .set({
          kind: data.kind,
          periodLabel: data.periodLabel || null,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
          updatedAt: now,
        })
        .where(eq(schema.aboutEntries.id, id))
        .returning();
      return row ?? null;
    }
    case "interests": {
      const data = interestSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        ["detailsHtml"],
        ["title", "shortDescription"]
      );
      const slug = await ensureUniqueSlug("interests", data.slug || firstTitle(translations) || "interest", id);
      const [row] = await db
        .update(schema.interests)
        .set({
          slug,
          iconName: data.iconName,
          imageUrl: data.imageUrl || null,
          categoryId: data.categoryId || null,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
          updatedAt: now,
        })
        .where(eq(schema.interests.id, id))
        .returning();
      return row ?? null;
    }
    case "achievements": {
      const data = achievementSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(data.translations, [], ["title", "description"]);
      const slug = await ensureUniqueSlug("achievements", data.slug || firstTitle(translations) || "achievement", id);
      const [row] = await db
        .update(schema.achievements)
        .set({
          slug,
          kind: data.kind,
          categoryId: data.categoryId || null,
          achievedAt: data.achievedAt || null,
          issuer: data.issuer || null,
          documentUrl: data.documentUrl || null,
          documentType: data.documentType,
          featured: data.featured,
          status: data.status,
          sortOrder: data.sortOrder,
          translations,
          updatedAt: now,
        })
        .where(eq(schema.achievements.id, id))
        .returning();
      return row ?? null;
    }
    case "books": {
      const data = bookSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(data.translations, ["reviewHtml"], ["title"]);
      const slug = await ensureUniqueSlug("books", data.slug || firstTitle(translations) || data.author, id);
      const [row] = await db
        .update(schema.books)
        .set({
          slug,
          author: sanitizePlainText(data.author, 200),
          categoryId: data.categoryId || null,
          coverImageUrl: data.coverImageUrl || null,
          readingStatus: data.readingStatus,
          rating: data.rating ?? null,
          publishedYear: data.publishedYear || null,
          featured: data.featured,
          status: data.status,
          sortOrder: data.sortOrder,
          translations,
          updatedAt: now,
        })
        .where(eq(schema.books.id, id))
        .returning();
      return row ?? null;
    }
    case "principles": {
      const data = principleSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        ["explanationHtml"],
        ["title", "shortThought"]
      );
      const slug = await ensureUniqueSlug("principles", data.slug || firstTitle(translations) || "principle", id);
      const [row] = await db
        .update(schema.principles)
        .set({
          slug,
          principleDate: data.principleDate || null,
          imageUrl: data.imageUrl || null,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
          updatedAt: now,
        })
        .where(eq(schema.principles.id, id))
        .returning();
      return row ?? null;
    }
    case "goals": {
      const data = goalSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        [],
        ["title", "description", "outcomeNote"]
      );
      const slug = await ensureUniqueSlug("goals", data.slug || firstTitle(translations) || "goal", id);
      const [row] = await db
        .update(schema.goals)
        .set({
          slug,
          category: data.category,
          startDate: data.startDate || null,
          targetDate: data.targetDate || null,
          goalStatus: data.goalStatus,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
          updatedAt: now,
        })
        .where(eq(schema.goals.id, id))
        .returning();
      return row ?? null;
    }
    case "annual-reviews": {
      const data = annualReviewSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(
        data.translations,
        [
          "achievementsHtml",
          "eventsHtml",
          "lessonsHtml",
          "knowledgeHtml",
          "completedWorkHtml",
          "challengesHtml",
          "nextYearPlansHtml",
        ],
        ["title", "summary"]
      );
      const { publishedAt, scheduledAt } = parsePublishDates(data);
      const [row] = await db
        .update(schema.annualReviews)
        .set({
          year: data.year,
          coverImageUrl: data.coverImageUrl || null,
          galleryImageUrls: data.galleryImageUrls,
          status: data.status,
          publishedAt,
          scheduledAt,
          translations,
          updatedAt: now,
        })
        .where(eq(schema.annualReviews.id, id))
        .returning();
      return row ?? null;
    }
    case "albums": {
      const data = albumSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(data.translations, [], ["title", "description"]);
      const slug = await ensureUniqueSlug("albums", data.slug || firstTitle(translations) || "album", id);
      const [row] = await db
        .update(schema.galleryAlbums)
        .set({
          slug,
          categoryId: data.categoryId || null,
          eventDate: data.eventDate || null,
          coverImageUrl: data.coverImageUrl || null,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
          updatedAt: now,
        })
        .where(eq(schema.galleryAlbums.id, id))
        .returning();
      return row ?? null;
    }
    case "photos": {
      const data = photoSchema.parse(rawBody);
      const translations = sanitizeTranslationFields(data.translations, [], ["title", "caption", "alt"]);
      const [row] = await db
        .update(schema.galleryPhotos)
        .set({
          albumId: data.albumId || null,
          imageUrl: data.imageUrl,
          mediaId: data.mediaId || null,
          takenAt: data.takenAt || null,
          sortOrder: data.sortOrder,
          status: data.status,
          translations,
          updatedAt: now,
        })
        .where(eq(schema.galleryPhotos.id, id))
        .returning();
      return row ?? null;
    }
  }
}

export async function deleteResourceItem(resource: AdminResource, id: string): Promise<boolean> {
  const db = await getDb();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tableMap: Record<AdminResource, any> = {
    categories: schema.categories,
    thoughts: schema.thoughts,
    creations: schema.creations,
    "about-entries": schema.aboutEntries,
    interests: schema.interests,
    achievements: schema.achievements,
    books: schema.books,
    principles: schema.principles,
    goals: schema.goals,
    "annual-reviews": schema.annualReviews,
    albums: schema.galleryAlbums,
    photos: schema.galleryPhotos,
  };
  const tbl = tableMap[resource];
  const deleted = await db.delete(tbl).where(eq(tbl.id, id)).returning({ id: tbl.id });
  return deleted.length > 0;
}
