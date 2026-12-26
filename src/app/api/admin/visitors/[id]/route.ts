import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { visitorCheckins } from "@/db/schema";
import { jsonError, jsonOk, withAdminApi } from "@/lib/http";
import { logAudit } from "@/lib/security";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return withAdminApi(request, "api.admin.visitors.delete", async ({ admin, ipHash }) => {
    const db = await getDb();
    const deleted = await db
      .delete(visitorCheckins)
      .where(eq(visitorCheckins.id, id))
      .returning({ id: visitorCheckins.id });
    if (deleted.length === 0) {
      return jsonError("Visitor record not found.", 404);
    }

    await logAudit({
      actorEmail: admin.emailPrivate,
      action: "DELETE",
      entityType: "visitor_checkin",
      entityId: id,
      ipHash,
    });
    return jsonOk({ deleted: true, id });
  });
}
