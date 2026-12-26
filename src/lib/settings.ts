import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { siteSettings } from "@/db/schema";
import type { TranslationMap } from "@/lib/i18n/config";

export interface GeneralSettings {
  siteTitle: string;
  ownerName: string;
  portraitUrl: string;
  slogan: TranslationMap<{ text?: string }>;
  coreIdea: TranslationMap<{ text?: string }>;
  heroIntro: TranslationMap<{ text?: string }>;
  copyrightNote: TranslationMap<{ text?: string }>;
}

export interface AboutProfileSettings {
  fullName: string;
  birthDate: string;
  birthPlace: string;
  origin: string;
  portraitUrl: string;
  biography: TranslationMap<{ html?: string }>;
  lifeJourney: TranslationMap<{ html?: string }>;
  currentEducation: TranslationMap<{ text?: string }>;
  currentActivity: TranslationMap<{ text?: string }>;
}

export interface ContactSettings {
  publicEmail: string;
  telegramUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  githubUrl: string;
  xUrl: string;
  otherLinks: Array<{ label: string; url: string }>;
  note: TranslationMap<{ text?: string }>;
}

export interface SeoSettings {
  defaultTitle: TranslationMap<{ text?: string }>;
  defaultDescription: TranslationMap<{ text?: string }>;
  ogImageUrl: string;
  keywords: string;
  author: string;
}

export interface AllSiteSettings {
  general: GeneralSettings;
  aboutProfile: AboutProfileSettings;
  contact: ContactSettings;
  seo: SeoSettings;
}

/**
 * STRICT NO-FABRICATION DEFAULTS:
 * Only the exact identity, slogan, and core idea provided by Akmal Jaxonkulov.
 * Zero invented birth dates, schools, addresses, phones, or social URLs.
 */
export const DEFAULT_SETTINGS: AllSiteSettings = {
  general: {
    siteTitle: "Akmal Jaxonkulov | Hayot, tafakkur va ijod",
    ownerName: "Akmal Jaxonkulov",
    portraitUrl: "",
    slogan: {
      uz: { text: "Hayot, tafakkur va ijod" },
      ru: { text: "Жизнь, мысль и творчество" },
      en: { text: "Life, Thought & Creation" },
    },
    coreIdea: {
      uz: {
        text: "Bu mening hayot yo‘lim, tafakkurim, ijodim, izlanishlarim va kelajak sari bosayotgan qadamlarimning raqamli tarixidir.",
      },
      ru: {
        text: "Это цифровая история моего жизненного пути, размышлений, творчества, поисков и шагов в будущее.",
      },
      en: {
        text: "This is the digital chronicle of my life journey, reflections, creative work, inquiries, and steps toward the future.",
      },
    },
    heroIntro: {
      uz: { text: "" },
      ru: { text: "" },
      en: { text: "" },
    },
    copyrightNote: {
      uz: { text: "Barcha huquqlar himoyalangan." },
      ru: { text: "Все права защищены." },
      en: { text: "All rights reserved." },
    },
  },
  aboutProfile: {
    fullName: "Akmal Jaxonkulov",
    birthDate: "",
    birthPlace: "",
    origin: "",
    portraitUrl: "",
    biography: { uz: { html: "" }, ru: { html: "" }, en: { html: "" } },
    lifeJourney: { uz: { html: "" }, ru: { html: "" }, en: { html: "" } },
    currentEducation: { uz: { text: "" }, ru: { text: "" }, en: { text: "" } },
    currentActivity: { uz: { text: "" }, ru: { text: "" }, en: { text: "" } },
  },
  contact: {
    publicEmail: "",
    telegramUrl: "",
    instagramUrl: "",
    linkedinUrl: "",
    youtubeUrl: "",
    githubUrl: "",
    xUrl: "",
    otherLinks: [],
    note: { uz: { text: "" }, ru: { text: "" }, en: { text: "" } },
  },
  seo: {
    defaultTitle: {
      uz: { text: "Akmal Jaxonkulov | Hayot, tafakkur va ijod" },
      ru: { text: "Akmal Jaxonkulov | Жизнь, мысль и творчество" },
      en: { text: "Akmal Jaxonkulov | Life, Thought & Creation" },
    },
    defaultDescription: {
      uz: {
        text: "Akmal Jaxonkulovning shaxsiy raqamli arxivi: falsafiy fikrlar, maqolalar, she’rlar, kutubxona, yutuqlar va yillik sarhisoblar.",
      },
      ru: {
        text: "Личный цифровой архив Акмала Джахонкулова: философские размышления, статьи, стихи, библиотека, достижения и итоги года.",
      },
      en: {
        text: "The personal digital archive of Akmal Jaxonkulov: philosophical reflections, essays, poetry, library, achievements, and annual reviews.",
      },
    },
    ogImageUrl: "",
    keywords: "Akmal Jaxonkulov, falsafa, maqolalar, she'rlar, ijod, shaxsiy arxiv",
    author: "Akmal Jaxonkulov",
  },
};

function mergeSetting<T extends object>(defaults: T, stored: unknown): T {
  if (!stored || typeof stored !== "object") return defaults;
  return { ...defaults, ...(stored as Partial<T>) };
}

export async function getAllSettings(): Promise<AllSiteSettings> {
  try {
    const db = await getDb();
    const rows = await db.select().from(siteSettings);
    const map = new Map(rows.map((r) => [r.key, r.value]));
    return {
      general: mergeSetting(DEFAULT_SETTINGS.general, map.get("general")),
      aboutProfile: mergeSetting(
        DEFAULT_SETTINGS.aboutProfile,
        map.get("about_profile")
      ),
      contact: mergeSetting(DEFAULT_SETTINGS.contact, map.get("contact")),
      seo: mergeSetting(DEFAULT_SETTINGS.seo, map.get("seo")),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettingSection(
  key: "general" | "about_profile" | "contact" | "seo",
  value: Record<string, unknown>
): Promise<void> {
  const db = await getDb();
  await db
    .insert(siteSettings)
    .values({ key, value, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { value, updatedAt: new Date() },
    });
}

export async function getSettingSection(
  key: "general" | "about_profile" | "contact" | "seo"
): Promise<Record<string, unknown>> {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, key))
    .limit(1);
  return row?.value ?? {};
}
