import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { api } from "@/lib/session";
import { uploadPublicImage } from "@/lib/upload";
import { GRADES } from "@/lib/constants";

const EMPTY = {
  id: "",
  title: "",
  description: "",
  category: "book",
  grade: "",
  term: "all",
  unit: "",
  file_url: "",
  external_url: "",
  pages: 0,
  order: 0,
  status: "published",
};

export default function LibraryEditor({ item, categories, terms, onDone, onCancel }) {
  const [form, setForm] = useState({ ...EMPTY, ...(item || {}) });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const url = await uploadPublicImage(file);
      setForm((f) => ({ ...f, file_url: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "library.save", form);
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const field = "w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm";

  return (
    <div className="space-y-3">
      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <label className="block">
        <span className="mb-1 block text-xs font-bold">عنوان الملف</span>
        <input value={form.title} onChange={(e) => set("title", e.target.value)} className={field} placeholder="ملخص الوحدة الأولى" />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-bold">التصنيف</span>
          <select value={form.category} onChange={(e) => set("category", e.target.value)} className={field}>
            {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold">المرحلة الدراسية</span>
          <select value={form.grade} onChange={(e) => set("grade", e.target.value)} className={field}>
            <option value="">كل المراحل</option>
            <option value="all">عام لكل الطلاب</option>
            {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold">الترم</span>
          <select value={form.term} onChange={(e) => set("term", e.target.value)} className={field}>
            {terms.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold">الوحدة</span>
          <input value={form.unit} onChange={(e) => set("unit", e.target.value)} className={field} placeholder="Unit 1" />
        </label>
      </div>

      <label className="block">
        <span className="mb-1 block text-xs font-bold">الوصف</span>
        <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={2} className={field} />
      </label>

      <div className="rounded-xl border border-dashed border-border bg-background/40 p-3">
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-muted/40 py-2.5 text-xs font-bold">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {form.file_url ? "استبدال الملف المرفوع" : "رفع ملف PDF"}
          <input type="file" accept="application/pdf,image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} disabled={uploading} />
        </label>
        {form.file_url && <p className="mt-2 truncate text-[10px] text-emerald-400" dir="ltr">{form.file_url}</p>}
        <p className="mt-1 text-center text-[10px] text-muted-foreground">أو حط رابط خارجي</p>
        <input value={form.external_url} onChange={(e) => set("external_url", e.target.value)} className={`${field} mt-1`} dir="ltr" placeholder="https://..." />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-xs font-bold">عدد الصفحات</span>
          <input type="number" min="0" value={form.pages} onChange={(e) => set("pages", Number(e.target.value || 0))} className={field} dir="ltr" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold">الترتيب</span>
          <input type="number" value={form.order} onChange={(e) => set("order", Number(e.target.value || 0))} className={field} dir="ltr" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold">الحالة</span>
          <select value={form.status} onChange={(e) => set("status", e.target.value)} className={field}>
            <option value="published">منشور</option>
            <option value="draft">مسودة</option>
          </select>
        </label>
      </div>

      <div className="flex gap-2 pt-1">
        <button onClick={onCancel} className="flex-1 rounded-xl border border-border py-2.5 text-xs font-bold">إلغاء</button>
        <button onClick={save} disabled={saving || uploading} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60">
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} حفظ
        </button>
      </div>
    </div>
  );
}