import { useState } from "react";
import { Loader2, Save, Upload } from "lucide-react";
import Modal from "@/components/Modal";
import { CATEGORY_LABELS } from "@/components/catalog/CatalogCard";
import { uploadPublicImage } from "@/lib/upload";

const EMPTY = { title: "", summary: "", video_url: "", cover_url: "", category: "intro", grade: "", order: 0, pinned: false, status: "published" };

export default function CatalogEditor({ open, item, grades, saving, onClose, onSave }) {
  const [form, setForm] = useState(item ? { ...EMPTY, ...item } : EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      set("cover_url", await uploadPublicImage(file));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={item ? "تعديل عنصر الكتالوج" : "فيديو جديد في الكتالوج"}
      description="العنوان مطلوب — وحط رابط فيديو (يوتيوب أو MP4) و/أو نص توضيحي"
      footer={
        <>
          <button onClick={onClose} className="rounded-xl border border-border px-4 py-2 text-xs font-bold">إلغاء</button>
          <button
            onClick={() => onSave(form)}
            disabled={saving || busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <label className="block">
          <span className="mb-1 block text-xs font-bold">العنوان *</span>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-sm" />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">رابط الفيديو (يوتيوب / MP4)</span>
          <input value={form.video_url} onChange={(e) => set("video_url", e.target.value)} dir="ltr" placeholder="https://youtu.be/…" className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-left font-mono text-xs" />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">النص التوضيحي</span>
          <textarea value={form.summary} onChange={(e) => set("summary", e.target.value)} rows={5} placeholder="اشرح للطلاب الفيديو ده بيفيدهم في إيه…" className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-sm" />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-bold">القسم</span>
            <select value={form.category} onChange={(e) => set("category", e.target.value)} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-sm">
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold">الصف (اختياري)</span>
            <select value={form.grade} onChange={(e) => set("grade", e.target.value)} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-sm">
              <option value="">لكل الصفوف</option>
              {(grades || []).map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold">الترتيب</span>
            <input type="number" value={form.order} onChange={(e) => set("order", e.target.value)} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-sm" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold">النشر</span>
            <select value={form.status} onChange={(e) => set("status", e.target.value)} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-sm">
              <option value="published">منشور</option>
              <option value="draft">مسودة</option>
            </select>
          </label>
        </div>

        <div className="rounded-xl border border-border bg-background/50 p-3">
          <span className="mb-1.5 block text-xs font-bold">صورة الغلاف (اختياري)</span>
          <div className="flex flex-wrap items-center gap-2">
            <input value={form.cover_url} onChange={(e) => set("cover_url", e.target.value)} dir="ltr" placeholder="https://…" className="min-w-[180px] flex-1 rounded-lg border border-border bg-background/70 px-2.5 py-2 text-left font-mono text-[11px]" />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-[11px] font-bold">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} رفع صورة
              <input type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
            </label>
          </div>
          <p className="mt-1.5 text-[10px] text-muted-foreground">(stored publicly — anyone with the link can open them)</p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-bold">
          <input type="checkbox" checked={!!form.pinned} onChange={(e) => set("pinned", e.target.checked)} className="h-4 w-4 rounded border-border" />
          تثبيت العنصر في أول الكتالوج
        </label>

        {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}
      </div>
    </Modal>
  );
}