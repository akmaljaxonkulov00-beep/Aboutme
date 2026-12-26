import { and, asc, desc, eq, lte, or, sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { getDb } from "@/db";
import * as schema from "@/db/schema";

export function isLiveStatusCondition(table: {
  status: AnyPgColumn;
  scheduledAt: AnyPgColumn;
}) {
  return or(
    eq(table.status, "published"),
    and(eq(table.status, "scheduled"), lte(table.scheduledAt, new Date()))
  );
}

export async function getHomeData() {
  const db = await getDb();
  const [
    latestArticles,
    selectedShortThoughts,
    latestCreations,
    featuredAchievements,
    librarySamples,
    galleryPreview,
    totalViewsRows,
  ] = await Promise.all([
    db
      .select()
      .from(schema.thoughts)
      .where(and(eq(schema.thoughts.kind, "article"), isLiveStatusCondition(schema.thoughts)))
      .orderBy(desc(schema.thoughts.publishedAt), desc(schema.thoughts.createdAt))
      .limit(3),
    db
      .select()
      .from(schema.thoughts)
      .where(and(eq(schema.thoughts.kind, "short_thought"), isLiveStatusCondition(schema.thoughts)))
      .orderBy(desc(schema.thoughts.featured), desc(schema.thoughts.publishedAt))
      .limit(3),
    db
      .select()
      .from(schema.creations)
      .where(isLiveStatusCondition(schema.creations))
      .orderBy(desc(schema.creations.publishedAt), desc(schema.creations.createdAt))
      .limit(3),
    db
      .select()
      .from(schema.achievements)
      .where(eq(schema.achievements.status, "published"))
      .orderBy(desc(schema.achievements.featured), asc(schema.achievements.sortOrder), desc(schema.achievements.createdAt))
      .limit(4),
    db
      .select()
      .from(schema.books)
      .where(eq(schema.books.status, "published"))
      .orderBy(desc(schema.books.featured), asc(schema.books.sortOrder), desc(schema.books.createdAt))
      .limit(4),
    db
      .select()
      .from(schema.galleryPhotos)
      .where(eq(schema.galleryPhotos.status, "published"))
      .orderBy(asc(schema.galleryPhotos.sortOrder), desc(schema.galleryPhotos.createdAt))
      .limit(6),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.analyticsEvents)
      .where(eq(schema.analyticsEvents.isBot, false)),
  ]);

  return {
    latestArticles,
    selectedShortThoughts,
    latestCreations,
    featuredAchievements,
    librarySamples,
    galleryPreview,
    totalSiteViews: Number(totalViewsRows[0]?.count ?? 0),
  };
}

export async function getTotalPublicViews(): Promise<number> {
  try {
    const db = await getDb();
    const rows = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.analyticsEvents)
      .where(eq(schema.analyticsEvents.isBot, false));
    return Number(rows[0]?.count ?? 0);
  } catch {
    return 0;
  }
}

export async function getCategoriesByScope(scope: schema.CategoryScope) {
  const db = await getDb();
  return db
    .select()
    .from(schema.categories)
    .where(eq(schema.categories.scope, scope))
    .orderBy(asc(schema.categories.sortOrder), asc(schema.categories.createdAt));
}

export async function getDashboardAnalytics() {
  const db = await getDb();
  const now = new Date();
  const startToday = new Date(now);
  startToday.setUTCHours(0, 0, 0, 0);
  const startWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const startMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    allEvents,
    countsRows,
    topArticles,
    topCreations,
    pendingGuestbookRows,
    totalGuestbookRows,
    recentThoughts,
    recentCreations,
    latestBackups,
  ] = await Promise.all([
    db
      .select({
        path: schema.analyticsEvents.path,
        visitorHash: schema.analyticsEvents.visitorHash,
        countryCode: schema.analyticsEvents.countryCode,
        createdAt: schema.analyticsEvents.createdAt,
      })
      .from(schema.analyticsEvents)
      .where(eq(schema.analyticsEvents.isBot, false))
      .orderBy(desc(schema.analyticsEvents.createdAt))
      .limit(10000),
    Promise.all([
      db.select({ c: sql<number>`count(*)::int` }).from(schema.thoughts),
      db.select({ c: sql<number>`count(*)::int` }).from(schema.creations),
      db.select({ c: sql<number>`count(*)::int` }).from(schema.books),
      db.select({ c: sql<number>`count(*)::int` }).from(schema.achievements),
      db.select({ c: sql<number>`count(*)::int` }).from(schema.goals),
      db.select({ c: sql<number>`count(*)::int` }).from(schema.galleryPhotos),
    ]),
    db
      .select({
        id: schema.thoughts.id,
        slug: schema.thoughts.slug,
        viewCount: schema.thoughts.viewCount,
        translations: schema.thoughts.translations,
      })
      .from(schema.thoughts)
      .orderBy(desc(schema.thoughts.viewCount))
      .limit(5),
    db
      .select({
        id: schema.creations.id,
        slug: schema.creations.slug,
        viewCount: schema.creations.viewCount,
        translations: schema.creations.translations,
      })
      .from(schema.creations)
      .orderBy(desc(schema.creations.viewCount))
      .limit(5),
    db
      .select({ c: sql<number>`count(*)::int` })
      .from(schema.guestbookEntries)
      .where(eq(schema.guestbookEntries.moderationStatus, "pending")),
    db.select({ c: sql<number>`count(*)::int` }).from(schema.guestbookEntries),
    db
      .select({
        id: schema.thoughts.id,
        slug: schema.thoughts.slug,
        kind: schema.thoughts.kind,
        status: schema.thoughts.status,
        translations: schema.thoughts.translations,
        createdAt: schema.thoughts.createdAt,
      })
      .from(schema.thoughts)
      .orderBy(desc(schema.thoughts.createdAt))
      .limit(5),
    db
      .select({
        id: schema.creations.id,
        slug: schema.creations.slug,
        genre: schema.creations.genre,
        status: schema.creations.status,
        translations: schema.creations.translations,
        createdAt: schema.creations.createdAt,
      })
      .from(schema.creations)
      .orderBy(desc(schema.creations.createdAt))
      .limit(5),
    db.select().from(schema.backups).orderBy(desc(schema.backups.createdAt)).limit(1),
  ]);

  let todayViews = 0;
  let weekViews = 0;
  let monthViews = 0;
  const uniqueVisitors = new Set<string>();
  const pageMap = new Map<string, number>();
  const countryMap = new Map<string, number>();
  const dailyMap = new Map<string, { date: string; views: number; visitors: Set<string> }>();

  // Prepare last 14 days timeline
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, { date: key, views: 0, visitors: new Set() });
  }

  for (const ev of allEvents) {
    const ts = new Date(ev.createdAt);
    if (ts >= startToday) todayViews++;
    if (ts >= startWeek) weekViews++;
    if (ts >= startMonth) monthViews++;
    uniqueVisitors.add(ev.visitorHash);
    pageMap.set(ev.path, (pageMap.get(ev.path) ?? 0) + 1);
    const cc = ev.countryCode || "UNKNOWN";
    countryMap.set(cc, (countryMap.get(cc) ?? 0) + 1);
    const dayKey = ts.toISOString().slice(0, 10);
    const bucket = dailyMap.get(dayKey);
    if (bucket) {
      bucket.views++;
      bucket.visitors.add(ev.visitorHash);
    }
  }

  const dailySeries = Array.from(dailyMap.values()).map((d) => ({
    date: d.date.slice(5), // MM-DD
    views: d.views,
    unique: d.visitors.size,
  }));

  const topPages = Array.from(pageMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([path, views]) => ({ path, views }));

  const countries = Array.from(countryMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([countryCode, views]) => ({ countryCode, views }));

  return {
    views: {
      today: todayViews,
      week: weekViews,
      month: monthViews,
      total: allEvents.length,
      uniqueEstimated: uniqueVisitors.size,
    },
    counts: {
      thoughts: Number(countsRows[0][0]?.c ?? 0),
      creations: Number(countsRows[1][0]?.c ?? 0),
      books: Number(countsRows[2][0]?.c ?? 0),
      achievements: Number(countsRows[3][0]?.c ?? 0),
      goals: Number(countsRows[4][0]?.c ?? 0),
      photos: Number(countsRows[5][0]?.c ?? 0),
      pendingGuestbook: Number(pendingGuestbookRows[0]?.c ?? 0),
      totalGuestbook: Number(totalGuestbookRows[0]?.c ?? 0),
    },
    dailySeries,
    topPages,
    topArticles,
    topCreations,
    countries,
    recentThoughts,
    recentCreations,
    latestBackup: latestBackups[0] ?? null,
  };
}
