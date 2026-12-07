import { useState } from "react";
import { Loader2, ImagePlus } from "lucide-react";
import { api } from "@/lib/session";
import { uploadPublicImage } from "@/lib/upload";
import { GRADES } from "@/lib/constants";

export default function CourseEditor({ course, onSaved }) {
  const [form, setForm] = useState(
    course || {
      title: "", description: "", grade: GRADES[0], term: "الترم الأول",
      price_piastres: 0, status: "draft", required_watch_percent: 80,
      cover_url: "", outcomes: "", order: 0,
    }
  );
  const [price, setPrice] = useState((Number(form.price_piastres || 0) / 100).toString());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const upload = async (file) => {
    setUploading(true);
    setError("");
    try {
      const file_url = await uploadPublicImage(file);
      setForm((f) => ({ ...f, cover_url: file_url }));
    } catch (err) {
      setError(err.message || "تعذر رفع الصورة");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "courses.save", {
        ...form,
        price_piastres: Math.round(Number(price || 0) * 100),
      });
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">عنوان الكورس</span>
          <input value={form.title} onChange={set("title")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold">الصف</span>
          <select value={form.grade} onChange={set("grade")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm">
            {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold">الترم</span>
          <input value={form.term} onChange={set("term")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold">السعر (جنيه)</span>
          <input value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="0" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold">حالة النشر</span>
          <select value={form.status} onChange={set("status")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm">
            <option value="draft">مسودة</option>
            <option value="published">منشور</option>
            <option value="archived">مؤرشف</option>
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">الوصف</span>
          <textarea value={form.description} onChange={set("description")} rows={2} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">نواتج التعلّم</span>
          <textarea value={form.outcomes} onChange={set("outcomes")} rows={2} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
        </label>
        <div className="sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">صورة الغلاف</span>
          {form.cover_url ? (
            <div className="flex items-center gap-3">
              <img src={form.cover_url} alt="cover" className="h-16 w-24 rounded-lg object-cover" />
              <button onClick={() => setForm((f) => ({ ...f, cover_url: "" }))} className="text-xs font-bold text-destructive">إزالة</button>
            </div>
          ) : (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border px-4 py-2.5 text-xs font-bold">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              رفع صورة
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            </label>
          )}
        </div>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <button onClick={save} disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />} حفظ الكورس
      </button>
    </div>
  );
}