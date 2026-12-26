"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Search, ShieldCheck, Trash2, Users } from "lucide-react";

interface VisitorRow {
  id: string;
  firstName: string;
  lastName: string;
  locale: string;
  entryPath: string | null;
  countryCode: string | null;
  createdAt: string;
}

export function VisitorsManager() {
  const [rows, setRows] = useState<VisitorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/visitors", { cache: "no-store" });
      const json = (await res.json()) as {
        ok: boolean;
        data?: VisitorRow[];
        error?: string;
      };
      if (json.ok && json.data) {
        setRows(json.data);
      } else {
        setError(json.error || "Ma’lumotlarni yuklab bo‘lmadi.");
      }
    } catch {
      setError("Server bilan aloqa xatoligi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id: string, fullName: string) => {
    if (!window.confirm(`"${fullName}" yozuvini o‘chirishni tasdiqlaysizmi?`)) return;
    const res = await fetch(`/api/admin/visitors/${id}`, { method: "DELETE" });
    if (res.ok) await load();
  };

  const q = query.trim().toLowerCase();
  const filtered = q
    ? rows.filter((r) =>
        `${r.firstName} ${r.lastName} ${r.entryPath || ""} ${r.countryCode || ""}`
          .toLowerCase()
          .includes(q)
      )
    : rows;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#f5f2eb]">Tashrifchilar ro‘yxati</h1>
          <p className="text-sm text-[#9c978c] mt-1">
            Saytga birinchi kirishda ixtiyoriy ravishda ism va familiyasini kiritganlar.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#c9a24b]/30 bg-[#c9a24b]/10 text-xs text-[#e6cb85] shrink-0">
          <Users className="w-4 h-4" />
          Jami: <strong>{rows.length}</strong>
        </div>
      </div>

      <div className="p-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] flex items-start gap-3 text-xs text-[#a6a095] leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#c9a24b] shrink-0 mt-0.5" />
        <p>
          Bu ro‘yxat faqat sizga (administrator Google akkauntingizga) ko‘rinadi.
          Tashrifchilar tomonidan kiritilgan ismlar tasdiqlanmagan (oddiy matn) bo‘lishi
          mumkin va ularga admin paneliga kirish yoki biror narsani o‘zgartirish
          huquqi bermaydi.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#8d887d] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ism, familiya yoki sahifa bo‘yicha qidirish..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111115] border border-white/10 text-sm text-[#f5f2eb] focus:outline-none focus:border-[#c9a24b]/60"
        />
      </div>

      {error && (
        <div className="p-3.5 rounded-xl border border-red-500/35 bg-red-500/10 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="luxury-card rounded-2xl overflow-hidden border border-white/[0.08]">
        {loading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-sm text-[#9c978c]">
            <Loader2 className="w-4 h-4 animate-spin text-[#c9a24b]" /> Yuklanmoqda...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#9c978c]">
            Hozircha ism-familiya kiritgan tashrifchilar yo‘q.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-[#9c978c]">
                <tr>
                  <th className="px-5 py-3.5">Ism va familiya</th>
                  <th className="px-4 py-3.5">Til</th>
                  <th className="px-4 py-3.5">Kirgan sahifa</th>
                  <th className="px-4 py-3.5">Mamlakat</th>
                  <th className="px-4 py-3.5">Sana va vaqt</th>
                  <th className="px-5 py-3.5 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map((r) => {
                  const fullName = `${r.firstName} ${r.lastName}`;
                  return (
                    <tr key={r.id} className="hover:bg-white/[0.02] transition">
                      <td className="px-5 py-4 font-medium text-[#f0ece3]">
                        {fullName}
                      </td>
                      <td className="px-4 py-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-[#c9a24b]/20 text-[#e6cb85] uppercase">
                          {r.locale}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-[#b5b0a5]">
                        {r.entryPath || "—"}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#9c978c]">
                        {r.countryCode || "—"}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#9c978c] whitespace-nowrap">
                        {new Date(r.createdAt).toLocaleString()}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => remove(r.id, fullName)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-500/25 text-xs text-red-300 hover:bg-red-500/10 cursor-pointer"
                          title="O‘chirish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
