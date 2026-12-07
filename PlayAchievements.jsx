import { useEffect, useState } from "react";
import { Loader2, Save, Plus, Trash2 } from "lucide-react";
import { playApi, PLAY_SUBJECTS } from "@/lib/play";

const empty = { id: "", name: "", description: "", icon: "🏅", metric: "correct", subject: "", threshold: 10, reward_points: 20, status: "active" };

const METRICS = [
  { key: "correct", label: "عدد الإجابات الصحيحة" },
  { key: "stages", label: "المراحل المكتملة" },
  { key: "streak", label: "أفضل سلسلة فوز" },
  { key: "attempts", label: "عدد المحاولات" },
  { key: "subject_xp", label: "نقاط قسم معين" },
  { key: "perfect", label: "نتيجة كاملة في مرحلة" },
];

export default function PlayAchievements() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () => playApi("playAdmin.achievements").then((res) => setItems(res.items)).catch((err) => setError(err.message));
  useEffect(() => { load(); }, []);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.type === "number" ? Number(event.target.value) : event.target.value }));

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await playApi("playAdmin.achievement.save", form);
      setForm(empty);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (a) => {
    if (!window.confirm(`حذف إنجاز «${a.name}»؟`)) return;
    await playApi("playAdmin.achievement.delete", { id: a.id }).then(load).catch((err) => setError(err.message));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <div className="overflow-hidden rounded-2xl border border-border bg-card/70">
        {!items && !error && <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
        {!items?.length && items && <p className="px-4 py-8 text-center text-xs text-muted-foreground">مفيش إنجازات — أضف أول إنجاز.</p>}
        {(items || []).map((a) => (
          <div key={a.id} className="flex flex-wrap items-center gap-2 border-b border-border/60 px-3 py-2.5 last:border-0">
            <span className="text-lg">{a.icon}</span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold">{a.name}</p>
              <p className="text-[9px] text-muted-foreground">{METRICS.find((m) => m.key === a.metric)?.label} ≥ {a.threshold}{a.subject ? ` (${a.subject})` : ""} • +{a.reward_points} XP</p>
            </div>
            <button type="button" onClick={() => setForm({ ...empty, ...a })} className="rounded-lg border border-border px-2 py-1 text-[10px] font-bold">تعديل</button>
            <button type="button" onClick={() => remove(a)} className="rounded-lg border border-destructive/40 px-2 py-1 text-[10px] text-destructive"><Trash2 className="h-3 w-3" /></button>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-primary/25 bg-card/70 p-4">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold"><Plus className="h-4 w-4 text-primary" /> {form.id ? "تعديل إنجاز" : "إنجاز جديد"}</p>
        <div className="space-y-2">
          <input value={form.name} onChange={set("name")} placeholder="اسم الإنجاز" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
          <input value={form.description} onChange={set("description")} placeholder="الوصف" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <input value={form.icon} onChange={set("icon")} placeholder="إيموجي" className="w-full rounded-lg border border-border bg-background/70 px-2 py-1.5 text-xs" />
            <select value={form.status} onChange={set("status")} className="w-full rounded-lg border border-border bg-background/70 px-2 py-1.5 text-[11px]">
              <option value="active">نشط</option>
              <option value="hidden">مخفي</option>
            </select>
          </div>
          <select value={form.metric} onChange={set("metric")} className="w-full rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]">
            {METRICS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </select>
          {form.metric === "subject_xp" && (
            <select value={form.subject} onChange={set("subject")} className="w-full rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]">
              <option value="">اختار القسم</option>
              {PLAY_SUBJECTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          )}
          <div className="grid grid-cols-2 gap-2">
            <label className="block"><span className="mb-0.5 block text-[9px] font-bold text-muted-foreground">الشرط (رقم)</span><input type="number" value={form.threshold} onChange={set("threshold")} className="w-full rounded-lg border border-border bg-background/70 px-2 py-1.5 text-xs" /></label>
            <label className="block"><span className="mb-0.5 block text-[9px] font-bold text-muted-foreground">مكافأة XP</span><input type="number" value={form.reward_points} onChange={set("reward_points")} className="w-full rounded-lg border border-border bg-background/70 px-2 py-1.5 text-xs" /></label>
          </div>
          {error && <p className="text-[10px] font-bold text-destructive">{error}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={save} disabled={busy} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60">
              {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />} حفظ
            </button>
            {form.id && <button type="button" onClick={() => setForm(empty)} className="rounded-lg border border-border px-3 text-[10px] font-bold">إلغاء</button>}
          </div>
        </div>
      </div>
    </div>
  );
}