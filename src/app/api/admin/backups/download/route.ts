import { NextResponse } from "next/server";
import { collectBackupPayload } from "@/lib/backup";
import { jsonError, withAdminApi } from "@/lib/http";
import { getObject } from "@/lib/storage";

export async function GET(request: Request) {
  return withAdminApi(request, "api.admin.backups.download", async () => {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key");
    const mode = searchParams.get("mode");

    // Portable live export of all content & data
    if (mode === "export" || !key) {
      const { payload } = await collectBackupPayload();
      const body = JSON.stringify(payload, null, 2);
      const stamp = new Date().toISOString().slice(0, 10);
      return new NextResponse(body, {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="akmal-archive-export-${stamp}.json"`,
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    const file = await getObject(key, "backup");
    if (!file) {
      return jsonError("Backup file not found.", 404);
    }
    const safeName = key.split("/").pop() || "backup.json";
    return new NextResponse(new Uint8Array(file.body), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${safeName}"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  });
}
