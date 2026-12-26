"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-24">
      <div className="max-w-lg text-center space-y-6 luxury-card rounded-2xl p-10">
        <p className="text-xs uppercase tracking-[0.3em] text-[#c9a24b]">Xatolik</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium">
          Kutilmagan xatolik yuz berdi
        </h1>
        <p className="text-sm text-[#9d988d] leading-relaxed">
          Sahifani yuklashda muammo yuzaga keldi. Iltimos, sahifani qayta urinib ko‘ring.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c9a24b] text-[#09090b] font-medium text-sm hover:bg-[#dfc070] transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Qayta urinish
          </button>
          <Link
            href="/uz"
            className="inline-flex items-center px-5 py-2.5 rounded-full border border-white/15 text-sm text-[#d8d3c8] hover:border-[#c9a24b]/50 transition"
          >
            Bosh sahifa
          </Link>
        </div>
      </div>
    </main>
  );
}
