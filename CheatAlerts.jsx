import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, ShieldAlert, ShieldOff, ShieldCheck, RefreshCw } from "lucide-react";
import { playApi } from "@/lib/play";
import { api } from "@/lib/session";
import { toast } from "sonner";

const SEVERITY = {
  high: "border-rose-500/50 bg-rose-500/10 text-rose-300",
  medium: "border-amber-500/50 bg-amber-500/10 text-amber-300",
  low: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
};

const SOURCE = { play: "ZAD PLAY", exam: "امتحان" };

export default function CheatAlerts() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [reason, setReason] = useState({});
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await playApi("playAdmin.integrity", { status: "pending" });
      setItems(res.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const run = async (action, flag, message) => {
    setBusy(flag.id + action);
    setError("");
    try {
      await api("zadStaff", action, { student_id: flag.student_id, reason: reason[flag.id] || "" });
      toast.success(message);
      await load();
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card/60 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold"><ShieldAlert className="h-4 w-4 text-rose-400" /> محاولات الغش ({items.length})</p>
        <button onClick={load} disabled={loading} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-bold text-muted-foreground">
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />} تحديث
        </button>
      </div>
      <p className="text-[10px] text-muted-foreground">كل محاولة تصوير أو نسخ أو خروج من شاشة امتحان/ZAD PLAY بتظهر هنا — تقدر تحذّر الطالب أو توقف حسابه فورًا.</p>

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] font-bold text-destructive">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-3 text-center text-[11px] font-bold text-emerald-400">مفيش محاولات غش بانتظار المراجعة ✅</p>
      ) : (
        <div className="space-y-2">
          {items.slice(0, 40).map((flag) => (
            <div key={flag.id} className={`rounded-xl border p-3 ${SEVERITY[flag.severity] || SEVERITY.low}`}>
              <div className="flex flex-wrap items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                <p className="text-xs font-extrabold">{flag.student_name || "طالب"}</p>
                <span className="text-[9px] opacity-80" dir="ltr">{flag.student_code}</span>
                <span className="rounded-lg bg-background/40 px-2 py-0.5 text-[9px] font-bold">{SOURCE[flag.source] || flag.source}</span>
                <span className="text-[9px] opacity-80">{flag.grade} • خطر {flag.risk_score ?? 0}</span>
                <span className="text-[9px] opacity-70">{flag.created_date ? new Date(flag.created_date).toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" }) : ""}</span>
              </div>
              {flag.signals?.length > 0 && (
                <p className="mt-1 text-[10px] opacity-80">{flag.signals.slice(0, 4).map((s) => s.label || s.code).join(" • ")}</p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <input
                  value={reason[flag.id] || ""}
                  onChange={(e) => setReason((r) => ({ ...r, [flag.id]: e.target.value }))}
                  placeholder="سبب التحذير / الإيقاف"
                  className="min-w-0 flex-1 rounded-lg border border-border bg-background/60 px-2 py-1 text-[10px] text-foreground"
                />
                <button
                  onClick={() => run("students.warn", flag, "تم إرسال التحذير للطالب")}
                  disabled={!!busy}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-500/50 bg-amber-500/15 px-2.5 py-1.5 text-[10px] font-bold text-amber-300 disabled:opacity-60"
                >
                  {busy === flag.id + "students.warn" ? <Loader2 className="h-3 w-3 animate-spin" /> : <ShieldAlert className="h-3 w-3" />} تحذير
                </button>
                <button
                  onClick={() => run("students.suspend", flag, "تم إيقاف الحساب")}
                  disabled={!!busy}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-500/15 px-2.5 py-1.5 text-[10px] font-bold text-rose-300 disabled:opacity-60"
                >
                  {busy === flag.id + "students.suspend" ? <Loader2 className="h-3 w-3 animate-spin" /> : <ShieldOff className="h-3 w-3" />} إيقاف الحساب
                </button>
                <button
                  onClick={() => run("students.reactivate", flag, "تم تفعيل الحساب")}
                  disabled={!!busy}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 px-2.5 py-1.5 text-[10px] font-bold text-emerald-300 disabled:opacity-60"
                >
                  <ShieldCheck className="h-3 w-3" /> تشغيل
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}