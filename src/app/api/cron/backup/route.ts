import { createBackup } from "@/lib/backup";
import { getEnv } from "@/lib/env";
import { jsonError, jsonOk } from "@/lib/http";

async function handleScheduledBackup(request: Request) {
  const env = getEnv();
  if (!env.cronSecret) {
    return jsonError("CRON_SECRET is not configured.", 503);
  }
  const auth = request.headers.get("authorization") || "";
  if (auth !== `Bearer ${env.cronSecret}`) {
    return jsonError("Unauthorized cron invocation.", 401);
  }

  try {
    const record = await createBackup({
      kind: "scheduled",
      createdBy: "cron-scheduler",
    });
    return jsonOk({ id: record.id, filename: record.filename, sizeBytes: record.sizeBytes });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : "Scheduled backup failed.", 500);
  }
}

export async function POST(request: Request) {
  return handleScheduledBackup(request);
}

export async function GET(request: Request) {
  return handleScheduledBackup(request);
}
