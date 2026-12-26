import { z } from "zod";
import { jsonError, jsonOk, withAdminApi } from "@/lib/http";
import { logAudit } from "@/lib/security";
import { getAllSettings, saveSettingSection } from "@/lib/settings";

const putSchema = z.object({
  key: z.enum(["general", "about_profile", "contact", "seo"]),
  value: z.record(z.string(), z.unknown()),
});

export async function GET(request: Request) {
  return withAdminApi(request, "api.admin.settings.get", async () => {
    const settings = await getAllSettings();
    return jsonOk(settings);
  });
}

export async function PUT(request: Request) {
  return withAdminApi(request, "api.admin.settings.save", async ({ admin, ipHash }) => {
    const body = await request.json().catch(() => null);
    const parsed = putSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid settings payload.", 400);

    await saveSettingSection(parsed.data.key, parsed.data.value);
    await logAudit({
      actorEmail: admin.emailPrivate,
      action: "UPDATE_SETTINGS",
      entityType: "settings",
      entityId: parsed.data.key,
      ipHash,
    });
    const updated = await getAllSettings();
    return jsonOk(updated);
  });
}
