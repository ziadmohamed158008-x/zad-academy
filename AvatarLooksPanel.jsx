import { useEffect, useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { Loader2, Plus, Pencil, Trash2, Save, X, Upload } from "lucide-react";
import { api } from "@/lib/session";
import { uploadPublicImage } from "@/lib/upload";

const GENDERS = [
  { value: "all", label: "كل الطلاب" },
  { value: "male", label: "طلبة" },
  { value: "female", label: "طالبات" },
];

const blank = { name: "", image_url: "", gender: "all", order: 0, status: "available", note: "" };

export default function AvatarLooksPanel() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const load = () =>
    api("zadStaff", "avatarLooks.list", {}).then((res) => setItems(res.items || []));

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const image_url = await uploadPublicImage(file);
      setForm((f) => ({ ...f, image_url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "avatarLooks.save", form);
      setForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`حذف أفاتار «${item.name}»؟`)) return;
    try {
      await api("zadStaff", "avatarLooks.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-heading text-sm font-extrabold">صور الأفاتار</p>
          <p className="mt-1 text-[11px] text-muted-foreground">ارفع صور الأفاتار الجاهزة اللي الطالب بيختار منها شكله وأيقونة حسابه.</p>
        </div>
        <button
          onClick={() => setForm({ ...blank })}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"
        >
          <Plus className="h-3.5 w-3.5" /> صورة جديدة
        </button>
      </div>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {form && (
        <div className="mb-3 space-y-2.5 rounded-xl border border-primary/30 bg-background/50 p-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold">{form.id ? "تعديل الأفاتار" : "أفاتار جديد"}</p>
            <button onClick={() => setForm(null)} className="grid h-7 w-7 place-items-center rounded-lg border border-border">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl border border-border bg-muted">
              {form.image_url ? (
                <Image src={form.image_url} alt={form.name || "أفاتار"} fittingType="fill" className="h-full w-full object-cover" />
              ) : (
                <Upload className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] font-bold">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} ارفع الصورة
              <input ref={fileRef} type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => upload(e.target.files?.[0])} />
            </label>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">الاسم</span>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">لمين</span>
              <select value={form.gender} onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
                {GENDERS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">الترتيب</span>
              <input type="number" value={form.order} onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">الحالة</span>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
                <option value="available">متاح للطلاب</option>
                <option value="hidden">مخفي</option>
              </select>
            </label>
          </div>

          <button onClick={save} disabled={saving || uploading} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} حفظ
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid place-items-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-[11px] text-muted-foreground">مفيش صور أفاتار بعد — ارفع أول صورة.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {items.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-xl border border-border bg-background/50">
              <div className="aspect-square overflow-hidden bg-muted">
                {item.image_url && <Image src={item.image_url} alt={item.name} fittingType="fill" className="h-full w-full object-cover" />}
              </div>
              <div className="p-1.5">
                <p className="truncate text-[10px] font-bold">{item.name}</p>
                <p className="truncate text-[9px] text-muted-foreground">
                  {GENDERS.find((g) => g.value === item.gender)?.label || "الكل"}{item.status === "hidden" ? " • مخفي" : ""}
                </p>
                <div className="mt-1 flex gap-1">
                  <button onClick={() => setForm({ ...item })} className="grid h-6 flex-1 place-items-center rounded-md border border-border"><Pencil className="h-3 w-3" /></button>
                  <button onClick={() => remove(item)} className="grid h-6 flex-1 place-items-center rounded-md border border-border text-rose-400"><Trash2 className="h-3 w-3" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}