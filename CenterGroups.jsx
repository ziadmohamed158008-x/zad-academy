import { useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Trash2, Users } from "lucide-react";
import { api } from "@/lib/session";
import { GRADES } from "@/lib/constants";

const blank = { name: "", grade: GRADES[0], schedule: "", teacher: "", capacity: 0, whatsapp_link: "", status: "active" };

export default function CenterGroups({ centerId }) {
  const [groups, setGroups] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => {
    api("zadStaff", "groups.list", { center_id: centerId })
      .then((res) => setGroups(res.items))
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    setGroups(null);
    load();
  }, [centerId]);

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "groups.save", { ...form, center_id: centerId });
      setForm(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (group) => {
    if (!window.confirm(`حذف مجموعة "${group.name}"؟`)) return;
    try {
      await api("zadStaff", "groups.delete", { id: group.id });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!groups) return <div className="grid place-items-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>;

  return (
    <div className="mt-3 space-y-2 border-t border-border/70 pt-3">
      <div className="flex items-center justify-between">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold"><Users className="h-3.5 w-3.5 text-accent" /> المجموعات ({groups.length})</p>
        <button onClick={() => setForm({ ...blank })} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold">
          <Plus className="h-3.5 w-3.5" /> مجموعة
        </button>
      </div>

      {error && <p className="text-[11px] text-destructive">{error}</p>}

      {groups.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-[11px] text-muted-foreground">لا مجموعات في هذا السنتر بعد</p>
      ) : (
        groups.map((g) => (
          <div key={g.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">{g.name}</p>
              <p className="truncate text-[10px] text-muted-foreground" dir="auto">
                {[g.grade, g.schedule, g.teacher, g.capacity ? `${g.capacity} طالب` : ""].filter(Boolean).join(" • ")}
              </p>
            </div>
            <div className="flex shrink-0 gap-1">
              <button onClick={() => setForm({ ...blank, ...g })} className="grid h-7 w-7 place-items-center rounded-lg border border-border"><Pencil className="h-3 w-3" /></button>
              <button onClick={() => remove(g)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3 w-3" /></button>
            </div>
          </div>
        ))
      )}

      {form && (
        <div className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-3">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="اسم المجموعة (مثال: الأحد 4م)" className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-xs" />
          <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-xs">
            {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <input value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} placeholder="الموعد (الأحد والثلاثاء 4:00 م)" className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-xs" />
          <input value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })} placeholder="المدرس" className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-xs" />
          <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} placeholder="السعة" className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-xs" />
          <input value={form.whatsapp_link || ""} onChange={(e) => setForm({ ...form, whatsapp_link: e.target.value })} placeholder="لينك جروب الواتساب (https://chat.whatsapp.com/...)" dir="ltr" className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-left text-xs" />
          <div className="flex gap-2">
            <button onClick={save} disabled={saving || !form.name} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60">
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} حفظ
            </button>
            <button onClick={() => setForm(null)} className="rounded-lg border border-border px-3 py-2 text-[11px] font-bold">إلغاء</button>
          </div>
        </div>
      )}
    </div>
  );
}