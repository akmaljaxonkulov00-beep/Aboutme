import type { Metadata } from "next";
import { getEnv } from "@/lib/env";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/config";

export function buildPageMetadata(params: {
  locale: Locale;
  path: string; // e.g. "" or "/about" or "/thoughts/my-slug"
  title: string;
  description: string;
  ogImageUrl?: string | null;
  type?: "website" | "article";
}): Metadata {
  const env = getEnv();
  const cleanPath = params.path ? (params.path.startsWith("/") ? params.path : `/${params.path}`) : "";
  const canonical = `${env.siteUrl}/${params.locale}${cleanPath}`;
  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = `${env.siteUrl}/${loc}${cleanPath}`;
  }
  languages["x-default"] = `${env.siteUrl}/uz${cleanPath}`;

  return {
    title: params.title,
    description: params.description,
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      type: params.type || "website",
      locale: LOCALE_LABELS[params.locale].ogLocale,
      url: canonical,
      title: params.title,
      description: params.description,
      siteName: "Akmal Jaxonkulov",
      ...(params.ogImageUrl ? { images: [{ url: params.ogImageUrl }] } : {}),
    },
    twitter: {
      card: params.ogImageUrl ? "summary_large_image" : "summary",
      title: params.title,
      description: params.description,
      ...(params.ogImageUrl ? { images: [params.ogImageUrl] } : {}),
    },
  };
}
