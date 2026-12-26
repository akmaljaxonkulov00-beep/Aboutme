import crypto from "crypto";
import sanitizeHtml from "sanitize-html";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { auditLogs, errorLogs, rateLimits } from "@/db/schema";
import { getEnv } from "@/lib/env";

export function generateId(prefix = "id"): string {
  return `${prefix}_${crypto.randomBytes(10).toString("hex")}`;
}

export function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

export function hashIp(ip: string | null | undefined): string {
  const env = getEnv();
  const daySalt = new Date().toISOString().slice(0, 10);
  const raw = `${ip || "unknown"}:${env.sessionSecret.slice(0, 16)}:${daySalt}`;
  return sha256(raw).slice(0, 24);
}

export function getClientIp(headers: Headers): string {
  const env = getEnv();
  if (env.trustProxyHeaders) {
    const forwarded = headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    const realIp = headers.get("x-real-ip");
    if (realIp) return realIp.trim();
    const cfIp = headers.get("cf-connecting-ip");
    if (cfIp) return cfIp.trim();
  }
  return "127.0.0.1";
}

export function getCountryCode(headers: Headers): string | null {
  const candidates = [
    headers.get("cf-ipcountry"),
    headers.get("x-vercel-ip-country"),
    headers.get("x-country-code"),
  ];
  for (const raw of candidates) {
    const val = (raw || "").trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(val) && val !== "XX" && val !== "T1") {
      return val;
    }
  }
  return null;
}

const BOT_PATTERN =
  /bot|crawler|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|headless|lighthouse|uptime|curl|wget|python-requests|go-http-client|axios/i;

export function isLikelyBot(userAgent: string | null | undefined): boolean {
  if (!userAgent || userAgent.trim().length < 8) return true;
  return BOT_PATTERN.test(userAgent);
}

export function slugify(input: string): string {
  const map: Record<string, string> = {
    "o‘": "o",
    "o'": "o",
    "g‘": "g",
    "g'": "g",
    а: "a",
    б: "b",
    в: "v",
    г: "g",
    д: "d",
    е: "e",
    ё: "yo",
    ж: "j",
    з: "z",
    и: "i",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "x",
    ц: "ts",
    ч: "ch",
    ш: "sh",
    щ: "shch",
    ъ: "",
    ы: "y",
    ь: "",
    э: "e",
    ю: "yu",
    я: "ya",
    ў: "o",
    қ: "q",
    ғ: "g",
    ҳ: "h",
  };
  let s = input.toLowerCase().trim();
  for (const [k, v] of Object.entries(map)) {
    s = s.replaceAll(k, v);
  }
  s = s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return s || `item-${crypto.randomBytes(4).toString("hex")}`;
}

export function sanitizeRichHtml(dirty: string | null | undefined): string {
  if (!dirty) return "";
  return sanitizeHtml(dirty, {
    allowedTags: [
      "p",
      "br",
      "h2",
      "h3",
      "h4",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "blockquote",
      "ul",
      "ol",
      "li",
      "a",
      "img",
      "hr",
      "code",
      "pre",
      "span",
      "figure",
      "figcaption",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      span: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https", "data"],
    },
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer nofollow",
        target: "_blank",
      }),
      img: sanitizeHtml.simpleTransform("img", {
        loading: "lazy",
      }),
    },
  });
}

export function sanitizePlainText(input: string | null | undefined, maxLen = 5000): string {
  if (!input) return "";
  return sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} })
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLen);
}

export function isSafeUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}

export function sanitizeHref(url: string | null | undefined): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!isSafeUrl(trimmed)) return "";
  return trimmed;
}

export function estimateReadingTimeMinutes(htmlOrText: string | null | undefined): number {
  if (!htmlOrText) return 1;
  const text = sanitizePlainText(htmlOrText, 200000);
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Same-origin navigations or server-to-server calls without Origin
  const env = getEnv();
  try {
    const reqUrl = new URL(request.url);
    const originUrl = new URL(origin);
    const siteUrl = new URL(env.siteUrl);
    return (
      originUrl.origin === reqUrl.origin ||
      originUrl.origin === siteUrl.origin ||
      (!env.isProd &&
        (originUrl.hostname === "localhost" || originUrl.hostname === "127.0.0.1"))
    );
  } catch {
    return false;
  }
}

export async function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs: number
): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
  const db = await getDb();
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);

  const existing = await db
    .select()
    .from(rateLimits)
    .where(eq(rateLimits.key, bucketKey))
    .limit(1);

  if (existing.length === 0 || existing[0].resetAt <= now) {
    await db
      .insert(rateLimits)
      .values({ key: bucketKey, count: 1, resetAt })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: { count: 1, resetAt },
      });
    return { allowed: true, remaining: Math.max(0, maxRequests - 1), resetAt };
  }

  const row = existing[0];
  if (row.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: row.resetAt };
  }

  await db
    .update(rateLimits)
    .set({ count: sql`${rateLimits.count} + 1` })
    .where(eq(rateLimits.key, bucketKey));

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - row.count - 1),
    resetAt: row.resetAt,
  };
}

export async function logAudit(params: {
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  ipHash?: string | null;
}): Promise<void> {
  try {
    const db = await getDb();
    await db.insert(auditLogs).values({
      id: generateId("aud"),
      actorEmail: params.actorEmail,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? null,
      details: params.details ?? {},
      ipHash: params.ipHash ?? null,
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}

export async function logError(params: {
  source: string;
  message: string;
  level?: "error" | "warn";
  stack?: string;
  context?: Record<string, unknown>;
}): Promise<void> {
  try {
    const db = await getDb();
    await db.insert(errorLogs).values({
      id: generateId("err"),
      level: params.level ?? "error",
      source: params.source,
      message: params.message.slice(0, 2000),
      stack: params.stack?.slice(0, 4000) ?? null,
      context: params.context ?? {},
    });
  } catch (err) {
    console.error("Failed to write error log:", err);
  }
}
