import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { guestbookEntries } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/http";
import {
  checkRateLimit,
  generateId,
  getClientIp,
  hashIp,
  sanitizePlainText,
  verifySameOrigin,
} from "@/lib/security";
import { guestbookSubmitSchema } from "@/lib/validation";

// Public GET: returns ONLY approved entries with NO emails and NO account IDs/profiles
export async function GET() {
  const db = await getDb();
  const rows = await db
    .select({
      id: guestbookEntries.id,
      authorName: guestbookEntries.authorName,
      message: guestbookEntries.message,
      locale: guestbookEntries.locale,
      createdAt: guestbookEntries.createdAt,
    })
    .from(guestbookEntries)
    .where(eq(guestbookEntries.moderationStatus, "approved"))
    .orderBy(desc(guestbookEntries.createdAt))
    .limit(100);

  return jsonOk(rows);
}

// POST: requires Google OAuth session, NO guest profile created, moderated as pending
export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return jsonError("Cross-origin request rejected.", 403);
  }

  const session = await getSession();
  if (!session) {
    return jsonError("Please verify with Google before posting a guestbook entry.", 401);
  }

  const ipHash = hashIp(getClientIp(request.headers));
  const rate = await checkRateLimit(`guestbook:${session.accountId}:${ipHash}`, 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return jsonError("Too many submissions. Please try again later.", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON payload.", 400);
  }

  const parsed = guestbookSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid message.", 400, parsed.error.flatten());
  }

  // Honeypot anti-spam trap
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return jsonOk({ status: "pending" }, 201);
  }

  const cleanMessage = sanitizePlainText(parsed.data.message, 2000);
  if (cleanMessage.length < 3) {
    return jsonError("Message is too short.", 400);
  }

  const cleanName = sanitizePlainText(
    parsed.data.displayName || session.displayName,
    80
  );

  const db = await getDb();
  const [inserted] = await db
    .insert(guestbookEntries)
    .values({
      id: generateId("gb"),
      accountId: session.accountId,
      authorName: cleanName || "Guest",
      authorEmailPrivate: session.emailPrivate,
      message: cleanMessage,
      locale: parsed.data.locale,
      moderationStatus: "pending",
      ipHash,
    })
    .returning({
      id: guestbookEntries.id,
      authorName: guestbookEntries.authorName,
      moderationStatus: guestbookEntries.moderationStatus,
      createdAt: guestbookEntries.createdAt,
    });

  return jsonOk(inserted, 201);
}
