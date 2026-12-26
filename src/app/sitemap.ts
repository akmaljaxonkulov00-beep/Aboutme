import type { MetadataRoute } from "next";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { getEnv } from "@/lib/env";
import { LOCALES } from "@/lib/i18n/config";
import { isLiveStatusCondition } from "@/lib/queries";

export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  "",
  "/about",
  "/interests",
  "/thoughts",
  "/creations",
  "/achievements",
  "/library",
  "/principles",
  "/goals",
  "/annual-reviews",
  "/gallery",
  "/guestbook",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const env = getEnv();
  const base = env.siteUrl;
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const p of STATIC_PATHS) {
      entries.push({
        url: `${base}/${locale}${p}`,
        lastModified: now,
        changeFrequency: p === "" ? "daily" : "weekly",
        priority: p === "" ? 1 : 0.7,
      });
    }
  }

  try {
    const db = await getDb();
    const [thoughts, creations, reviews] = await Promise.all([
      db
        .select({ slug: schema.thoughts.slug, updatedAt: schema.thoughts.updatedAt })
        .from(schema.thoughts)
        .where(isLiveStatusCondition(schema.thoughts))
        .orderBy(desc(schema.thoughts.updatedAt))
        .limit(500),
      db
        .select({ slug: schema.creations.slug, updatedAt: schema.creations.updatedAt })
        .from(schema.creations)
        .where(isLiveStatusCondition(schema.creations))
        .orderBy(desc(schema.creations.updatedAt))
        .limit(500),
      db
        .select({ year: schema.annualReviews.year, updatedAt: schema.annualReviews.updatedAt })
        .from(schema.annualReviews)
        .where(isLiveStatusCondition(schema.annualReviews))
        .orderBy(desc(schema.annualReviews.year)),
    ]);

    for (const locale of LOCALES) {
      for (const t of thoughts) {
        entries.push({
          url: `${base}/${locale}/thoughts/${t.slug}`,
          lastModified: t.updatedAt,
          changeFrequency: "monthly",
          priority: 0.8,
        });
      }
      for (const c of creations) {
        entries.push({
          url: `${base}/${locale}/creations/${c.slug}`,
          lastModified: c.updatedAt,
          changeFrequency: "monthly",
          priority: 0.8,
        });
      }
      for (const r of reviews) {
        entries.push({
          url: `${base}/${locale}/annual-reviews/${r.year}`,
          lastModified: r.updatedAt,
          changeFrequency: "yearly",
          priority: 0.7,
        });
      }
    }
  } catch {
    // Graceful sitemap generation even before DB initialization
  }

  return entries;
}
