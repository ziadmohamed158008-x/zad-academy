import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Pencil, Save, X, Radio, Copy, Users, Link2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";

const blank = {
  title: "", grade: "", description: "", session_at: "",
  join_url: "", access_code: "", code_required: true,
  order: 0, status: "published",
};

// كود عشوائي سهل القراءة للأدمن
const makeCode = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
};

export default function AdminLive() {
  const [items, setItems] = useState([]);
  const [grades, setGrades] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [unlocks, setUnlocks] = useState({});

  const load = () => api("zadStaff", "live.list").then((res) => setItems(res.items || []));

  useEffect(() => {
    Promise.all([
      load(),
      api("zadStaff", "settings.get").then((r) => setGrades(r.settings?.grades || [])).catch(() => {}),
    ])
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "live.save", form);
      setForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`حذف حصة «${item.title}»؟`)) return;
    try {
      await api("zadStaff", "live.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const showUnlocks = async (session) => {
    if (unlocks[session.id]) {
      setUnlocks((prev) => ({ ...prev, [session.id]: null }));
      return;
    }
    try {
      const res = await api("zadStaff", "live.unlocks", { session_id: session.id });
      setUnlocks((prev) => ({ ...prev, [session.id]: res.items || [] }));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="ZAD LIVE — الحصص المباشرة"
        description="حصص Zoom بلينك محمي بكود. الطالب بيكتب الكود اللي انت بتبعته، وبعدها بيظهرله زرار الدخول."
        action={
          <button onClick={() => setForm({ ...blank })} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> حصة جديدة
          </button>
        }
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {form && (
        <div className="space-y-3 rounded-2xl border border-rose-500/30 bg-card/70 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold">{form.id ? "تعديل الحصة" : "حصة جديدة"}</p>
            <button onClick={() => setForm(null)} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><X className="h-4 w-4" /></button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold">عنوان الحصة</span>
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="مراجعة الوحدة الأولى" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الصف</span>
              <select value={form.grade} onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm">
                <option value="">كل الصفوف</option>
                {grades.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">موعد الحصة</span>
              <input type="datetime-local" value={form.session_at} onChange={(e) => setForm((f) => ({ ...f, session_at: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الحالة</span>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm">
                <option value="published">ظاهرة للطلاب</option>
                <option value="draft">مخفية</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">لينك الحصة (Zoom)</span>
              <input value={form.join_url} onChange={(e) => setForm((f) => ({ ...f, join_url: e.target.value }))} dir="ltr" placeholder="https://zoom.us/j/1234567890" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <div className="sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">كود الدخول</span>
              <div className="flex gap-2">
                <input value={form.access_code} onChange={(e) => setForm((f) => ({ ...f, access_code: e.target.value.toUpperCase() }))} dir="ltr" placeholder="A7K2QD" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-center font-mono text-sm tracking-widest" />
                <button type="button" onClick={() => setForm((f) => ({ ...f, access_code: makeCode() }))} className="shrink-0 rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-bold text-primary">توليد كود</button>
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">لو سيبت الكود فاضي هيتولّد كود تلقائي أول حفظ.</p>
            </div>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">وصف / ملاحظات للطلاب</span>
              <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={form.code_required !== false} onChange={(e) => setForm((f) => ({ ...f, code_required: e.target.checked }))} className="h-4 w-4 accent-[hsl(var(--primary))]" />
            لازم الطالب يكتب الكود قبل ما يشوف اللينك
          </label>

          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ الحصة
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState title="مفيش حصص مباشرة لسه" description="ضيف أول حصة Zoom وابعت الكود للطلاب." />
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-border bg-card/60 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rose-500/15 text-rose-400">
                    <Radio className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{item.title}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {item.grade || "كل الصفوف"} · {item.status === "published" ? "ظاهرة" : "مخفية"}
                      {item.session_at ? ` · ${String(item.session_at).replace("T", " ")}` : ""}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {item.access_code && (
                    <>
                      <span className="rounded-md bg-primary/15 px-2 py-1 font-mono text-[11px] font-bold tracking-widest text-primary">{item.access_code}</span>
                      <button onClick={() => navigator.clipboard?.writeText(item.access_code)} className="grid h-8 w-8 place-items-center rounded-lg border border-border" title="نسخ الكود"><Copy className="h-3.5 w-3.5" /></button>
                    </>
                  )}
                  <button onClick={() => showUnlocks(item)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold">
                    <Users className="h-3.5 w-3.5" /> {item.unlocks_count || 0}
                  </button>
                  <button onClick={() => setForm({ ...blank, ...item })} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => remove(item)} className="grid h-8 w-8 place-items-center rounded-lg border border-destructive/40 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>

              {item.join_url && (
                <a href={item.join_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-primary underline">
                  <Link2 className="h-3.5 w-3.5" /> لينك الحصة
                </a>
              )}

              {unlocks[item.id] && (
                <div className="mt-2 rounded-xl border border-border bg-background/50 p-2.5">
                  <p className="mb-1 text-[11px] font-bold">الطلاب اللي فتحوا الحصة</p>
                  {unlocks[item.id].length === 0 ? (
                    <p className="text-[11px] text-muted-foreground">لسه محدش فتح.</p>
                  ) : (
                    <ul className="space-y-1">
                      {unlocks[item.id].map((u) => (
                        <li key={u.id} className="flex items-center justify-between text-[11px]">
                          <span>{u.student_name} {u.student_code ? `(${u.student_code})` : ""}</span>
                          <span className="text-muted-foreground">{String(u.unlocked_at || "").slice(0, 16).replace("T", " ")}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}