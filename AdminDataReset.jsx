import { useEffect, useState } from "react";
import { Loader2, Trash2, AlertTriangle } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { api } from "@/lib/session";

export default function AdminDataReset() {
  const [items, setItems] = useState(null);
  const [openKey, setOpenKey] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    const res = await api("zadStaff", "data.scopes");
    setItems(res.items || []);
  };

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  const clear = async (scope) => {
    setBusy(scope.key);
    setError("");
    setNotice("");
    try {
      const res = await api("zadStaff", "data.clear", { scope: scope.key, confirm: confirmText });
      const total = Object.values(res.deleted || {}).reduce((sum, n) => sum + Number(n || 0), 0);
      setNotice(`تم مسح «${scope.label}» — ${total} سجل`);
      setOpenKey("");
      setConfirmText("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="مسح البيانات" description="اختار القسم اللي عايز تمسح بياناته — المسح نهائي ومش بيرجع" />

      <p className="mb-4 flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-3 text-xs font-semibold text-amber-400">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        خد نسخة احتياطية من «أرشيف السنة» في الإعدادات قبل أي مسح. حسابات الإدارة والإعدادات مش بتتمسح.
      </p>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}
      {notice && <p className="mb-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">{notice}</p>}

      {items === null ? (
        <div className="grid place-items-center py-16 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((scope) => {
            const open = openKey === scope.key;
            const isAll = scope.key === "all";
            return (
              <div
                key={scope.key}
                className={`rounded-2xl border p-4 ${isAll ? "border-destructive/40 bg-destructive/5" : "border-border bg-card/60"}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-heading text-sm font-bold">{scope.label}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{scope.hint}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-muted px-2 py-1 text-[10px] font-bold text-muted-foreground">{scope.records} سجل</span>
                    <button
                      onClick={() => {
                        setOpenKey(open ? "" : scope.key);
                        setConfirmText("");
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold ${
                        isAll ? "bg-destructive text-destructive-foreground" : "border border-destructive/40 text-destructive"
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" /> مسح
                    </button>
                  </div>
                </div>

                {open && (
                  <div className="mt-3 rounded-xl border border-border bg-background/60 p-3">
                    <p className="text-[11px] font-bold">اكتب «احذف» للتأكيد</p>
                    <div className="mt-2 flex gap-2">
                      <input
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                        placeholder="احذف"
                        className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-sm"
                      />
                      <button
                        onClick={() => clear(scope)}
                        disabled={busy === scope.key || confirmText.trim() !== "احذف"}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-destructive px-4 py-2 text-xs font-bold text-destructive-foreground disabled:opacity-50"
                      >
                        {busy === scope.key ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} تأكيد المسح
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}