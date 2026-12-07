import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Plus, Trash2, Pencil, Save, X, CalendarClock, UserCheck, CheckCircle2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import SessionTemplates from "@/components/admin/SessionTemplates";
import { api } from "@/lib/session";
import { money, fmtDate } from "@/lib/format";

const today = () => new Date().toISOString().slice(0, 10);

const blank = { group_id: "", title: "حصة", session_date: today(), start_time: "", price: "", note: "", status: "scheduled" };

const STATUS = {
  scheduled: { label: "قادمة", cls: "bg-primary/15 text-primary" },
  done: { label: "تمت", cls: "bg-emerald-500/15 text-emerald-400" },
  cancelled: { label: "ملغية", cls: "bg-rose-500/15 text-rose-400" },
};

export default function AdminSessions() {
  const [groups, setGroups] = useState([]);
  const [centers, setCenters] = useState([]);
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState(null);
  const [defaultPrice, setDefaultPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => api("zadStaff", "sessions.list", filter ? { group_id: filter } : {}).then((res) => setItems(res.items || []));

  useEffect(() => {
    Promise.all([
      api("zadStaff", "groups.list", {}),
      api("zadStaff", "centers.list", {}),
      api("zadStaff", "settings.get", {}),
    ])
      .then(([g, c, s]) => {
        setGroups(g.items || []);
        setCenters(c.items || []);
        setDefaultPrice(Number(s.settings?.center_session_price_piastres || 0) / 100);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load().catch((err) => setError(err.message)); }, [filter]);

  const centerName = (id) => centers.find((c) => c.id === id)?.name || "";

  const openNew = () => {
    const first = filter || groups[0]?.id || "";
    setForm({ ...blank, group_id: first, price: defaultPrice ? String(defaultPrice) : "" });
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "sessions.save", {
        ...form,
        price_piastres: Math.round(Number(form.price || 0) * 100),
      });
      setForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const setStatus = async (session, status) => {
    try {
      await api("zadStaff", "sessions.status", { id: session.id, status });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (session) => {
    if (!window.confirm(`حذف «${session.title}» بتاريخ ${session.session_date}؟`)) return;
    try {
      await api("zadStaff", "sessions.delete", { id: session.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="الحصص"
        description="أضف حصة لمجموعة السنتر — وبعدها تختارها في تسجيل الحضور والدفع وتصحيح الواجب"
        action={
          <button onClick={openNew} disabled={!groups.length} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60">
            <Plus className="h-4 w-4" /> إضافة حصة
          </button>
        }
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}
      {!groups.length && (
        <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-400">
          مفيش مجموعات سنتر بعد — أضف مجموعة من صفحة «السناتر والمجموعات» الأول.
        </p>
      )}

      {form && (
        <div className="space-y-3 rounded-2xl border border-primary/30 bg-card/70 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold">{form.id ? "تعديل الحصة" : "حصة جديدة"}</p>
            <button onClick={() => setForm(null)} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><X className="h-4 w-4" /></button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold">المجموعة</span>
              <select value={form.group_id} onChange={(e) => setForm((f) => ({ ...f, group_id: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm">
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}{centerName(g.center_id) ? ` — ${centerName(g.center_id)}` : ""}{g.grade ? ` (${g.grade})` : ""}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">اسم الحصة</span>
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="مثال: حصة المراجعة" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">التاريخ</span>
              <input type="date" value={form.session_date} onChange={(e) => setForm((f) => ({ ...f, session_date: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الميعاد</span>
              <input value={form.start_time} onChange={(e) => setForm((f) => ({ ...f, start_time: e.target.value }))} placeholder="٦:٠٠ مساءً" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">سعر الحصة (جنيه)</span>
              <input type="number" min="0" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الحالة</span>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm">
                <option value="scheduled">قادمة</option>
                <option value="done">تمت</option>
                <option value="cancelled">ملغية</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold">ملاحظات</span>
              <textarea value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} rows={2} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
          </div>

          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ الحصة
          </button>
        </div>
      )}

      <SessionTemplates groups={groups} defaultPrice={defaultPrice} />

      <select value={filter} onChange={(e) => setFilter(e.target.value)} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm sm:max-w-xs">
        <option value="">كل المجموعات</option>
        {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>

      {items.length === 0 ? (
        <EmptyState title="لا حصص بعد" description="أضف أول حصة لمجموعة السنتر." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((s) => {
            const badge = STATUS[s.status] || STATUS.scheduled;
            return (
              <div key={s.id} className="rounded-2xl border border-border bg-card/60 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-2 font-heading text-sm font-bold">
                      <CalendarClock className="h-4 w-4 shrink-0 text-accent" />
                      <span className="truncate">{s.title}</span>
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {s.group_name || "مجموعة"}{s.grade ? ` • ${s.grade}` : ""} • {fmtDate(s.session_date)}{s.start_time ? ` • ${s.start_time}` : ""}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className={`rounded-full px-2 py-0.5 font-bold ${badge.cls}`}>{badge.label}</span>
                      {Number(s.price_piastres || 0) > 0 && <span className="rounded-full bg-muted px-2 py-0.5 font-bold text-muted-foreground">{money(s.price_piastres)}</span>}
                    </div>
                    {s.note && <p className="mt-1.5 text-[11px] text-muted-foreground">{s.note}</p>}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button onClick={() => setForm({ ...s, price: s.price_piastres ? String(s.price_piastres / 100) : "" })} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Pencil className="h-3.5 w-3.5" /></button>
                    <button onClick={() => remove(s)} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
                  <Link to={`/admin/attendance?session=${s.id}`} className="inline-flex items-center gap-1 rounded-lg bg-primary/15 px-2.5 py-1.5 text-primary">
                    <UserCheck className="h-3.5 w-3.5" /> تسجيل الحضور
                  </Link>
                  {s.status !== "done" && (
                    <button onClick={() => setStatus(s, "done")} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> تمت
                    </button>
                  )}
                  {s.status !== "cancelled" && (
                    <button onClick={() => setStatus(s, "cancelled")} className="rounded-lg border border-border px-2.5 py-1.5 text-muted-foreground">إلغاء</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}