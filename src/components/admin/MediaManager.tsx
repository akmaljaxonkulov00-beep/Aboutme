"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, FileText, Loader2, Trash2 } from "lucide-react";
import { MediaUploader } from "./MediaUploader";

interface MediaRow {
  id: string;
  url: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  kind: string;
  storageMode: string;
  createdAt: string;
}

export function MediaManager() {
  const [assets, setAssets] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      const json = (await res.json()) as { ok: boolean; data?: MediaRow[] };
      if (json.ok && json.data) setAssets(json.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const copy = async (id: string, url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const remove = async (id: string) => {
    if (!window.confirm("Ushbu faylni saqlash joyidan ham o‘chirishni tasdiqlaysizmi?")) return;
    await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#f5f2eb]">Media kutubxonasi</h1>
          <p className="text-sm text-[#9c978c] mt-1">
            Rasmlar avtomatik WebP formatida optimallashtiriladi. SVG va xavfli fayllar bloklanadi.
          </p>
        </div>
        <MediaUploader folder="library" label="Yangi fayl yuklash" onUploaded={() => load()} />
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-[#9c978c]">
          <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Yuklanmoqda...
        </div>
      ) : assets.length === 0 ? (
        <div className="luxury-card rounded-2xl p-10 text-center text-sm text-[#9c978c]">
          Hozircha yuklangan fayllar yo‘q.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {assets.map((a) => (
            <div key={a.id} className="luxury-card rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#0e0e12] flex items-center justify-center overflow-hidden">
                {a.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.url} alt={a.originalName} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <FileText className="w-8 h-8 text-[#c9a24b]/70" />
                )}
              </div>
              <div className="p-3.5 space-y-2 text-xs">
                <p className="text-[#f0ece3] truncate font-medium">{a.originalName}</p>
                <p className="text-[#888378]">
                  {(a.sizeBytes / 1024).toFixed(1)} KB · {a.storageMode.toUpperCase()}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => copy(a.id, a.url)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border border-white/12 text-[#e6cb85] hover:border-[#c9a24b]/50 cursor-pointer"
                  >
                    {copiedId === a.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === a.id ? "Nusxalandi" : "URL"}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(a.id)}
                    className="p-1.5 rounded-lg border border-red-500/25 text-red-300 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
