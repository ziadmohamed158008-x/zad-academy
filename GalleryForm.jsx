import { useRef, useState } from "react";
import { Loader2, Upload, X, Save } from "lucide-react";
import { uploadPublicImage } from "@/lib/upload";
import { Image } from "@/components/ui/image";
import notify from "@/lib/toast";
import { cn } from "@/lib/utils";

const AUDIENCES = [
  { key: "visitor", label: "الزائر" },
  { key: "student", label: "الطالب" },
  { key: "parent", label: "ولي الأمر" },
];

const empty = {
  id: "",
  title: "",
  caption: "",
  image_url: "",
  album: "أوائل الشامل",
  audience: ["visitor", "student", "parent"],
  featured: true,
  order: 0,
  status: "published",
};

export default function GalleryForm({ photo, albums = [], onClose, onSave }) {
  const [form, setForm] = useState(photo ? { ...empty, ...photo } : empty);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const toggleAudience = (key) => {
    const list = form.audience || [];
    set({ audience: list.includes(key) ? list.filter((k) => k !== key) : [...list, key] });
  };

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPublicImage(file);
      set({ image_url: url });
      notify.success("اترفعت الصورة");
    } catch (err) {
      notify.error("تعذر رفع الصورة", err.message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.image_url) {
      notify.error("ارفع الصورة الأول");
      return;
    }
    if (!(form.audience || []).length) {
      notify.error("اختار مين يشوف الصورة");
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose?.();
    } catch (err) {
      notify.error("تعذر الحفظ", err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-background/85 p-3 backdrop-blur">
      <form onSubmit={submit} className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-4 md:p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-extrabold">{form.id ? "تعديل الصورة" : "صورة جديدة في المعرض"}</h2>
          <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg border border-border">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-dashed border-border bg-background/60">
            {form.image_url ? (
              <Image src={form.image_url} alt="معاينة" className="h-full w-full" fittingType="fill" />
            ) : (
              <div className="grid h-full place-items-center text-center">
                <div>
                  <Upload className="mx-auto h-6 w-6 text-muted-foreground" />
                  <p className="mt-1 text-[11px] text-muted-foreground">ارفع صورة من جهازك</p>
                </div>
              </div>
            )}
            {uploading && (
              <div className="absolute inset-0 grid place-items-center bg-background/70">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => upload(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-bold text-primary"
          >
            <Upload className="h-3.5 w-3.5" /> {form.image_url ? "تغيير الصورة" : "اختيار صورة"}
          </button>
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-[11px] font-bold">عنوان الصورة</span>
            <input
              value={form.title}
              onChange={(e) => set({ title: e.target.value })}
              placeholder="مثال: أوائل الشامل 2026"
              className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-1 block text-[11px] font-bold">وصف قصير</span>
            <textarea
              value={form.caption}
              onChange={(e) => set({ caption: e.target.value })}
              rows={2}
              placeholder="كلمة عن الصورة"
              className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-bold">الألبوم</span>
            <input
              value={form.album}
              onChange={(e) => set({ album: e.target.value })}
              list="gallery-albums"
              className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
            />
            <datalist id="gallery-albums">
              {albums.map((name) => <option key={name} value={name} />)}
            </datalist>
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-bold">الترتيب</span>
            <input
              type="number"
              value={form.order}
              onChange={(e) => set({ order: Number(e.target.value) })}
              className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
            />
          </label>
        </div>

        <div className="mt-3">
          <span className="mb-1.5 block text-[11px] font-bold">مين يشوف الصورة؟</span>
          <div className="flex flex-wrap gap-1.5">
            {AUDIENCES.map((audience) => {
              const on = (form.audience || []).includes(audience.key);
              return (
                <button
                  key={audience.key}
                  type="button"
                  onClick={() => toggleAudience(audience.key)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-[11px] font-bold transition",
                    on ? "border-primary bg-primary/15 text-primary" : "border-border bg-background/60 text-muted-foreground",
                  )}
                >
                  {audience.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <label className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-xs font-bold">
            <input
              type="checkbox"
              checked={!!form.featured}
              onChange={(e) => set({ featured: e.target.checked })}
              className="h-4 w-4 accent-primary"
            />
            تظهر في سلايدر الرئيسية
          </label>
          <select
            value={form.status}
            onChange={(e) => set({ status: e.target.value })}
            className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
          >
            <option value="published">منشورة</option>
            <option value="draft">مسودة (مش ظاهرة)</option>
          </select>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-extrabold text-primary-foreground disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ
          </button>
          <button type="button" onClick={onClose} className="rounded-xl border border-border px-4 py-3 text-sm font-bold">
            إلغاء
          </button>
        </div>
      </form>
    </div>
  );
}