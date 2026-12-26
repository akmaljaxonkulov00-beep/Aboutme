import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { guestbookEntries } from "@/db/schema";
import { jsonError, jsonOk, withAdminApi } from "@/lib/http";
import { logAudit } from "@/lib/security";

const patchSchema = z.object({
  moderationStatus: z.enum(["pending", "approved", "rejected"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return withAdminApi(request, "api.admin.guestbook.moderate", async ({ admin, ipHash }) => {
    const body = await request.json().catch(() => null);
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid moderation status.", 400);

    const db = await getDb();
    const [updated] = await db
      .update(guestbookEntries)
      .set({
        moderationStatus: parsed.data.moderationStatus,
        moderatedAt: new Date(),
        moderatedBy: admin.emailPrivate,
      })
      .where(eq(guestbookEntries.id, id))
      .returning();

    if (!updated) return jsonError("Entry not found.", 404);

    await logAudit({
      actorEmail: admin.emailPrivate,
      action: `GUESTBOOK_${parsed.data.moderationStatus.toUpperCase()}`,
      entityType: "guestbook",
      entityId: id,
      ipHash,
    });

    return jsonOk(updated);
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return withAdminApi(request, "api.admin.guestbook.delete", async ({ admin, ipHash }) => {
    const db = await getDb();
    const deleted = await db
      .delete(guestbookEntries)
      .where(eq(guestbookEntries.id, id))
      .returning({ id: guestbookEntries.id });
    if (deleted.length === 0) return jsonError("Entry not found.", 404);

    await logAudit({
      actorEmail: admin.emailPrivate,
      action: "DELETE",
      entityType: "guestbook",
      entityId: id,
      ipHash,
    });
    return jsonOk({ deleted: true, id });
  });
}
