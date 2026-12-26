import { NextResponse } from "next/server";
import { getObject, sanitizeStorageKey } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key } = await context.params;
  if (!key || key.length === 0) {
    return new NextResponse("Not found", { status: 404 });
  }

  let safeKey: string;
  try {
    safeKey = sanitizeStorageKey(key.join("/"));
  } catch {
    return new NextResponse("Bad request", { status: 400 });
  }

  // Block any attempt to read backup archive keys via public media route
  if (safeKey.startsWith("backups/")) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const obj = await getObject(safeKey, "media");
  if (!obj) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(new Uint8Array(obj.body), {
    status: 200,
    headers: {
      "Content-Type": obj.contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": obj.contentType === "application/pdf" ? "inline" : "inline",
    },
  });
}
