import { useEffect, useState } from "react";
import { Loader2, Save, Upload } from "lucide-react";
import { Image } from "@/components/ui/image";
import PageHeader from "@/components/PageHeader";
import YearArchive from "@/components/admin/YearArchive";
import { api, getSession } from "@/lib/session";
import { uploadPublicImage } from "@/lib/upload";

export default function AdminSettings() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [uploading, setUploading] = useState(false);
  const isAdmin = getSession()?.role === "admin";

  const pickTeacherPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const url = await uploadPublicImage(file);
      setForm((f) => ({ ...f, teacher_photo_url: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    api("zadStaff", "settings.get", {})
      .then((res) => setForm(res.settings || { platform_name: "ZAD ACADEMY", teacher_name: "مستر خالد أبو العنين", required_watch_percent: 80 }))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async () => {
    setSaving(true);
    setError("");
    setDone(false);
    try {
      await api("zadStaff", "settings.save", form);
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="max-w-3xl">
      <PageHeader title="إعدادات المنصة" description="الاسم، الهوية، سياسات المشاهدة والمحفظة" />

      {!isAdmin && <p className="mb-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-400">الإعدادات قابلة للتعديل من حساب المدير فقط.</p>}
      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}
      {done && <p className="mb-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">تم حفظ الإعدادات.</p>}

      {form && (
        <div className="space-y-4 rounded-2xl border border-border bg-card/60 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold">اسم المنصة</span>
              <input value={form.platform_name || ""} onChange={set("platform_name")} disabled={!isAdmin} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm disabled:opacity-60" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">اسم المدرس</span>
              <input value={form.teacher_name || ""} onChange={set("teacher_name")} disabled={!isAdmin} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm disabled:opacity-60" />
            </label>
            <div className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">صورة المدرس في الصفحة الرئيسية</span>
              <div className="flex gap-2">
                <input
                  value={form.teacher_photo_url || ""}
                  onChange={set("teacher_photo_url")}
                  disabled={!isAdmin}
                  dir="ltr"
                  placeholder="https://… أو ارفع صورة"
                  className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-left text-sm disabled:opacity-60"
                />
                <label className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-border px-3.5 py-2.5 text-xs font-bold ${!isAdmin ? "opacity-60" : ""}`}>
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} رفع
                  <input type="file" accept="image/*" hidden disabled={!isAdmin || uploading} onChange={pickTeacherPhoto} />
                </label>
              </div>
              {form.teacher_photo_url && (
                <Image src={form.teacher_photo_url} alt="صورة المدرس" className="mt-2 h-24 w-24 rounded-2xl" fittingType="fill" />
              )}
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">نسبة المشاهدة الافتراضية %</span>
              <input type="number" min="0" max="100" value={form.required_watch_percent || 80} onChange={set("required_watch_percent")} disabled={!isAdmin} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm disabled:opacity-60" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">سعر حصة السنتر (جنيه)</span>
              <input
                type="number"
                min="0"
                value={Math.round((form.center_session_price_piastres || 0) / 100)}
                onChange={(e) => setForm((f) => ({ ...f, center_session_price_piastres: Math.round(Number(e.target.value || 0) * 100) }))}
                disabled={!isAdmin}
                className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm disabled:opacity-60"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">نقاط إكمال الدرس</span>
              <input type="number" min="0" value={form.points_per_lesson ?? 10} onChange={(e) => setForm((f) => ({ ...f, points_per_lesson: Number(e.target.value || 0) }))} disabled={!isAdmin} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm disabled:opacity-60" dir="ltr" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">نقاط النجاح في الامتحان</span>
              <input type="number" min="0" value={form.points_per_exam_pass ?? 20} onChange={(e) => setForm((f) => ({ ...f, points_per_exam_pass: Number(e.target.value || 0) }))} disabled={!isAdmin} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm disabled:opacity-60" dir="ltr" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">نقاط الدرجة النهائية</span>
              <input type="number" min="0" value={form.points_per_full_marks ?? 30} onChange={(e) => setForm((f) => ({ ...f, points_per_full_marks: Number(e.target.value || 0) }))} disabled={!isAdmin} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm disabled:opacity-60" dir="ltr" />
            </label>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <label className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs font-bold">
              <input type="checkbox" checked={!!form.wallet_purchases_enabled} onChange={(e) => setForm((f) => ({ ...f, wallet_purchases_enabled: e.target.checked }))} disabled={!isAdmin} />
              السماح بالشراء من المحفظة
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs font-bold">
              <input type="checkbox" checked={!!form.points_enabled} onChange={(e) => setForm((f) => ({ ...f, points_enabled: e.target.checked }))} disabled={!isAdmin} />
              تفعيل نظام النقاط والاستبدال
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs font-bold">
              <input type="checkbox" checked={form.exam_show_result !== false} onChange={(e) => setForm((f) => ({ ...f, exam_show_result: e.target.checked }))} disabled={!isAdmin} />
              إظهار نتيجة الامتحان للطالب بعد التسليم
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs font-bold">
              <input type="checkbox" checked={form.exam_show_answers !== false} onChange={(e) => setForm((f) => ({ ...f, exam_show_answers: e.target.checked }))} disabled={!isAdmin} />
              السماح للطالب بمشاهدة إجاباته وتصحيحها
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-bold">رسالة الترحيب للطلاب</span>
            <textarea value={form.welcome_message || ""} onChange={set("welcome_message")} rows={2} disabled={!isAdmin} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm disabled:opacity-60" />
          </label>

          {isAdmin && (
            <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ الإعدادات
            </button>
          )}
        </div>
      )}

      <YearArchive isAdmin={isAdmin} academicYear={form?.academic_year || ""} />
    </div>
  );
}