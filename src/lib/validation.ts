import { z } from "zod";
import { LOCALES } from "@/lib/i18n/config";

export const publishStatusSchema = z.enum([
  "draft",
  "ready",
  "published",
  "scheduled",
]);

export const categoryScopeSchema = z.enum([
  "thought",
  "creation",
  "book",
  "interest",
  "achievement",
  "goal",
  "gallery",
]);

export const localeEnum = z.enum(LOCALES);

const optionalUrl = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (v) =>
      v === "" ||
      (v.startsWith("/") && !v.startsWith("//")) ||
      v.startsWith("https://") ||
      v.startsWith("http://") ||
      v.startsWith("mailto:"),
    { message: "Invalid URL scheme" }
  )
  .optional()
  .nullable();

const optionalDateStr = z.string().trim().max(64).optional().nullable();

function makeTranslationMapSchema<T extends z.ZodTypeAny>(inner: T) {
  return z
    .object({
      uz: inner.optional(),
      ru: inner.optional(),
      en: inner.optional(),
    })
    .default({});
}

export const categorySchema = z.object({
  slug: z.string().trim().min(1).max(100).optional(),
  scope: categoryScopeSchema,
  sortOrder: z.number().int().min(0).max(9999).default(0),
  translations: makeTranslationMapSchema(
    z.object({
      name: z.string().trim().max(120).optional(),
      description: z.string().trim().max(500).optional(),
    })
  ),
});

export const thoughtSchema = z.object({
  slug: z.string().trim().max(120).optional(),
  kind: z.enum(["article", "short_thought"]).default("article"),
  categoryId: z.string().trim().optional().nullable(),
  coverImageUrl: optionalUrl,
  status: publishStatusSchema.default("draft"),
  featured: z.boolean().default(false),
  readingTimeMinutes: z.number().int().min(1).max(180).optional(),
  publishedAt: optionalDateStr,
  scheduledAt: optionalDateStr,
  translations: makeTranslationMapSchema(
    z.object({
      title: z.string().trim().max(240).optional(),
      excerpt: z.string().trim().max(1000).optional(),
      bodyHtml: z.string().max(250000).optional(),
      seoTitle: z.string().trim().max(200).optional(),
      seoDescription: z.string().trim().max(400).optional(),
    })
  ),
});

export const creationSchema = z.object({
  slug: z.string().trim().max(120).optional(),
  genre: z.enum(["poem", "story", "essay", "other"]).default("poem"),
  categoryId: z.string().trim().optional().nullable(),
  coverImageUrl: optionalUrl,
  audioUrl: optionalUrl,
  videoUrl: optionalUrl,
  writtenAt: optionalDateStr,
  status: publishStatusSchema.default("draft"),
  featured: z.boolean().default(false),
  publishedAt: optionalDateStr,
  scheduledAt: optionalDateStr,
  translations: makeTranslationMapSchema(
    z.object({
      title: z.string().trim().max(240).optional(),
      excerpt: z.string().trim().max(1000).optional(),
      bodyHtml: z.string().max(250000).optional(),
      seoTitle: z.string().trim().max(200).optional(),
      seoDescription: z.string().trim().max(400).optional(),
    })
  ),
});

export const aboutEntrySchema = z.object({
  kind: z.enum(["education", "milestone", "project", "direction"]),
  periodLabel: z.string().trim().max(80).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  status: publishStatusSchema.default("published"),
  translations: makeTranslationMapSchema(
    z.object({
      title: z.string().trim().max(240).optional(),
      organization: z.string().trim().max(240).optional(),
      location: z.string().trim().max(240).optional(),
      description: z.string().trim().max(4000).optional(),
    })
  ),
});

export const interestSchema = z.object({
  slug: z.string().trim().max(120).optional(),
  iconName: z.string().trim().max(50).default("sparkles"),
  imageUrl: optionalUrl,
  categoryId: z.string().trim().optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  status: publishStatusSchema.default("draft"),
  translations: makeTranslationMapSchema(
    z.object({
      title: z.string().trim().max(200).optional(),
      shortDescription: z.string().trim().max(600).optional(),
      detailsHtml: z.string().max(100000).optional(),
    })
  ),
});

export const achievementSchema = z.object({
  slug: z.string().trim().max(120).optional(),
  kind: z
    .enum([
      "certificate",
      "diploma",
      "award",
      "competition",
      "olympiad",
      "project",
      "other",
    ])
    .default("certificate"),
  categoryId: z.string().trim().optional().nullable(),
  achievedAt: optionalDateStr,
  issuer: z.string().trim().max(200).optional().nullable(),
  documentUrl: optionalUrl,
  documentType: z.enum(["image", "pdf", "link"]).default("image"),
  featured: z.boolean().default(false),
  status: publishStatusSchema.default("draft"),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  translations: makeTranslationMapSchema(
    z.object({
      title: z.string().trim().max(240).optional(),
      description: z.string().trim().max(4000).optional(),
    })
  ),
});

export const bookSchema = z.object({
  slug: z.string().trim().max(120).optional(),
  author: z.string().trim().min(1).max(200),
  categoryId: z.string().trim().optional().nullable(),
  coverImageUrl: optionalUrl,
  readingStatus: z.enum(["read", "reading", "planned"]).default("planned"),
  rating: z.number().int().min(1).max(5).optional().nullable(),
  publishedYear: z.string().trim().max(16).optional().nullable(),
  featured: z.boolean().default(false),
  status: publishStatusSchema.default("draft"),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  translations: makeTranslationMapSchema(
    z.object({
      title: z.string().trim().max(240).optional(),
      reviewHtml: z.string().max(100000).optional(),
    })
  ),
});

export const principleSchema = z.object({
  slug: z.string().trim().max(120).optional(),
  principleDate: optionalDateStr,
  imageUrl: optionalUrl,
  sortOrder: z.number().int().min(0).max(9999).default(0),
  status: publishStatusSchema.default("draft"),
  translations: makeTranslationMapSchema(
    z.object({
      title: z.string().trim().max(240).optional(),
      shortThought: z.string().trim().max(800).optional(),
      explanationHtml: z.string().max(100000).optional(),
    })
  ),
});

export const goalSchema = z.object({
  slug: z.string().trim().max(120).optional(),
  category: z
    .enum([
      "personal",
      "education",
      "career",
      "creative",
      "financial",
      "long_term",
    ])
    .default("personal"),
  startDate: optionalDateStr,
  targetDate: optionalDateStr,
  goalStatus: z.enum(["planned", "in_progress", "completed"]).default("planned"),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  status: publishStatusSchema.default("draft"),
  translations: makeTranslationMapSchema(
    z.object({
      title: z.string().trim().max(240).optional(),
      description: z.string().trim().max(4000).optional(),
      outcomeNote: z.string().trim().max(2000).optional(),
    })
  ),
});

export const annualReviewSchema = z.object({
  year: z.number().int().min(1990).max(2100),
  coverImageUrl: optionalUrl,
  galleryImageUrls: z.array(z.string().trim().max(1000)).max(50).default([]),
  status: publishStatusSchema.default("draft"),
  publishedAt: optionalDateStr,
  scheduledAt: optionalDateStr,
  translations: makeTranslationMapSchema(
    z.object({
      title: z.string().trim().max(240).optional(),
      summary: z.string().trim().max(2000).optional(),
      achievementsHtml: z.string().max(100000).optional(),
      eventsHtml: z.string().max(100000).optional(),
      lessonsHtml: z.string().max(100000).optional(),
      knowledgeHtml: z.string().max(100000).optional(),
      completedWorkHtml: z.string().max(100000).optional(),
      challengesHtml: z.string().max(100000).optional(),
      nextYearPlansHtml: z.string().max(100000).optional(),
    })
  ),
});

export const albumSchema = z.object({
  slug: z.string().trim().max(120).optional(),
  categoryId: z.string().trim().optional().nullable(),
  eventDate: optionalDateStr,
  coverImageUrl: optionalUrl,
  sortOrder: z.number().int().min(0).max(9999).default(0),
  status: publishStatusSchema.default("draft"),
  translations: makeTranslationMapSchema(
    z.object({
      title: z.string().trim().max(240).optional(),
      description: z.string().trim().max(2000).optional(),
    })
  ),
});

export const photoSchema = z.object({
  albumId: z.string().trim().optional().nullable(),
  imageUrl: z.string().trim().min(1).max(1000),
  mediaId: z.string().trim().optional().nullable(),
  takenAt: optionalDateStr,
  sortOrder: z.number().int().min(0).max(9999).default(0),
  status: publishStatusSchema.default("published"),
  translations: makeTranslationMapSchema(
    z.object({
      title: z.string().trim().max(200).optional(),
      caption: z.string().trim().max(1000).optional(),
      alt: z.string().trim().max(300).optional(),
    })
  ),
});

export const guestbookSubmitSchema = z.object({
  message: z.string().trim().min(3).max(2000),
  displayName: z.string().trim().min(1).max(80).optional(),
  locale: localeEnum.default("uz"),
  website: z.string().max(200).optional(), // honeypot
});

export const analyticsEventSchema = z.object({
  path: z.string().trim().min(1).max(300),
  contentType: z.string().trim().max(40).optional().nullable(),
  contentId: z.string().trim().max(80).optional().nullable(),
  locale: localeEnum.default("uz"),
  referrer: z.string().trim().max(500).optional().nullable(),
});

export const visitorCheckinSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  locale: localeEnum.default("uz"),
  entryPath: z.string().trim().max(300).optional().nullable(),
  website: z.string().max(200).optional(), // honeypot
});
