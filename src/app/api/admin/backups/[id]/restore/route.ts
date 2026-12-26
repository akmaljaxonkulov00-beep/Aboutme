import { z } from "zod";
import { restoreFromBackup } from "@/lib/backup";
import { jsonError, jsonOk, withAdminApi } from "@/lib/http";
import { logAudit } from "@/lib/security";

const confirmSchema = z.object({
  confirmPhrase: z.literal("TIKLASH"),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return withAdminApi(request, "api.admin.backups.restore", async ({ admin, ipHash }) => {
    const body = await request.json().catch(() => null);
    const parsed = confirmSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Tasdiqlash uchun "TIKLASH" so‘zini kiriting.', 400);
    }

    const result = await restoreFromBackup({
      backupId: id,
      actorEmail: admin.emailPrivate,
    });

    await logAudit({
      actorEmail: admin.emailPrivate,
      action: "RESTORE_BACKUP",
      entityType: "backup",
      entityId: id,
      details: result,
      ipHash,
    });

    return jsonOk(result);
  });
}
