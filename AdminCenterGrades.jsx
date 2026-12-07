import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Trash2, Trophy, MessageCircle, CheckCircle2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { api } from "@/lib/session";
import { GRADES } from "@/lib/constants";
import { openWhatsApp, resultMessage } from "@/lib/whatsapp";

const blankExam = { title: "", center_id: "", grade: GRADES[0], max_score: 20, exam_date: "", session_no: "", notes: "", status: "open" };
const blankRecord = { student_code: "", score: "", session_no: "", note: "" };

export default function AdminCenterGrades() {
  const [exams, setExams] = useState(null);
  const [centers, setCenters] = useState([]);
  const [selected, setSelected] = useState(null);
  const [results, setResults] = useState([]);
  const [examForm, setExamForm] = useState(null);
  const [record, setRecord] = useState({ ...blankRecord });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const load = useCallback(async () => {
    try {
      const [ex, ce] = await Promise.all([
        api("zadStaff", "centerExams.list", {}),
        api("zadStaff", "centers.list"),
      ]);
      setExams(ex.items);
      setCenters(ce.items);
      if (!selected && ex.items.length) setSelected(ex.items[0].id);
    } catch (err) {
      setError(err.message);
    }
  }, [selected]);

  const loadResults = useCallback(async (examId) => {
    if (!examId) { setResults([]); return; }
    try {
      const res = await api("zadStaff", "centerResults.list", { exam_id: examId });
      setResults(res.items);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => { load(); }, []);
  useEffect(() => { loadResults(selected); }, [selected, loadResults]);

  const current = (exams || []).find((e) => e.id === selected);
  const centerName = (id) => centers.find((c) => c.id === id)?.name || "بدون سنتر";

  const saveExam = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "centerExams.save", examForm);
      setExamForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeExam = async () => {
    if (!current || !window.confirm(`حذف امتحان "${current.title}" وكل درجاته؟`)) return;
    try {
      await api("zadStaff", "centerExams.delete", { id: current.id });
      setSelected(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveRecord = async (payload, isEdit) => {
    setSaving(true);
    setError("");
    setDone("");
    try {
      const res = await api("zadStaff", "centerResults.save", { exam_id: selected, ...payload });
      setDone(isEdit ? "تم تعديل الرصد" : `تم رصد ${res.result.score} لـ ${res.result.student_name}`);
      setRecord({ ...blankRecord });
      setEditing(null);
      await loadResults(selected);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeResult = async (r) => {
    if (!window.confirm(`حذف رصد ${r.student_name}؟`)) return;
    try {
      await api("zadStaff", "centerResults.delete", { id: r.id });
      await loadResults(selected);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const total = results.reduce((s, r) => s + Number(r.score || 0), 0);

  return (
    <div>
      <PageHeader
        title="درجات امتحانات السنتر"
        description="أنشئ امتحان السنتر (من كام)، ثم ارصد درجات الطلاب بالكود — مع تعديل وحذف ورسالة واتساب لولي الأمر"
        action={
          <button onClick={() => setExamForm({ ...blankExam })} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> امتحان سنتر جديد
          </button>
        }
      />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}
      {done && <p className="mb-3 inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400"><CheckCircle2 className="h-3.5 w-3.5" /> {done}</p>}

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <div className="space-y-2">
          {!exams ? (
            <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : exams.length === 0 ? (
            <EmptyState title="لا امتحانات سنتر" description="أنشئ امتحانًا أولًا لتسجيل درجات الطلاب." />
          ) : (
            exams.map((e) => (
              <button
                key={e.id}
                onClick={() => { setSelected(e.id); setDone(""); }}
                className={`w-full rounded-2xl border p-3.5 text-right transition ${selected === e.id ? "border-primary/50 bg-primary/10" : "border-border bg-card/50"}`}
              >
                <p className="truncate text-sm font-bold">{e.title}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {centerName(e.center_id)} • من {e.max_score} • {e.results_count} طالب
                </p>
                {e.session_no && <p className="mt-0.5 text-[10px] text-muted-foreground">حصة {e.session_no}</p>}
              </button>
            ))
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card/50 p-4">
          {!current ? (
            <EmptyState title="اختر امتحانًا" description="اختر امتحان سنتر لرصد الدرجات." />
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-heading text-base font-extrabold">{current.title}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {centerName(current.center_id)} • الدرجة من {current.max_score} • {results.length} رصد
                    {results.length ? ` • المتوسط ${(total / results.length).toFixed(1)}` : ""}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setExamForm({ ...blankExam, ...current })} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={removeExam} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>

              <div className="rounded-xl border border-primary/25 bg-primary/5 p-3">
                <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold"><Trophy className="h-3.5 w-3.5 text-primary" /> رصد درجة جديدة</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input value={record.student_code} onChange={(e) => setRecord({ ...record, student_code: e.target.value })} dir="ltr" placeholder="ZAD-12345" className="rounded-lg border border-border bg-background/70 px-3 py-2 text-left text-xs" />
                  <input value={record.score} onChange={(e) => setRecord({ ...record, score: e.target.value })} type="number" min="0" placeholder={`الدرجة من ${current.max_score}`} className="rounded-lg border border-border bg-background/70 px-3 py-2 text-xs" />
                  <input value={record.session_no} onChange={(e) => setRecord({ ...record, session_no: e.target.value })} placeholder="حصة رقم" className="rounded-lg border border-border bg-background/70 px-3 py-2 text-xs" />
                  <input value={record.note} onChange={(e) => setRecord({ ...record, note: e.target.value })} placeholder="ملاحظة (اختياري)" className="rounded-lg border border-border bg-background/70 px-3 py-2 text-xs" />
                </div>
                <button
                  onClick={() => saveRecord(record, false)}
                  disabled={saving || !record.student_code || record.score === ""}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} رصد الدرجة
                </button>
              </div>

              <div className="mt-4 space-y-2">
                {results.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">لا يوجد رصد بعد</p>
                ) : (
                  results.map((r) => {
                    const message = resultMessage({ student: r.student_name, examTitle: current.title, score: r.score, maxScore: r.max_score || current.max_score });
                    const phone = r.guardian_phone;
                    return (
                      <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold">{r.student_name} <span className="font-mono text-[10px] text-muted-foreground" dir="ltr">{r.student_code}</span></p>
                          <p className="text-[10px] text-muted-foreground" dir="auto">
                            {r.session_no ? `حصة ${r.session_no} • ` : ""}{r.note || ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-primary/15 px-2.5 py-1 font-mono text-xs font-extrabold text-primary" dir="ltr">{r.score} / {r.max_score || current.max_score}</span>
                          {phone ? (
                            <button
                              type="button"
                              onClick={() => openWhatsApp(phone, message)}
                              title="إرسال الدرجة لولي الأمر على واتساب"
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-[10px] font-bold text-emerald-400 transition hover:bg-emerald-500/20"
                            >
                              <MessageCircle className="h-3.5 w-3.5" /> واتساب
                            </button>
                          ) : (
                            <span title="لا يوجد رقم ولي أمر مسجل لهذا الطالب" className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-bold text-muted-foreground/60">
                              <MessageCircle className="h-3.5 w-3.5" /> لا يوجد رقم
                            </span>
                          )}
                          <button onClick={() => setEditing({ ...r })} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Pencil className="h-3.5 w-3.5" /></button>
                          <button onClick={() => removeResult(r)} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <Modal open={!!examForm} onClose={() => setExamForm(null)} title={examForm?.id ? "تعديل امتحان السنتر" : "امتحان سنتر جديد"}>
        {examForm && (
          <div className="space-y-3">
            <input value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} placeholder="اسم الامتحان" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            <select value={examForm.center_id} onChange={(e) => setExamForm({ ...examForm, center_id: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs">
              <option value="">بدون سنتر</option>
              {centers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={examForm.grade} onChange={(e) => setExamForm({ ...examForm, grade: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs">
              {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold">الامتحان من كام</span>
                <input type="number" min="0" value={examForm.max_score} onChange={(e) => setExamForm({ ...examForm, max_score: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold">حصة رقم</span>
                <input value={examForm.session_no} onChange={(e) => setExamForm({ ...examForm, session_no: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold">تاريخ الامتحان</span>
                <input type="date" value={examForm.exam_date || ""} onChange={(e) => setExamForm({ ...examForm, exam_date: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold">الحالة</span>
                <select value={examForm.status} onChange={(e) => setExamForm({ ...examForm, status: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs">
                  <option value="open">مفتوح</option>
                  <option value="closed">مغلق</option>
                </select>
              </label>
            </div>
            <textarea value={examForm.notes} onChange={(e) => setExamForm({ ...examForm, notes: e.target.value })} rows={2} placeholder="ملاحظات" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            <button onClick={saveExam} disabled={saving || !examForm.title} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} حفظ الامتحان
            </button>
          </div>
        )}
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={`تعديل رصد ${editing?.student_name || ""}`}>
        {editing && (
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-[10px] font-bold">الدرجة من {editing.max_score || current?.max_score}</span>
              <input type="number" min="0" value={editing.score} onChange={(e) => setEditing({ ...editing, score: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <input value={editing.session_no || ""} onChange={(e) => setEditing({ ...editing, session_no: e.target.value })} placeholder="حصة رقم" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs" />
            <input value={editing.note || ""} onChange={(e) => setEditing({ ...editing, note: e.target.value })} placeholder="ملاحظة" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs" />
            <button
              onClick={() => saveRecord({ id: editing.id, score: editing.score, session_no: editing.session_no, note: editing.note }, true)}
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} حفظ التعديل
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}