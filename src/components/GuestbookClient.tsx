"use client";

import { useState } from "react";
import { CheckCircle2, LogOut, Send, ShieldCheck } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Messages } from "@/lib/i18n/messages";

interface GuestbookEntryPublic {
  id: string;
  authorName: string;
  message: string;
  locale: string;
  createdAt: string;
}

interface GuestbookClientProps {
  locale: Locale;
  messages: Messages;
  initialEntries: GuestbookEntryPublic[];
  initialAuth: {
    authenticated: boolean;
    displayName: string | null;
  };
  oauthConfigured: boolean;
  devLoginAvailable?: boolean;
  authError?: string | null;
}

export function GuestbookClient({
  locale,
  messages,
  initialEntries,
  initialAuth,
  oauthConfigured,
  devLoginAvailable = false,
  authError,
}: GuestbookClientProps) {
  const [auth, setAuth] = useState(initialAuth);
  const [displayName, setDisplayName] = useState(initialAuth.displayName || "");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(
    authError === "oauth_not_configured" ? messages.guestbook.oauthNotConfigured : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);
    setSubmitting(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: displayName.trim() || undefined,
          message: message.trim(),
          locale,
          website,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(
          res.status === 429
            ? messages.guestbook.rateLimitError
            : json.error || messages.guestbook.errorSubmit
        );
        return;
      }
      setMessage("");
      setSubmitted(true);
    } catch {
      setError(messages.guestbook.errorSubmit);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuth({ authenticated: false, displayName: null });
    setSubmitted(false);
  };

  return (
    <div className="space-y-12">
      {/* Submission Card */}
      <div className="luxury-card rounded-3xl p-7 sm:p-10 space-y-6 border border-[#c9a24b]/25">
        <div className="flex items-start gap-3 text-xs sm:text-sm text-[#a6a095] leading-relaxed bg-[#c9a24b]/[0.06] border border-[#c9a24b]/20 rounded-2xl p-4">
          <ShieldCheck className="w-5 h-5 text-[#c9a24b] shrink-0 mt-0.5" />
          <p>{messages.guestbook.privacyNote}</p>
        </div>

        {!auth.authenticated ? (
          <div className="space-y-4">
            {oauthConfigured ? (
              <a
                href={`/api/auth/google/start?intent=guestbook&returnTo=${encodeURIComponent(`/${locale}/guestbook`)}`}
                className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-[#f5f2eb] text-[#09090b] font-semibold text-sm hover:bg-white transition"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                {messages.guestbook.signInWithGoogle}
              </a>
            ) : (
              <div className="space-y-3">
                <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs sm:text-sm text-amber-200">
                  {messages.guestbook.oauthNotConfigured}
                </div>
                {devLoginAvailable && (
                  <a
                    href={`/api/auth/dev-login?intent=guestbook&returnTo=${encodeURIComponent(`/${locale}/guestbook`)}`}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-[#c9a24b]/40 bg-[#c9a24b]/10 text-[#e6cb85] hover:bg-[#c9a24b]/20 transition text-sm"
                  >
                    Lokal sinov uchun kirish (dev)
                  </a>
                )}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
              <p className="text-sm text-[#c9c4b8]">
                {messages.guestbook.signedInAs}{" "}
                <strong className="text-[#e6cb85]">{auth.displayName}</strong>
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 text-xs text-[#9c978c] hover:text-[#f5f2eb] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                {messages.guestbook.signOut}
              </button>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-[#9c978c] mb-2">
                {messages.guestbook.nameLabel}
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                className="w-full px-4 py-3 rounded-xl bg-[#0c0c0f] border border-white/12 text-sm text-[#f5f2eb] focus:outline-none focus:border-[#c9a24b]/60"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-[#9c978c] mb-2">
                {messages.guestbook.messageLabel}
              </label>
              <textarea
                required
                minLength={3}
                maxLength={2000}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={messages.guestbook.messagePlaceholder}
                className="w-full px-4 py-3 rounded-xl bg-[#0c0c0f] border border-white/12 text-sm text-[#f5f2eb] placeholder:text-[#6f6b63] focus:outline-none focus:border-[#c9a24b]/60 resize-y"
              />
            </div>

            {/* Honeypot */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            {error && (
              <div className="p-3.5 rounded-xl border border-red-500/35 bg-red-500/10 text-xs sm:text-sm text-red-200">
                {error}
              </div>
            )}

            {submitted && (
              <div className="p-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-xs sm:text-sm text-emerald-200 flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {messages.guestbook.pendingNotice}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#c9a24b] text-[#09090b] font-semibold text-sm hover:bg-[#dfc070] disabled:opacity-60 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? messages.guestbook.submitting : messages.guestbook.submit}
              </button>
              <span className="text-xs text-[#888378]">
                {messages.guestbook.moderationInfo}
              </span>
            </div>
          </form>
        )}
      </div>

      {/* Approved Entries */}
      <div className="space-y-4">
        {initialEntries.length === 0 ? (
          <div className="luxury-card rounded-2xl p-10 text-center text-sm text-[#9c978c]">
            {messages.guestbook.emptyEntries}
          </div>
        ) : (
          initialEntries.map((entry) => (
            <article key={entry.id} className="luxury-card rounded-2xl p-6 sm:p-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif text-xl text-[#e6cb85]">{entry.authorName}</h3>
                <time className="text-xs text-[#888378]">
                  {new Date(entry.createdAt).toLocaleString()}
                </time>
              </div>
              <p className="text-sm sm:text-base text-[#dcd7cc] whitespace-pre-wrap leading-relaxed">
                {entry.message}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
