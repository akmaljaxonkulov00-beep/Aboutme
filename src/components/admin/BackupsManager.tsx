"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  DatabaseBackup,
  Download,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

interface BackupRow {
  id: string;
  filename: string;
  storageKey: string;
  storageMode: string;
  sizeBytes: number;
  sha256: string;
  kind: string;
  status: string;
  createdBy: string;
  createdAt: string;
}

interface HealthData {
  database: { ok: boolean; mode: string; latencyMs: number; error?: string };
  storage: { mode: string; isExternalCloud: boolean; warning: string | null };
  auth: { googleOAuthConfigured: boolean; adminEmailLocked: string; cronConfigured: boolean };
  integrityCounts: Record<string, number>;
  recentAudit: Array<{ id: string; action: string; entityType: string; actorEmail: string; createdAt: string }>;
  recentErrors: Array<{ id: string; source: string; message: string; level: string; createdAt: string }>;
}

export function BackupsManager() {
  const [backups, setBackups] = useState<BackupRow[]>([]);
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<BackupRow | null>(null);
  const [confirmPhrase, setConfirmPhrase] = useState("");
  const [restoring, setRestoring] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, hRes] = await Promise.all([
        fetch("/api/admin/backups", { cache: "no-store" }),
        fetch("/api/admin/health", { cache: "no-store" }),
      ]);
      const bJson = (await bRes.json()) as { ok: boolean; data?: BackupRow[] };
      const hJson = (await hRes.json()) as { ok: boolean; data?: HealthData };
      if (bJson.ok && bJson.data) setBackups(bJson.data);
      if (hJson.ok && hJson.data) setHealth(hJson.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async () => {
    setCreating(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/backups", { method: "POST" });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (json.ok) {
        setMessage({ kind: "ok", text: "Zaxira nusxasi muvaffaqiyatli yaratildi." });
        await load();
      } else {
        setMessage({ kind: "err", text: json.error || "Zaxira yaratib bo‘lmadi." });
      }
    } finally {
      setCreating(false);
    }
  };

  const handleRestore = async () => {
    if (!restoreTarget) return;
    setRestoring(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/backups/${restoreTarget.id}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmPhrase }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (json.ok) {
        setMessage({
          kind: "ok",
          text: "Ma’lumotlar tiklandi! Tiklashdan oldingi holat alohida xavfsiz nusxa sifatida saqlandi.",
        });
        setRestoreTarget(null);
        setConfirmPhrase("");
        await load();
      } else {
        setMessage({ kind: "err", text: json.error || "Tiklashda xatolik." });
      }
    } finally {
      setRestoring(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-sm text-[#9c978c]">
        <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Yuklanmoqda...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#f5f2eb]">Zaxira nusxalari va tizim holati</h1>
          <p className="text-sm text-[#9c978c] mt-1">
            Ma’lumotlar bazasi yaxlitligi, kunlik avtomatik backup va eksport/tiklash boshqaruvi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href="/api/admin/backups/download?mode=export"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/15 text-xs text-[#e8e4db] hover:border-[#c9a24b]/50"
          >
            <Download className="w-4 h-4" /> JSON Eksport
          </a>
          <button
            type="button"
            disabled={creating}
            onClick={handleCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c9a24b] text-[#09090b] font-semibold text-xs hover:bg-[#dfc070] cursor-pointer"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <DatabaseBackup className="w-4 h-4" />}
            Zaxira yaratish
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-2 ${
            message.kind === "ok"
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
              : "border-red-500/35 bg-red-500/10 text-red-200"
          }`}
        >
          {message.kind === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {message.text}
        </div>
      )}

      {health?.storage.warning && (
        <div className="p-4 rounded-2xl border border-amber-500/35 bg-amber-500/10 text-amber-200 text-xs sm:text-sm flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{health.storage.warning}</p>
        </div>
      )}

      {/* System Health Cards */}
      {health && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="luxury-card rounded-2xl p-5 space-y-2">
            <p className="text-xs uppercase tracking-wider text-[#9c978c]">Ma’lumotlar bazasi</p>
            <p className="text-lg font-medium text-[#f5f2eb]">
              {health.database.ok ? "Ishlayapti" : "Xatolik"} ({health.database.mode.toUpperCase()})
            </p>
            <p className="text-xs text-[#8d887d]">Javob vaqti: {health.database.latencyMs} ms</p>
          </div>
          <div className="luxury-card rounded-2xl p-5 space-y-2">
            <p className="text-xs uppercase tracking-wider text-[#9c978c]">Fayl saqlash</p>
            <p className="text-lg font-medium text-[#f5f2eb]">{health.storage.mode.toUpperCase()}</p>
            <p className="text-xs text-[#8d887d]">
              {health.storage.isExternalCloud ? "Doimiy Cloud Storage" : "Lokal disk (./data/)"}
            </p>
          </div>
          <div className="luxury-card rounded-2xl p-5 space-y-2">
            <p className="text-xs uppercase tracking-wider text-[#9c978c]">Xavfsizlik</p>
            <p className="text-sm font-medium text-[#e6cb85] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              {health.auth.adminEmailLocked}
            </p>
            <p className="text-xs text-[#8d887d]">
              Google OAuth: {health.auth.googleOAuthConfigured ? "Sozlangan" : "Sozlanmagan"} · Cron:{" "}
              {health.auth.cronConfigured ? "Faol" : "Sozlanmagan"}
            </p>
          </div>
        </div>
      )}

      {/* Backup Table */}
      <div className="luxury-card rounded-2xl overflow-hidden border border-white/[0.08]">
        <div className="px-5 py-4 border-b border-white/[0.08]">
          <h2 className="font-serif text-2xl text-[#f5f2eb]">Zaxira nusxalari ro‘yxati</h2>
        </div>
        {backups.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#9c978c]">
            Hozircha zaxira nusxalari yaratilmagan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-white/[0.03] text-[#9c978c] uppercase text-[11px]">
                <tr>
                  <th className="px-5 py-3">Fayl</th>
                  <th className="px-4 py-3">Turi</th>
                  <th className="px-4 py-3">Hajmi</th>
                  <th className="px-4 py-3">Sana</th>
                  <th className="px-5 py-3 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {backups.map((b) => (
                  <tr key={b.id}>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#f0ece3]">{b.filename}</td>
                    <td className="px-4 py-3.5">{b.kind}</td>
                    <td className="px-4 py-3.5">{(b.sizeBytes / 1024).toFixed(1)} KB</td>
                    <td className="px-4 py-3.5 text-[#9c978c]">
                      {new Date(b.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-2">
                      <a
                        href={`/api/admin/backups/download?key=${encodeURIComponent(b.storageKey)}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/12 text-xs text-[#e6cb85]"
                      >
                        <Download className="w-3.5 h-3.5" /> Yuklash
                      </a>
                      {b.status === "completed" && (
                        <button
                          type="button"
                          onClick={() => {
                            setRestoreTarget(b);
                            setConfirmPhrase("");
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-amber-500/30 text-xs text-amber-300 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Tiklash
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Audit & Error Logs */}
      {health && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="luxury-card rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-xl text-[#f5f2eb]">Audit jurnali (so‘nggi amallar)</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
              {health.recentAudit.length === 0 ? (
                <p className="text-[#888378]">Yozuvlar yo‘q.</p>
              ) : (
                health.recentAudit.map((a) => (
                  <div key={a.id} className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05] flex justify-between gap-2">
                    <span className="text-[#e6cb85]">
                      {a.action} · {a.entityType}
                    </span>
                    <span className="text-[#8d887d] shrink-0">
                      {new Date(a.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="luxury-card rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-xl text-[#f5f2eb]">Xatoliklar jurnali</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
              {health.recentErrors.length === 0 ? (
                <p className="text-emerald-300/80">Xatoliklar qayd etilmagan.</p>
              ) : (
                health.recentErrors.map((e) => (
                  <div key={e.id} className="p-2.5 rounded-lg bg-red-500/5 border border-red-500/20">
                    <p className="text-red-300 font-medium">{e.source}</p>
                    <p className="text-[#d6d1c6] mt-0.5">{e.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {restoreTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#111115] border border-amber-500/40 rounded-2xl p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#f5f2eb]">Zaxiradan tiklashni tasdiqlang</h3>
            <p className="text-xs sm:text-sm text-[#b2ada2] leading-relaxed">
              Tiklashdan oldin amaldagi barcha ma’lumotlar avtomatik ravishda alohida
              xavfsiz nusxa sifatida saqlanadi. Davom etish uchun quyida{" "}
              <strong className="text-amber-300">TIKLASH</strong> so‘zini yozing:
            </p>
            <input
              type="text"
              value={confirmPhrase}
              onChange={(e) => setConfirmPhrase(e.target.value)}
              placeholder="TIKLASH"
              className="w-full px-4 py-2.5 rounded-xl bg-[#0b0b0e] border border-white/15 text-sm text-[#f5f2eb]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRestoreTarget(null)}
                className="px-4 py-2 rounded-full border border-white/15 text-xs text-[#c9c4b8] cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                disabled={confirmPhrase !== "TIKLASH" || restoring}
                onClick={handleRestore}
                className="px-5 py-2 rounded-full bg-amber-500 text-[#09090b] font-semibold text-xs disabled:opacity-40 cursor-pointer"
              >
                {restoring ? "Tiklanmoqda..." : "Tiklash"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
