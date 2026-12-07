import { useEffect, useState } from "react";
import { Loader2, Save, ShieldCheck } from "lucide-react";

const ACTIVITIES = [
  { key: "play", label: "اختبارات ZAD PLAY" },
  { key: "exam", label: "الامتحانات" },
  { key: "homework", label: "الواجبات" },
];

const STAGES = [3, 7, 15, 30, 60, 100];

export default function BuddySettings({ config, onSave, busy }) {
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (config) setForm({ ...config, activities: config.activities || [] });
  }, [config]);

  if (!form) return null;
  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));
  const toggle = (key) => set({
    activities: form.activities.includes(key) ? form.activities.filter((a) => a !== key) : [...form.activities, key],
  });

  const submit = async () => {
    const done = await onSave(form);
    if (done) setSaved("تم حفظ إعدادات Study Buddy");
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold"><ShieldCheck className="h-4 w-4 text-primary" /> تشغيل الميزة</p>
            <p className="text-[10px] text-muted-foreground">لو مقفولة، صفحة Study Buddy بتظهر للطالب كمتوقفة بدون احتساب أي استريك.</p>
          </div>
          <button
            onClick={() => set({ enabled: !form.enabled })}
            className={`rounded-xl px-4 py-2 text-[11px] font-extrabold ${form.enabled ? "bg-emerald-500 text-white" : "border border-border text-muted-foreground"}`}
          >
            {form.enabled ? "شغالة ✅" : "متوقفة"}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="font-heading text-sm font-extrabold">الأنشطة اللي بتتحسب</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {ACTIVITIES.map((activity) => (
            <button
              key={activity.key}
              onClick={() => toggle(activity.key)}
              className={`rounded-xl border px-3 py-1.5 text-[11px] font-bold ${form.activities.includes(activity.key) ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
            >
              {activity.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">مشاهدة الفيديو أو تسجيل الدخول لوحدهما مش بيتحسبوا أبدًا.</p>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <label className="block">
            <span className="text-[10px] font-bold text-muted-foreground">أقل هدف يومي مسموح</span>
            <input
              value={form.min_daily ?? 3}
              onChange={(e) => set({ min_daily: Number(e.target.value.replace(/\D/g, "") || 1) })}
              className="mt-1 w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs"
              inputMode="numeric"
            />
          </label>
          <label className="block">
            <span className="text-[10px] font-bold text-muted-foreground">أقصى عدد شراكات للطالب</span>
            <input
              value={form.max_partners ?? 1}
              onChange={(e) => set({ max_partners: Number(e.target.value.replace(/\D/g, "") || 1) })}
              className="mt-1 w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs"
              inputMode="numeric"
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="font-heading text-sm font-extrabold">مكافآت النقاط</p>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {STAGES.map((stage) => (
            <label key={stage} className="block">
              <span className="text-[10px] font-bold text-muted-foreground">{stage} يوم</span>
              <input
                value={form[`reward_${stage}`] ?? 0}
                onChange={(e) => set({ [`reward_${stage}`]: Number(e.target.value.replace(/\D/g, "") || 0) })}
                className="mt-1 w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs"
                inputMode="numeric"
              />
            </label>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">المكافأة بتتقبض مرة واحدة لكل مرحلة ولكل طالب، وبتتحوّل لنقاط ZAD وشارة في الملف الشخصي.</p>
      </div>

      {saved && <p className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] font-bold text-emerald-400">{saved}</p>}

      <button onClick={submit} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ الإعدادات
      </button>
    </div>
  );
}