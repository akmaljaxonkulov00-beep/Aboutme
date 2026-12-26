import { desc, sql } from "drizzle-orm";
import { checkDatabaseHealth, getDb } from "@/db";
import * as schema from "@/db/schema";
import { getEnv } from "@/lib/env";
import { jsonOk, withAdminApi } from "@/lib/http";

export async function GET(request: Request) {
  return withAdminApi(request, "api.admin.health", async () => {
    const env = getEnv();
    const dbHealth = await checkDatabaseHealth();
    const db = await getDb();

    const [
      recentAudit,
      recentErrors,
      counts,
      latestBackupRows,
    ] = await Promise.all([
      db.select().from(schema.auditLogs).orderBy(desc(schema.auditLogs.createdAt)).limit(30),
      db.select().from(schema.errorLogs).orderBy(desc(schema.errorLogs.createdAt)).limit(30),
      Promise.all([
        db.select({ c: sql<number>`count(*)::int` }).from(schema.thoughts),
        db.select({ c: sql<number>`count(*)::int` }).from(schema.creations),
        db.select({ c: sql<number>`count(*)::int` }).from(schema.books),
        db.select({ c: sql<number>`count(*)::int` }).from(schema.achievements),
        db.select({ c: sql<number>`count(*)::int` }).from(schema.principles),
        db.select({ c: sql<number>`count(*)::int` }).from(schema.goals),
        db.select({ c: sql<number>`count(*)::int` }).from(schema.annualReviews),
        db.select({ c: sql<number>`count(*)::int` }).from(schema.galleryPhotos),
        db.select({ c: sql<number>`count(*)::int` }).from(schema.mediaAssets),
        db.select({ c: sql<number>`count(*)::int` }).from(schema.guestbookEntries),
      ]),
      db.select().from(schema.backups).orderBy(desc(schema.backups.createdAt)).limit(1),
    ]);

    return jsonOk({
      database: dbHealth,
      storage: {
        mode: env.storageMode,
        isExternalCloud: env.storageMode === "s3",
        warning:
          env.storageMode === "local"
            ? "Uploads and backups are currently stored in local disk (./data/). For ephemeral serverless production hosts, configure S3/R2 object storage (STORAGE_MODE=s3)."
            : null,
      },
      auth: {
        googleOAuthConfigured: env.isGoogleOAuthConfigured,
        adminEmailLocked: env.adminEmail,
        cronConfigured: Boolean(env.cronSecret),
      },
      integrityCounts: {
        thoughts: Number(counts[0][0]?.c ?? 0),
        creations: Number(counts[1][0]?.c ?? 0),
        books: Number(counts[2][0]?.c ?? 0),
        achievements: Number(counts[3][0]?.c ?? 0),
        principles: Number(counts[4][0]?.c ?? 0),
        goals: Number(counts[5][0]?.c ?? 0),
        annualReviews: Number(counts[6][0]?.c ?? 0),
        galleryPhotos: Number(counts[7][0]?.c ?? 0),
        mediaAssets: Number(counts[8][0]?.c ?? 0),
        guestbookEntries: Number(counts[9][0]?.c ?? 0),
      },
      latestBackup: latestBackupRows[0] ?? null,
      recentAudit,
      recentErrors,
    });
  });
}
