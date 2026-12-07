import { useEffect, useState } from "react";
import { Loader2, Save, X } from "lucide-react";
import { api } from "@/lib/session";

const today = () => new Date().toISOString().slice(0, 10);

export default function CenterHomeworkEditor({ value, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: value?.title || "",
    grade: value?.grade || "",
    group_id: value?.group_id || "",
    session_date: value?.session_date || today(),
    note: value?.note || "",
    status: value?.status || "open",
  });
  const [groups, setGroups] = useState([]);
  const [grades, setGrades] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api("zadStaff", "groups.list", {}), api("zadStaff", "settings.get", {})])
      .then(([g, s]) => {
        setGroups(g.items || []);
        setGrades(s.settings?.grades || []);
      })
      .catch(() => {});
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async () => {
    setError("");
    setBusy(true);
    try {
      await onSave({ ...form, id: value?.id });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mb-4 rounded-2xl border border-primary/30 bg-card/70 p-4">
      <p className="mb-3 font-heading text-base font-bold">{value?.id ? "تعديل الواجب" : "واجب سنتر جديد"}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-bold sm:col-span-2">
          اسم الواجب
          <input
            value={form.title}
            onChange={set("title")}
            placeholder="مثال: واجب الوحدة الأولى"
            className="mt-1.5 w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
          />
        </label>

        <label className="block text-xs font-bold">
          الصف
          <input
            value={form.grade}
            onChange={set("grade")}
            list="chw-grades"
            placeholder="مثال: الصف الثالث الثانوي"
            className="mt-1.5 w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
          />
          <datalist id="chw-grades">
            {grades.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
        </label>

        <label className="block text-xs font-bold">
          المجموعة (اختياري)
          <select
            value={form.group_id}
            onChange={set("group_id")}
            className="mt-1.5 w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
          >
            <option value="">كل المجموعات</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-bold">
          التاريخ
          <input
            type="date"
            value={form.session_date}
            onChange={set("session_date")}
            className="mt-1.5 w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
          />
        </label>

        <label className="block text-xs font-bold">
          ملاحظة (اختياري)
          <input
            value={form.note}
            onChange={set("note")}
            placeholder="مثال: صفحة ٢٠"
            className="mt-1.5 w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
          />
        </label>
      </div>

      {error && <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      <div className="mt-4 flex gap-2">
        <button
          onClick={submit}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ الواجب
        </button>
        <button onClick={onCancel} className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-xs font-bold">
          <X className="h-4 w-4" /> إلغاء
        </button>
      </div>
    </div>
  );
}