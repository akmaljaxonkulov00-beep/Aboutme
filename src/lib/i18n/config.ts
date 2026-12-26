export const LOCALES = ["uz", "ru", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "uz";

export const LOCALE_LABELS: Record<Locale, { code: string; name: string; nativeName: string; htmlLang: string; ogLocale: string }> = {
  uz: { code: "UZ", name: "Uzbek", nativeName: "O‘zbekcha", htmlLang: "uz", ogLocale: "uz_UZ" },
  ru: { code: "RU", name: "Russian", nativeName: "Русский", htmlLang: "ru", ogLocale: "ru_RU" },
  en: { code: "EN", name: "English", nativeName: "English", htmlLang: "en", ogLocale: "en_US" },
};

export function isValidLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export function normalizeLocale(value: string | undefined | null): Locale {
  return isValidLocale(value) ? value : DEFAULT_LOCALE;
}

export type TranslationMap<T> = Partial<Record<Locale, T>>;

export function getAvailableLocales<T extends object>(
  translations: TranslationMap<T> | null | undefined,
  requiredField?: keyof T
): Locale[] {
  if (!translations || typeof translations !== "object") return [];
  return LOCALES.filter((loc) => {
    const entry = translations[loc];
    if (!entry || typeof entry !== "object") return false;
    if (requiredField) {
      const val = (entry as Record<string, unknown>)[requiredField as string];
      return typeof val === "string" && val.trim().length > 0;
    }
    return Object.values(entry).some(
      (v) => typeof v === "string" && v.trim().length > 0
    );
  });
}

/**
 * Strictly returns the translation for the requested locale ONLY.
 * NEVER silently substitutes another language!
 */
export function pickStrictTranslation<T extends object>(
  translations: TranslationMap<T> | null | undefined,
  locale: Locale,
  requiredField?: keyof T
): { content: T | null; availableLocales: Locale[]; isAvailable: boolean } {
  const availableLocales = getAvailableLocales(translations, requiredField);
  const candidate = translations?.[locale] ?? null;
  if (!candidate) {
    return { content: null, availableLocales, isAvailable: false };
  }
  if (requiredField) {
    const val = (candidate as Record<string, unknown>)[requiredField as string];
    if (typeof val !== "string" || val.trim().length === 0) {
      return { content: null, availableLocales, isAvailable: false };
    }
  }
  return { content: candidate, availableLocales, isAvailable: true };
}
