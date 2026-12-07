import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Pencil, Save, X, Video, Upload, Paperclip } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { Image } from "@/components/ui/image";
import { api } from "@/lib/session";
import { uploadPrivateFile, uploadPublicImage } from "@/lib/upload";

const blank = {
  title: "", grade: "", description: "", video_url: "",
  cover_url: "", attachment_url: "", attachment_name: "",
  required_watch_percent: 80, duration_minutes: 0, watermark: true,
  order: 0, status: "published",
};

export default function AdminOnlineLessons() {
  const [items, setItems] = useState([]);
  const [grades, setGrades] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");

  const load = () => api("zadStaff", "online.list").then((res) => setItems(res.items || []));

  useEffect(() => {
    Promise.all([
      load(),
      api("zadStaff", "settings.get").then((r) => setGrades(r.settings?.grades || [])).catch(() => {}),
    ])
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const pickCover = async (file) => {
    if (!file) return;
    setUploading("cover");
    setError("");
    try {
      const url = await uploadPublicImage(file);
      setForm((f) => ({ ...f, cover_url: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading("");
    }
  };

  const pickAttachment = async (file) => {
    if (!file) return;
    setUploading("pdf");
    setError("");
    try {
      const uri = await uploadPrivateFile(file);
      setForm((f) => ({ ...f, attachment_url: uri, attachment_name: file.name }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading("");
    }
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "online.save", form);
      setForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`حذف «${item.title}»؟`)) return;
    try {
      await api("zadStaff", "online.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="دروس أونلاين إضافية"
        description="دروس فيديو مسجلة تظهر للطلاب في صفحة «دروسي أونلاين» — الحصص المباشرة بقت في صفحة ZAD LIVE"
        action={
          <button onClick={() => setForm({ ...blank })} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> إضافة درس
          </button>
        }
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {form && (
        <div className="space-y-3 rounded-2xl border border-primary/30 bg-card/70 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold">{form.id ? "تعديل الدرس" : "درس جديد"}</p>
            <button onClick={() => setForm(null)} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><X className="h-4 w-4" /></button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold">عنوان الدرس</span>
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الصف</span>
              <select value={form.grade} onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm">
                <option value="">كل الصفوف</option>
                {grades.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">رابط الفيديو (يوتيوب أو أي رابط)</span>
              <input value={form.video_url} onChange={(e) => setForm((f) => ({ ...f, video_url: e.target.value }))} dir="ltr" placeholder="https://youtu.be/..." className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">الوصف</span>
              <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الترتيب</span>
              <input type="number" value={form.order} onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الحالة</span>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm">
                <option value="published">ظاهر للطلاب</option>
                <option value="draft">مخفي</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">نسبة المشاهدة المطلوبة (%)</span>
              <input
                type="number"
                min={1}
                max={100}
                value={form.required_watch_percent ?? 80}
                onChange={(e) => setForm((f) => ({ ...f, required_watch_percent: Number(e.target.value || 80) }))}
                className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
                dir="ltr"
              />
              <span className="mt-1 block text-[10px] text-muted-foreground">الطالب لازم يشاهد النسبة دي من الفيديو عشان الدرس يتحسب مكتمل.</span>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">مدة الفيديو بالدقايق (اختياري)</span>
              <input
                type="number"
                min={0}
                value={form.duration_minutes ?? 0}
                onChange={(e) => setForm((f) => ({ ...f, duration_minutes: Number(e.target.value || 0) }))}
                className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
                dir="ltr"
              />
              <span className="mt-1 block text-[10px] text-muted-foreground">بتتحسب تلقائي من الفيديو — اكتبها لو حابب تظبط النسبة يدويًا.</span>
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-xs font-bold">
              <input type="checkbox" checked={form.watermark !== false} onChange={(e) => setForm((f) => ({ ...f, watermark: e.target.checked }))} />
              إظهار كود الطالب على الفيديو
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1 block text-xs font-bold">صورة الغلاف</span>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-xs font-bold">
                {uploading === "cover" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                اختيار صورة
                <input type="file" accept="image/*" className="hidden" onChange={(e) => pickCover(e.target.files?.[0])} />
              </label>
              {form.cover_url && <Image src={form.cover_url} alt="الغلاف" className="mt-2 h-24 w-full rounded-xl" fittingType="fill" />}
            </div>
            <div>
              <span className="mb-1 block text-xs font-bold">ملف أو PDF (اختياري)</span>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-xs font-bold">
                {uploading === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
                اختيار ملف
                <input type="file" accept="application/pdf,image/*" className="hidden" onChange={(e) => pickAttachment(e.target.files?.[0])} />
              </label>
              {form.attachment_name && (
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Paperclip className="h-3.5 w-3.5" /> {form.attachment_name}
                </p>
              )}
            </div>
          </div>

          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState title="لا توجد دروس أونلاين بعد" description="ضيف أول درس أونلاين إضافي للطلاب." />
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/60 p-3.5">
              <div className="flex min-w-0 items-center gap-3">
                {item.cover_url ? (
                  <Image src={item.cover_url} alt={item.title} className="h-12 w-16 shrink-0 rounded-lg" fittingType="fill" />
                ) : (
                  <span className="grid h-12 w-16 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary"><Video className="h-4 w-4" /></span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{item.title}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {item.grade || "كل الصفوف"} · {item.status === "published" ? "ظاهر" : "مخفي"} · المشاهدة المطلوبة {Number(item.required_watch_percent || 80)}%
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => setForm({ ...blank, ...item })} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Pencil className="h-3.5 w-3.5" /></button>
                <button onClick={() => remove(item)} className="grid h-8 w-8 place-items-center rounded-lg border border-destructive/40 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}