import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { analyticsEvents, creations, thoughts } from "@/db/schema";
import { jsonError, jsonOk } from "@/lib/http";
import {
  checkRateLimit,
  generateId,
  getClientIp,
  getCountryCode,
  hashIp,
  isLikelyBot,
  sha256,
} from "@/lib/security";
import { analyticsEventSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid payload", 400);
  }

  const parsed = analyticsEventSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid analytics event", 400);
  }

  const userAgent = request.headers.get("user-agent") || "";
  const isBot = isLikelyBot(userAgent);
  const ipHash = hashIp(getClientIp(request.headers));

  const rate = await checkRateLimit(`analytics:${ipHash}`, 60, 60 * 1000);
  if (!rate.allowed) {
    return jsonOk({ tracked: false, reason: "rate_limited" });
  }

  const visitorHash = sha256(`${ipHash}:${userAgent.slice(0, 80)}`).slice(0, 24);
  const countryCode = getCountryCode(request.headers);

  let referrerHost: string | null = null;
  if (parsed.data.referrer) {
    try {
      referrerHost = new URL(parsed.data.referrer).hostname.slice(0, 120);
    } catch {
      referrerHost = null;
    }
  }

  const db = await getDb();
  await db.insert(analyticsEvents).values({
    id: generateId("an"),
    path: parsed.data.path.slice(0, 300),
    contentType: parsed.data.contentType ?? null,
    contentId: parsed.data.contentId ?? null,
    locale: parsed.data.locale,
    visitorHash,
    countryCode,
    isBot,
    referrerHost,
  });

  // Increment real content view counters ONLY for non-bot traffic
  if (!isBot && parsed.data.contentId) {
    if (parsed.data.contentType === "thought") {
      await db
        .update(thoughts)
        .set({ viewCount: sql`${thoughts.viewCount} + 1` })
        .where(eq(thoughts.id, parsed.data.contentId));
    } else if (parsed.data.contentType === "creation") {
      await db
        .update(creations)
        .set({ viewCount: sql`${creations.viewCount} + 1` })
        .where(eq(creations.id, parsed.data.contentId));
    }
  }

  return jsonOk({ tracked: true });
}
