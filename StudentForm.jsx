import { useEffect, useState } from "react";
import { Loader2, Copy, Check } from "lucide-react";
import { GRADES, STUDY_MODES, TRACKS } from "@/lib/constants";
import { api } from "@/lib/session";

const emptyForm = {
  full_name: "",
  grade: GRADES[0],
  track: "general",
  group: "",
  group_id: "",
  center_id: "",
  study_mode: "center",
  guardian_phone: "",
  parent_name: "",
  contact_phone: "",
  contact_email: "",
  notes: "",
  password: "",
  status: "active",
};

export default function StudentForm({ student, onDone }) {
  const [form, setForm] = useState(
    student
      ? { ...emptyForm, ...student, password: "" }
      : emptyForm
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);
  const [centers, setCenters] = useState([]);
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    api("zadStaff", "centers.list").then((res) => setCenters(res.items)).catch(() => {});
    api("zadStaff", "groups.list", {}).then((res) => setGroups(res.items)).catch(() => {});
  }, []);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const centerGroups = groups.filter((g) => g.center_id === form.center_id);

  const pickCenter = (event) => {
    setForm((f) => ({ ...f, center_id: event.target.value, group_id: "", group: "" }));
  };

  const pickGroup = (event) => {
    const group = centerGroups.find((g) => g.id === event.target.value);
    setForm((f) => ({ ...f, group_id: event.target.value, group: group?.name || "" }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (student) {
        await api("zadStaff", "students.update", { id: student.id, ...form });
        onDone?.();
      } else {
        const data = await api("zadStaff", "students.create", form);
        setCreated(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (created) {
    return (
      <div className="space-y-4 text-center">
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5">
          <p className="text-xs font-bold text-emerald-400">تم إنشاء الطالب بنجاح</p>
          <p className="mt-3 font-mono text-2xl font-extrabold tracking-wider" dir="ltr">{created.code}</p>
          <p className="mt-2 text-[11px] text-muted-foreground">كود الطالب — سلّمه للطالب لتسجيل الدخول</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(created.code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-xs font-bold"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? "تم النسخ" : "نسخ الكود"}
          </button>
          <button
            onClick={() => onDone?.()}
            className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-primary-foreground"
          >
            تم
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3.5">
      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">الاسم الكامل *</span>
          <input value={form.full_name} onChange={set("full_name")} required className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary" />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">الصف *</span>
          <select value={form.grade} onChange={set("grade")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary">
            {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">النظام الدراسي *</span>
          <select value={form.track || "general"} onChange={set("track")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary">
            {TRACKS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">السنتر</span>
          <select value={form.center_id || ""} onChange={pickCenter} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary">
            <option value="">بدون سنتر</option>
            {centers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">المجموعة</span>
          <select
            value={form.group_id || ""}
            onChange={pickGroup}
            disabled={!form.center_id}
            className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary disabled:opacity-60"
          >
            <option value="">{form.center_id ? "بدون مجموعة" : "اختر السنتر أولاً"}</option>
            {centerGroups.map((g) => <option key={g.id} value={g.id}>{g.name}{g.schedule ? ` — ${g.schedule}` : ""}</option>)}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">طريقة الحضور</span>
          <select value={form.study_mode} onChange={set("study_mode")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary">
            {STUDY_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">هاتف ولي الأمر</span>
          <input value={form.guardian_phone} onChange={set("guardian_phone")} dir="ltr" inputMode="tel" placeholder="01012345678" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-left text-sm outline-none focus:border-primary" />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">اسم ولي الأمر</span>
          <input value={form.parent_name} onChange={set("parent_name")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary" />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">هاتف الطالب</span>
          <input value={form.contact_phone} onChange={set("contact_phone")} dir="ltr" inputMode="tel" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-left text-sm outline-none focus:border-primary" />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">البريد الإلكتروني</span>
          <input value={form.contact_email} onChange={set("contact_email")} dir="ltr" type="email" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-left text-sm outline-none focus:border-primary" />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold">{student ? "كلمة مرور جديدة (اختياري)" : "كلمة مرور الطالب *"}</span>
          <input value={form.password} onChange={set("password")} type="text" minLength={student ? 0 : 6} required={!student} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary" />
        </label>

        {student && (
          <label className="block">
            <span className="mb-1 block text-xs font-bold">حالة الحساب</span>
            <select value={form.status} onChange={set("status")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary">
              <option value="active">نشط</option>
              <option value="disabled">موقوف</option>
              <option value="archived">مؤرشف</option>
            </select>
          </label>
        )}

        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">ملاحظات إدارية</span>
          <textarea value={form.notes} onChange={set("notes")} rows={2} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary" />
        </label>
      </div>

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-60">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        {student ? "حفظ التعديلات" : "إنشاء الطالب وتوليد الكود"}
      </button>
    </form>
  );
}