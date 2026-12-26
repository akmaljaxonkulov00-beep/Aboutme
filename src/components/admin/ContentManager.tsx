"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/config";
import type { AdminResource } from "@/lib/admin-service";
import { RichTextEditor } from "./RichTextEditor";
import { MediaUploader } from "./MediaUploader";

export interface FieldDef {
  name: string;
  label: string;
  type: "text" | "textarea" | "richtext" | "select" | "checkbox" | "number" | "date" | "datetime" | "image" | "stringlist";
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
  required?: boolean;
  defaultValue?: unknown;
}

export interface ResourceConfig {
  resource: AdminResource;
  title: string;
  subtitle: string;
  fields: FieldDef[];
  localizedFields: FieldDef[];
  hasStatus?: boolean;
  hasSchedule?: boolean;
  defaultItem?: Record<string, unknown>;
}

const STATUS_OPTIONS = [
  { value: "draft", label: "Qoralama" },
  { value: "ready", label: "Nashrga tayyor" },
  { value: "published", label: "Nashr qilingan" },
  { value: "scheduled", label: "Rejalashtirilgan" },
];

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-white/10 text-[#c9c4b8]",
  ready: "bg-sky-500/15 text-sky-300",
  published: "bg-emerald-500/15 text-emerald-300",
  scheduled: "bg-amber-500/15 text-amber-300",
};

interface GenericItem {
  id: string;
  slug?: string;
  year?: number;
  status?: string;
  translations?: Partial<Record<Locale, Record<string, string>>>;
  [key: string]: unknown;
}

function getItemTitle(item: GenericItem): string {
  const tr = item.translations;
  for (const loc of ["uz", "ru", "en"] as const) {
    const t = tr?.[loc]?.title || tr?.[loc]?.name;
    if (t && t.trim()) return t.trim();
  }
  if (typeof item.year === "number") return `${item.year}-yil`;
  if (typeof item.author === "string" && item.author) return item.author;
  return item.slug || item.id;
}

export function ContentManager({ config }: { config: ResourceConfig }) {
  const [items, setItems] = useState<GenericItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<GenericItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [activeLocale, setActiveLocale] = useState<Locale>("uz");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GenericItem | null>(null);

  const showToast = (kind: "ok" | "err", text: string) => {
    setToast({ kind, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/content/${config.resource}`, { cache: "no-store" });
      const json = (await res.json()) as { ok: boolean; data?: GenericItem[]; error?: string };
      if (json.ok && json.data) {
        setItems(json.data);
      } else {
        showToast("err", json.error || "Ma’lumotlarni yuklab bo‘lmadi.");
      }
    } catch {
      showToast("err", "Server bilan aloqa xatoligi.");
    } finally {
      setLoading(false);
    }
  }, [config.resource]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const openNew = () => {
    const base: GenericItem = {
      id: "",
      status: config.hasStatus !== false ? "draft" : "published",
      translations: { uz: {}, ru: {}, en: {} },
      ...(config.defaultItem || {}),
    };
    for (const f of config.fields) {
      if (base[f.name] === undefined) {
        base[f.name] =
          f.defaultValue !== undefined
            ? f.defaultValue
            : f.type === "checkbox"
              ? false
              : f.type === "number"
                ? 0
                : f.type === "stringlist"
                  ? []
                  : "";
      }
    }
    setActiveLocale("uz");
    setIsNew(true);
    setEditing(base);
  };

  const openEdit = (item: GenericItem) => {
    setActiveLocale("uz");
    setIsNew(false);
    setEditing({
      ...item,
      translations: {
        uz: { ...(item.translations?.uz || {}) },
        ru: { ...(item.translations?.ru || {}) },
        en: { ...(item.translations?.en || {}) },
      },
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        translations: editing.translations || {},
      };
      for (const f of config.fields) {
        const val = editing[f.name];
        if (f.type === "number") {
          payload[f.name] = val === "" || val === null || val === undefined ? undefined : Number(val);
        } else {
          payload[f.name] = val === "" ? (f.required ? "" : null) : val;
        }
      }
      if (config.hasStatus !== false) {
        payload.status = editing.status || "draft";
      }
      if (config.hasSchedule) {
        payload.scheduledAt = editing.scheduledAt || null;
        payload.publishedAt = editing.publishedAt || null;
      }

      const url = isNew
        ? `/api/admin/content/${config.resource}`
        : `/api/admin/content/${config.resource}/${editing.id}`;
      const res = await fetch(url, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        showToast("err", json.error || "Saqlashda xatolik yuz berdi.");
        return;
      }
      showToast("ok", "Saqlandi — ma’lumotlar bazasiga muvaffaqiyatli yozildi.");
      setEditing(null);
      await loadItems();
    } catch {
      showToast("err", "Server bilan aloqa xatoligi. Saqlanmadi!");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/admin/content/${config.resource}/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        showToast("err", json.error || "O‘chirishda xatolik.");
        return;
      }
      showToast("ok", "Yozuv o‘chirildi.");
      setDeleteTarget(null);
      await loadItems();
    } catch {
      showToast("err", "Server bilan aloqa xatoligi.");
    }
  };

  const filtered = query.trim()
    ? items.filter((i) => getItemTitle(i).toLowerCase().includes(query.trim().toLowerCase()))
    : items;

  const setLocField = (field: string, value: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      translations: {
        ...(editing.translations || {}),
        [activeLocale]: {
          ...(editing.translations?.[activeLocale] || {}),
          [field]: value,
        },
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#f5f2eb]">{config.title}</h1>
          <p className="text-sm text-[#9c978c] mt-1">{config.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#c9a24b] text-[#09090b] font-semibold text-sm hover:bg-[#dfc070] transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Yangi qo‘shish
        </button>
      </div>

      {toast && (
        <div
          className={`p-3.5 rounded-xl border text-sm flex items-center gap-2.5 ${
            toast.kind === "ok"
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
              : "border-red-500/35 bg-red-500/10 text-red-200"
          }`}
        >
          {toast.kind === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {toast.text}
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#8d887d] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Qidirish..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111115] border border-white/10 text-sm text-[#f5f2eb] focus:outline-none focus:border-[#c9a24b]/60"
        />
      </div>

      {/* Table */}
      <div className="luxury-card rounded-2xl overflow-hidden border border-white/[0.08]">
        {loading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-sm text-[#9c978c]">
            <Loader2 className="w-4 h-4 animate-spin text-[#c9a24b]" /> Yuklanmoqda...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#9c978c]">
            Hozircha ma’lumot yo‘q. Yuqoridagi “Yangi qo‘shish” tugmasini bosing.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-[#9c978c]">
                <tr>
                  <th className="px-5 py-3.5">Nomi</th>
                  <th className="px-4 py-3.5">Tillar</th>
                  {config.hasStatus !== false && <th className="px-4 py-3.5">Holati</th>}
                  <th className="px-5 py-3.5 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map((item) => {
                  const langs = LOCALES.filter((l) => {
                    const obj = item.translations?.[l];
                    return obj && Object.values(obj).some((v) => typeof v === "string" && v.trim());
                  });
                  return (
                    <tr key={item.id} className="hover:bg-white/[0.02] transition">
                      <td className="px-5 py-4 font-medium text-[#f0ece3]">
                        {getItemTitle(item)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-1">
                          {LOCALES.map((loc) => (
                            <span
                              key={loc}
                              className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                                langs.includes(loc)
                                  ? "bg-[#c9a24b]/20 text-[#e6cb85]"
                                  : "bg-white/5 text-[#66625a]"
                              }`}
                            >
                              {LOCALE_LABELS[loc].code}
                            </span>
                          ))}
                        </div>
                      </td>
                      {config.hasStatus !== false && (
                        <td className="px-4 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs ${
                              STATUS_COLORS[item.status || "draft"] || "bg-white/10"
                            }`}
                          >
                            {STATUS_OPTIONS.find((s) => s.value === item.status)?.label ||
                              item.status}
                          </span>
                        </td>
                      )}
                      <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/12 text-xs text-[#e6cb85] hover:border-[#c9a24b]/50 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Tahrirlash
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-500/25 text-xs text-red-300 hover:bg-red-500/10 cursor-pointer"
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

      {/* Create / Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 sm:p-6">
          <form
            onSubmit={handleSave}
            className="w-full max-w-3xl bg-[#0e0e12] border border-[#c9a24b]/30 rounded-3xl p-6 sm:p-8 space-y-6 my-8 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
              <h2 className="font-serif text-2xl sm:text-3xl text-[#f5f2eb]">
                {isNew ? "Yangi qo‘shish" : "Tahrirlash"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-2 rounded-full border border-white/10 text-[#c9c4b8] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Common fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {config.hasStatus !== false && (
                <div>
                  <label className="block text-xs text-[#9c978c] mb-1.5">Nashr holati</label>
                  <select
                    value={editing.status || "draft"}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm text-[#f5f2eb] focus:outline-none focus:border-[#c9a24b]/60"
                  >
                    {STATUS_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {config.hasSchedule && editing.status === "scheduled" && (
                <div>
                  <label className="block text-xs text-[#9c978c] mb-1.5">
                    Rejalashtirilgan sana va vaqt
                  </label>
                  <input
                    type="datetime-local"
                    value={
                      editing.scheduledAt
                        ? new Date(String(editing.scheduledAt)).toISOString().slice(0, 16)
                        : ""
                    }
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        scheduledAt: e.target.value ? new Date(e.target.value).toISOString() : null,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm text-[#f5f2eb]"
                  />
                </div>
              )}

              {config.fields.map((f) => {
                const fullWidth = f.type === "image" || f.type === "stringlist" || f.type === "textarea";
                return (
                  <div key={f.name} className={fullWidth ? "sm:col-span-2" : ""}>
                    <label className="block text-xs text-[#9c978c] mb-1.5">{f.label}</label>
                    {f.type === "select" ? (
                      <select
                        value={String(editing[f.name] ?? "")}
                        onChange={(e) => setEditing({ ...editing, [f.name]: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm text-[#f5f2eb]"
                      >
                        {f.options?.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ) : f.type === "checkbox" ? (
                      <label className="inline-flex items-center gap-2 text-sm text-[#dcd7cc] cursor-pointer py-2">
                        <input
                          type="checkbox"
                          checked={Boolean(editing[f.name])}
                          onChange={(e) => setEditing({ ...editing, [f.name]: e.target.checked })}
                          className="accent-[#c9a24b] w-4 h-4"
                        />
                        {f.label}
                      </label>
                    ) : f.type === "image" ? (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <input
                          type="text"
                          value={String(editing[f.name] ?? "")}
                          onChange={(e) => setEditing({ ...editing, [f.name]: e.target.value })}
                          placeholder="/api/media/... yoki https://..."
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm text-[#f5f2eb]"
                        />
                        <MediaUploader
                          folder={config.resource}
                          label="Yuklash"
                          onUploaded={(asset) => setEditing({ ...editing, [f.name]: asset.url })}
                        />
                      </div>
                    ) : f.type === "stringlist" ? (
                      <textarea
                        rows={3}
                        value={
                          Array.isArray(editing[f.name])
                            ? (editing[f.name] as string[]).join("\n")
                            : ""
                        }
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            [f.name]: e.target.value
                              .split("\n")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="Har bir rasm manzilini alohida qatorga yozing"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-xs text-[#f5f2eb]"
                      />
                    ) : (
                      <input
                        type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                        required={f.required}
                        value={String(editing[f.name] ?? "")}
                        onChange={(e) => setEditing({ ...editing, [f.name]: e.target.value })}
                        placeholder={f.placeholder}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm text-[#f5f2eb]"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Multilingual tabs */}
            {config.localizedFields.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-white/[0.08]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#c9a24b]">
                    Ko‘p tilli kontent (alohida kiritiladi)
                  </p>
                  <div className="flex gap-1.5">
                    {LOCALES.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setActiveLocale(loc)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                          activeLocale === loc
                            ? "bg-[#c9a24b] text-[#09090b]"
                            : "border border-white/12 text-[#c9c4b8] hover:border-[#c9a24b]/40"
                        }`}
                      >
                        {LOCALE_LABELS[loc].nativeName}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {config.localizedFields.map((f) => {
                    const val = editing.translations?.[activeLocale]?.[f.name] || "";
                    return (
                      <div key={f.name}>
                        <label className="block text-xs text-[#9c978c] mb-1.5">
                          {f.label} ({LOCALE_LABELS[activeLocale].code})
                        </label>
                        {f.type === "richtext" ? (
                          <RichTextEditor
                            value={val}
                            onChange={(html) => setLocField(f.name, html)}
                            placeholder={f.placeholder}
                          />
                        ) : f.type === "textarea" ? (
                          <textarea
                            rows={3}
                            value={val}
                            onChange={(e) => setLocField(f.name, e.target.value)}
                            placeholder={f.placeholder}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm text-[#f5f2eb] focus:outline-none focus:border-[#c9a24b]/60"
                          />
                        ) : (
                          <input
                            type="text"
                            value={val}
                            onChange={(e) => setLocField(f.name, e.target.value)}
                            placeholder={f.placeholder}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm text-[#f5f2eb] focus:outline-none focus:border-[#c9a24b]/60"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-5 py-2.5 rounded-full border border-white/12 text-sm text-[#c9c4b8] cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#c9a24b] text-[#09090b] font-semibold text-sm hover:bg-[#dfc070] disabled:opacity-60 cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {saving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#111115] border border-red-500/35 rounded-2xl p-6 space-y-5">
            <h3 className="font-serif text-2xl text-[#f5f2eb]">O‘chirishni tasdiqlang</h3>
            <p className="text-sm text-[#b2ada2] leading-relaxed">
              <strong className="text-white">{getItemTitle(deleteTarget)}</strong> yozuvi
              butunlay o‘chiriladi. Davom etishni xohlaysizmi?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-full border border-white/15 text-xs text-[#c9c4b8] cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
              >
                Ha, o‘chirish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
