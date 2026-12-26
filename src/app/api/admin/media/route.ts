import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { mediaAssets } from "@/db/schema";
import { jsonError, jsonOk, withAdminApi } from "@/lib/http";
import { generateId, logAudit, sanitizePlainText } from "@/lib/security";
import {
  buildMediaKey,
  putObject,
  validateAndPrepareUpload,
} from "@/lib/storage";

export async function GET(request: Request) {
  return withAdminApi(request, "api.admin.media.list", async () => {
    const db = await getDb();
    const rows = await db
      .select()
      .from(mediaAssets)
      .orderBy(desc(mediaAssets.createdAt))
      .limit(200);
    return jsonOk(rows);
  });
}

export async function POST(request: Request) {
  return withAdminApi(request, "api.admin.media.upload", async ({ admin, ipHash }) => {
    const formData = await request.formData();
    const file = formData.get("file");
    const altText = sanitizePlainText(String(formData.get("altText") || ""), 300);
    const folderRaw = String(formData.get("folder") || "media").replace(/[^a-z0-9_-]/gi, "");
    const folder = folderRaw || "media";

    if (!(file instanceof File)) {
      return jsonError("No file provided.", 400);
    }

    const arrayBuf = await file.arrayBuffer();
    const rawBuffer = Buffer.from(arrayBuf);

    let prepared;
    try {
      prepared = await validateAndPrepareUpload({
        originalName: file.name,
        buffer: rawBuffer,
        claimedMime: file.type,
      });
    } catch (err) {
      return jsonError(err instanceof Error ? err.message : "Invalid file upload.", 400);
    }

    const storageKey = buildMediaKey(folder, prepared.ext);
    const stored = await putObject({
      key: storageKey,
      body: prepared.buffer,
      contentType: prepared.mimeType,
      area: "media",
    });

    const db = await getDb();
    const [asset] = await db
      .insert(mediaAssets)
      .values({
        id: generateId("med"),
        storageKey: stored.key,
        storageMode: stored.storageMode,
        url: stored.url,
        originalName: sanitizePlainText(file.name, 200),
        mimeType: prepared.mimeType,
        sizeBytes: prepared.buffer.length,
        width: prepared.width,
        height: prepared.height,
        kind: prepared.kind,
        altText: altText || null,
        uploadedByEmail: admin.emailPrivate,
      })
      .returning();

    await logAudit({
      actorEmail: admin.emailPrivate,
      action: "UPLOAD_MEDIA",
      entityType: "media",
      entityId: asset.id,
      details: { key: stored.key, sizeBytes: asset.sizeBytes, mimeType: asset.mimeType },
      ipHash,
    });

    return jsonOk(asset, 201);
  });
}
