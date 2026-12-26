import type { Metadata } from "next";
import { PageViewTracker } from "@/components/PageViewTracker";
import { SectionHeader } from "@/components/SectionHeader";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);
  return buildPageMetadata({ locale, path: "/terms", title: messages.legal.termsTitle, description: messages.legal.termsTitle });
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale: Locale = normalizeLocale((await params).locale);
  const messages = getMessages(locale);

  const content: Record<Locale, string[]> = {
    uz: [
      "Ushbu saytdagi barcha mualliflik matnlari, maqolalar, she’rlar, fotosuratlar va boshqa materiallar Akmal Jaxonkulovga tegishli (agar alohida manba ko‘rsatilmagan bo‘lsa).",
      "Materiallardan manba va muallifni ko‘rsatgan holda havola berish orqali ulashish mumkin. Muallifning ruxsatisiz tijorat maqsadida qayta nashr etish taqiqlanadi.",
      "Mehmonlar kitobida haqoratomuz, spam yoki qonunga zid izohlar qoldirish taqiqlanadi. Administrator har qanday izohni tasdiqlash, rad etish yoki o‘chirish huquqini o‘zida saqlab qoladi.",
    ],
    ru: [
      "Все авторские статьи, стихи, фотографии и материалы на этом сайте принадлежат Акмалу Джахонкулову, если не указан иной источник.",
      "Делиться ссылками на материалы разрешается с указанием автора. Коммерческое копирование без согласия владельца запрещено.",
      "В Гостевой книге запрещены спам и оскорбительные сообщения. Администратор вправе отклонять или удалять любые записи.",
    ],
    en: [
      "All original articles, poetry, photographs, and materials on this website belong to Akmal Jaxonkulov unless attributed otherwise.",
      "Sharing links with proper attribution is welcome. Commercial republication without permission is prohibited.",
      "Spam, abuse, or unlawful content is prohibited in the Guestbook. The administrator reserves the right to moderate or remove any entry.",
    ],
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <PageViewTracker path={`/${locale}/terms`} locale={locale} />
      <SectionHeader eyebrow={messages.footer.legal} title={messages.legal.termsTitle} />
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
