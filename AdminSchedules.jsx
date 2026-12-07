import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Pencil, Save, X, CalendarDays, Upload } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { Image } from "@/components/ui/image";
import { api } from "@/lib/session";
import { uploadPublicImage } from "@/lib/upload";
import NotifyWhatsApp from "@/components/admin/NotifyWhatsApp";

const blank = { title: "", grade: "", note: "", image_url: "", order: 0, status: "published" };

export default function AdminSchedules() {
  const [items, setItems] = useState([]);
  const [grades, setGrades] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const load = () => api("zadStaff", "schedules.list").then((res) => setItems(res.items || []));

  useEffect(() => {
    Promise.all([
      load(),
      api("zadStaff", "settings.get").then((r) => setGrades(r.settings?.grades || [])).catch(() => {}),
    ])
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const pickImage = async (file) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const url = await uploadPublicImage(file);
      setForm((f) => ({ ...f, image_url: url }));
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
      const res = await api("zadStaff", "schedules.save", form);
      setNotice({ count: res.notified || 0, title: form.title, grade: form.grade || "" });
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
      await api("zadStaff", "schedules.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="مواعيدنا"
        description="مواعيد الحصص لكل صف + صورة الجدول اللي بتظهر لكل الناس في صفحة «مواعيدنا»"
        action={
          <button onClick={() => setForm({ ...blank })} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> إضافة ميعاد
          </button>
        }
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {notice && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-bold text-emerald-400">
            <span>تم إشعار {notice.count} طالب داخل المنصة بتحديث «{notice.title}».</span>
            <button onClick={() => setNotice(null)} className="text-[11px] font-bold text-muted-foreground underline">إخفاء</button>
          </div>
          <NotifyWhatsApp
            grade={notice.grade}
            message={`تم تحديث جدول المواعيد: ${notice.title}${notice.grade ? ` — ${notice.grade}` : ""}\nتابع المواعيد من صفحة «مواعيدنا» على منصة ZAD ACADEMY 📅`}
          />
        </div>
      )}

      {form && (
        <div className="space-y-3 rounded-2xl border border-primary/30 bg-card/70 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold">{form.id ? "تعديل الميعاد" : "ميعاد جديد"}</p>
            <button onClick={() => setForm(null)} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><X className="h-4 w-4" /></button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold">العنوان</span>
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="مثال: جدول حصص السبت" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الصف</span>
              <select value={form.grade} onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm">
                <option value="">كل الصفوف</option>
                {grades.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الترتيب</span>
              <input type="number" value={form.order} onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الحالة</span>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm">
                <option value="published">ظاهر للجميع</option>
                <option value="draft">مخفي</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">ملاحظات</span>
              <textarea value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} rows={3} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
          </div>

          <div>
            <span className="mb-1 block text-xs font-bold">صورة المواعيد</span>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-xs font-bold">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploading ? "جارٍ الرفع…" : "اختر صورة"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => pickImage(e.target.files?.[0])} />
              </label>
              {form.image_url && (
                <button onClick={() => setForm((f) => ({ ...f, image_url: "" }))} className="text-[11px] font-bold text-destructive">إزالة الصورة</button>
              )}
            </div>
            {form.image_url && <Image src={form.image_url} alt="صورة المواعيد" className="mt-3 max-h-60 w-full rounded-xl" fittingType="fit" />}
          </div>

          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState title="لا توجد مواعيد بعد" description="أضف أول ميعاد وحدد الصف والصورة." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-2xl border border-border bg-card/60">
              {item.image_url ? (
                <Image src={item.image_url} alt={item.title} className="max-h-48 w-full" fittingType="fit" />
              ) : (
                <div className="grid h-20 w-full place-items-center bg-primary/10 text-primary"><CalendarDays className="h-6 w-6" /></div>
              )}
              <div className="flex items-start justify-between gap-2 p-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{item.title}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">{item.grade || "كل الصفوف"} · {item.status === "published" ? "ظاهر" : "مخفي"}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button onClick={() => setForm({ ...blank, ...item })} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => remove(item)} className="grid h-8 w-8 place-items-center rounded-lg border border-destructive/40 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}