import type { Metadata, Viewport } from "next";
import { getEnv } from "@/lib/env";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#060607",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export function generateMetadata(): Metadata {
  const env = getEnv();
  return {
    metadataBase: new URL(env.siteUrl),
    title: {
      default: "Akmal Jaxonkulov | Hayot, tafakkur va ijod",
      template: "%s | Akmal Jaxonkulov",
    },
    description:
      "Bu mening hayot yo‘lim, tafakkurim, ijodim, izlanishlarim va kelajak sari bosayotgan qadamlarimning raqamli tarixidir.",
    authors: [{ name: "Akmal Jaxonkulov" }],
    creator: "Akmal Jaxonkulov",
    publisher: "Akmal Jaxonkulov",
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uz">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-[#060607] text-[#f5f2eb] selection:bg-[#c9a24b]/30">
        {children}
      </body>
    </html>
  );
}
