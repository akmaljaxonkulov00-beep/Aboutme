import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getEnv } from "@/lib/env";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VisitorWelcomeModal } from "@/components/VisitorWelcomeModal";
import { isValidLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getAllSettings } from "@/lib/settings";
import { getTotalPublicViews } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const messages = getMessages(locale);
  const [settings, totalViews, cookieStore, session] = await Promise.all([
    getAllSettings(),
    getTotalPublicViews(),
    cookies(),
    getSession(),
  ]);
  const env = getEnv();
  const visitorAck = cookieStore.get("aj_visitor_ack")?.value === "1";

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        locale={locale}
        messages={messages}
        ownerName={settings.general.ownerName}
        oauthConfigured={env.isGoogleOAuthConfigured}
        user={{
          authenticated: Boolean(session),
          role: session?.role ?? null,
          displayName: session?.displayName ?? null,
        }}
      />
      <main className="flex-1 pt-20 sm:pt-24">{children}</main>
      <Footer
        locale={locale}
        messages={messages}
        settings={settings}
        totalViews={totalViews}
      />
      <VisitorWelcomeModal
        locale={locale}
        ownerName={settings.general.ownerName}
        initiallyAcknowledged={visitorAck}
      />
    </div>
  );
}
