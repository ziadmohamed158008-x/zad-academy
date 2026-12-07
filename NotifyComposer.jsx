import { useEffect, useState } from "react";
import { Bell, Loader2, Send } from "lucide-react";

export const TEMPLATES = [
  { label: "تذكير بامتحان", kind: "reminder", title: "امتحانك قرّب 📝", body: "فاضل أيام على الامتحان — راجع الدروس وحلّ التدريبات قبل ما تدخل.", link: "/portal/exams" },
  { label: "تذكير بحصة", kind: "reminder", title: "حصتك قربت 📚", body: "متتأخرش على الحصة، وجهّز كشكولك وواجبك.", link: "/portal/sessions" },
  { label: "شحن المحفظة", kind: "warning", title: "رصيد المحفظة قليل 👛", body: "اشحن محفظتك من صفحة المحفظة قبل حضور الحصة في السنتر.", link: "/portal/wallet" },
  { label: "واجب جديد", kind: "info", title: "واجب جديد نزل ✍️", body: "دخل صفحة الواجبات وسلّم واجبك في الوقت.", link: "/portal/homework" },
  { label: "نتيجة امتحان", kind: "success", title: "نتيجتك ظهرت 🏆", body: "دخل صفحة درجاتي شوف نتيجتك وملاحظات المستر.", link: "/portal/results" },
  { label: "تحفيز", kind: "info", title: "انت أقوى من كده 💪", body: "خمس دقايق مذاكرة النهاردة أحسن من ساعة بكرة — كمّل!", link: "/portal/play" },
  { label: "تحذير غش", kind: "warning", title: "تحذير: محاولة غش ⚠️", body: "التصوير أو النسخ أو الخروج من شاشة الامتحان بيتسجل، والتكرار بيوقف الحساب.", link: "/portal/notifications" },
  { label: "إجازة/تعطيل", kind: "info", title: "إجازة رسمية 🌙", body: "مفيش حصص النهاردة — استغل الوقت في مراجعة دروسك.", link: "/portal" },
];

export default function NotifyComposer({ audience, busy, onSend, onFindStudents, students }) {
  const [form, setForm] = useState({ audience: "all", grade: "", group_id: "", student_id: "", title: "", body: "", link: "", kind: "info" });
  const [q, setQ] = useState("");
  const [sent, setSent] = useState("");

  useEffect(() => {
    setSent("");
  }, [form]);

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));
  const applyTemplate = (template) => set({ title: template.title, body: template.body, link: template.link, kind: template.kind });

  const submit = async () => {
    const ok = await onSend(form);
    if (ok) setSent("تم إرسال الإشعار ✅");
  };

  const student = (students || []).find((s) => s.id === form.student_id);

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card/60 p-4">
      <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold"><Bell className="h-4 w-4 text-primary" /> ابعت إشعار للطلاب</p>

      <div className="flex flex-wrap gap-1.5">
        {[
          { key: "all", label: "كل الطلاب" },
          { key: "grade", label: "صف دراسي" },
          { key: "group", label: "مجموعة" },
          { key: "student", label: "طالب واحد" },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => set({ audience: item.key })}
            className={`rounded-xl border px-3 py-1.5 text-[10px] font-bold ${form.audience === item.key ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {form.audience === "grade" && (
        <select value={form.grade} onChange={(e) => set({ grade: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs">
          <option value="">اختار الصف</option>
          {(audience?.grades || []).map((g) => <option key={g.name} value={g.name}>{g.name} ({g.count})</option>)}
        </select>
      )}

      {form.audience === "group" && (
        <select value={form.group_id} onChange={(e) => set({ group_id: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs">
          <option value="">اختار المجموعة</option>
          {(audience?.groups || []).map((g) => <option key={g.id} value={g.id}>{g.name} {g.grade ? `• ${g.grade}` : ""}</option>)}
        </select>
      )}

      {form.audience === "student" && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="اسم الطالب أو كود ZAD" className="flex-1 rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
            <button onClick={() => onFindStudents(q)} className="rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-[11px] font-bold text-primary">بحث</button>
          </div>
          <select value={form.student_id} onChange={(e) => set({ student_id: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs">
            <option value="">اختار الطالب</option>
            {(students || []).map((s) => <option key={s.id} value={s.id}>{s.name} — {s.code}</option>)}
          </select>
          {student && <p className="text-[10px] text-muted-foreground">هيتنشر لـ {student.name} ({student.grade})</p>}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {TEMPLATES.map((template) => (
          <button key={template.label} onClick={() => applyTemplate(template)} className="rounded-lg border border-border bg-background/50 px-2.5 py-1 text-[10px] font-bold text-muted-foreground hover:border-primary/40 hover:text-primary">
            {template.label}
          </button>
        ))}
      </div>

      <input value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="عنوان الإشعار" className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs font-bold" />
      <textarea value={form.body} onChange={(e) => set({ body: e.target.value })} rows={3} placeholder="نص الإشعار" className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
      <input value={form.link} onChange={(e) => set({ link: e.target.value })} placeholder="لينك داخل المنصة (اختياري) مثل /portal/exams" className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" dir="ltr" />

      {sent && <p className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] font-bold text-emerald-400">{sent}</p>}

      <button onClick={submit} disabled={busy || !form.title || !form.body} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-50">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} إرسال الإشعار
      </button>
    </div>
  );
}