import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { guestbookEntries } from "@/db/schema";
import { jsonOk, withAdminApi } from "@/lib/http";

export async function GET(request: Request) {
  return withAdminApi(request, "api.admin.guestbook.list", async () => {
    const db = await getDb();
    const rows = await db
      .select({
        id: guestbookEntries.id,
        authorName: guestbookEntries.authorName,
        authorEmailPrivate: guestbookEntries.authorEmailPrivate,
        message: guestbookEntries.message,
        locale: guestbookEntries.locale,
        moderationStatus: guestbookEntries.moderationStatus,
        moderatedAt: guestbookEntries.moderatedAt,
        moderatedBy: guestbookEntries.moderatedBy,
        createdAt: guestbookEntries.createdAt,
      })
      .from(guestbookEntries)
      .orderBy(desc(guestbookEntries.createdAt))
      .limit(250);
    return jsonOk(rows);
  });
}
