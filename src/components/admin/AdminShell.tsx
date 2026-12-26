"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  DatabaseBackup,
  ExternalLink,
  Feather,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Scale,
  Settings,
  Sparkles,
  Target,
  User,
  Users,
  X,
} from "lucide-react";

interface AdminShellProps {
  adminEmail: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { id: "dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard, href: "/admin" },
  { id: "thoughts", label: "Maqolalar va fikrlar", icon: FileText, href: "/admin?tab=thoughts" },
  { id: "creations", label: "She’rlar va ijod", icon: Feather, href: "/admin?tab=creations" },
  { id: "about", label: "Men haqimda", icon: User, href: "/admin?tab=about" },
  { id: "interests", label: "Qiziqishlar", icon: Sparkles, href: "/admin?tab=interests" },
  { id: "achievements", label: "Yutuqlar", icon: Award, href: "/admin?tab=achievements" },
  { id: "books", label: "Kutubxona", icon: BookOpen, href: "/admin?tab=books" },
  { id: "principles", label: "Tamoyillar", icon: Scale, href: "/admin?tab=principles" },
  { id: "goals", label: "Maqsadlar", icon: Target, href: "/admin?tab=goals" },
  { id: "annual-reviews", label: "Yillik sarhisob", icon: CalendarDays, href: "/admin?tab=annual-reviews" },
  { id: "gallery", label: "Fotogalereya", icon: ImageIcon, href: "/admin?tab=gallery" },
  { id: "guestbook", label: "Mehmonlar kitobi", icon: MessageSquareHeart, href: "/admin?tab=guestbook" },
  { id: "visitors", label: "Tashrifchilar ro‘yxati", icon: Users, href: "/admin?tab=visitors" },
  { id: "categories", label: "Kategoriyalar", icon: Layers, href: "/admin?tab=categories" },
  { id: "media", label: "Media kutubxona", icon: FolderKanban, href: "/admin?tab=media" },
  { id: "translations", label: "Tarjimalar", icon: Globe, href: "/admin?tab=translations" },
  { id: "analytics", label: "Analitika", icon: BarChart3, href: "/admin?tab=analytics" },
  { id: "settings", label: "Sayt sozlamalari", icon: Settings, href: "/admin?tab=settings" },
  { id: "backups", label: "Zaxira va tizim", icon: DatabaseBackup, href: "/admin?tab=backups" },
];

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#070709] text-[#f5f2eb] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-white/[0.08] bg-[#0a0a0d] flex-col sticky top-0 h-screen">
        <div className="p-5 border-b border-white/[0.08]">
          <p className="font-serif text-xl gold-text-gradient font-medium">
            Akmal Jaxonkulov
          </p>
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#8d887d] mt-1">
            Admin Console
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-[#bfb9ad] hover:bg-[#c9a24b]/10 hover:text-[#e6cb85] transition"
              >
                <Icon className="w-4 h-4 shrink-0 text-[#c9a24b]/80" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.08] space-y-2.5">
          <div className="flex items-center gap-2 text-xs text-[#8f8a7f]">
            <Activity className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">{adminEmail}</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/uz"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-white/10 text-xs text-[#c9c4b8] hover:border-[#c9a24b]/40 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Sayt
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-red-500/30 text-xs text-red-300 hover:bg-red-500/10 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-black/80 backdrop-blur-sm flex">
          <aside className="w-72 bg-[#0a0a0d] border-r border-white/10 flex flex-col h-full">
            <div className="p-4 border-b border-white/[0.08] flex items-center justify-between">
              <span className="font-serif text-lg text-[#e6cb85]">Admin Panel</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg text-[#c9c4b8] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-[#c9c4b8] hover:bg-[#c9a24b]/10 hover:text-[#e6cb85]"
                  >
                    <Icon className="w-4 h-4 text-[#c9a24b]/80" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 text-xs text-red-300 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Chiqish
              </button>
            </div>
          </aside>
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#0a0a0d]/95 backdrop-blur border-b border-white/[0.08] flex items-center justify-between">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="p-2 rounded-lg border border-white/10 text-[#f5f2eb] cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span className="font-serif text-base text-[#e6cb85]">Akmal Jaxonkulov</span>
          <Link href="/uz" target="_blank" className="text-xs text-[#c9a24b]">
            Sayt →
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
