import { useEffect, useState } from "react";
import { BellRing, Loader2, Save, Send, ToggleLeft, ToggleRight, Clock } from "lucide-react";

const ICONS = { exam: "📝", homework: "📋", lesson: "📚" };

export default function ReminderPlanCard({ plan, busy, onSave, onSendNow }) {
  const [form, setForm] = useState({
    enabled: plan.enabled !== false,
    send_time: plan.send_time || "18:00",
    title: plan.title || "",
    body: plan.body || "",
    link: plan.link || "",
  });

  useEffect(() => {
    setForm({
      enabled: plan.enabled !== false,
      send_time: plan.send_time || "18:00",
      title: plan.title || "",
      body: plan.body || "",
      link: plan.link || "",
    });
  }, [plan.id, plan.enabled, plan.send_time, plan.title, plan.body, plan.link]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const saving = busy === `save-${plan.kind}`;
  const sending = busy === `send-${plan.kind}`;

  return (
    <div className="rounded-2xl border border-border bg-card/50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-heading text-sm font-extrabold">
            <span className="me-1">{ICONS[plan.kind] || "🔔"}</span>
            تذكير {plan.label}
          </p>
          <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
            {plan.last_sent_date
              ? `آخر إرسال: ${plan.last_sent_date} — ${Number(plan.last_count || 0)} طالب`
              : "لسه ما اتبعتش تلقائي"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => set("enabled", !form.enabled)}
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold transition ${
            form.enabled
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
              : "border-border bg-background/60 text-muted-foreground"
          }`}
        >
          {form.enabled ? <ToggleRight className="h-3.5 w-3.5" /> : <ToggleLeft className="h-3.5 w-3.5" />}
          {form.enabled ? "شغال" : "متوقف"}
        </button>
      </div>

      <div className="mt-3 grid gap-2.5">
        <label className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-2">
          <Clock className="h-3.5 w-3.5 text-accent" />
          <span className="text-[11px] font-bold text-muted-foreground">ميعاد الإرسال</span>
          <input
            type="time"
            value={form.send_time}
            onChange={(event) => set("send_time", event.target.value)}
            className="ms-auto w-24 rounded-lg border border-border bg-card px-2 py-1 text-center text-xs font-bold"
          />
        </label>

        <input
          value={form.title}
          onChange={(event) => set("title", event.target.value)}
          placeholder="عنوان التذكير"
          className="w-full rounded-xl border border-border bg-background/60 px-3 py-2 text-xs font-bold"
        />

        <textarea
          value={form.body}
          onChange={(event) => set("body", event.target.value)}
          rows={3}
          placeholder="نص التذكير"
          className="w-full resize-none rounded-xl border border-border bg-background/60 px-3 py-2 text-xs leading-6"
        />

        <p className="rounded-lg border border-dashed border-border px-2.5 py-1.5 text-[10px] leading-5 text-muted-foreground">
          استخدم <span className="font-bold text-foreground">{"{name}"}</span> لاسم الطالب، و
          <span className="font-bold text-foreground"> {"{item}"}</span> لاسم الامتحان أو الواجب.
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onSave(plan.kind, form)}
          disabled={saving}
          className="press inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          حفظ
        </button>
        <button
          type="button"
          onClick={() => onSendNow(plan.kind)}
          disabled={sending}
          className="press inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] font-bold disabled:opacity-60"
        >
          {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          ابعت دلوقتي
        </button>
        {plan.kind !== "lesson" && (
          <span className="inline-flex items-center gap-1 self-center text-[10px] text-muted-foreground">
            <BellRing className="h-3 w-3" /> بيتبعت للطلاب اللي عندهم حاجة مستنية بس
          </span>
        )}
      </div>
    </div>
  );
}