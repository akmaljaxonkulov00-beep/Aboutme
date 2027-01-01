import fs from "fs";
import path from "path";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import type { PgDatabase } from "drizzle-orm/pg-core";
import postgres from "postgres";
import { PGlite } from "@electric-sql/pglite";
import * as schema from "./schema";
import { getEnv } from "@/lib/env";
import { BOOTSTRAP_SQL } from "./bootstrap-sql";

// Unified DB type supporting both production PostgreSQL and disk-persisted PGlite
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AppDatabase = PgDatabase<any, typeof schema>;

declare global {
  // eslint-disable-next-line no-var
  var __akmalDbInstance: AppDatabase | undefined;
  // eslint-disable-next-line no-var
  var __akmalDbReady: Promise<AppDatabase> | undefined;
  // eslint-disable-next-line no-var
  var __akmalPgClient: ReturnType<typeof postgres> | undefined;
  // eslint-disable-next-line no-var
  var __akmalPgliteClient: PGlite | undefined;
  // eslint-disable-next-line no-var
  var __akmalDbMode: "postgres" | "pglite" | undefined;
}

export function getDatabaseMode(): "postgres" | "pglite" {
  return globalThis.__akmalDbMode ?? getEnv().databaseMode;
}

async function initDatabase(): Promise<AppDatabase> {
  const env = getEnv();

  if (env.databaseMode === "postgres") {
    if (!env.databaseUrl) {
      throw new Error(
        "DATABASE_MODE=postgres requires DATABASE_URL to be configured."
      );
    }
    const isLocalHost =
      env.databaseUrl.includes("localhost") ||
      env.databaseUrl.includes("127.0.0.1");
    // max_pipeline: 1 is REQUIRED for transaction poolers (e.g. Supabase :6543).
    // With pipelining enabled, concurrent queries on one connection hang forever.
    const client = postgres(env.databaseUrl, {
      max: 6,
      max_pipeline: 1,
      idle_timeout: 20,
      connect_timeout: 15,
      max_lifetime: 60 * 10,
      prepare: false,
      connection: { statement_timeout: 20000 },
      ...(isLocalHost ? {} : { ssl: "require" }),
    });
    const db = drizzlePostgres(client, { schema }) as unknown as AppDatabase;
    await client.unsafe(BOOTSTRAP_SQL);
    globalThis.__akmalPgClient = client;
    globalThis.__akmalDbInstance = db;
    globalThis.__akmalDbMode = "postgres";
    return db;
  }

  // Disk-persisted embedded PostgreSQL (PGlite) for local dev/testing
  // Never uses volatile in-memory storage unless explicitly requested by tests
  const useMemory = process.env.PGLITE_DATA_DIR === "memory://";
  let pglite: PGlite;
  if (useMemory) {
    pglite = new PGlite();
  } else {
    const dir = env.pgliteDataDir;
    fs.mkdirSync(path.dirname(dir), { recursive: true });
    fs.mkdirSync(dir, { recursive: true });
    pglite = new PGlite(dir);
  }
  await pglite.waitReady;
  await pglite.exec(BOOTSTRAP_SQL);

  const db = drizzlePglite(pglite, { schema }) as unknown as AppDatabase;
  globalThis.__akmalPgliteClient = pglite;
  globalThis.__akmalDbInstance = db;
  globalThis.__akmalDbMode = "pglite";
  return db;
}

export async function getDb(): Promise<AppDatabase> {
  if (globalThis.__akmalDbInstance) {
    return globalThis.__akmalDbInstance;
  }
  if (!globalThis.__akmalDbReady) {
    globalThis.__akmalDbReady = initDatabase().catch((err) => {
      globalThis.__akmalDbReady = undefined;
      throw err;
    });
  }
  return globalThis.__akmalDbReady;
}

export async function closeDbForTests(): Promise<void> {
  if (globalThis.__akmalPgliteClient) {
    await globalThis.__akmalPgliteClient.close();
    globalThis.__akmalPgliteClient = undefined;
  }
  if (globalThis.__akmalPgClient) {
    await globalThis.__akmalPgClient.end();
    globalThis.__akmalPgClient = undefined;
  }
  globalThis.__akmalDbInstance = undefined;
  globalThis.__akmalDbReady = undefined;
  globalThis.__akmalDbMode = undefined;
}

export async function checkDatabaseHealth(): Promise<{
  ok: boolean;
  mode: "postgres" | "pglite";
  latencyMs: number;
  error?: string;
}> {
  const start = Date.now();
  const mode = getDatabaseMode();
  try {
    const db = await getDb();
    await db.select({ key: schema.siteSettings.key }).from(schema.siteSettings).limit(1);
    return { ok: true, mode, latencyMs: Date.now() - start };
  } catch (err) {
    return {
      ok: false,
      mode,
      latencyMs: Date.now() - start,
      error: err instanceof Error ? err.message : "Database error",
    };
  }
}
