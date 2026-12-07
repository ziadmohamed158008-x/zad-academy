import { useState } from "react";
import { Loader2, RotateCcw, ShieldCheck, SlidersHorizontal, Store, UserCog } from "lucide-react";
import { api } from "@/lib/session";

export default function PointsControlPanel({ data, onChange }) {
  const [rules, setRules] = useState({ ...data.rules });
  const [form, setForm] = useState({ student_code: "", amount: 10, reason: "" });
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const run = async (key, action, payload, message) => {
    setBusy(key);
    setError("");
    setNote("");
    try {
      const res = await api("zadStaff", action, payload);
      if (message) setNote(typeof message === "function" ? message(res) : message);
      await onChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const field = "w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs";
  const enabled = !!data.settings?.points_enabled;
  const storeEnabled = data.settings?.rewards_store_enabled !== false;

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><SlidersHorizontal className="h-4 w-4 text-primary" /> تحكم الإدارة في النقاط</p>

      {error && <p className="mb-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] text-destructive">{error}</p>}
      {note && <p className="mb-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] font-bold text-emerald-400">{note}</p>}

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          onClick={() => run("toggle", "points.toggle", { enabled: !enabled }, !enabled ? "تم تفعيل نظام النقاط" : "تم إيقاف نظام النقاط")}
          disabled={busy === "toggle"}
          className={`rounded-xl border px-3 py-2.5 text-[11px] font-bold disabled:opacity-60 ${enabled ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400" : "border-rose-500/40 bg-rose-500/10 text-rose-400"}`}
        >
          {enabled ? "نظام النقاط مفعّل — اضغط للإيقاف" : "نظام النقاط متوقف — اضغط للتفعيل"}
        </button>
        <button
          onClick={() => run("store", "points.store_toggle", { enabled: !storeEnabled }, !storeEnabled ? "تم فتح متجر المكافآت" : "تم إيقاف متجر المكافآت")}
          disabled={busy === "store"}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border px-3 py-2.5 text-[11px] font-bold disabled:opacity-60"
        >
          <Store className="h-3.5 w-3.5" /> {storeEnabled ? "إيقاف متجر المكافآت" : "فتح متجر المكافآت"}
        </button>
      </div>

      <div className="mt-3 rounded-xl border border-border bg-background/40 p-3">
        <p className="mb-2 text-[11px] font-bold">نقاط كل نشاط</p>
        <div className="grid gap-2 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-[10px] text-muted-foreground">إكمال درس</span>
            <input type="number" min="0" value={rules.lesson} onChange={(e) => setRules((r) => ({ ...r, lesson: Number(e.target.value || 0) }))} className={field} dir="ltr" />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] text-muted-foreground">نجاح امتحان</span>
            <input type="number" min="0" value={rules.exam_pass} onChange={(e) => setRules((r) => ({ ...r, exam_pass: Number(e.target.value || 0) }))} className={field} dir="ltr" />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] text-muted-foreground">درجة نهائية</span>
            <input type="number" min="0" value={rules.full_marks} onChange={(e) => setRules((r) => ({ ...r, full_marks: Number(e.target.value || 0) }))} className={field} dir="ltr" />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] text-muted-foreground">حضور حصة سنتر</span>
            <input type="number" min="0" value={rules.attendance ?? 0} onChange={(e) => setRules((r) => ({ ...r, attendance: Number(e.target.value || 0) }))} className={field} dir="ltr" />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] text-muted-foreground">تسليم واجب</span>
            <input type="number" min="0" value={rules.homework ?? 0} onChange={(e) => setRules((r) => ({ ...r, homework: Number(e.target.value || 0) }))} className={field} dir="ltr" />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] text-muted-foreground">نجاح امتحان سنتر</span>
            <input type="number" min="0" value={rules.center_exam ?? 0} onChange={(e) => setRules((r) => ({ ...r, center_exam: Number(e.target.value || 0) }))} className={field} dir="ltr" />
          </label>
        </div>
        <button onClick={() => run("rules", "points.rules", rules, "تم حفظ قواعد النقاط")} disabled={busy === "rules"} className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60">
          {busy === "rules" && <Loader2 className="h-3 w-3 animate-spin" />} حفظ القواعد
        </button>
      </div>

      <div className="mt-3 rounded-xl border border-border bg-background/40 p-3">
        <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold"><UserCog className="h-3.5 w-3.5 text-accent" /> إضافة أو خصم نقاط يدويًا</p>
        <div className="grid gap-2 sm:grid-cols-3">
          <input value={form.student_code} onChange={(e) => setForm((f) => ({ ...f, student_code: e.target.value }))} placeholder="كود الطالب ZAD-xxxxx" className={field} dir="ltr" />
          <input type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value || 0) }))} placeholder="النقاط (+ أو -)" className={field} dir="ltr" />
          <input value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} placeholder="السبب (إجباري)" className={field} />
        </div>
        <button
          onClick={() => run("adjust", "points.adjust", form, (res) => `تم التعديل — رصيد ${res.student.full_name} بقى ${res.total} نقطة`)}
          disabled={busy === "adjust"}
          className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-[11px] font-bold text-accent-foreground disabled:opacity-60"
        >
          {busy === "adjust" && <Loader2 className="h-3 w-3 animate-spin" />} تطبيق التعديل
        </button>
        <p className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-muted-foreground"><ShieldCheck className="h-3 w-3" /> كل تعديل بيتسجل باسم المسؤول والسبب والتاريخ</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-3 py-2.5">
        <p className="text-[11px] font-bold">تصفير الترتيب الدوري</p>
        <button
          onClick={() => {
            if (!window.confirm("تصفير الترتيب الدوري؟ النقاط نفسها هتفضل محفوظة، الترتيب هيبدأ من الصفر.")) return;
            run("reset", "points.reset_leaderboard", {}, "تم تصفير الترتيب الدوري");
          }}
          disabled={busy === "reset"}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-[11px] font-bold text-amber-950 disabled:opacity-60"
        >
          {busy === "reset" ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCcw className="h-3 w-3" />} تصفير
        </button>
      </div>
    </div>
  );
}