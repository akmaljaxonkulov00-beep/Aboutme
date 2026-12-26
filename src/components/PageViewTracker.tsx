"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "@/lib/i18n/config";

interface PageViewTrackerProps {
  path: string;
  locale: Locale;
  contentType?: "thought" | "creation" | "annual_review" | "page";
  contentId?: string;
}

export function PageViewTracker({
  path,
  locale,
  contentType = "page",
  contentId,
}: PageViewTrackerProps) {
  const sentRef = useRef<string | null>(null);

  useEffect(() => {
    const key = `${path}:${contentId || ""}`;
    if (sentRef.current === key) return;
    sentRef.current = key;

    fetch("/api/analytics/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path,
        locale,
        contentType,
        contentId: contentId || null,
        referrer: typeof document !== "undefined" ? document.referrer : null,
      }),
      keepalive: true,
    }).catch(() => {
      // Analytics failures must never disrupt reading
    });
  }, [path, locale, contentType, contentId]);

  return null;
}
