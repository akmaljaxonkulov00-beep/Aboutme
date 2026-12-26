import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import sharp from "sharp";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getEnv } from "@/lib/env";
import type { MediaKind } from "@/db/schema";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_DOC_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_MEDIA_BYTES = 50 * 1024 * 1024; // 50 MB

export const ALLOWED_UPLOAD_EXTENSIONS: Record<string, { mime: string; kind: MediaKind }> = {
  ".jpg": { mime: "image/jpeg", kind: "image" },
  ".jpeg": { mime: "image/jpeg", kind: "image" },
  ".png": { mime: "image/png", kind: "image" },
  ".webp": { mime: "image/webp", kind: "image" },
  ".gif": { mime: "image/gif", kind: "image" },
  ".pdf": { mime: "application/pdf", kind: "document" },
  ".mp3": { mime: "audio/mpeg", kind: "audio" },
  ".m4a": { mime: "audio/mp4", kind: "audio" },
  ".ogg": { mime: "audio/ogg", kind: "audio" },
  ".wav": { mime: "audio/wav", kind: "audio" },
  ".mp4": { mime: "video/mp4", kind: "video" },
  ".webm": { mime: "video/webm", kind: "video" },
};

function matchesMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case ".png":
      return (
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47
      );
    case ".gif":
      return (
        buf[0] === 0x47 &&
        buf[1] === 0x49 &&
        buf[2] === 0x46 &&
        buf[3] === 0x38
      );
    case ".webp":
      return (
        buf.subarray(0, 4).toString("ascii") === "RIFF" &&
        buf.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case ".pdf":
      return buf.subarray(0, 5).toString("ascii") === "%PDF-";
    case ".mp3":
      return (
        buf.subarray(0, 3).toString("ascii") === "ID3" ||
        (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
      );
    case ".ogg":
      return buf.subarray(0, 4).toString("ascii") === "OggS";
    case ".wav":
      return (
        buf.subarray(0, 4).toString("ascii") === "RIFF" &&
        buf.subarray(8, 12).toString("ascii") === "WAVE"
      );
    case ".m4a":
    case ".mp4":
      return buf.subarray(4, 8).toString("ascii") === "ftyp";
    case ".webm":
      return (
        buf[0] === 0x1a &&
        buf[1] === 0x45 &&
        buf[2] === 0xdf &&
        buf[3] === 0xa3
      );
    default:
      return false;
  }
}

let cachedS3: S3Client | null = null;
function getS3Client(): S3Client {
  if (cachedS3) return cachedS3;
  const env = getEnv();
  cachedS3 = new S3Client({
    region: env.s3Config.region,
    endpoint: env.s3Config.endpoint,
    forcePathStyle: Boolean(env.s3Config.endpoint),
    credentials: {
      accessKeyId: env.s3Config.accessKeyId,
      secretAccessKey: env.s3Config.secretAccessKey,
    },
  });
  return cachedS3;
}

export function sanitizeStorageKey(key: string): string {
  const cleaned = key
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")
    .split("/")
    .filter((seg) => seg && seg !== "." && seg !== "..")
    .map((seg) => seg.replace(/[^a-zA-Z0-9._-]/g, "_"))
    .join("/");
  if (!cleaned) throw new Error("Invalid storage key");
  return cleaned;
}

export async function validateAndPrepareUpload(params: {
  originalName: string;
  buffer: Buffer;
  claimedMime?: string;
}): Promise<{
  buffer: Buffer;
  ext: string;
  mimeType: string;
  kind: MediaKind;
  width: number | null;
  height: number | null;
}> {
  const rawExt = path.extname(params.originalName || "").toLowerCase();
  // Explicitly reject SVG, HTML, JS, executables
  const meta = ALLOWED_UPLOAD_EXTENSIONS[rawExt];
  if (!meta) {
    throw new Error(
      `Unsupported file format (${rawExt || "unknown"}). Allowed: JPG, PNG, WebP, GIF, PDF, MP3, M4A, OGG, WAV, MP4, WebM.`
    );
  }

  const limit =
    meta.kind === "image"
      ? MAX_IMAGE_BYTES
      : meta.kind === "document"
        ? MAX_DOC_BYTES
        : MAX_MEDIA_BYTES;

  if (params.buffer.length === 0 || params.buffer.length > limit) {
    throw new Error(
      `File size exceeds allowed limit (${Math.round(limit / (1024 * 1024))} MB).`
    );
  }

  if (!matchesMagicBytes(params.buffer, rawExt)) {
    throw new Error("File content does not match its extension signature.");
  }

  let outBuffer = params.buffer;
  let outExt = rawExt;
  let outMime = meta.mime;
  let width: number | null = null;
  let height: number | null = null;

  // Optimize raster images (except GIF animations) into WebP with metadata stripped
  if (meta.kind === "image" && rawExt !== ".gif") {
    try {
      const pipeline = sharp(params.buffer, { failOn: "error" }).rotate();
      const metadata = await pipeline.metadata();
      const resized = pipeline.resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      });
      const webpBuffer = await resized.webp({ quality: 84 }).toBuffer();
      const outMeta = await sharp(webpBuffer).metadata();
      outBuffer = webpBuffer;
      outExt = ".webp";
      outMime = "image/webp";
      width = outMeta.width ?? metadata.width ?? null;
      height = outMeta.height ?? metadata.height ?? null;
    } catch {
      throw new Error("Invalid or corrupted image file.");
    }
  } else if (rawExt === ".gif") {
    try {
      const metadata = await sharp(params.buffer).metadata();
      width = metadata.width ?? null;
      height = metadata.height ?? null;
    } catch {
      throw new Error("Invalid GIF image.");
    }
  }

  return { buffer: outBuffer, ext: outExt, mimeType: outMime, kind: meta.kind, width, height };
}

export async function putObject(params: {
  key: string;
  body: Buffer;
  contentType: string;
  area?: "media" | "backup";
}): Promise<{ storageMode: "s3" | "local"; key: string; url: string }> {
  const env = getEnv();
  const safeKey = sanitizeStorageKey(params.key);

  if (env.storageMode === "s3") {
    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: env.s3Config.bucket,
        Key: safeKey,
        Body: params.body,
        ContentType: params.contentType,
        CacheControl:
          params.area === "backup"
            ? "private, no-store"
            : "public, max-age=31536000, immutable",
      })
    );
    const url =
      params.area === "backup"
        ? `/api/admin/backups/download?key=${encodeURIComponent(safeKey)}`
        : env.s3Config.publicBaseUrl
          ? `${env.s3Config.publicBaseUrl}/${safeKey}`
          : `/api/media/${safeKey}`;
    return { storageMode: "s3", key: safeKey, url };
  }

  // Persistent local storage directory (outside temp dirs)
  const baseDir = params.area === "backup" ? env.localBackupDir : env.localUploadDir;
  const targetPath = path.resolve(baseDir, safeKey);
  if (!targetPath.startsWith(path.resolve(baseDir))) {
    throw new Error("Invalid target storage path.");
  }
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, params.body);

  const url =
    params.area === "backup"
      ? `/api/admin/backups/download?key=${encodeURIComponent(safeKey)}`
      : `/api/media/${safeKey}`;
  return { storageMode: "local", key: safeKey, url };
}

export async function getObject(
  key: string,
  area: "media" | "backup" = "media"
): Promise<{ body: Buffer; contentType: string } | null> {
  const env = getEnv();
  const safeKey = sanitizeStorageKey(key);

  if (env.storageMode === "s3") {
    try {
      const client = getS3Client();
      const res = await client.send(
        new GetObjectCommand({ Bucket: env.s3Config.bucket, Key: safeKey })
      );
      if (!res.Body) return null;
      const bytes = await res.Body.transformToByteArray();
      return {
        body: Buffer.from(bytes),
        contentType: res.ContentType || guessContentType(safeKey),
      };
    } catch {
      return null;
    }
  }

  const baseDir = area === "backup" ? env.localBackupDir : env.localUploadDir;
  const targetPath = path.resolve(baseDir, safeKey);
  if (!targetPath.startsWith(path.resolve(baseDir))) return null;
  try {
    const body = await fs.readFile(targetPath);
    return { body, contentType: guessContentType(safeKey) };
  } catch {
    return null;
  }
}

export async function deleteObject(
  key: string,
  area: "media" | "backup" = "media"
): Promise<void> {
  const env = getEnv();
  const safeKey = sanitizeStorageKey(key);

  if (env.storageMode === "s3") {
    const client = getS3Client();
    await client.send(
      new DeleteObjectCommand({ Bucket: env.s3Config.bucket, Key: safeKey })
    );
    return;
  }

  const baseDir = area === "backup" ? env.localBackupDir : env.localUploadDir;
  const targetPath = path.resolve(baseDir, safeKey);
  if (!targetPath.startsWith(path.resolve(baseDir))) return;
  try {
    await fs.unlink(targetPath);
  } catch {
    // Ignore if already removed
  }
}

export function buildMediaKey(folder: string, ext: string): string {
  const datePart = new Date().toISOString().slice(0, 7); // YYYY-MM
  const rand = crypto.randomBytes(10).toString("hex");
  return sanitizeStorageKey(`${folder}/${datePart}/${rand}${ext}`);
}

export function guessContentType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".json") return "application/json";
  if (ext === ".sql") return "application/sql";
  return ALLOWED_UPLOAD_EXTENSIONS[ext]?.mime || "application/octet-stream";
}
