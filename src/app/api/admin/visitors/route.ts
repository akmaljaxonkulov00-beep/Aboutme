import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { visitorCheckins } from "@/db/schema";
import { jsonOk, withAdminApi } from "@/lib/http";

// STRICTLY protected: ONLY akmaljaxonkulov00@gmail.com can read visitor names!
export async function GET(request: Request) {
  return withAdminApi(request, "api.admin.visitors.list", async () => {
    const db = await getDb();
    const rows = await db
      .select({
        id: visitorCheckins.id,
        firstName: visitorCheckins.firstName,
        lastName: visitorCheckins.lastName,
        locale: visitorCheckins.locale,
        entryPath: visitorCheckins.entryPath,
        countryCode: visitorCheckins.countryCode,
        createdAt: visitorCheckins.createdAt,
      })
      .from(visitorCheckins)
      .orderBy(desc(visitorCheckins.createdAt))
      .limit(500);
    return jsonOk(rows);
  });
}
