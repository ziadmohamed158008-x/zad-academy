import { useCallback, useEffect, useState } from "react";
import { Plus, Loader2, Trash2, Pencil, Trophy, ListChecks, Users } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import QuestionEditor from "./QuestionEditor";
import AttemptsPanel from "./AttemptsPanel";
import { api } from "@/lib/session";
import { GRADES } from "@/lib/constants";

const blankExam = {
  title: "", description: "", course_id: "", kind: "exam", total_score: 20,
  pass_score: 10, time_limit_minutes: 20, max_attempts: 1, status: "published",
  show_answers: false, shuffle: false, grade: GRADES[0],
};

const typeLabels = { mcq: "اختيار من متعدد", truefalse: "صح / خطأ", written: "مقالي" };

export default function AdminExams() {
  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [questionForm, setQuestionForm] = useState(null);
  const [tab, setTab] = useState("questions");
  const [error, setError] = useState("");

  const loadExams = useCallback(async () => {
    setLoading(true);
    try {
      const [ex, co] = await Promise.all([
        api("zadStaff", "exams.list", {}),
        api("zadStaff", "courses.list", {}),
      ]);
      setExams(ex.items);
      setCourses(co.items);
      if (!selected && ex.items.length) setSelected(ex.items[0].id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selected]);

  const loadQuestions = useCallback(async (examId) => {
    if (!examId) return;
    try {
      const res = await api("zadStaff", "questions.list", { exam_id: examId });
      setQuestions(res.items);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => { loadExams(); }, []);
  useEffect(() => { loadQuestions(selected); }, [selected, loadQuestions]);

  const current = exams.find((e) => e.id === selected);

  const saveExam = async () => {
    try {
      await api("zadStaff", "exams.save", form);
      setForm(null);
      await loadExams();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeExam = async () => {
    if (!current || !window.confirm(`حذف امتحان "${current.title}"؟`)) return;
    try {
      await api("zadStaff", "exams.delete", { id: current.id });
      setSelected(null);
      await loadExams();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeQuestion = async (id) => {
    if (!window.confirm("حذف السؤال؟")) return;
    try {
      await api("zadStaff", "questions.delete", { id });
      await loadQuestions(selected);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="الامتحانات والواجبات"
        description="أسئلة بالصور، اختيارات أو مقالي، ورصد الدرجات"
        action={
          <button onClick={() => setForm({ ...blankExam })} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> امتحان جديد
          </button>
        }
      />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <div className="space-y-2">
          {loading ? (
            <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : exams.length === 0 ? (
            <EmptyState title="لا امتحانات" />
          ) : (
            exams.map((e) => (
              <button
                key={e.id}
                onClick={() => setSelected(e.id)}
                className={`w-full rounded-2xl border p-3.5 text-right transition ${selected === e.id ? "border-primary/50 bg-primary/10" : "border-border bg-card/50"}`}
              >
                <p className="truncate text-sm font-bold">{e.title}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {e.total_score} درجة • {e.time_limit_minutes || "—"} دقيقة • {e.max_attempts} محاولة
                </p>
                <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${e.status === "published" ? "bg-emerald-500/15 text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                  {e.status === "published" ? "منشور" : "مسودة"}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card/50 p-4">
          {!current ? (
            <EmptyState title="اختر امتحانًا" description="أنشئ امتحانًا وأضف أسئلته." />
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-heading text-base font-extrabold">{current.title}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {current.grade || "—"} • النجاح {current.pass_score}/{current.total_score}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setForm(current)} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={removeExam} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>

              <div className="mb-4 flex gap-1 rounded-xl bg-background/60 p-1">
                <button onClick={() => setTab("questions")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold ${tab === "questions" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                  <ListChecks className="h-3.5 w-3.5" /> الأسئلة ({questions.length})
                </button>
                <button onClick={() => setTab("attempts")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold ${tab === "attempts" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                  <Users className="h-3.5 w-3.5" /> النتائج
                </button>
              </div>

              {tab === "questions" ? (
                <div className="space-y-2">
                  {questions.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">لا أسئلة بعد — أضف أول سؤال.</p>
                  ) : (
                    questions.map((q, i) => (
                      <div key={q.id} className="rounded-xl border border-border bg-background/50 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold text-primary">{i + 1}. {typeLabels[q.type]} • {q.points} درجة</p>
                            <p className="mt-1 text-xs">{q.text}</p>
                            {q.image_url && <img src={q.image_url} alt="q" className="mt-2 max-h-28 rounded-lg border border-border object-contain" />}
                            {q.type === "mcq" && (
                              <ul className="mt-1.5 space-y-0.5 text-[10px] text-muted-foreground">
                                {(q.options || []).map((o, idx) => (
                                  <li key={idx} className={Number(q.correct_index) === idx ? "font-bold text-emerald-400" : ""}>{o}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                          <div className="flex shrink-0 gap-1">
                            <button onClick={() => setQuestionForm({ question: q })} className="grid h-7 w-7 place-items-center rounded-lg border border-border"><Pencil className="h-3 w-3" /></button>
                            <button onClick={() => removeQuestion(q.id)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3 w-3" /></button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  <button onClick={() => setQuestionForm({})} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border py-2.5 text-xs font-bold">
                    <Plus className="h-4 w-4" /> إضافة سؤال
                  </button>
                </div>
              ) : (
                <AttemptsPanel examId={current.id} />
              )}
            </>
          )}
        </div>
      </div>

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? "تعديل الامتحان" : "امتحان جديد"}>
        {form && (
          <div className="space-y-3">
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="عنوان الامتحان" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            <select value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs">
              <option value="">بدون كورس محدد</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs">
              {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold">الدرجة الكلية</span>
                <input type="number" value={form.total_score} onChange={(e) => setForm({ ...form, total_score: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold">درجة النجاح</span>
                <input type="number" value={form.pass_score} onChange={(e) => setForm({ ...form, pass_score: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold">المدة (دقيقة)</span>
                <input type="number" value={form.time_limit_minutes} onChange={(e) => setForm({ ...form, time_limit_minutes: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-bold">عدد المحاولات</span>
                <input type="number" min="1" value={form.max_attempts} onChange={(e) => setForm({ ...form, max_attempts: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
              </label>
            </div>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs">
              <option value="published">منشور</option>
              <option value="draft">مسودة</option>
            </select>
            <button onClick={saveExam} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground">
              <Trophy className="h-4 w-4" /> حفظ
            </button>
          </div>
        )}
      </Modal>

      <Modal open={!!questionForm} onClose={() => setQuestionForm(null)} title={questionForm?.question ? "تعديل السؤال" : "سؤال جديد"} wide>
        {questionForm && (
          <QuestionEditor
            examId={current?.id}
            question={questionForm.question}
            order={questions.length + 1}
            onDone={() => { setQuestionForm(null); loadQuestions(selected); }}
          />
        )}
      </Modal>
    </div>
  );
}