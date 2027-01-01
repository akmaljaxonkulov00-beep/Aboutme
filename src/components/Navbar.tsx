"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LogIn, LogOut, Menu, Shield, X } from "lucide-react";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/config";
import type { Messages } from "@/lib/i18n/messages";

interface NavbarProps {
  locale: Locale;
  messages: Messages;
  ownerName: string;
  oauthConfigured: boolean;
  user: {
    authenticated: boolean;
    role: "admin" | "guest" | null;
    displayName: string | null;
  };
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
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
  );
}

export function Navbar({
  locale,
  messages,
  ownerName,
  oauthConfigured,
  user,
}: NavbarProps) {
  const pathname = usePathname() || `/${locale}`;
  const signInHref = `/api/auth/google/start?intent=guestbook&returnTo=${encodeURIComponent(pathname)}`;

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  };
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const switchLocalePath = (targetLocale: Locale) => {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length > 0 && (LOCALES as readonly string[]).includes(parts[0])) {
      parts[0] = targetLocale;
      return `/${parts.join("/")}`;
    }
    return `/${targetLocale}`;
  };

  const primaryLinks = [
    { href: `/${locale}`, label: messages.nav.home, exact: true },
    { href: `/${locale}/about`, label: messages.nav.about },
    { href: `/${locale}/thoughts`, label: messages.nav.thoughts },
    { href: `/${locale}/creations`, label: messages.nav.creations },
    { href: `/${locale}/gallery`, label: messages.nav.gallery },
  ];

  const moreLinks = [
    { href: `/${locale}/interests`, label: messages.nav.interests },
    { href: `/${locale}/achievements`, label: messages.nav.achievements },
    { href: `/${locale}/library`, label: messages.nav.library },
    { href: `/${locale}/principles`, label: messages.nav.principles },
    { href: `/${locale}/goals`, label: messages.nav.goals },
    { href: `/${locale}/annual-reviews`, label: messages.nav.annualReviews },
    { href: `/${locale}/guestbook`, label: messages.nav.guestbook },
    { href: `/${locale}/contact`, label: messages.nav.contact },
  ];

  const allLinks = [
    { href: `/${locale}`, label: messages.nav.home, exact: true },
    { href: `/${locale}/about`, label: messages.nav.about },
    { href: `/${locale}/interests`, label: messages.nav.interests },
    { href: `/${locale}/thoughts`, label: messages.nav.thoughts },
    { href: `/${locale}/creations`, label: messages.nav.creations },
    { href: `/${locale}/achievements`, label: messages.nav.achievements },
    { href: `/${locale}/library`, label: messages.nav.library },
    { href: `/${locale}/principles`, label: messages.nav.principles },
    { href: `/${locale}/goals`, label: messages.nav.goals },
    { href: `/${locale}/annual-reviews`, label: messages.nav.annualReviews },
    { href: `/${locale}/gallery`, label: messages.nav.gallery },
    { href: `/${locale}/guestbook`, label: messages.nav.guestbook },
    { href: `/${locale}/contact`, label: messages.nav.contact },
  ];

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const initials = ownerName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? "bg-[#060607]/90 backdrop-blur-xl border-b border-[#c9a24b]/20 shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
            : "bg-gradient-to-b from-[#060607]/90 via-[#060607]/50 to-transparent border-b border-white/[0.04]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link href={`/${locale}`} className="flex items-center gap-3 shrink-0 group">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#c9a24b]/45 bg-[#111115] flex items-center justify-center font-serif text-sm sm:text-base font-semibold tracking-wider text-[#e6cb85] group-hover:border-[#e6cb85] transition">
              {initials || "AJ"}
            </span>
            <span className="flex flex-col">
              <span className="font-serif text-base sm:text-lg font-medium tracking-wide text-[#f5f2eb] leading-none">
                {ownerName}
              </span>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#c9a24b]/80 mt-1 hidden sm:block">
                {messages.brand.slogan}
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {primaryLinks.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2 rounded-full text-sm transition ${
                    active
                      ? "text-[#e6cb85] bg-[#c9a24b]/10"
                      : "text-[#c9c4b8] hover:text-[#f5f2eb] hover:bg-white/[0.04]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-sm transition cursor-pointer ${
                  moreOpen || moreLinks.some((l) => isActive(l.href))
                    ? "text-[#e6cb85] bg-[#c9a24b]/10"
                    : "text-[#c9c4b8] hover:text-[#f5f2eb] hover:bg-white/[0.04]"
                }`}
                aria-expanded={moreOpen}
              >
                {messages.nav.more}
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`}
                />
              </button>

              {moreOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#c9a24b]/25 bg-[#0e0e12]/98 backdrop-blur-xl shadow-2xl p-2 grid gap-0.5">
                  {moreLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`px-3.5 py-2.5 rounded-xl text-sm transition ${
                        isActive(item.href)
                          ? "bg-[#c9a24b]/15 text-[#e6cb85]"
                          : "text-[#c9c4b8] hover:text-[#f5f2eb] hover:bg-white/[0.05]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right actions: Auth + Language switcher + Mobile menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user.authenticated ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#c9a24b]/40 bg-[#c9a24b]/10 text-xs sm:text-sm text-[#e6cb85] hover:bg-[#c9a24b]/20 transition"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{messages.nav.admin}</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  title={messages.nav.signOut}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-white/10 bg-[#111115]/90 text-xs sm:text-sm text-[#c9c4b8] hover:text-[#f5f2eb] hover:border-[#c9a24b]/40 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{messages.nav.signOut}</span>
                </button>
              </div>
            ) : oauthConfigured ? (
              <a
                href={signInHref}
                title={messages.nav.signIn}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#c9a24b]/40 bg-[#c9a24b]/10 text-xs sm:text-sm text-[#e6cb85] hover:bg-[#c9a24b]/20 transition"
              >
                <GoogleIcon className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">{messages.nav.signIn}</span>
                <LogIn className="w-3.5 h-3.5 xl:hidden" />
              </a>
            ) : null}

            <div
              className="flex items-center rounded-full border border-white/10 bg-[#111115]/90 p-0.5"
              aria-label="Language switcher"
            >
              {LOCALES.map((loc) => (
                <Link
                  key={loc}
                  href={switchLocalePath(loc)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wider transition ${
                    loc === locale
                      ? "bg-[#c9a24b] text-[#09090b]"
                      : "text-[#a9a499] hover:text-[#f5f2eb]"
                  }`}
                >
                  {LOCALE_LABELS[loc].code}
                </Link>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/10 bg-[#111115] text-[#f5f2eb] hover:border-[#c9a24b]/50 transition cursor-pointer"
              aria-label={messages.nav.menu}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Dedicated Full-Screen Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-[#060607]/98 backdrop-blur-2xl flex flex-col">
          <div className="h-16 px-4 flex items-center justify-between border-b border-white/[0.08]">
            <span className="font-serif text-lg tracking-wide text-[#e6cb85]">
              {ownerName}
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/10 text-[#f5f2eb] hover:border-[#c9a24b]/50 transition cursor-pointer"
              aria-label={messages.nav.close}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {allLinks.map((item) => {
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-4 py-3.5 rounded-xl text-base border transition ${
                      active
                        ? "border-[#c9a24b]/40 bg-[#c9a24b]/10 text-[#e6cb85]"
                        : "border-transparent text-[#d5d0c6] hover:bg-white/[0.04]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="p-5 border-t border-white/[0.08] space-y-4">
            {user.authenticated ? (
              <div className="flex items-center justify-between gap-3">
                {user.role === "admin" ? (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#c9a24b]/40 bg-[#c9a24b]/10 text-sm text-[#e6cb85]"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    {messages.nav.admin}
                  </Link>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/10 text-sm text-[#c9c4b8] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {messages.nav.signOut}
                </button>
              </div>
            ) : oauthConfigured ? (
              <a
                href={signInHref}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-[#f5f2eb] text-[#09090b] text-sm font-semibold"
              >
                <GoogleIcon className="w-4 h-4" />
                {messages.nav.signIn}
              </a>
            ) : null}
            <div className="flex items-center gap-2">
              {LOCALES.map((loc) => (
                <Link
                  key={loc}
                  href={switchLocalePath(loc)}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium transition ${
                    loc === locale
                      ? "bg-[#c9a24b] text-[#09090b]"
                      : "border border-white/10 text-[#b8b3a8]"
                  }`}
                >
                  {LOCALE_LABELS[loc].nativeName}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
