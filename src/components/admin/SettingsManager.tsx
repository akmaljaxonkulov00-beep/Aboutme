"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { AllSiteSettings } from "@/lib/settings";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/config";
import { MediaUploader } from "./MediaUploader";
import { RichTextEditor } from "./RichTextEditor";

export function SettingsManager() {
  const [settings, setSettings] = useState<AllSiteSettings | null>(null);
  const [section, setSection] = useState<"general" | "about_profile" | "contact" | "seo">("general");
  const [loc, setLoc] = useState<Locale>("uz");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: { ok: boolean; data?: AllSiteSettings }) => {
        if (j.ok && j.data) setSettings(j.data);
      });
  }, []);

  if (!settings) {
    return (
      <div className="p-10 text-center text-sm text-[#9c978c]">
        <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Yuklanmoqda...
      </div>
    );
  }

  const save = async (key: "general" | "about_profile" | "contact" | "seo", value: Record<string, unknown>) => {
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      const json = (await res.json()) as { ok: boolean; data?: AllSiteSettings };
      if (json.ok && json.data) {
        setSettings(json.data);
        setSavedMsg("Saqlandi — o‘zgarishlar darhol saytda yangilandi.");
        setTimeout(() => setSavedMsg(null), 3500);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#f5f2eb]">Sayt sozlamalari</h1>
        <p className="text-sm text-[#9c978c] mt-1">
          Umumiy ma’lumotlar, tarjimai hol, ijtimoiy tarmoqlar va SEO sozlamalari.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "general", label: "Asosiy" },
            { id: "about_profile", label: "Men haqimda" },
            { id: "contact", label: "Aloqa" },
            { id: "seo", label: "SEO" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id as typeof section)}
              className={`px-4 py-2 rounded-full text-xs cursor-pointer ${
                section === t.id ? "bg-[#c9a24b] text-[#09090b] font-semibold" : "border border-white/12 text-[#c9c4b8]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5">
          {LOCALES.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLoc(l)}
              className={`px-3 py-1.5 rounded-full text-xs cursor-pointer ${
                loc === l ? "bg-white/15 text-[#e6cb85]" : "text-[#8d887d]"
              }`}
            >
              {LOCALE_LABELS[l].code}
            </button>
          ))}
        </div>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-emerald-200 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {savedMsg}
        </div>
      )}

      {section === "general" && (
        <div className="luxury-card rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#9c978c] mb-1.5">Sayt egasi</label>
              <input
                value={settings.general.ownerName}
                onChange={(e) => setSettings({ ...settings, general: { ...settings.general, ownerName: e.target.value } })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#9c978c] mb-1.5">Sayt nomi</label>
              <input
                value={settings.general.siteTitle}
                onChange={(e) => setSettings({ ...settings, general: { ...settings.general, siteTitle: e.target.value } })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#9c978c] mb-1.5">Shaxsiy portret URL</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                value={settings.general.portraitUrl}
                onChange={(e) => setSettings({ ...settings, general: { ...settings.general, portraitUrl: e.target.value } })}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
              />
              <MediaUploader
                folder="portrait"
                label="Portret yuklash"
                onUploaded={(a) => setSettings({ ...settings, general: { ...settings.general, portraitUrl: a.url } })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#9c978c] mb-1.5">Shior ({loc.toUpperCase()})</label>
            <input
              value={settings.general.slogan[loc]?.text || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  general: {
                    ...settings.general,
                    slogan: { ...settings.general.slogan, [loc]: { text: e.target.value } },
                  },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-[#9c978c] mb-1.5">Asosiy g‘oya ({loc.toUpperCase()})</label>
            <textarea
              rows={3}
              value={settings.general.coreIdea[loc]?.text || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  general: {
                    ...settings.general,
                    coreIdea: { ...settings.general.coreIdea, [loc]: { text: e.target.value } },
                  },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-[#9c978c] mb-1.5">Qisqacha tanishtiruv ({loc.toUpperCase()})</label>
            <textarea
              rows={3}
              value={settings.general.heroIntro[loc]?.text || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  general: {
                    ...settings.general,
                    heroIntro: { ...settings.general.heroIntro, [loc]: { text: e.target.value } },
                  },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
            />
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => save("general", settings.general as unknown as Record<string, unknown>)}
            className="px-6 py-2.5 rounded-full bg-[#c9a24b] text-[#09090b] font-semibold text-sm cursor-pointer"
          >
            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      )}

      {section === "about_profile" && (
        <div className="luxury-card rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="To‘liq ism-familiya"
              value={settings.aboutProfile.fullName}
              onChange={(e) => setSettings({ ...settings, aboutProfile: { ...settings.aboutProfile, fullName: e.target.value } })}
              className="px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
            />
            <input
              placeholder="Tug‘ilgan sana"
              value={settings.aboutProfile.birthDate}
              onChange={(e) => setSettings({ ...settings, aboutProfile: { ...settings.aboutProfile, birthDate: e.target.value } })}
              className="px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
            />
            <input
              placeholder="Tug‘ilgan joy"
              value={settings.aboutProfile.birthPlace}
              onChange={(e) => setSettings({ ...settings, aboutProfile: { ...settings.aboutProfile, birthPlace: e.target.value } })}
              className="px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
            />
            <input
              placeholder="Qayerdan ekanligingiz"
              value={settings.aboutProfile.origin}
              onChange={(e) => setSettings({ ...settings, aboutProfile: { ...settings.aboutProfile, origin: e.target.value } })}
              className="px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#9c978c] mb-1.5">Hozirgi ta’lim ({loc.toUpperCase()})</label>
              <input
                value={settings.aboutProfile.currentEducation[loc]?.text || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aboutProfile: {
                      ...settings.aboutProfile,
                      currentEducation: { ...settings.aboutProfile.currentEducation, [loc]: { text: e.target.value } },
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#9c978c] mb-1.5">Hozirgi faoliyat ({loc.toUpperCase()})</label>
              <input
                value={settings.aboutProfile.currentActivity[loc]?.text || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aboutProfile: {
                      ...settings.aboutProfile,
                      currentActivity: { ...settings.aboutProfile.currentActivity, [loc]: { text: e.target.value } },
                    },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#9c978c] mb-1.5">Tarjimai hol ({loc.toUpperCase()})</label>
            <RichTextEditor
              value={settings.aboutProfile.biography[loc]?.html || ""}
              onChange={(html) =>
                setSettings({
                  ...settings,
                  aboutProfile: {
                    ...settings.aboutProfile,
                    biography: { ...settings.aboutProfile.biography, [loc]: { html } },
                  },
                })
              }
            />
          </div>

          <div>
            <label className="block text-xs text-[#9c978c] mb-1.5">Hayot yo‘lim ({loc.toUpperCase()})</label>
            <RichTextEditor
              value={settings.aboutProfile.lifeJourney[loc]?.html || ""}
              onChange={(html) =>
                setSettings({
                  ...settings,
                  aboutProfile: {
                    ...settings.aboutProfile,
                    lifeJourney: { ...settings.aboutProfile.lifeJourney, [loc]: { html } },
                  },
                })
              }
            />
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => save("about_profile", settings.aboutProfile as unknown as Record<string, unknown>)}
            className="px-6 py-2.5 rounded-full bg-[#c9a24b] text-[#09090b] font-semibold text-sm cursor-pointer"
          >
            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      )}

      {section === "contact" && (
        <div className="luxury-card rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { k: "publicEmail", label: "Ommaviy email" },
              { k: "telegramUrl", label: "Telegram havola" },
              { k: "instagramUrl", label: "Instagram havola" },
              { k: "linkedinUrl", label: "LinkedIn havola" },
              { k: "youtubeUrl", label: "YouTube havola" },
              { k: "githubUrl", label: "GitHub havola" },
              { k: "xUrl", label: "X / Twitter havola" },
            ].map((f) => (
              <div key={f.k}>
                <label className="block text-xs text-[#9c978c] mb-1.5">{f.label}</label>
                <input
                  value={String((settings.contact as unknown as Record<string, unknown>)[f.k] || "")}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      contact: { ...settings.contact, [f.k]: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => save("contact", settings.contact as unknown as Record<string, unknown>)}
            className="px-6 py-2.5 rounded-full bg-[#c9a24b] text-[#09090b] font-semibold text-sm cursor-pointer"
          >
            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      )}

      {section === "seo" && (
        <div className="luxury-card rounded-2xl p-6 space-y-4">
          <div>
            <label className="block text-xs text-[#9c978c] mb-1.5">Standart Title ({loc.toUpperCase()})</label>
            <input
              value={settings.seo.defaultTitle[loc]?.text || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  seo: { ...settings.seo, defaultTitle: { ...settings.seo.defaultTitle, [loc]: { text: e.target.value } } },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#9c978c] mb-1.5">Meta Description ({loc.toUpperCase()})</label>
            <textarea
              rows={3}
              value={settings.seo.defaultDescription[loc]?.text || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  seo: {
                    ...settings.seo,
                    defaultDescription: { ...settings.seo.defaultDescription, [loc]: { text: e.target.value } },
                  },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#9c978c] mb-1.5">Kalit so‘zlar</label>
            <input
              value={settings.seo.keywords}
              onChange={(e) => setSettings({ ...settings, seo: { ...settings.seo, keywords: e.target.value } })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#141419] border border-white/12 text-sm"
            />
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => save("seo", settings.seo as unknown as Record<string, unknown>)}
            className="px-6 py-2.5 rounded-full bg-[#c9a24b] text-[#09090b] font-semibold text-sm cursor-pointer"
          >
            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      )}
    </div>
  );
}
