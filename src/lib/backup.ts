import crypto from "crypto";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { getEnv } from "@/lib/env";
import { generateId, logError } from "@/lib/security";
import { getObject, putObject } from "@/lib/storage";

const BACKUP_FORMAT_VERSION = 1;

interface BackupPayload {
  formatVersion: number;
  createdAt: string;
  app: string;
  tables: {
    siteSettings: unknown[];
    categories: unknown[];
    thoughts: unknown[];
    creations: unknown[];
    aboutEntries: unknown[];
    interests: unknown[];
    achievements: unknown[];
    books: unknown[];
    principles: unknown[];
    goals: unknown[];
    annualReviews: unknown[];
    galleryAlbums: unknown[];
    galleryPhotos: unknown[];
    mediaAssets: unknown[];
    guestbookEntries: unknown[];
    analyticsEvents: unknown[];
    visitorCheckins?: unknown[];
    auditLogs: unknown[];
  };
}

function reviveDates<T>(rows: T[], dateFields: string[]): T[] {
  return rows.map((row) => {
    const copy = { ...(row as Record<string, unknown>) };
    for (const field of dateFields) {
      const val = copy[field];
      if (typeof val === "string") {
        const d = new Date(val);
        copy[field] = Number.isNaN(d.getTime()) ? null : d;
      }
    }
    return copy as T;
  });
}

export async function collectBackupPayload(): Promise<{
  payload: BackupPayload;
  recordCounts: Record<string, number>;
}> {
  const db = await getDb();
  const [
    siteSettingsRows,
    categoriesRows,
    thoughtsRows,
    creationsRows,
    aboutEntriesRows,
    interestsRows,
    achievementsRows,
    booksRows,
    principlesRows,
    goalsRows,
    annualReviewsRows,
    galleryAlbumsRows,
    galleryPhotosRows,
    mediaAssetsRows,
    guestbookEntriesRows,
    analyticsEventsRows,
    visitorCheckinsRows,
    auditLogsRows,
  ] = await Promise.all([
    db.select().from(schema.siteSettings),
    db.select().from(schema.categories),
    db.select().from(schema.thoughts),
    db.select().from(schema.creations),
    db.select().from(schema.aboutEntries),
    db.select().from(schema.interests),
    db.select().from(schema.achievements),
    db.select().from(schema.books),
    db.select().from(schema.principles),
    db.select().from(schema.goals),
    db.select().from(schema.annualReviews),
    db.select().from(schema.galleryAlbums),
    db.select().from(schema.galleryPhotos),
    db.select().from(schema.mediaAssets),
    db.select().from(schema.guestbookEntries),
    db.select().from(schema.analyticsEvents),
    db.select().from(schema.visitorCheckins),
    db.select().from(schema.auditLogs),
  ]);

  const tables = {
    siteSettings: siteSettingsRows,
    categories: categoriesRows,
    thoughts: thoughtsRows,
    creations: creationsRows,
    aboutEntries: aboutEntriesRows,
    interests: interestsRows,
    achievements: achievementsRows,
    books: booksRows,
    principles: principlesRows,
    goals: goalsRows,
    annualReviews: annualReviewsRows,
    galleryAlbums: galleryAlbumsRows,
    galleryPhotos: galleryPhotosRows,
    mediaAssets: mediaAssetsRows,
    guestbookEntries: guestbookEntriesRows,
    analyticsEvents: analyticsEventsRows,
    visitorCheckins: visitorCheckinsRows,
    auditLogs: auditLogsRows,
  };

  const recordCounts: Record<string, number> = {};
  for (const [k, v] of Object.entries(tables)) {
    recordCounts[k] = v.length;
  }

  return {
    payload: {
      formatVersion: BACKUP_FORMAT_VERSION,
      createdAt: new Date().toISOString(),
      app: "akmal-jaxonkulov-archive",
      tables,
    },
    recordCounts,
  };
}

export async function createBackup(params: {
  kind: "manual" | "scheduled" | "pre_restore";
  createdBy: string;
}) {
  const db = await getDb();
  const env = getEnv();
  const id = generateId("bkp");
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `backup-${params.kind}-${stamp}.json`;
  const key = `${env.s3Config.backupPrefix}${filename}`;

  try {
    const { payload, recordCounts } = await collectBackupPayload();
    const buffer = Buffer.from(JSON.stringify(payload, null, 2), "utf8");
    const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");

    const stored = await putObject({
      key,
      body: buffer,
      contentType: "application/json",
      area: "backup",
    });

    const [record] = await db
      .insert(schema.backups)
      .values({
        id,
        filename,
        storageKey: stored.key,
        storageMode: stored.storageMode,
        sizeBytes: buffer.length,
        sha256,
        kind: params.kind,
        status: "completed",
        recordCounts,
        createdBy: params.createdBy,
      })
      .returning();

    return record;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Backup failed";
    await logError({
      source: "backup.createBackup",
      message: msg,
      stack: err instanceof Error ? err.stack : undefined,
      context: { kind: params.kind },
    });
    const [failed] = await db
      .insert(schema.backups)
      .values({
        id,
        filename,
        storageKey: key,
        storageMode: env.storageMode,
        sizeBytes: 0,
        sha256: "",
        kind: params.kind,
        status: "failed",
        recordCounts: {},
        errorMessage: msg,
        createdBy: params.createdBy,
      })
      .returning();
    throw Object.assign(new Error(msg), { backup: failed });
  }
}

export async function restoreFromBackup(params: {
  backupId: string;
  actorEmail: string;
}): Promise<{ preRestoreBackupId: string; restoredCounts: Record<string, number> }> {
  const db = await getDb();
  const [meta] = await db
    .select()
    .from(schema.backups)
    .where(eq(schema.backups.id, params.backupId))
    .limit(1);

  if (!meta || meta.status !== "completed") {
    throw new Error("Backup not found or incomplete.");
  }

  const file = await getObject(meta.storageKey, "backup");
  if (!file) {
    throw new Error("Backup file is missing from storage.");
  }

  // Verify SHA-256 integrity
  const actualSha = crypto.createHash("sha256").update(file.body).digest("hex");
  if (meta.sha256 && actualSha !== meta.sha256) {
    throw new Error("Backup integrity check failed (SHA-256 mismatch).");
  }

  const parsed = JSON.parse(file.body.toString("utf8")) as BackupPayload;
  if (parsed.app !== "akmal-jaxonkulov-archive" || !parsed.tables) {
    throw new Error("Invalid backup archive format.");
  }

  // MANDATORY safety snapshot BEFORE restoring!
  const safetyBackup = await createBackup({
    kind: "pre_restore",
    createdBy: params.actorEmail,
  });

  const t = parsed.tables;
  const restoredCounts: Record<string, number> = {};

  await db.transaction(async (tx) => {
    // Delete in reverse FK order (preserving auth accounts/sessions & backups metadata!)
    await tx.delete(schema.galleryPhotos);
    await tx.delete(schema.galleryAlbums);
    await tx.delete(schema.thoughts);
    await tx.delete(schema.creations);
    await tx.delete(schema.aboutEntries);
    await tx.delete(schema.interests);
    await tx.delete(schema.achievements);
    await tx.delete(schema.books);
    await tx.delete(schema.principles);
    await tx.delete(schema.goals);
    await tx.delete(schema.annualReviews);
    await tx.delete(schema.guestbookEntries);
    await tx.delete(schema.analyticsEvents);
    await tx.delete(schema.visitorCheckins);
    await tx.delete(schema.mediaAssets);
    await tx.delete(schema.categories);
    await tx.delete(schema.siteSettings);

    if (Array.isArray(t.siteSettings) && t.siteSettings.length > 0) {
      const rows = reviveDates(t.siteSettings, ["updatedAt"]) as (typeof schema.siteSettings.$inferInsert)[];
      await tx.insert(schema.siteSettings).values(rows);
      restoredCounts.siteSettings = rows.length;
    }
    if (Array.isArray(t.categories) && t.categories.length > 0) {
      const rows = reviveDates(t.categories, ["createdAt", "updatedAt"]) as (typeof schema.categories.$inferInsert)[];
      await tx.insert(schema.categories).values(rows);
      restoredCounts.categories = rows.length;
    }
    if (Array.isArray(t.thoughts) && t.thoughts.length > 0) {
      const rows = reviveDates(t.thoughts, ["publishedAt", "scheduledAt", "createdAt", "updatedAt"]) as (typeof schema.thoughts.$inferInsert)[];
      await tx.insert(schema.thoughts).values(rows);
      restoredCounts.thoughts = rows.length;
    }
    if (Array.isArray(t.creations) && t.creations.length > 0) {
      const rows = reviveDates(t.creations, ["publishedAt", "scheduledAt", "createdAt", "updatedAt"]) as (typeof schema.creations.$inferInsert)[];
      await tx.insert(schema.creations).values(rows);
      restoredCounts.creations = rows.length;
    }
    if (Array.isArray(t.aboutEntries) && t.aboutEntries.length > 0) {
      const rows = reviveDates(t.aboutEntries, ["createdAt", "updatedAt"]) as (typeof schema.aboutEntries.$inferInsert)[];
      await tx.insert(schema.aboutEntries).values(rows);
      restoredCounts.aboutEntries = rows.length;
    }
    if (Array.isArray(t.interests) && t.interests.length > 0) {
      const rows = reviveDates(t.interests, ["createdAt", "updatedAt"]) as (typeof schema.interests.$inferInsert)[];
      await tx.insert(schema.interests).values(rows);
      restoredCounts.interests = rows.length;
    }
    if (Array.isArray(t.achievements) && t.achievements.length > 0) {
      const rows = reviveDates(t.achievements, ["createdAt", "updatedAt"]) as (typeof schema.achievements.$inferInsert)[];
      await tx.insert(schema.achievements).values(rows);
      restoredCounts.achievements = rows.length;
    }
    if (Array.isArray(t.books) && t.books.length > 0) {
      const rows = reviveDates(t.books, ["createdAt", "updatedAt"]) as (typeof schema.books.$inferInsert)[];
      await tx.insert(schema.books).values(rows);
      restoredCounts.books = rows.length;
    }
    if (Array.isArray(t.principles) && t.principles.length > 0) {
      const rows = reviveDates(t.principles, ["createdAt", "updatedAt"]) as (typeof schema.principles.$inferInsert)[];
      await tx.insert(schema.principles).values(rows);
      restoredCounts.principles = rows.length;
    }
    if (Array.isArray(t.goals) && t.goals.length > 0) {
      const rows = reviveDates(t.goals, ["createdAt", "updatedAt"]) as (typeof schema.goals.$inferInsert)[];
      await tx.insert(schema.goals).values(rows);
      restoredCounts.goals = rows.length;
    }
    if (Array.isArray(t.annualReviews) && t.annualReviews.length > 0) {
      const rows = reviveDates(t.annualReviews, ["publishedAt", "scheduledAt", "createdAt", "updatedAt"]) as (typeof schema.annualReviews.$inferInsert)[];
      await tx.insert(schema.annualReviews).values(rows);
      restoredCounts.annualReviews = rows.length;
    }
    if (Array.isArray(t.galleryAlbums) && t.galleryAlbums.length > 0) {
      const rows = reviveDates(t.galleryAlbums, ["createdAt", "updatedAt"]) as (typeof schema.galleryAlbums.$inferInsert)[];
      await tx.insert(schema.galleryAlbums).values(rows);
      restoredCounts.galleryAlbums = rows.length;
    }
    if (Array.isArray(t.galleryPhotos) && t.galleryPhotos.length > 0) {
      const rows = reviveDates(t.galleryPhotos, ["createdAt", "updatedAt"]) as (typeof schema.galleryPhotos.$inferInsert)[];
      await tx.insert(schema.galleryPhotos).values(rows);
      restoredCounts.galleryPhotos = rows.length;
    }
    if (Array.isArray(t.mediaAssets) && t.mediaAssets.length > 0) {
      const rows = reviveDates(t.mediaAssets, ["createdAt"]) as (typeof schema.mediaAssets.$inferInsert)[];
      await tx.insert(schema.mediaAssets).values(rows);
      restoredCounts.mediaAssets = rows.length;
    }
    if (Array.isArray(t.guestbookEntries) && t.guestbookEntries.length > 0) {
      const rows = reviveDates(t.guestbookEntries, ["moderatedAt", "createdAt"]).map(
        (r) => ({ ...(r as Record<string, unknown>), accountId: null })
      ) as (typeof schema.guestbookEntries.$inferInsert)[];
      await tx.insert(schema.guestbookEntries).values(rows);
      restoredCounts.guestbookEntries = rows.length;
    }
    if (Array.isArray(t.analyticsEvents) && t.analyticsEvents.length > 0) {
      const rows = reviveDates(t.analyticsEvents, ["createdAt"]) as (typeof schema.analyticsEvents.$inferInsert)[];
      await tx.insert(schema.analyticsEvents).values(rows);
      restoredCounts.analyticsEvents = rows.length;
    }
    if (Array.isArray(t.visitorCheckins) && t.visitorCheckins.length > 0) {
      const rows = reviveDates(t.visitorCheckins, ["createdAt"]) as (typeof schema.visitorCheckins.$inferInsert)[];
      await tx.insert(schema.visitorCheckins).values(rows);
      restoredCounts.visitorCheckins = rows.length;
    }
  });

  return { preRestoreBackupId: safetyBackup.id, restoredCounts };
}

export async function listBackups() {
  const db = await getDb();
  return db.select().from(schema.backups).orderBy(desc(schema.backups.createdAt)).limit(50);
}
