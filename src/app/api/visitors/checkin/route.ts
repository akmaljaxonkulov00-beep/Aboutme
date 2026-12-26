import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { visitorCheckins } from "@/db/schema";
import { getEnv } from "@/lib/env";
import { jsonError, jsonOk } from "@/lib/http";
import {
  checkRateLimit,
  generateId,
  getClientIp,
  getCountryCode,
  hashIp,
  isLikelyBot,
  sanitizePlainText,
  verifySameOrigin,
} from "@/lib/security";
import { visitorCheckinSchema } from "@/lib/validation";

const VISITOR_ACK_COOKIE = "aj_visitor_ack";

/**
 * Optional first-visit name introduction.
 * IMPORTANT: NEVER creates an auth account, NEVER sets aj_session,
 * and NEVER grants any admin or guestbook privileges!
 */
export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return jsonError("Cross-origin request rejected.", 403);
  }

  const userAgent = request.headers.get("user-agent") || "";
  if (isLikelyBot(userAgent)) {
    return jsonOk({ saved: false, skipped: "bot" });
  }

  const ipHash = hashIp(getClientIp(request.headers));
  const rate = await checkRateLimit(`visitor_checkin:${ipHash}`, 10, 10 * 60 * 1000);
  if (!rate.allowed) {
    return jsonError("Too many requests. Please try again later.", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON payload.", 400);
  }

  const parsed = visitorCheckinSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Please enter a valid first and last name.", 400);
  }

  // Honeypot anti-spam trap
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return jsonOk({ saved: true });
  }

  const firstName = sanitizePlainText(parsed.data.firstName, 80);
  const lastName = sanitizePlainText(parsed.data.lastName, 80);
  if (!firstName || !lastName) {
    return jsonError("Please enter both first name and last name.", 400);
  }

  const entryPathRaw = parsed.data.entryPath ? sanitizePlainText(parsed.data.entryPath, 300) : null;
  const entryPath = entryPathRaw && entryPathRaw.startsWith("/") ? entryPathRaw : null;

  const db = await getDb();
  const [created] = await db
    .insert(visitorCheckins)
    .values({
      id: generateId("vis"),
      firstName,
      lastName,
      locale: parsed.data.locale,
      entryPath,
      countryCode: getCountryCode(request.headers),
      ipHash,
    })
    .returning({
      id: visitorCheckins.id,
      firstName: visitorCheckins.firstName,
      lastName: visitorCheckins.lastName,
      createdAt: visitorCheckins.createdAt,
    });

  const env = getEnv();
  const res = NextResponse.json({ ok: true, data: { saved: true, id: created.id } }, { status: 201 });
  res.cookies.set(VISITOR_ACK_COOKIE, "1", {
    httpOnly: true,
    secure: env.isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 365 * 24 * 60 * 60,
  });
  return res;
}
