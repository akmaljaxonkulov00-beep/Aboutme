import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-24">
      <div className="max-w-lg text-center space-y-6">
        <p className="text-xs uppercase tracking-[0.35em] text-[#c9a24b]">404</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#f5f2eb]">
          Sahifa topilmadi
        </h1>
        <p className="text-sm sm:text-base text-[#9d988d] leading-relaxed">
          Siz izlayotgan sahifa mavjud emas yoki boshqa manzilga ko‘chirilgan.
          <br />
          <span className="text-[#78746a]">
            Страница не найдена · Page not found
          </span>
        </p>
        <div className="pt-2">
          <Link
            href="/uz"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#c9a24b]/40 bg-[#c9a24b]/10 text-[#e6cb85] hover:bg-[#c9a24b]/20 transition text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Bosh sahifaga qaytish
          </Link>
        </div>
      </div>
    </main>
  );
}
