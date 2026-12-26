import { createBackup, listBackups } from "@/lib/backup";
import { jsonOk, withAdminApi } from "@/lib/http";
import { logAudit } from "@/lib/security";

export async function GET(request: Request) {
  return withAdminApi(request, "api.admin.backups.list", async () => {
    const items = await listBackups();
    return jsonOk(items);
  });
}

export async function POST(request: Request) {
  return withAdminApi(request, "api.admin.backups.create", async ({ admin, ipHash }) => {
    const record = await createBackup({
      kind: "manual",
      createdBy: admin.emailPrivate,
    });
    await logAudit({
      actorEmail: admin.emailPrivate,
      action: "CREATE_BACKUP",
      entityType: "backup",
      entityId: record.id,
      details: { sizeBytes: record.sizeBytes, filename: record.filename },
      ipHash,
    });
    return jsonOk(record, 201);
  });
}
