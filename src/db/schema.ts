import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { Locale, TranslationMap } from "@/lib/i18n/config";

export type PublishStatus = "draft" | "ready" | "published" | "scheduled";
export type CategoryScope =
  | "thought"
  | "creation"
  | "book"
  | "interest"
  | "achievement"
  | "goal"
  | "gallery";
export type ThoughtKind = "article" | "short_thought";
export type CreationGenre = "poem" | "story" | "essay" | "other";
export type AboutEntryKind = "education" | "milestone" | "project" | "direction";
export type AchievementKind =
  | "certificate"
  | "diploma"
  | "award"
  | "competition"
  | "olympiad"
  | "project"
  | "other";
export type ReadingStatus = "read" | "reading" | "planned";
export type GoalCategory =
  | "personal"
  | "education"
  | "career"
  | "creative"
  | "financial"
  | "long_term";
export type GoalStatus = "planned" | "in_progress" | "completed";
export type ModerationStatus = "pending" | "approved" | "rejected";
export type MediaKind = "image" | "document" | "audio" | "video";

export interface CategoryTranslation {
  name?: string;
  description?: string;
}

export interface ThoughtTranslation {
  title?: string;
  excerpt?: string;
  bodyHtml?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface CreationTranslation {
  title?: string;
  excerpt?: string;
  bodyHtml?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface AboutEntryTranslation {
  title?: string;
  organization?: string;
  location?: string;
  description?: string;
}

export interface InterestTranslation {
  title?: string;
  shortDescription?: string;
  detailsHtml?: string;
}

export interface AchievementTranslation {
  title?: string;
  description?: string;
}

export interface BookTranslation {
  title?: string;
  reviewHtml?: string;
}

export interface PrincipleTranslation {
  title?: string;
  shortThought?: string;
  explanationHtml?: string;
}

export interface GoalTranslation {
  title?: string;
  description?: string;
  outcomeNote?: string;
}

export interface AnnualReviewTranslation {
  title?: string;
  summary?: string;
  achievementsHtml?: string;
  eventsHtml?: string;
  lessonsHtml?: string;
  knowledgeHtml?: string;
  completedWorkHtml?: string;
  challengesHtml?: string;
  nextYearPlansHtml?: string;
}

export interface AlbumTranslation {
  title?: string;
  description?: string;
}

export interface PhotoTranslation {
  title?: string;
  caption?: string;
  alt?: string;
}

// 1. Key-value site settings (general, about_profile, contact, seo, legal)
export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 2. Shared multilingual categories
export const categories = pgTable(
  "categories",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    scope: text("scope").$type<CategoryScope>().notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    translations: jsonb("translations")
      .$type<TranslationMap<CategoryTranslation>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("categories_scope_slug_idx").on(t.scope, t.slug),
    index("categories_scope_idx").on(t.scope),
  ]
);

// 3. Philosophical thoughts & articles
export const thoughts = pgTable(
  "thoughts",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    kind: text("kind").$type<ThoughtKind>().notNull().default("article"),
    categoryId: text("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    coverImageUrl: text("cover_image_url"),
    status: text("status").$type<PublishStatus>().notNull().default("draft"),
    featured: boolean("featured").notNull().default(false),
    readingTimeMinutes: integer("reading_time_minutes").notNull().default(1),
    viewCount: integer("view_count").notNull().default(0),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    translations: jsonb("translations")
      .$type<TranslationMap<ThoughtTranslation>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("thoughts_status_idx").on(t.status),
    index("thoughts_kind_idx").on(t.kind),
    index("thoughts_published_idx").on(t.publishedAt),
    index("thoughts_category_idx").on(t.categoryId),
  ]
);

// 4. Poems, stories, essays & creative works
export const creations = pgTable(
  "creations",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    genre: text("genre").$type<CreationGenre>().notNull().default("poem"),
    categoryId: text("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    coverImageUrl: text("cover_image_url"),
    audioUrl: text("audio_url"),
    videoUrl: text("video_url"),
    writtenAt: text("written_at"),
    status: text("status").$type<PublishStatus>().notNull().default("draft"),
    featured: boolean("featured").notNull().default(false),
    viewCount: integer("view_count").notNull().default(0),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    translations: jsonb("translations")
      .$type<TranslationMap<CreationTranslation>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("creations_status_idx").on(t.status),
    index("creations_genre_idx").on(t.genre),
    index("creations_published_idx").on(t.publishedAt),
  ]
);

// 5. About timeline entries (education, milestones, projects, future directions)
export const aboutEntries = pgTable(
  "about_entries",
  {
    id: text("id").primaryKey(),
    kind: text("kind").$type<AboutEntryKind>().notNull(),
    periodLabel: text("period_label"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: text("status").$type<PublishStatus>().notNull().default("published"),
    translations: jsonb("translations")
      .$type<TranslationMap<AboutEntryTranslation>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("about_entries_kind_idx").on(t.kind)]
);

// 6. Interests
export const interests = pgTable("interests", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  iconName: text("icon_name").notNull().default("sparkles"),
  imageUrl: text("image_url"),
  categoryId: text("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  sortOrder: integer("sort_order").notNull().default(0),
  status: text("status").$type<PublishStatus>().notNull().default("draft"),
  translations: jsonb("translations")
    .$type<TranslationMap<InterestTranslation>>()
    .notNull()
    .default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 7. Achievements (certificates, diplomas, awards, etc.)
export const achievements = pgTable("achievements", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  kind: text("kind").$type<AchievementKind>().notNull().default("certificate"),
  categoryId: text("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  achievedAt: text("achieved_at"),
  issuer: text("issuer"),
  documentUrl: text("document_url"),
  documentType: text("document_type").notNull().default("image"),
  featured: boolean("featured").notNull().default(false),
  status: text("status").$type<PublishStatus>().notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
  translations: jsonb("translations")
    .$type<TranslationMap<AchievementTranslation>>()
    .notNull()
    .default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 8. Personal Library (Books)
export const books = pgTable(
  "books",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    author: text("author").notNull(),
    categoryId: text("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    coverImageUrl: text("cover_image_url"),
    readingStatus: text("reading_status")
      .$type<ReadingStatus>()
      .notNull()
      .default("planned"),
    rating: integer("rating"),
    publishedYear: text("published_year"),
    featured: boolean("featured").notNull().default(false),
    status: text("status").$type<PublishStatus>().notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    translations: jsonb("translations")
      .$type<TranslationMap<BookTranslation>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("books_reading_status_idx").on(t.readingStatus)]
);

// 9. Life Principles
export const principles = pgTable("principles", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  principleDate: text("principle_date"),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  status: text("status").$type<PublishStatus>().notNull().default("draft"),
  translations: jsonb("translations")
    .$type<TranslationMap<PrincipleTranslation>>()
    .notNull()
    .default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 10. Goals
export const goals = pgTable(
  "goals",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    category: text("category").$type<GoalCategory>().notNull().default("personal"),
    startDate: text("start_date"),
    targetDate: text("target_date"),
    goalStatus: text("goal_status")
      .$type<GoalStatus>()
      .notNull()
      .default("planned"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: text("status").$type<PublishStatus>().notNull().default("draft"),
    translations: jsonb("translations")
      .$type<TranslationMap<GoalTranslation>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("goals_category_idx").on(t.category),
    index("goals_goal_status_idx").on(t.goalStatus),
  ]
);

// 11. Annual Reviews
export const annualReviews = pgTable("annual_reviews", {
  id: text("id").primaryKey(),
  year: integer("year").notNull().unique(),
  coverImageUrl: text("cover_image_url"),
  galleryImageUrls: jsonb("gallery_image_urls").$type<string[]>().notNull().default([]),
  status: text("status").$type<PublishStatus>().notNull().default("draft"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  translations: jsonb("translations")
    .$type<TranslationMap<AnnualReviewTranslation>>()
    .notNull()
    .default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 12. Photo Gallery Albums
export const galleryAlbums = pgTable("gallery_albums", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  categoryId: text("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  eventDate: text("event_date"),
  coverImageUrl: text("cover_image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  status: text("status").$type<PublishStatus>().notNull().default("draft"),
  translations: jsonb("translations")
    .$type<TranslationMap<AlbumTranslation>>()
    .notNull()
    .default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 13. Photo Gallery Photos
export const galleryPhotos = pgTable(
  "gallery_photos",
  {
    id: text("id").primaryKey(),
    albumId: text("album_id").references(() => galleryAlbums.id, {
      onDelete: "cascade",
    }),
    imageUrl: text("image_url").notNull(),
    mediaId: text("media_id"),
    takenAt: text("taken_at"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: text("status").$type<PublishStatus>().notNull().default("published"),
    translations: jsonb("translations")
      .$type<TranslationMap<PhotoTranslation>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("gallery_photos_album_idx").on(t.albumId)]
);

// 14. Media Library Assets
export const mediaAssets = pgTable(
  "media_assets",
  {
    id: text("id").primaryKey(),
    storageKey: text("storage_key").notNull().unique(),
    storageMode: text("storage_mode").notNull().default("local"),
    url: text("url").notNull(),
    originalName: text("original_name").notNull(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    width: integer("width"),
    height: integer("height"),
    kind: text("kind").$type<MediaKind>().notNull().default("image"),
    altText: text("alt_text"),
    uploadedByEmail: text("uploaded_by_email"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("media_assets_kind_idx").on(t.kind)]
);

// 15. Internal Google OAuth Accounts (NO public profile pages!)
export const authAccounts = pgTable("auth_accounts", {
  id: text("id").primaryKey(),
  googleSub: text("google_sub").notNull().unique(),
  emailPrivate: text("email_private").notNull(),
  displayName: text("display_name").notNull(),
  role: text("role").$type<"admin" | "guest">().notNull().default("guest"),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 16. Server-side DB sessions (hashed tokens only)
export const authSessions = pgTable(
  "auth_sessions",
  {
    id: text("id").primaryKey(),
    tokenHash: text("token_hash").notNull().unique(),
    accountId: text("account_id")
      .notNull()
      .references(() => authAccounts.id, { onDelete: "cascade" }),
    role: text("role").$type<"admin" | "guest">().notNull().default("guest"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipHash: text("ip_hash"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("auth_sessions_account_idx").on(t.accountId)]
);

// 17. OAuth CSRF state + PKCE verifiers
export const oauthStates = pgTable("oauth_states", {
  stateHash: text("state_hash").primaryKey(),
  codeVerifier: text("code_verifier").notNull(),
  intent: text("intent").$type<"admin" | "guestbook">().notNull(),
  returnTo: text("return_to").notNull().default("/"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 18. Guestbook Entries (moderated, NO public email, NO profiles!)
export const guestbookEntries = pgTable(
  "guestbook_entries",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").references(() => authAccounts.id, {
      onDelete: "set null",
    }),
    authorName: text("author_name").notNull(),
    authorEmailPrivate: text("author_email_private").notNull(),
    message: text("message").notNull(),
    locale: text("locale").$type<Locale>().notNull().default("uz"),
    moderationStatus: text("moderation_status")
      .$type<ModerationStatus>()
      .notNull()
      .default("pending"),
    ipHash: text("ip_hash"),
    moderatedAt: timestamp("moderated_at", { withTimezone: true }),
    moderatedBy: text("moderated_by"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("guestbook_status_idx").on(t.moderationStatus),
    index("guestbook_created_idx").on(t.createdAt),
  ]
);

// 19. Analytics events (privacy-respecting: hashed visitor fingerprint, no raw IP)
export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: text("id").primaryKey(),
    path: text("path").notNull(),
    contentType: text("content_type"),
    contentId: text("content_id"),
    locale: text("locale").$type<Locale>().notNull().default("uz"),
    visitorHash: text("visitor_hash").notNull(),
    countryCode: text("country_code"),
    isBot: boolean("is_bot").notNull().default(false),
    referrerHost: text("referrer_host"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("analytics_created_idx").on(t.createdAt),
    index("analytics_path_idx").on(t.path),
    index("analytics_visitor_idx").on(t.visitorHash),
  ]
);

// 20. DB-backed Rate Limits
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

// 21. Admin Audit Logs
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    actorEmail: text("actor_email").notNull(),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id"),
    details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}),
    ipHash: text("ip_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("audit_logs_created_idx").on(t.createdAt)]
);

// 22. Persisted Error Logs
export const errorLogs = pgTable(
  "error_logs",
  {
    id: text("id").primaryKey(),
    level: text("level").$type<"error" | "warn">().notNull().default("error"),
    source: text("source").notNull(),
    message: text("message").notNull(),
    stack: text("stack"),
    context: jsonb("context").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("error_logs_created_idx").on(t.createdAt)]
);

// 23. Backups metadata
export const backups = pgTable(
  "backups",
  {
    id: text("id").primaryKey(),
    filename: text("filename").notNull(),
    storageKey: text("storage_key").notNull(),
    storageMode: text("storage_mode").notNull().default("local"),
    sizeBytes: integer("size_bytes").notNull().default(0),
    sha256: text("sha256").notNull().default(""),
    kind: text("kind")
      .$type<"manual" | "scheduled" | "pre_restore">()
      .notNull()
      .default("manual"),
    status: text("status")
      .$type<"completed" | "failed">()
      .notNull()
      .default("completed"),
    recordCounts: jsonb("record_counts")
      .$type<Record<string, number>>()
      .notNull()
      .default({}),
    errorMessage: text("error_message"),
    createdBy: text("created_by").notNull().default("system"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("backups_created_idx").on(t.createdAt)]
);

// 24. Optional first-visit name check-ins (visible ONLY to admin, NEVER grants auth!)
export const visitorCheckins = pgTable(
  "visitor_checkins",
  {
    id: text("id").primaryKey(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    locale: text("locale").$type<Locale>().notNull().default("uz"),
    entryPath: text("entry_path"),
    countryCode: text("country_code"),
    ipHash: text("ip_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("visitor_checkins_created_idx").on(t.createdAt)]
);
