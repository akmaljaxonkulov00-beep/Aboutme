import { ZodError } from "zod";
import {
  deleteResourceItem,
  isAdminResource,
  updateResourceItem,
} from "@/lib/admin-service";
import { jsonError, jsonOk, withAdminApi } from "@/lib/http";
import { logAudit } from "@/lib/security";

export async function PUT(
  request: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await context.params;
  if (!isAdminResource(resource)) {
    return jsonError("Unknown resource.", 404);
  }
  return withAdminApi(request, `api.admin.content.${resource}.update`, async ({ admin, ipHash }) => {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid JSON body.", 400);
    }

    try {
      const updated = await updateResourceItem(resource, id, body);
      if (!updated) return jsonError("Record not found.", 404);
      await logAudit({
        actorEmail: admin.emailPrivate,
        action: "UPDATE",
        entityType: resource,
        entityId: id,
        ipHash,
      });
      return jsonOk(updated);
    } catch (err) {
      if (err instanceof ZodError) {
        return jsonError("Validation failed.", 400, err.flatten());
      }
      throw err;
    }
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await context.params;
  if (!isAdminResource(resource)) {
    return jsonError("Unknown resource.", 404);
  }
  return withAdminApi(request, `api.admin.content.${resource}.delete`, async ({ admin, ipHash }) => {
    const ok = await deleteResourceItem(resource, id);
    if (!ok) return jsonError("Record not found.", 404);
    await logAudit({
      actorEmail: admin.emailPrivate,
      action: "DELETE",
      entityType: resource,
      entityId: id,
      ipHash,
    });
    return jsonOk({ deleted: true, id });
  });
}
