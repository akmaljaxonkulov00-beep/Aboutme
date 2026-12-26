import type { Metadata } from "next";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/privacy", title: messages.legal.privacyTitle, description: messages.legal.privacyTitle });
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);

  const content: Record<Locale, string[]> = {
    uz: [
      "Ushbu sayt Akmal Jaxonkulovning shaxsiy raqamli arxividir. Saytni ko‘rish va materiallarni o‘qish uchun ro‘yxatdan o‘tish yoki shaxsiy ma’lumot kiritish talab qilinmaydi.",
      "Birinchi kirishda chiqadigan ism va familiya oynasi ixtiyoriydir. Kiritilgan ism-familiya faqat sayt egasining shaxsiy administrator panelida ko‘rinadi, ommaviy sahifalarda chiqarilmaydi va hech qanday boshqaruv huquqini bermaydi.",
      "Mehmonlar kitobida izoh qoldirishni istagan foydalanuvchilar Google OAuth orqali tasdiqlanadi. Bu faqat haqiqiy foydalanuvchini tanish va spamni kamaytirish uchun ishlatiladi.",
      "Google akkauntingizning email manzili va identifikatori faqat server ma’lumotlar bazasida xavfsiz saqlanadi hamda hech qachon ommaviy sahifalarda ko‘rsatilmaydi. Mehmonlar uchun alohida profil yoki shaxsiy kabinet yaratilmaydi.",
      "Saytda anonimlashtirilgan tashrif statistikasi yuritiladi. IP manzillar ochiq holda saqlanmaydi va uchinchi tomon reklama tarmoqlariga sotilmaydi.",
      "Izohingizni yoki kiritilgan ismingizni o‘chirishni so‘rash uchun Aloqa sahifasi orqali sayt egasiga murojaat qilishingiz mumkin.",
    ],
    ru: [
      "Этот сайт является личным цифровым архивом Акмала Джахонкулова. Для чтения материалов регистрация не требуется.",
      "Окно ввода имени и фамилии при первом визите является добровольным. Эти данные видны только владельцу сайта в закрытой панели администратора, не публикуются и не предоставляют никаких прав доступа.",
      "Авторизация через Google OAuth используется исключительно для отправки записей в Гостевую книгу и защиты от спама.",
      "Email и идентификатор Google хранятся только на сервере и никогда не отображаются публично. Профили гостей не создаются.",
      "Аналитика посещений обезличена: IP-адреса не сохраняются в открытом виде и не передаются рекламным сетям.",
      "Для удаления вашей записи свяжитесь с владельцем сайта через раздел Контакты.",
    ],
    en: [
      "This site is the personal digital archive of Akmal Jaxonkulov. No registration is required to browse or read published works.",
      "The first-visit name and surname prompt is completely optional. Submitted names are visible only to the site owner inside the private admin panel, are never displayed publicly, and grant no privileges.",
      "Google OAuth verification is used solely when you choose to leave an entry in the Guestbook, to help prevent spam.",
      "Your Google account identifier and email address are stored privately on the server and are never published. No guest profiles or public user pages are created.",
      "Privacy-respecting visit statistics use hashed daily identifiers. Raw IP addresses are never stored or sold to third parties.",
      "To request deletion of a guestbook entry or submitted name, please contact the site owner via the Contact page.",
    ],
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <PageViewTracker path={`/${locale}/privacy`} locale={locale} />
      <SectionHeader eyebrow={messages.footer.legal} title={messages.legal.privacyTitle} />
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
