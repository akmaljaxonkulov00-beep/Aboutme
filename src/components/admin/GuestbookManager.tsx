"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Loader2, Trash2, XCircle } from "lucide-react";

interface GuestbookAdminRow {
  id: string;
  authorName: string;
  authorEmailPrivate: string;
  message: string;
  locale: string;
  moderationStatus: "pending" | "approved" | "rejected";
  createdAt: string;
}

export function GuestbookManager() {
  const [rows, setRows] = useState<GuestbookAdminRow[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/guestbook", { cache: "no-store" });
      const json = (await res.json()) as { ok: boolean; data?: GuestbookAdminRow[] };
      if (json.ok && json.data) setRows(json.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const moderate = async (id: string, status: "approved" | "rejected") => {
    await fetch(`/api/admin/guestbook/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moderationStatus: status }),
    });
    await load();
  };

  const remove = async (id: string) => {
    if (!window.confirm("Ushbu izohni butunlay o‘chirishni tasdiqlaysizmi?")) return;
    await fetch(`/api/admin/guestbook/${id}`, { method: "DELETE" });
    await load();
  };

  const filtered = filter === "all" ? rows : rows.filter((r) => r.moderationStatus === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#f5f2eb]">Mehmonlar kitobi moderatsiyasi</h1>
        <p className="text-sm text-[#9c978c] mt-1">
          Izohlar faqat siz tasdiqlaganingizdan so‘ng ommaga ko‘rinadi. Email manzillari faqat bu yerda ko‘rinadi.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "all", label: "Barchasi" },
          { id: "pending", label: "Kutilmoqda" },
          { id: "approved", label: "Tasdiqlangan" },
          { id: "rejected", label: "Rad etilgan" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id as typeof filter)}
            className={`px-4 py-1.5 rounded-full text-xs transition cursor-pointer ${
              filter === t.id
                ? "bg-[#c9a24b] text-[#09090b] font-semibold"
                : "border border-white/12 text-[#c9c4b8]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-[#9c978c]">
          <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Yuklanmoqda...
        </div>
      ) : filtered.length === 0 ? (
        <div className="luxury-card rounded-2xl p-10 text-center text-sm text-[#9c978c]">
          Bu bo‘limda izohlar yo‘q.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <div key={r.id} className="luxury-card rounded-2xl p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-serif text-xl text-[#e6cb85]">{r.authorName}</p>
                  <p className="text-xs text-[#8d887d]">
                    {r.authorEmailPrivate} · {new Date(r.createdAt).toLocaleString()} · {r.locale.toUpperCase()}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs ${
                    r.moderationStatus === "approved"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : r.moderationStatus === "rejected"
                        ? "bg-red-500/15 text-red-300"
                        : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {r.moderationStatus}
                </span>
              </div>
              <p className="text-sm text-[#e6e2d8] whitespace-pre-wrap">{r.message}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {r.moderationStatus !== "approved" && (
                  <button
                    type="button"
                    onClick={() => moderate(r.id, "approved")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600/80 hover:bg-emerald-500 text-white text-xs cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Tasdiqlash
                  </button>
                )}
                {r.moderationStatus !== "rejected" && (
                  <button
                    type="button"
                    onClick={() => moderate(r.id, "rejected")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-amber-500/35 text-amber-300 hover:bg-amber-500/10 text-xs cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Rad etish
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(r.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-red-500/30 text-red-300 hover:bg-red-500/10 text-xs cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> O‘chirish
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
