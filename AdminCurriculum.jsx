import { useEffect, useMemo, useState } from "react";
import { Loader2, Plus, Save, X, BookOpenCheck, ListChecks, CheckCircle2, Clock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import UnitCard from "@/components/curriculum/UnitCard";
import { api } from "@/lib/session";

const blankForm = {
  grade: "", unit_mode: "new", unit_title: "", unit_order: 1,
  title: "", summary: "", order: 1, done: false,
};

export default function AdminCurriculum() {
  const [grades, setGrades] = useState([]);
  const [grade, setGrade] = useState("");
  const [units, setUnits] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const load = (targetGrade) =>
    api("zadStaff", "curriculum.list", targetGrade ? { grade: targetGrade } : {}).then((res) => {
      setItems(res.items || []);
      if (!targetGrade) {
        const distinct = [...new Set((res.items || []).map((i) => i.grade).filter(Boolean))];
        setGrades((prev) => [...new Set([...prev, ...distinct])]);
      }
    });

  useEffect(() => {
    Promise.all([
      api("zadStaff", "settings.get").then((r) => setGrades(r.settings?.grades || [])).catch(() => {}),
      load().catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!grade) return;
    load(grade).catch((err) => setError(err.message));
  }, [grade]);

  const gradeUnits = useMemo(() => {
    const map = new Map();
    items.filter((i) => i.grade === grade).forEach((item) => {
      const key = item.unit_title || "بدون وحدة";
      if (!map.has(key)) map.set(key, { title: key, order: Number(item.unit_order || 0), topics: [] });
      map.get(key).topics.push(item);
    });
    return [...map.values()].sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, "ar"));
  }, [items, grade]);

  const done = items.filter((i) => i.grade === grade && i.done).length;
  const total = items.filter((i) => i.grade === grade).length;

  const refresh = () => load(grade).catch((err) => setError(err.message));

  const openNew = (unit) => {
    setError("");
    setForm({
      ...blankForm,
      grade,
      unit_mode: unit ? "existing" : "new",
      unit_title: unit?.title || "",
      unit_order: unit?.order || gradeUnits.length + 1,
      order: unit ? unit.topics.length + 1 : 1,
    });
  };

  const openEdit = (topic) => {
    setError("");
    setForm({
      id: topic.id,
      grade: topic.grade,
      unit_mode: "existing",
      unit_title: topic.unit_title,
      unit_order: topic.unit_order || 1,
      title: topic.title,
      summary: topic.summary || "",
      order: topic.order || 1,
      done: !!topic.done,
    });
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "curriculum.save", { ...form, grade });
      setForm(null);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (topic) => {
    setBusy(topic.id);
    setError("");
    try {
      await api("zadStaff", "curriculum.toggle", { id: topic.id, done: !topic.done });
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const remove = async (topic) => {
    if (!window.confirm(`حذف «${topic.title}» من المنهج؟`)) return;
    try {
      await api("zadStaff", "curriculum.delete", { id: topic.id });
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeUnit = async (unit) => {
    if (!window.confirm(`حذف وحدة «${unit.title}» وكل دروسها (${unit.topics.length})؟`)) return;
    try {
      await api("zadStaff", "curriculum.unit_delete", { grade, unit_title: unit.title });
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="المنهج"
        description="حدّد منهج كل صف وحدة وحدة، وأول ما تخلّص درس علّم عليه ✅ — بيظهر للطالب فورًا في صفحة «منهجي»"
        action={
          grade && (
            <button onClick={() => openNew(null)} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
              <Plus className="h-4 w-4" /> درس جديد
            </button>
          )
        }
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <div className="flex flex-wrap gap-1.5">
        {grades.length === 0 && <p className="text-xs text-muted-foreground">ضيف الصفوف الأول من إعدادات المنصة.</p>}
        {grades.map((g) => (
          <button
            key={g}
            onClick={() => setGrade(g)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold ${grade === g ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card/60"}`}
          >
            {g}
          </button>
        ))}
      </div>

      {!grade ? (
        <EmptyState title="اختار الصف الأول" description="اختار الصف من فوق عشان تكتب منهجه." />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card/60 p-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><BookOpenCheck className="h-3.5 w-3.5 text-primary" /> الوحدات</p>
              <p className="mt-1 font-heading text-2xl font-extrabold" dir="ltr">{gradeUnits.length}</p>
            </div>
            <div className="rounded-2xl border border-border bg-card/60 p-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><ListChecks className="h-3.5 w-3.5 text-accent" /> إجمالي الدروس</p>
              <p className="mt-1 font-heading text-2xl font-extrabold" dir="ltr">{total}</p>
            </div>
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> اتشرح</p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-400" dir="ltr">{done} <span className="text-xs font-bold text-muted-foreground">/ {total}</span></p>
            </div>
          </div>

          {form && (
            <div className="space-y-3 rounded-2xl border border-primary/30 bg-card/70 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-extrabold">{form.id ? "تعديل درس المنهج" : "درس جديد في المنهج"}</p>
                <button onClick={() => setForm(null)} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><X className="h-4 w-4" /></button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <span className="mb-1 block text-xs font-bold">الوحدة</span>
                  <div className="flex flex-wrap gap-1.5">
                    {gradeUnits.map((u) => (
                      <button
                        key={u.title}
                        onClick={() => setForm((f) => ({ ...f, unit_mode: "existing", unit_title: u.title, unit_order: u.order }))}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${form.unit_mode === "existing" && form.unit_title === u.title ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                      >
                        {u.title}
                      </button>
                    ))}
                    <button
                      onClick={() => setForm((f) => ({ ...f, unit_mode: "new", unit_title: "", unit_order: gradeUnits.length + 1 }))}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${form.unit_mode === "new" ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                    >
                      + وحدة جديدة
                    </button>
                  </div>
                </div>

                {form.unit_mode === "new" && (
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold">اسم الوحدة الجديدة</span>
                    <input value={form.unit_title} onChange={(e) => setForm((f) => ({ ...f, unit_title: e.target.value }))} placeholder="الوحدة الأولى" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
                  </label>
                )}

                <label className="block">
                  <span className="mb-1 block text-xs font-bold">ترتيب الوحدة</span>
                  <input type="number" value={form.unit_order} onChange={(e) => setForm((f) => ({ ...f, unit_order: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-bold">عنوان الدرس</span>
                  <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="الدرس الأول: Present Simple" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-xs font-bold">شرح مختصر (اختياري)</span>
                  <textarea value={form.summary} onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))} rows={2} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-bold">ترتيب الدرس في الوحدة</span>
                  <input type="number" value={form.order} onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
                </label>

                <label className="flex items-center gap-2 self-end rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-bold">
                  <input type="checkbox" checked={form.done} onChange={(e) => setForm((f) => ({ ...f, done: e.target.checked }))} className="h-4 w-4 accent-[hsl(var(--primary))]" />
                  الدرس ده اتشرح خلاص ✅
                </label>
              </div>

              <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ الدرس
              </button>
            </div>
          )}

          {gradeUnits.length === 0 ? (
            <EmptyState
              title="منهج الصف فاضي"
              description="ابدأ بإضافة أول وحدة ودرس في المنهج."
              action={<button onClick={() => openNew(null)} className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">إضافة أول درس</button>}
            />
          ) : (
            <div className="space-y-3">
              {gradeUnits.map((unit) => (
                <UnitCard
                  key={unit.title}
                  unit={unit}
                  onToggle={toggle}
                  onEdit={openEdit}
                  onDelete={remove}
                  onDeleteUnit={removeUnit}
                  onAdd={(u) => openNew(u)}
                  busy={!!busy}
                />
              ))}
            </div>
          )}

          {total > 0 && done < total && (
            <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Clock className="h-3.5 w-3.5" /> باقي {total - done} درس في منهج {grade} — علّم عليهم لما تخلصهم.
            </p>
          )}
        </>
      )}
    </div>
  );
}