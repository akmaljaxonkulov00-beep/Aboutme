"use client";

import { useRef, useState } from "react";
import { Upload, Loader2 } from "lucide-react";

interface MediaUploaderProps {
  onUploaded: (asset: { id: string; url: string; mimeType: string; originalName: string }) => void;
  folder?: string;
  label?: string;
  accept?: string;
}

export function MediaUploader({
  onUploaded,
  folder = "media",
  label = "Fayl yuklash",
  accept = "image/jpeg,image/png,image/webp,image/gif,application/pdf,audio/*,video/mp4,video/webm",
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: { id: string; url: string; mimeType: string; originalName: string };
      };
      if (!res.ok || !json.ok || !json.data) {
        setError(json.error || "Yuklashda xatolik");
        return;
      }
      onUploaded(json.data);
    } catch {
      setError("Server bilan aloqa xatoligi");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="inline-flex flex-col gap-1.5">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#c9a24b]/35 bg-[#c9a24b]/10 text-[#e6cb85] hover:bg-[#c9a24b]/20 text-xs font-medium disabled:opacity-60 transition cursor-pointer"
      >
        {uploading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Upload className="w-3.5 h-3.5" />
        )}
        {uploading ? "Yuklanmoqda..." : label}
      </button>
      {error && <span className="text-[11px] text-red-300">{error}</span>}
    </div>
  );
}
