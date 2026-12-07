import { useEffect, useState } from "react";
import { Megaphone, Plus, Loader2, Trash2, Pencil } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { api } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";
import { GRADES } from "@/lib/constants";

const blank = { title: "", body: "", audience: "all", grade: GRADES[0], group: "", status: "published" };

export default function AdminAnnouncements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api("zadStaff", "announcements.list", {});
      setItems(res.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await api("zadStaff", "announcements.save", form);
      setForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("حذف هذا الإعلان؟")) return;
    try {
      await api("zadStaff", "announcements.delete", { id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="الإعلانات"
        description="رسائل تظهر للطلاب وأولياء الأمور"
        action={
          <button onClick={() => setForm({ ...blank })} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> إعلان جديد
          </button>
        }
      />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="لا توجد إعلانات" description="انشر إعلانًا ليظهر في لوحة الطلاب." />
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <div key={a.id} className="rounded-2xl border border-border bg-card/60 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-2 font-heading text-base font-bold">
                    <Megaphone className="h-4 w-4 text-accent" /> {a.title}
                  </p>
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">{a.body}</p>
                  <p className="mt-2 text-[10px] text-muted-foreground">
                    {a.audience === "all" ? "جميع الطلاب" : a.audience === "grade" ? a.grade : `مجموعة ${a.group}`} • {fmtDateTime(a.published_at || a.created_date)}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setForm(a)} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => remove(a.id)} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? "تعديل الإعلان" : "إعلان جديد"}>
        {form && (
          <div className="space-y-3">
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="العنوان" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={4} placeholder="نص الإعلان" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })} className="rounded-xl border border-border bg-background/70 px-3 py-2 text-xs">
                <option value="all">الجميع</option>
                <option value="grade">صف محدد</option>
                <option value="group">مجموعة محددة</option>
              </select>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-xl border border-border bg-background/70 px-3 py-2 text-xs">
                <option value="published">منشور</option>
                <option value="draft">مسودة</option>
              </select>
              {form.audience === "grade" && (
                <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="col-span-2 rounded-xl border border-border bg-background/70 px-3 py-2 text-xs">
                  {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              )}
              {form.audience === "group" && (
                <input value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} placeholder="اسم المجموعة" className="col-span-2 rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
              )}
            </div>
            <button onClick={save} disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} نشر
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}