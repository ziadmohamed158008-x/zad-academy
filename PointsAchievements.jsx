import { useState } from "react";
import { Award, Loader2, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/session";

const EMPTY = { id: "", title: "", description: "", icon: "🏅", metric: "xp", threshold: 100, status: "active" };

const METRICS = [
  { value: "xp", label: "مجموع النقاط" },
  { value: "lessons", label: "دروس مكتملة" },
  { value: "full_marks", label: "درجات نهائية" },
  { value: "streak", label: "أيام متتالية" },
];

export default function PointsAchievements({ items, onChange }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const save = async () => {
    setBusy("save");
    setError("");
    try {
      await api("zadStaff", "achievements.save", form);
      setForm(EMPTY);
      await onChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`حذف إنجاز «${item.title}»؟`)) return;
    setBusy(item.id);
    try {
      await api("zadStaff", "achievements.delete", { id: item.id });
      await onChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const field = "rounded-xl border border-border bg-background/70 px-3 py-2 text-xs";
  const metricLabel = (value) => METRICS.find((m) => m.value === value)?.label || value;

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><Award className="h-4 w-4 text-accent" /> الإنجازات والشارات ({items.length})</p>
      {error && <p className="mb-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] text-destructive">{error}</p>}

      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.id} className="rounded-xl border border-border bg-background/50 px-3 py-2 text-[11px]">
            <div className="flex items-center gap-2">
              <span>{item.icon}</span>
              <span className="font-bold">{item.title}</span>
              <button onClick={() => setForm({ ...EMPTY, ...item })} className="mr-auto text-[11px] font-bold text-primary">تعديل</button>
              <button onClick={() => remove(item)} disabled={busy === item.id} className="text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">{metricLabel(item.metric)} — {item.threshold}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border p-3">
        <input value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} className={`${field} w-14 text-center`} placeholder="🏅" />
        <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className={`${field} flex-1`} placeholder="اسم الإنجاز" />
        <select value={form.metric} onChange={(e) => setForm((f) => ({ ...f, metric: e.target.value }))} className={field}>
          {METRICS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <input type="number" min="1" value={form.threshold} onChange={(e) => setForm((f) => ({ ...f, threshold: Number(e.target.value || 1) }))} className={`${field} w-24`} dir="ltr" />
        <button onClick={save} disabled={busy === "save"} className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-2 text-[11px] font-bold text-accent-foreground disabled:opacity-60">
          {busy === "save" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />} {form.id ? "تحديث" : "إضافة"}
        </button>
        {form.id && <button onClick={() => setForm(EMPTY)} className="text-[11px] text-muted-foreground">إلغاء</button>}
      </div>
    </div>
  );
}