import { useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Trash2, Save, X, Repeat, Clock } from "lucide-react";
import { api } from "@/lib/session";
import { money } from "@/lib/format";

export const WEEKDAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

const blank = { group_id: "", title: "حصة", weekday: 6, start_time: "", price: "", supp_lesson_id: "", note: "", status: "active" };

// حصص ثابتة لكل مجموعة: تتسجّل مرة واحدة، والتاريخ هو اللي بيتغير في الحضور
export default function SessionTemplates({ groups = [], defaultPrice = 0 }) {
  const [items, setItems] = useState([]);
  const [supps, setSupps] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => api("zadStaff", "sessionTemplates.list", {}).then((res) => setItems(res.items || []));

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    api("zadStaff", "supp.options", {})
      .then((res) => setSupps(res.items || []))
      .catch(() => {});
  }, []);

  const openNew = () =>
    setForm({ ...blank, group_id: groups[0]?.id || "", price: defaultPrice ? String(defaultPrice) : "" });

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "sessionTemplates.save", {
        ...form,
        price_piastres: Math.round(Number(form.price || 0) * 100),
      });
      setForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`حذف الحصة الثابتة «${item.title}»؟`)) return;
    try {
      await api("zadStaff", "sessionTemplates.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-accent/25 bg-card/50 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold">
            <Repeat className="h-4 w-4 text-accent" /> حصص ثابتة للمجموعات
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            سجّل الحصة مرة واحدة (اليوم والميعاد والسعر) — وبعد كده في الحضور تختارها وتغيّر التاريخ بس.
          </p>
        </div>
        <button
          onClick={openNew}
          disabled={!groups.length}
          className="inline-flex items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-xs font-bold text-accent disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" /> إضافة حصة ثابتة
        </button>
      </div>

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {form && (
        <div className="space-y-3 rounded-xl border border-primary/30 bg-background/50 p-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold">{form.id ? "تعديل الحصة الثابتة" : "حصة ثابتة جديدة"}</p>
            <button onClick={() => setForm(null)} className="grid h-7 w-7 place-items-center rounded-lg border border-border">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">المجموعة</span>
              <select
                value={form.group_id}
                onChange={(e) => setForm((f) => ({ ...f, group_id: e.target.value }))}
                className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}{g.grade ? ` (${g.grade})` : ""}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">اسم الحصة</span>
              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="مثال: حصة الأحد"
                className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">يوم الحصة</span>
              <select
                value={form.weekday}
                onChange={(e) => setForm((f) => ({ ...f, weekday: Number(e.target.value) }))}
                className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs"
              >
                {WEEKDAYS.map((day, index) => (
                  <option key={day} value={index}>{day}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">الميعاد</span>
              <input
                value={form.start_time}
                onChange={(e) => setForm((f) => ({ ...f, start_time: e.target.value }))}
                placeholder="٦:٠٠ مساءً"
                className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">سعر الحصة (جنيه)</span>
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">درس تكميلي مرتبط (اختياري)</span>
              <select
                value={form.supp_lesson_id}
                onChange={(e) => setForm((f) => ({ ...f, supp_lesson_id: e.target.value }))}
                className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs"
              >
                <option value="">بدون</option>
                {supps.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">الحالة</span>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs"
              >
                <option value="active">مفعّلة</option>
                <option value="inactive">موقوفة</option>
              </select>
            </label>
          </div>
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} حفظ
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid place-items-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-[11px] text-muted-foreground">
          مفيش حصص ثابتة بعد — أضف حصة لكل مجموعة وبتتكرر لوحدها.
        </p>
      ) : (
        <div className="grid gap-2 md:grid-cols-2">
          {items.map((t) => (
            <div key={t.id} className="flex items-start justify-between gap-2 rounded-xl border border-border bg-background/50 p-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{t.title} · <span className="text-muted-foreground">{t.group_name}</span></p>
                <p className="mt-1 inline-flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 font-bold text-primary">
                    <Repeat className="h-3 w-3" /> {WEEKDAYS[Number(t.weekday) || 0]}
                  </span>
                  {t.start_time && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {t.start_time}</span>}
                  {Number(t.price_piastres || 0) > 0 && <span className="rounded-full bg-muted px-2 py-0.5 font-bold">{money(t.price_piastres)}</span>}
                  {t.status === "inactive" && <span className="rounded-full bg-rose-500/15 px-2 py-0.5 font-bold text-rose-400">موقوفة</span>}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  onClick={() => setForm({ ...t, price: t.price_piastres ? String(t.price_piastres / 100) : "" })}
                  className="grid h-7 w-7 place-items-center rounded-lg border border-border"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button onClick={() => remove(t)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-rose-400">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}