"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Award,
  BookOpen,
  DatabaseBackup,
  Eye,
  Feather,
  FileText,
  Loader2,
  MessageSquareHeart,
  Users,
} from "lucide-react";
import { ContentManager, type ResourceConfig } from "./ContentManager";
import { GuestbookManager } from "./GuestbookManager";
import { VisitorsManager } from "./VisitorsManager";
import { MediaManager } from "./MediaManager";
import { SettingsManager } from "./SettingsManager";
import { BackupsManager } from "./BackupsManager";
import { TranslationsMatrix } from "./TranslationsMatrix";
import { AnalyticsChart } from "./AnalyticsChart";

const RESOURCE_CONFIGS: Record<string, ResourceConfig> = {
  thoughts: {
    resource: "thoughts",
    title: "Maqolalar va falsafiy fikrlar",
    subtitle: "Uzun maqolalar yoki qisqa falsafiy fikrlar yarating va rejalashtiring.",
    hasSchedule: true,
    fields: [
      {
        name: "kind",
        label: "Format",
        type: "select",
        defaultValue: "article",
        options: [
          { value: "article", label: "Maqola" },
          { value: "short_thought", label: "Qisqa falsafiy fikr" },
        ],
      },
      { name: "slug", label: "URL slug (ixtiyoriy)", type: "text", placeholder: "avtomatik yaratiladi" },
      { name: "coverImageUrl", label: "Muqova rasmi", type: "image" },
      { name: "featured", label: "Bosh sahifada tanlangan", type: "checkbox" },
    ],
    localizedFields: [
      { name: "title", label: "Sarlavha", type: "text" },
      { name: "excerpt", label: "Qisqacha tavsif / qisqa fikr matni", type: "textarea" },
      { name: "bodyHtml", label: "To‘liq maqola", type: "richtext" },
      { name: "seoTitle", label: "SEO Title", type: "text" },
      { name: "seoDescription", label: "SEO Description", type: "textarea" },
    ],
  },
  creations: {
    resource: "creations",
    title: "She’rlarim va ijodim",
    subtitle: "She’rlar, hikoyalar, esselar va audio/video ijod namunalari.",
    hasSchedule: true,
    fields: [
      {
        name: "genre",
        label: "Janr",
        type: "select",
        defaultValue: "poem",
        options: [
          { value: "poem", label: "She’r" },
          { value: "story", label: "Hikoya" },
          { value: "essay", label: "Esse" },
          { value: "other", label: "Boshqa" },
        ],
      },
      { name: "writtenAt", label: "Yozilgan sana", type: "date" },
      { name: "slug", label: "URL slug (ixtiyoriy)", type: "text" },
      { name: "coverImageUrl", label: "Muqova rasmi", type: "image" },
      { name: "audioUrl", label: "Audio fayl URL (ixtiyoriy)", type: "image" },
      { name: "videoUrl", label: "Video fayl URL (ixtiyoriy)", type: "image" },
      { name: "featured", label: "Tanlangan", type: "checkbox" },
    ],
    localizedFields: [
      { name: "title", label: "Sarlavha", type: "text" },
      { name: "excerpt", label: "Qisqa kirish", type: "textarea" },
      { name: "bodyHtml", label: "To‘liq matn", type: "richtext" },
    ],
  },
  about: {
    resource: "about-entries",
    title: "Men haqimda — bosqichlar",
    subtitle: "Ta’lim muassasalari, hayot bosqichlari, loyihalar va kelajak yo‘nalishlari.",
    fields: [
      {
        name: "kind",
        label: "Bo‘lim turi",
        type: "select",
        defaultValue: "education",
        options: [
          { value: "education", label: "Ta’lim muassasasi" },
          { value: "milestone", label: "Hayot bosqichi" },
          { value: "project", label: "Ish / Loyiha" },
          { value: "direction", label: "Kelajak yo‘nalishi" },
        ],
      },
      { name: "periodLabel", label: "Davr (masalan: 2020–2024)", type: "text" },
      { name: "sortOrder", label: "Tartib raqami", type: "number", defaultValue: 0 },
    ],
    localizedFields: [
      { name: "title", label: "Nomi", type: "text" },
      { name: "organization", label: "Muassasa / Tashkilot", type: "text" },
      { name: "location", label: "Manzil / Shahar", type: "text" },
      { name: "description", label: "Tavsif", type: "textarea" },
    ],
  },
  interests: {
    resource: "interests",
    title: "Qiziqishlarim",
    subtitle: "Shaxsiy qiziqishlar kartochkalarini boshqarish.",
    fields: [
      { name: "slug", label: "URL slug (ixtiyoriy)", type: "text" },
      { name: "imageUrl", label: "Surat (ixtiyoriy)", type: "image" },
      { name: "sortOrder", label: "Tartib", type: "number", defaultValue: 0 },
    ],
    localizedFields: [
      { name: "title", label: "Qiziqish nomi", type: "text" },
      { name: "shortDescription", label: "Qisqacha tavsif", type: "textarea" },
      { name: "detailsHtml", label: "Batafsil ma’lumot", type: "richtext" },
    ],
  },
  achievements: {
    resource: "achievements",
    title: "Yutuqlarim",
    subtitle: "Sertifikatlar, diplomlar, mukofotlar va olimpiada natijalari.",
    fields: [
      {
        name: "kind",
        label: "Turi",
        type: "select",
        defaultValue: "certificate",
        options: [
          { value: "certificate", label: "Sertifikat" },
          { value: "diploma", label: "Diplom" },
          { value: "award", label: "Mukofot" },
          { value: "competition", label: "Tanlov" },
          { value: "olympiad", label: "Olimpiada" },
          { value: "project", label: "Loyiha" },
          { value: "other", label: "Boshqa" },
        ],
      },
      { name: "achievedAt", label: "Sana", type: "date" },
      { name: "issuer", label: "Bergan tashkilot", type: "text" },
      {
        name: "documentType",
        label: "Hujjat turi",
        type: "select",
        defaultValue: "image",
        options: [
          { value: "image", label: "Rasm" },
          { value: "pdf", label: "PDF hujjat" },
          { value: "link", label: "Tashqi havola" },
        ],
      },
      { name: "documentUrl", label: "Rasm / hujjat", type: "image" },
      { name: "featured", label: "Bosh sahifada ko‘rsatish", type: "checkbox" },
    ],
    localizedFields: [
      { name: "title", label: "Yutuq nomi", type: "text" },
      { name: "description", label: "Tavsif", type: "textarea" },
    ],
  },
  books: {
    resource: "books",
    title: "Mening kutubxonam",
    subtitle: "O‘qilgan, o‘qilayotgan va rejadagi kitoblarni boshqarish.",
    fields: [
      { name: "author", label: "Muallif *", type: "text", required: true },
      {
        name: "readingStatus",
        label: "O‘qish holati",
        type: "select",
        defaultValue: "planned",
        options: [
          { value: "read", label: "O‘qilgan" },
          { value: "reading", label: "O‘qilmoqda" },
          { value: "planned", label: "O‘qish rejasida" },
        ],
      },
      { name: "publishedYear", label: "Nashr yili", type: "text" },
      { name: "rating", label: "Baho (1–5)", type: "number" },
      { name: "coverImageUrl", label: "Kitob muqovasi", type: "image" },
      { name: "featured", label: "Bosh sahifada", type: "checkbox" },
    ],
    localizedFields: [
      { name: "title", label: "Kitob nomi", type: "text" },
      { name: "reviewHtml", label: "Sharh yoki xulosa (ixtiyoriy)", type: "richtext" },
    ],
  },
  principles: {
    resource: "principles",
    title: "Hayotiy tamoyillarim",
    subtitle: "Shaxsiy qoidalar va qadriyatlar.",
    fields: [
      { name: "principleDate", label: "Sana", type: "date" },
      { name: "imageUrl", label: "Ixtiyoriy rasm", type: "image" },
      { name: "sortOrder", label: "Tartib", type: "number", defaultValue: 0 },
    ],
    localizedFields: [
      { name: "title", label: "Sarlavha", type: "text" },
      { name: "shortThought", label: "Qisqacha fikr", type: "textarea" },
      { name: "explanationHtml", label: "Batafsil izoh", type: "richtext" },
    ],
  },
  goals: {
    resource: "goals",
    title: "Maqsadlarim",
    subtitle: "Shaxsiy, ta’lim, kasbiy, ijodiy, moliyaviy va uzoq muddatli maqsadlar.",
    fields: [
      {
        name: "category",
        label: "Kategoriya",
        type: "select",
        defaultValue: "personal",
        options: [
          { value: "personal", label: "Shaxsiy" },
          { value: "education", label: "Ta’lim" },
          { value: "career", label: "Kasbiy" },
          { value: "creative", label: "Ijodiy" },
          { value: "financial", label: "Moliyaviy" },
          { value: "long_term", label: "Uzoq muddatli" },
        ],
      },
      {
        name: "goalStatus",
        label: "Maqsad holati",
        type: "select",
        defaultValue: "planned",
        options: [
          { value: "planned", label: "Rejalashtirilgan" },
          { value: "in_progress", label: "Jarayonda" },
          { value: "completed", label: "Bajarilgan" },
        ],
      },
      { name: "startDate", label: "Boshlanish sanasi", type: "date" },
      { name: "targetDate", label: "Rejalashtirilgan muddat", type: "date" },
      { name: "sortOrder", label: "Tartib", type: "number", defaultValue: 0 },
    ],
    localizedFields: [
      { name: "title", label: "Maqsad nomi", type: "text" },
      { name: "description", label: "Tavsifi", type: "textarea" },
      { name: "outcomeNote", label: "Natija yoki izoh", type: "textarea" },
    ],
  },
  "annual-reviews": {
    resource: "annual-reviews",
    title: "Yillik sarhisob",
    subtitle: "Har bir yil uchun alohida sarhisob sahifasi.",
    hasSchedule: true,
    fields: [
      { name: "year", label: "Yil (masalan: 2026) *", type: "number", required: true, defaultValue: 2026 },
      { name: "coverImageUrl", label: "Muqova rasmi", type: "image" },
      { name: "galleryImageUrls", label: "Yil suratlari (har qatorga URL)", type: "stringlist" },
    ],
    localizedFields: [
      { name: "title", label: "Sarlavha", type: "text" },
      { name: "summary", label: "Umumiy xulosa", type: "textarea" },
      { name: "achievementsHtml", label: "Erishilgan natijalar", type: "richtext" },
      { name: "eventsHtml", label: "Muhim voqealar", type: "richtext" },
      { name: "lessonsHtml", label: "O‘rganilgan saboqlar", type: "richtext" },
      { name: "knowledgeHtml", label: "Yangi bilimlar", type: "richtext" },
      { name: "completedWorkHtml", label: "Amalga oshirilgan ishlar", type: "richtext" },
      { name: "challengesHtml", label: "Qiyinchiliklar", type: "richtext" },
      { name: "nextYearPlansHtml", label: "Kelgusi yil rejalari", type: "richtext" },
    ],
  },
  categories: {
    resource: "categories",
    title: "Kategoriyalar",
    subtitle: "Maqolalar, she’rlar, kitoblar va galereya kategoriyalari.",
    hasStatus: false,
    fields: [
      {
        name: "scope",
        label: "Qaysi bo‘lim uchun",
        type: "select",
        defaultValue: "thought",
        options: [
          { value: "thought", label: "Falsafiy fikrlar" },
          { value: "creation", label: "She’rlar va ijod" },
          { value: "book", label: "Kutubxona" },
          { value: "interest", label: "Qiziqishlar" },
          { value: "achievement", label: "Yutuqlar" },
          { value: "goal", label: "Maqsadlar" },
          { value: "gallery", label: "Fotogalereya" },
        ],
      },
      { name: "slug", label: "Slug (ixtiyoriy)", type: "text" },
      { name: "sortOrder", label: "Tartib", type: "number", defaultValue: 0 },
    ],
    localizedFields: [
      { name: "name", label: "Kategoriya nomi", type: "text" },
      { name: "description", label: "Tavsif", type: "textarea" },
    ],
  },
  albums: {
    resource: "albums",
    title: "Foto albomlar",
    subtitle: "Fotogalereya albomlarini boshqarish.",
    fields: [
      { name: "slug", label: "Slug", type: "text" },
      { name: "eventDate", label: "Sana", type: "date" },
      { name: "coverImageUrl", label: "Muqova", type: "image" },
      { name: "sortOrder", label: "Tartib", type: "number", defaultValue: 0 },
    ],
    localizedFields: [
      { name: "title", label: "Albom nomi", type: "text" },
      { name: "description", label: "Tavsif", type: "textarea" },
    ],
  },
  photos: {
    resource: "photos",
    title: "Fotogalereya suratlari",
    subtitle: "Surat yuklash va tavsif qo‘shish.",
    fields: [
      { name: "imageUrl", label: "Surat *", type: "image", required: true },
      { name: "takenAt", label: "Olingan sana", type: "date" },
      { name: "sortOrder", label: "Tartib", type: "number", defaultValue: 0 },
    ],
    localizedFields: [
      { name: "title", label: "Sarlavha", type: "text" },
      { name: "caption", label: "Izoh", type: "textarea" },
      { name: "alt", label: "Alt matn (SEO)", type: "text" },
    ],
  },
};

function DashboardOverview() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin/analytics", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setData(j.data);
      });
  }, []);

  if (!data) {
    return (
      <div className="p-12 text-center text-sm text-[#9c978c]">
        <Loader2 className="w-4 h-4 animate-spin inline mr-2 text-[#c9a24b]" /> Statistika yuklanmoqda...
      </div>
    );
  }

  const statCards = [
    { label: "Umumiy ko‘rishlar", value: data.views.total, icon: Eye },
    { label: "Taxminiy noyob tashrifchilar", value: data.views.uniqueEstimated, icon: Users },
    { label: "Maqola va fikrlar", value: data.counts.thoughts, icon: FileText },
    { label: "She’rlar va ijod", value: data.counts.creations, icon: Feather },
    { label: "Kitoblar", value: data.counts.books, icon: BookOpen },
    { label: "Yutuqlar", value: data.counts.achievements, icon: Award },
    { label: "Kutilayotgan izohlar", value: data.counts.pendingGuestbook, icon: MessageSquareHeart },
    { label: "Oxirgi backup", value: data.latestBackup ? data.latestBackup.status : "Yo‘q", icon: DatabaseBackup },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#f5f2eb]">Boshqaruv paneli</h1>
        <p className="text-sm text-[#9c978c] mt-1">
          Sayt statistikasi, so‘nggi yangilanishlar va tizim holati.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="luxury-card rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-[#c9a24b]">
                <Icon className="w-4 h-4" />
              </div>
              <p className="font-serif text-3xl text-[#f5f2eb]">{String(c.value)}</p>
              <p className="text-xs text-[#9c978c]">{c.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 luxury-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#f5f2eb]">So‘nggi 14 kunlik tashriflar</h2>
            <span className="text-xs text-[#c9a24b]">
              Bugun: {data.views.today} · Hafta: {data.views.week} · Oy: {data.views.month}
            </span>
          </div>
          <AnalyticsChart data={data.dailySeries} />
        </div>

        <div className="luxury-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl text-[#f5f2eb]">Eng ko‘p ko‘rilgan sahifalar</h2>
          <div className="space-y-2.5 text-xs">
            {data.topPages.length === 0 ? (
              <p className="text-[#888378]">Hozircha tashriflar qayd etilmagan.</p>
            ) : (
              data.topPages.map((p: { path: string; views: number }) => (
                <div key={p.path} className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                  <span className="text-[#d6d1c6] truncate font-mono">{p.path}</span>
                  <span className="text-[#e6cb85] font-semibold shrink-0">{p.views}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="luxury-card rounded-2xl p-6 space-y-3">
          <h2 className="font-serif text-xl text-[#f5f2eb]">Taxminiy mamlakatlar</h2>
          <div className="space-y-2 text-xs">
            {data.countries.length === 0 ? (
              <p className="text-[#888378]">Ma’lumot yo‘q.</p>
            ) : (
              data.countries.map((c: { countryCode: string; views: number }) => (
                <div key={c.countryCode} className="flex justify-between pb-1.5 border-b border-white/[0.05]">
                  <span>{c.countryCode}</span>
                  <span className="text-[#c9a24b]">{c.views}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="luxury-card rounded-2xl p-6 space-y-3">
          <h2 className="font-serif text-xl text-[#f5f2eb]">Oxirgi qo‘shilgan materiallar</h2>
          <div className="space-y-2 text-xs">
            {[...data.recentThoughts, ...data.recentCreations].slice(0, 6).map(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (item: any) => (
                <div key={item.id} className="flex justify-between gap-2 pb-1.5 border-b border-white/[0.05]">
                  <span className="truncate text-[#f0ece3]">
                    {item.translations?.uz?.title || item.translations?.ru?.title || item.translations?.en?.title || item.slug}
                  </span>
                  <span className="text-[#9c978c] shrink-0">{item.status}</span>
                </div>
              )
            )}
            {data.recentThoughts.length === 0 && data.recentCreations.length === 0 && (
              <p className="text-[#888378]">Hozircha maqola yoki she’r kiritilmagan.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminClientApp() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "dashboard";

  if (tab === "dashboard" || tab === "analytics") return <DashboardOverview />;
  if (tab === "guestbook") return <GuestbookManager />;
  if (tab === "visitors") return <VisitorsManager />;
  if (tab === "media") return <MediaManager />;
  if (tab === "settings") return <SettingsManager />;
  if (tab === "backups") return <BackupsManager />;
  if (tab === "translations") return <TranslationsMatrix />;
  if (tab === "gallery") {
    return (
      <div className="space-y-12">
        <ContentManager config={RESOURCE_CONFIGS.albums} />
        <div className="gold-divider" />
        <ContentManager config={RESOURCE_CONFIGS.photos} />
      </div>
    );
  }
  const cfg = RESOURCE_CONFIGS[tab];
  if (cfg) return <ContentManager config={cfg} />;
  return <DashboardOverview />;
}
