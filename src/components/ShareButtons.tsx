"use client";

import { useState } from "react";
import { Check, Link2, Send, Share2 } from "lucide-react";
import type { Messages } from "@/lib/i18n/messages";

interface ShareButtonsProps {
  title: string;
  url: string;
  messages: Messages;
}

export function ShareButtons({ title, url, messages }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
      } catch {
        // User canceled share
      }
    } else {
      await handleCopy();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a
        href={telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#c9a24b]/35 bg-[#c9a24b]/10 text-[#e6cb85] hover:bg-[#c9a24b]/20 transition text-xs sm:text-sm"
      >
        <Send className="w-3.5 h-3.5" />
        {messages.common.shareTelegram}
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/12 bg-white/[0.03] text-[#d6d1c6] hover:border-[#c9a24b]/40 transition text-xs sm:text-sm cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            {messages.common.copied}
          </>
        ) : (
          <>
            <Link2 className="w-3.5 h-3.5" />
            {messages.common.copyLink}
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleNativeShare}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/12 bg-white/[0.03] text-[#d6d1c6] hover:border-[#c9a24b]/40 transition text-xs sm:text-sm cursor-pointer"
      >
        <Share2 className="w-3.5 h-3.5" />
        {messages.common.share}
      </button>
    </div>
  );
}
