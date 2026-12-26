import path from "path";

export const DEFAULT_ADMIN_EMAIL = "akmaljaxonkulov00@gmail.com";

export function getEnv() {
  const isProd = process.env.NODE_ENV === "production";
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  const databaseUrl = (process.env.DATABASE_URL || "").trim();
  const explicitDbMode = (process.env.DATABASE_MODE || "").trim().toLowerCase();
  const databaseMode: "postgres" | "pglite" =
    explicitDbMode === "postgres"
      ? "postgres"
      : explicitDbMode === "pglite"
        ? "pglite"
        : databaseUrl.startsWith("postgres://") || databaseUrl.startsWith("postgresql://")
          ? "postgres"
          : "pglite";

  const pgliteDataDir = path.resolve(
    process.cwd(),
    process.env.PGLITE_DATA_DIR || "./data/pgdata"
  );

  const storageMode: "s3" | "local" =
    (process.env.STORAGE_MODE || "").trim().toLowerCase() === "s3" &&
    !!process.env.S3_BUCKET &&
    !!process.env.S3_ACCESS_KEY_ID &&
    !!process.env.S3_SECRET_ACCESS_KEY
      ? "s3"
      : "local";

  const localUploadDir = path.resolve(
    process.cwd(),
    process.env.LOCAL_UPLOAD_DIR || "./data/uploads"
  );
  const localBackupDir = path.resolve(
    process.cwd(),
    process.env.LOCAL_BACKUP_DIR || "./data/backups"
  );

  const adminEmail = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL)
    .trim()
    .toLowerCase();

  const googleClientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
  const googleClientSecret = (process.env.GOOGLE_CLIENT_SECRET || "").trim();
  const isGoogleOAuthConfigured = Boolean(googleClientId && googleClientSecret);

  const sessionSecret = (
    process.env.SESSION_SECRET ||
    (isProd ? "" : "dev-only-insecure-session-secret-replace-in-production-32bytes")
  ).trim();

  const cronSecret = (process.env.CRON_SECRET || "").trim();

  const s3Config = {
    endpoint: (process.env.S3_ENDPOINT || "").trim() || undefined,
    region: (process.env.S3_REGION || "auto").trim(),
    bucket: (process.env.S3_BUCKET || "").trim(),
    accessKeyId: (process.env.S3_ACCESS_KEY_ID || "").trim(),
    secretAccessKey: (process.env.S3_SECRET_ACCESS_KEY || "").trim(),
    publicBaseUrl: (process.env.S3_PUBLIC_BASE_URL || "").trim().replace(/\/+$/, ""),
    backupPrefix: (process.env.S3_BACKUP_PREFIX || "backups/").replace(/^\/+/, ""),
  };

  return {
    isProd,
    siteUrl,
    databaseUrl,
    databaseMode,
    pgliteDataDir,
    storageMode,
    localUploadDir,
    localBackupDir,
    adminEmail,
    googleClientId,
    googleClientSecret,
    isGoogleOAuthConfigured,
    sessionSecret,
    cronSecret,
    s3Config,
    trustProxyHeaders: process.env.TRUST_PROXY_HEADERS !== "false",
    cookieDomain: (process.env.COOKIE_DOMAIN || "").trim() || undefined,
  };
}
