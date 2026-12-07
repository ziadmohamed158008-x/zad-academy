import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Pencil, Save, X, Video } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import NotifyWhatsApp from "@/components/admin/NotifyWhatsApp";

const blank = {
  title: "",
  description: "",
  video_url: "",
  grade: "",
  group: "",
  order: 0,
  allowed_views: 0,
  required_watch_percent: 80,
  watermark: true,
  status: "published",
};

export default function AdminSupp() {
  const [items, setItems] = useState([]);
  const [grades, setGrades] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const load = () =>
    api("zadStaff", "supp.list").then((res) => setItems(res.items || []));

  useEffect(() => {
    Promise.all([load(), api("zadStaff", "settings.get").then((r) => setGrades(r.settings?.grades || [])).catch(() => {})])
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await api("zadStaff", "supp.save", form);
      if (!form.id) {
        setNotice({ count: res.notified || 0, title: form.title, grade: form.grade || "" });
      }
      setForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`حذف «${item.title}»؟ سيتم إغلاقه من حسابات الطلاب.`)) return;
    try {
      await api("zadStaff", "supp.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="الدروس التكميلية"
        description="دروس بترتبط بالحضور في السنتر — تفتح للطالب تلقائيًا بعد تسجيل حضوره"
        action={
          <button onClick={() => setForm({ ...blank })} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> درس تكميلي جديد
          </button>
        }
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {notice && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-bold text-emerald-400">
            <span>تم إشعار {notice.count} طالب داخل المنصة بدرس «{notice.title}».</span>
            <button onClick={() => setNotice(null)} className="text-[11px] font-bold text-muted-foreground underline">إخفاء</button>
          </div>
          <NotifyWhatsApp
            grade={notice.grade}
            message={`تمت إضافة درس تكميلي جديد: ${notice.title}\nافتح حسابك على منصة ZAD ACADEMY وشوفه في «دروسي التكميلية» 📚`}
          />
        </div>
      )}

      {form && (
        <div className="space-y-3 rounded-2xl border border-primary/30 bg-card/70 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold">{form.id ? "تعديل الدرس التكميلي" : "درس تكميلي جديد"}</p>
            <button onClick={() => setForm(null)} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">عنوان الدرس</span>
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">رابط الفيديو (YouTube)</span>
              <input value={form.video_url} onChange={(e) => setForm((f) => ({ ...f, video_url: e.target.value }))} dir="ltr" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">وصف مختصر</span>
              <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الصف</span>
              <select value={form.grade} onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm">
                <option value="">كل الصفوف</option>
                {grades.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الحالة</span>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm">
                <option value="published">منشور</option>
                <option value="draft">مسودة</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الترتيب</span>
              <input type="number" value={form.order} onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value || 0) }))} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm" dir="ltr" />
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
            <label className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-xs font-bold">
              <input type="checkbox" checked={form.watermark !== false} onChange={(e) => setForm((f) => ({ ...f, watermark: e.target.checked }))} />
              إظهار كود الطالب على الفيديو
            </label>
          </div>
          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState title="لا توجد دروس تكميلية بعد" description="أضف درسًا واربطه بجلسات الحضور في صفحة الحضور و QR." />
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/60 p-3.5">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"><Video className="h-4 w-4" /></span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{item.title}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {item.grade || "كل الصفوف"} · {item.status === "published" ? "منشور" : "مسودة"} · {item.video_url ? "فيديو متاح" : "بدون فيديو"} · المشاهدة المطلوبة {Number(item.required_watch_percent || 80)}%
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