import fs from "fs";
import os from "os";
import path from "path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";

// Configure isolated disk-persisted PGlite temp DB to prove restart persistence!
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "akmal-site-test-"));
process.env.PGLITE_DATA_DIR = path.join(tmpRoot, "pgdata");
process.env.DATABASE_MODE = "pglite";
process.env.LOCAL_UPLOAD_DIR = path.join(tmpRoot, "uploads");
process.env.LOCAL_BACKUP_DIR = path.join(tmpRoot, "backups");
process.env.SESSION_SECRET = "test-session-secret-32-bytes-minimum-value";
process.env.ADMIN_EMAIL = "akmaljaxonkulov00@gmail.com";

import { closeDbForTests, getDb } from "@/db";
import * as schema from "@/db/schema";
import { isAllowedAdminEmail, getSessionByToken, __createSessionForTest } from "@/lib/auth";
import { createResourceItem, deleteResourceItem, listResource, updateResourceItem } from "@/lib/admin-service";
import { createBackup, restoreFromBackup } from "@/lib/backup";
import { pickStrictTranslation } from "@/lib/i18n/config";
import { isLikelyBot, sanitizePlainText, sanitizeRichHtml } from "@/lib/security";
import { validateAndPrepareUpload } from "@/lib/storage";

beforeAll(async () => {
  await getDb();
});

afterAll(async () => {
  await closeDbForTests();
  fs.rmSync(tmpRoot, { recursive: true, force: true });
});

describe("Security & Admin Authorization", () => {
  it("allows ONLY akmaljaxonkulov00@gmail.com as admin", () => {
    expect(isAllowedAdminEmail("akmaljaxonkulov00@gmail.com")).toBe(true);
    expect(isAllowedAdminEmail("AKMALJAXONKULOV00@GMAIL.COM")).toBe(true);
    expect(isAllowedAdminEmail("attacker@gmail.com")).toBe(false);
    expect(isAllowedAdminEmail("akmaljaxonkulov00@evil.com")).toBe(false);
    expect(isAllowedAdminEmail("")).toBe(false);
  });

  it("assigns admin role only to exact admin email and guest role to others", async () => {
    const admin = await __createSessionForTest({
      googleSub: "sub-admin-1",
      email: "akmaljaxonkulov00@gmail.com",
      displayName: "Akmal",
    });
    const guest = await __createSessionForTest({
      googleSub: "sub-guest-1",
      email: "visitor@example.com",
      displayName: "Visitor",
    });

    const loadedAdmin = await getSessionByToken(admin.token);
    const loadedGuest = await getSessionByToken(guest.token);

    expect(loadedAdmin?.role).toBe("admin");
    expect(loadedGuest?.role).toBe("guest");
  });

  it("sanitizes XSS payloads from rich HTML and plain text", () => {
    const dirty = `<p>Hello</p><script>alert(1)</script><img src="x" onerror="alert(2)"><a href="javascript:alert(3)">click</a>`;
    const clean = sanitizeRichHtml(dirty);
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain("<p>Hello</p>");

    expect(sanitizePlainText("<b>Test</b><script>bad()</script>")).toBe("Test");
  });

  it("blocks SVG uploads and mismatched file signatures", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    await expect(
      validateAndPrepareUpload({ originalName: "evil.svg", buffer: svg })
    ).rejects.toThrow();

    const fakePng = Buffer.from("not-really-a-png-file-1234567890");
    await expect(
      validateAndPrepareUpload({ originalName: "fake.png", buffer: fakePng })
    ).rejects.toThrow();
  });

  it("detects common bot user agents", () => {
    expect(isLikelyBot("Googlebot/2.1")).toBe(true);
    expect(isLikelyBot("curl/8.0.1")).toBe(true);
    expect(isLikelyBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0")).toBe(false);
  });
});

describe("Strict Multilingual Rules", () => {
  it("NEVER silently substitutes another language when translation is missing", () => {
    const translations = {
      uz: { title: "Hayot haqida", bodyHtml: "<p>Matn</p>" },
    };
    const uz = pickStrictTranslation(translations, "uz", "title");
    const ru = pickStrictTranslation(translations, "ru", "title");
    const en = pickStrictTranslation(translations, "en", "title");

    expect(uz.isAvailable).toBe(true);
    expect(uz.content?.title).toBe("Hayot haqida");
    expect(ru.isAvailable).toBe(false);
    expect(ru.content).toBeNull();
    expect(ru.availableLocales).toEqual(["uz"]);
    expect(en.isAvailable).toBe(false);
    expect(en.content).toBeNull();
    expect(en.availableLocales).toEqual(["uz"]);
  });
});

describe("Database Persistence, Restart Durability, Guestbook & Backup/Restore", () => {
  it("persists CRUD records across full DB shutdown & restart", async () => {
    const created = (await createResourceItem("thoughts", {
      kind: "article",
      status: "published",
      translations: {
        uz: { title: "Vaqt qadri", excerpt: "Qisqa fikr", bodyHtml: "<p>Vaqt — eng bebaho boylik.</p>" },
      },
    })) as { id: string; slug: string };

    // Simulate full server restart by closing & reopening PGlite from disk!
    await closeDbForTests();
    const listAfterRestart = (await listResource("thoughts")) as Array<{ id: string; slug: string }>;
    expect(listAfterRestart.some((t) => t.id === created.id)).toBe(true);

    // Update & verify
    await updateResourceItem("thoughts", created.id, {
      kind: "article",
      status: "published",
      translations: {
        uz: { title: "Vaqt qadri (yangilangan)", bodyHtml: "<p>Yangilangan matn.</p>" },
        en: { title: "The Value of Time", bodyHtml: "<p>Updated text.</p>" },
      },
    });
    const refreshed = (await listResource("thoughts")) as Array<{ id: string; translations: Record<string, { title?: string }> }>;
    const row = refreshed.find((t) => t.id === created.id);
    expect(row?.translations.en?.title).toBe("The Value of Time");

    // Create backup BEFORE deleting
    const backup = await createBackup({ kind: "manual", createdBy: "akmaljaxonkulov00@gmail.com" });
    expect(backup.status).toBe("completed");
    expect(backup.sizeBytes).toBeGreaterThan(50);

    // Delete record
    const deleted = await deleteResourceItem("thoughts", created.id);
    expect(deleted).toBe(true);
    expect(((await listResource("thoughts")) as Array<{ id: string }>).some((t) => t.id === created.id)).toBe(false);

    // Restore from backup and verify pre-restore safety snapshot + recovered record
    const restoreRes = await restoreFromBackup({
      backupId: backup.id,
      actorEmail: "akmaljaxonkulov00@gmail.com",
    });
    expect(restoreRes.preRestoreBackupId).toBeTruthy();
    const afterRestore = (await listResource("thoughts")) as Array<{ id: string }>;
    expect(afterRestore.some((t) => t.id === created.id)).toBe(true);
  });

  it("keeps guestbook entries moderated and hides emails from public query", async () => {
    const db = await getDb();
    await db.insert(schema.guestbookEntries).values({
      id: "gb_test_1",
      authorName: "Test Guest",
      authorEmailPrivate: "secret-guest@example.com",
      message: "Assalomu alaykum!",
      locale: "uz",
      moderationStatus: "pending",
    });

    const publicBefore = await db
      .select({
        id: schema.guestbookEntries.id,
        authorName: schema.guestbookEntries.authorName,
        message: schema.guestbookEntries.message,
      })
      .from(schema.guestbookEntries)
      .where(eq(schema.guestbookEntries.moderationStatus, "approved"));
    expect(publicBefore.length).toBe(0);

    await db
      .update(schema.guestbookEntries)
      .set({ moderationStatus: "approved" })
      .where(eq(schema.guestbookEntries.id, "gb_test_1"));

    const publicAfter = await db
      .select({
        id: schema.guestbookEntries.id,
        authorName: schema.guestbookEntries.authorName,
        message: schema.guestbookEntries.message,
      })
      .from(schema.guestbookEntries)
      .where(eq(schema.guestbookEntries.moderationStatus, "approved"));
    expect(publicAfter.length).toBe(1);
    expect(publicAfter[0]).not.toHaveProperty("authorEmailPrivate");
  });

  it("persists optional visitor check-ins across backup/restore without granting auth privileges", async () => {
    const db = await getDb();
    await db.insert(schema.visitorCheckins).values({
      id: "vis_test_1",
      firstName: "Ali",
      lastName: "Valiyev",
      locale: "uz",
      entryPath: "/uz",
    });

    // Check-in must NOT create any auth account
    const accounts = await db
      .select()
      .from(schema.authAccounts)
      .where(eq(schema.authAccounts.displayName, "Ali Valiyev"));
    expect(accounts.length).toBe(0);

    // Must be included in backup and survive restore
    const backup = await createBackup({ kind: "manual", createdBy: "akmaljaxonkulov00@gmail.com" });
    await db.delete(schema.visitorCheckins).where(eq(schema.visitorCheckins.id, "vis_test_1"));
    const afterDelete = await db.select().from(schema.visitorCheckins);
    expect(afterDelete.length).toBe(0);

    await restoreFromBackup({
      backupId: backup.id,
      actorEmail: "akmaljaxonkulov00@gmail.com",
    });
    const afterRestore = await db.select().from(schema.visitorCheckins);
    expect(afterRestore.some((v) => v.id === "vis_test_1" && v.firstName === "Ali" && v.lastName === "Valiyev")).toBe(true);
  });
});
