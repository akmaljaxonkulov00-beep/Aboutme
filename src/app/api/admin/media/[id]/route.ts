import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { mediaAssets } from "@/db/schema";
import { jsonError, jsonOk, withAdminApi } from "@/lib/http";
import { logAudit } from "@/lib/security";
import { deleteObject } from "@/lib/storage";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return withAdminApi(request, "api.admin.media.delete", async ({ admin, ipHash }) => {
    const db = await getDb();
    const [existing] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);
    if (!existing) return jsonError("Media asset not found.", 404);

    await deleteObject(existing.storageKey, "media");
    await db.delete(mediaAssets).where(eq(mediaAssets.id, id));

    await logAudit({
      actorEmail: admin.emailPrivate,
      action: "DELETE_MEDIA",
      entityType: "media",
      entityId: id,
      details: { storageKey: existing.storageKey },
      ipHash,
    });
    return jsonOk({ deleted: true, id });
  });
}
