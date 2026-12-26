import type { Metadata } from "next";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/cookies", title: messages.legal.cookiesTitle, description: messages.legal.cookiesTitle });
}

export default async function CookiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);

  const content: Record<Locale, string[]> = {
    uz: [
      "Ushbu sayt reklama yoki kuzatuv cookie-fayllaridan foydalanmaydi.",
      "Faqat zarur texnik sessiya cookie-fayli (`aj_session`) Google orqali Mehmonlar kitobiga yoki administrator paneliga kirgan foydalanuvchining xavfsiz sessiyasini saqlash uchun ishlatiladi. U HttpOnly va SameSite=Lax himoyasiga ega.",
      "Sahifa ko‘rishlari statistikasi umumiy natijalarni (masalan, eng ko‘p o‘qilgan maqolalar) aniqlash uchun yuritiladi. Taxminiy mamlakat ma’lumotlari faqat hosting sarlavhalaridan olinadi va ochiq IP manzillar saqlanmaydi.",
    ],
    ru: [
      "Сайт не использует рекламные или отслеживающие cookies.",
      "Единственный технический cookie (`aj_session`) применяется для защищённой сессии после входа через Google (Гостевая книга или панель администратора). Используются флаги HttpOnly и SameSite=Lax.",
      "Аналитика просмотров ведётся обобщённо; исходные IP-адреса не сохраняются и не публикуются.",
    ],
    en: [
      "This website does not use advertising or cross-site tracking cookies.",
      "A single essential session cookie (`aj_session`) is set only when you verify with Google for the Guestbook or sign in to the Admin panel. It is protected with HttpOnly and SameSite=Lax flags.",
      "Analytics track aggregate reading statistics without storing raw IP addresses.",
    ],
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <PageViewTracker path={`/${locale}/cookies`} locale={locale} />
      <SectionHeader eyebrow={messages.footer.legal} title={messages.legal.cookiesTitle} />
      <div className="luxury-card rounded-3xl p-7 sm:p-10 space-y-5 prose-gold">
        {content[locale].map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className="text-xs text-[#888378] border-t border-white/[0.08] pt-4 italic">
          {messages.legal.editableNotice}
        </p>
      </div>
    </div>
  );
}
