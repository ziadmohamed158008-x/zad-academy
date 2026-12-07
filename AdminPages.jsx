import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Pencil, Save, X, Link2, Users } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";

const blank = {
  title: "",
  url: "",
  kind: "social",
  owner_name: "",
  grade: "",
  note: "",
  order: 0,
  status: "published",
};

export default function AdminPages() {
  const [items, setItems] = useState([]);
  const [grades, setGrades] = useState([]);
  const [kind, setKind] = useState("social");
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = (nextKind = kind) =>
    api("zadStaff", "pages.list", { kind: nextKind }).then((res) => setItems(res.items || []));

  useEffect(() => {
    Promise.all([load(kind), api("zadStaff", "settings.get").then((r) => setGrades(r.settings?.grades || [])).catch(() => {})])
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const switchKind = async (next) => {
    setKind(next);
    setError("");
    try {
      await load(next);
    } catch (err) {
      setError(err.message);
    }
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "pages.save", { ...form, kind });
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
      await api("zadStaff", "pages.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="صفحاتنا وجروبي"
        description="روابط التواصل الرسمية وجروبات الواتساب اللي الطلاب بيشوفوها في بوابتهم"
        action={
          <button onClick={() => setForm({ ...blank, kind })} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> إضافة رابط
          </button>
        }
      />

      <div className="flex gap-2">
        <button onClick={() => switchKind("social")} className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${kind === "social" ? "border-primary/50 bg-primary/15 text-primary" : "border-border"}`}>
          صفحات التواصل
        </button>
        <button onClick={() => switchKind("group")} className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${kind === "group" ? "border-primary/50 bg-primary/15 text-primary" : "border-border"}`}>
          جروبات الواتساب
        </button>
      </div>

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {form && (
        <div className="space-y-3 rounded-2xl border border-primary/30 bg-card/70 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold">{form.id ? "تعديل الرابط" : "رابط جديد"}</p>
            <button onClick={() => setForm(null)} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold">{kind === "group" ? "اسم الجروب" : "اسم الصفحة"}</span>
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الرابط</span>
              <input value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} dir="ltr" placeholder="https://" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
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
                <option value="published">ظاهر</option>
                <option value="hidden">مخفي</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">ملاحظة</span>
              <input value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
          </div>
          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState title="لا توجد روابط بعد" description={kind === "group" ? "أضف جروبات الواتساب الخاصة بكل صف." : "أضف صفحات المنصة الرسمية على السوشيال ميديا."} />
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/60 p-3.5">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
                  {kind === "group" ? <Users className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{item.title}</p>
                  <p className="mt-0.5 truncate text-[10px] text-muted-foreground" dir="ltr">{item.url}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">{item.grade || "كل الصفوف"} · {item.status === "published" ? "ظاهر" : "مخفي"}</p>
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