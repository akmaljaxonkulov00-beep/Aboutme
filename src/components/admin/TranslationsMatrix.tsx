"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n/config";

interface MatrixRow {
  type: string;
  id: string;
  label: string;
  locales: string[];
}

export function TranslationsMatrix() {
  const [rows, setRows] = useState<MatrixRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/translations", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { ok: boolean; data?: MatrixRow[] }) => {
        if (j.ok && j.data) setRows(j.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-10 text-center text-sm text-[#9c978c]">
        <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Yuklanmoqda...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#f5f2eb]">Tarjimalar holati</h1>
        <p className="text-sm text-[#9c978c] mt-1">
          Qaysi materiallar qaysi tillarda mavjudligini ko‘ring. Tarjima mavjud bo‘lmagan til avtomatik almashtirilmaydi.
        </p>
      </div>

      <div className="luxury-card rounded-2xl overflow-hidden border border-white/[0.08]">
        {rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#9c978c]">Hozircha kontent kiritilmagan.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/[0.03] text-xs uppercase text-[#9c978c]">
                <tr>
                  <th className="px-5 py-3">Turi</th>
                  <th className="px-4 py-3">Material</th>
                  {LOCALES.map((l) => (
                    <th key={l} className="px-4 py-3 text-center">
                      {LOCALE_LABELS[l].code}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {rows.map((r) => (
                  <tr key={`${r.type}-${r.id}`}>
                    <td className="px-5 py-3 text-xs text-[#c9a24b] uppercase">{r.type}</td>
                    <td className="px-4 py-3 text-[#f0ece3]">{r.label}</td>
                    {LOCALES.map((l) => (
                      <td key={l} className="px-4 py-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] ${
                            r.locales.includes(l)
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-white/5 text-[#66625a]"
                          }`}
                        >
                          {r.locales.includes(l) ? "Bor" : "Yo‘q"}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
