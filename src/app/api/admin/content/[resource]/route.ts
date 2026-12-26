import { ZodError } from "zod";
import {
  createResourceItem,
  isAdminResource,
  listResource,
} from "@/lib/admin-service";
import { jsonError, jsonOk, withAdminApi } from "@/lib/http";
import { logAudit } from "@/lib/security";

export async function GET(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  if (!isAdminResource(resource)) {
    return jsonError("Unknown resource.", 404);
  }
  return withAdminApi(request, `api.admin.content.${resource}.list`, async () => {
    const items = await listResource(resource);
    return jsonOk(items);
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  if (!isAdminResource(resource)) {
    return jsonError("Unknown resource.", 404);
  }
  return withAdminApi(request, `api.admin.content.${resource}.create`, async ({ admin, ipHash }) => {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid JSON body.", 400);
    }

    try {
      const created = await createResourceItem(resource, body);
      await logAudit({
        actorEmail: admin.emailPrivate,
        action: "CREATE",
        entityType: resource,
        entityId: created.id,
        ipHash,
      });
      return jsonOk(created, 201);
    } catch (err) {
      if (err instanceof ZodError) {
        return jsonError("Validation failed.", 400, err.flatten());
      }
      throw err;
    }
  });
}
