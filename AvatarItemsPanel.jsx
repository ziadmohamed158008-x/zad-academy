import { useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Trash2, Save, X } from "lucide-react";
import { api } from "@/lib/session";

const COLORS = [
  { value: "blue", label: "أزرق" },
  { value: "emerald", label: "أخضر" },
  { value: "amber", label: "ذهبي" },
  { value: "violet", label: "بنفسجي" },
  { value: "rose", label: "وردي" },
];

const blank = { name: "", category: "outfit", emoji: "👕", color: "blue", cost_points: 50, level_required: 0, order: 0, status: "available", note: "" };

export default function AvatarItemsPanel() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    api("zadStaff", "avatarItems.list", {}).then((res) => {
      setItems(res.items || []);
      setCategories(res.categories || []);
    });

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "avatarItems.save", form);
      setForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`حذف «${item.name}» من متجر الشخصية؟`)) return;
    try {
      await api("zadStaff", "avatarItems.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-heading text-sm font-extrabold">عناصر الشخصية</p>
          <p className="mt-1 text-[11px] text-muted-foreground">ملابس، طاقيات، إكسسوارات، ألقاب — والطالب بيفتحها بنقاطه.</p>
        </div>
        <button
          onClick={() => setForm({ ...blank })}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"
        >
          <Plus className="h-3.5 w-3.5" /> عنصر جديد
        </button>
      </div>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {form && (
        <div className="mb-3 space-y-2.5 rounded-xl border border-primary/30 bg-background/50 p-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold">{form.id ? "تعديل العنصر" : "عنصر جديد"}</p>
            <button onClick={() => setForm(null)} className="grid h-7 w-7 place-items-center rounded-lg border border-border">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">الاسم</span>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">النوع</span>
              <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
                {(categories.length ? categories : [{ value: "outfit", label: "ملابس" }]).map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">الإيموجي / الشكل</span>
              <input value={form.emoji} onChange={(e) => setForm((f) => ({ ...f, emoji: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">اللون</span>
              <select value={form.color} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
                {COLORS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">السعر (نقاط)</span>
              <input type="number" min="0" value={form.cost_points} onChange={(e) => setForm((f) => ({ ...f, cost_points: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">يفتح عند (نقاط)</span>
              <input type="number" min="0" value={form.level_required} onChange={(e) => setForm((f) => ({ ...f, level_required: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">الترتيب</span>
              <input type="number" value={form.order} onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">الحالة</span>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
                <option value="available">متاح في المتجر</option>
                <option value="hidden">مخفي</option>
              </select>
            </label>
          </div>
          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} حفظ
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid place-items-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-[11px] text-muted-foreground">مفيش عناصر بعد — أضف أول عنصر.</p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-2 rounded-xl border border-border bg-background/50 p-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-muted text-base">{item.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold">{item.name}</p>
                <p className="text-[10px] text-muted-foreground">
                  {categories.find((c) => c.value === item.category)?.label || item.category} • {item.cost_points} نقطة
                  {item.status === "hidden" ? " • مخفي" : ""}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button onClick={() => setForm({ ...item })} className="grid h-7 w-7 place-items-center rounded-lg border border-border"><Pencil className="h-3 w-3" /></button>
                <button onClick={() => remove(item)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}