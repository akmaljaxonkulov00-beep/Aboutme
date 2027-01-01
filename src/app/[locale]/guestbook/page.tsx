import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { GuestbookClient } from "@/components/GuestbookClient";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { getDb } from "@/db";
import { guestbookEntries } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { getEnv } from "@/lib/env";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/guestbook", title: messages.guestbook.title, description: messages.guestbook.subtitle });
}

export default async function GuestbookPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ authError?: string }>;
}) {
  const locale: Locale = normalizeLocale((await params).locale);
  const sp = await searchParams;
  const messages = getMessages(locale);
  const env = getEnv();
  const db = await getDb();

  const [session, entries] = await Promise.all([
    getSession(),
    db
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
      .limit(100),
  ]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <PageViewTracker path={`/${locale}/guestbook`} locale={locale} />
      <SectionHeader
        eyebrow={messages.nav.guestbook}
        title={messages.guestbook.title}
        subtitle={messages.guestbook.subtitle}
      />
      <GuestbookClient
        locale={locale}
        messages={messages}
        initialEntries={entries.map((e) => ({
          id: e.id,
          authorName: e.authorName,
          message: e.message,
          locale: e.locale,
          createdAt: e.createdAt.toISOString(),
        }))}
        initialAuth={{
          authenticated: Boolean(session),
          displayName: session?.displayName || null,
        }}
        oauthConfigured={env.isGoogleOAuthConfigured}
        devLoginAvailable={!env.isProd && !env.isGoogleOAuthConfigured}
        authError={sp.authError || null}
      />
    </div>
  );
}
