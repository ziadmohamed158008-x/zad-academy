import { useState } from "react";
import { Layers, Loader2, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/session";

const EMPTY = { id: "", name: "", min_xp: 0, icon: "⭐", color: "blue", status: "active" };

export default function PointsLevels({ items, onChange }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const save = async () => {
    setBusy("save");
    setError("");
    try {
      await api("zadStaff", "levels.save", form);
      setForm(EMPTY);
      await onChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const remove = async (level) => {
    if (!window.confirm(`حذف مستوى «${level.name}»؟`)) return;
    setBusy(level.id);
    try {
      await api("zadStaff", "levels.delete", { id: level.id });
      await onChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const field = "rounded-xl border border-border bg-background/70 px-3 py-2 text-xs";

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><Layers className="h-4 w-4 text-primary" /> المستويات ({items.length})</p>
      {error && <p className="mb-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] text-destructive">{error}</p>}

      <div className="space-y-1.5">
        {items.map((level) => (
          <div key={level.id} className="flex items-center gap-2 rounded-xl border border-border bg-background/50 px-3 py-2 text-[11px]">
            <span>{level.icon}</span>
            <span className="font-bold">{level.name}</span>
            <span className="text-muted-foreground" dir="ltr">من {level.min_xp} XP</span>
            {level.status === "inactive" && <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">موقوف</span>}
            <button onClick={() => setForm({ ...EMPTY, ...level })} className="mr-auto text-[11px] font-bold text-primary">تعديل</button>
            <button onClick={() => remove(level)} disabled={busy === level.id} className="text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border p-3">
        <input value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} className={`${field} w-14 text-center`} placeholder="⭐" />
        <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={`${field} flex-1`} placeholder="اسم المستوى" />
        <input type="number" min="0" value={form.min_xp} onChange={(e) => setForm((f) => ({ ...f, min_xp: Number(e.target.value || 0) }))} className={`${field} w-24`} dir="ltr" placeholder="XP" />
        <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className={field}>
          <option value="active">نشط</option>
          <option value="inactive">موقوف</option>
        </select>
        <button onClick={save} disabled={busy === "save"} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60">
          {busy === "save" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />} {form.id ? "تحديث" : "إضافة"}
        </button>
        {form.id && <button onClick={() => setForm(EMPTY)} className="text-[11px] text-muted-foreground">إلغاء</button>}
      </div>
    </div>
  );
}