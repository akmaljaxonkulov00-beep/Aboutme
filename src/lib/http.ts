import { NextResponse } from "next/server";
import { requireAdmin, type SessionInfo } from "@/lib/auth";
import { getClientIp, hashIp, logError, verifySameOrigin } from "@/lib/security";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { ok: false, error: message, ...(details ? { details } : {}) },
    { status }
  );
}

export async function withAdminApi(
  request: Request,
  source: string,
  handler: (ctx: { admin: SessionInfo; ipHash: string }) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    if (request.method !== "GET" && request.method !== "HEAD") {
      if (!verifySameOrigin(request)) {
        return jsonError("Cross-origin request rejected (CSRF protection).", 403);
      }
    }
    const admin = await requireAdmin();
    const ipHash = hashIp(getClientIp(request.headers));
    return await handler({ admin, ipHash });
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN_ADMIN_ONLY") {
      return jsonError("Unauthorized: administrator access required.", 403);
    }
    const msg = err instanceof Error ? err.message : "Internal server error";
    await logError({
      source,
      message: msg,
      stack: err instanceof Error ? err.stack : undefined,
    });
    return jsonError(msg, 500);
  }
}

export function parsePublishDates(input: {
  status: "draft" | "ready" | "published" | "scheduled";
  publishedAt?: string | null;
  scheduledAt?: string | null;
}) {
  const now = new Date();
  let publishedAt: Date | null = null;
  let scheduledAt: Date | null = null;

  if (input.publishedAt) {
    const d = new Date(input.publishedAt);
    if (!Number.isNaN(d.getTime())) publishedAt = d;
  }
  if (input.scheduledAt) {
    const d = new Date(input.scheduledAt);
    if (!Number.isNaN(d.getTime())) scheduledAt = d;
  }

  if (input.status === "published" && !publishedAt) {
    publishedAt = now;
  }
  if (input.status === "scheduled" && scheduledAt && !publishedAt) {
    publishedAt = scheduledAt;
  }

  return { publishedAt, scheduledAt };
}
