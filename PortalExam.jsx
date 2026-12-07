import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2, Clock, Timer, CheckCircle2, Eye, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/session";
import { celebratePoints } from "@/lib/pointsFx";
import ExamSticker from "@/components/ExamSticker";
import SecureQuestionArea from "@/components/SecureQuestionArea";
import ToneWatch from "@/components/ToneWatch";


const COUNTDOWN_FROM = 5;

export default function PortalExam() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState({});
  const [remaining, setRemaining] = useState(null);
  const [submitted, setSubmitted] = useState(null);
  const [phase, setPhase] = useState("take");
  const [countdown, setCountdown] = useState(COUNTDOWN_FROM);
  const [busy, setBusy] = useState(false);
  const [leaves, setLeaves] = useState(0);
  const startedAt = useMemo(() => new Date().toISOString(), []);

  // أي خروج من شاشة الامتحان أو محاولة نسخ بتتسجل على الخادم + تنبيه للطالب
  const guard = (code, detail = "") => {
    if (submitted || phase !== "take" || !data) return;
    api("zadPortal", "exam_guard", { exam_id: id, code, detail })
      .then((res) => setLeaves(Number(res.leaves || 0)))
      .catch(() => null);
  };

  useEffect(() => {
    if (phase !== "take" || submitted || !data) return undefined;
    const onVisibility = () => {
      if (!document.hidden) return;
      guard("tab_hidden", "visibilitychange");
      toast.warning("خرجت من شاشة الامتحان — الخروج بيتسجل عند الإدارة");
    };
    const embedded = window.self !== window.top;
    const onBlur = () => {
      guard("window_blur", "blur");
      toast.warning("سيبك من أي تطبيق تاني — ركّز في الامتحان");
    };
    document.addEventListener("visibilitychange", onVisibility);
    if (!embedded) window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (!embedded) window.removeEventListener("blur", onBlur);
    };
  }, [phase, submitted, data, id]);

  useEffect(() => {
    api("zadPortal", "exam", { exam_id: id })
      .then((res) => {
        setData(res);
        if (res.exam.time_limit_minutes > 0) setRemaining(res.exam.time_limit_minutes * 60);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    if (remaining === null) return undefined;
    if (remaining <= 0) {
      if (!submitted && data) submit();
      return undefined;
    }
    const timer = setTimeout(() => setRemaining((r) => (r === null ? null : r - 1)), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  // عدّاد ٥ ثوانٍ بعد تأكيد التسليم قبل ظهور النتيجة
  useEffect(() => {
    if (phase !== "confirm") return undefined;
    if (countdown <= 0) {
      setPhase("result");
      return undefined;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, countdown]);

  const submit = async () => {
    if (!data || submitted) return;
    setBusy(true);
    setError("");
    try {
      const payload = data.questions.map((q) => ({
        question_id: q.id,
        index: answers[q.id]?.index ?? -1,
        text: answers[q.id]?.text || "",
      }));
      const res = await api("zadPortal", "exam_submit", { exam_id: id, answers: payload, started_at: startedAt });
      if (res.awarded_points > 0) celebratePoints(res.awarded_points);
      setSubmitted(res);
      setCountdown(COUNTDOWN_FROM);
      setPhase("confirm");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (error && !data) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  if (phase === "confirm" && submitted) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-card to-primary/10 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <p className="mt-4 font-heading text-xl font-extrabold">تم تسليم الامتحان</p>
        <p className="mt-1 text-sm text-muted-foreground">{data.exam.title}</p>
        <div className="mx-auto mt-6 grid h-24 w-24 place-items-center rounded-full border-4 border-primary/40 bg-primary/10 font-heading text-4xl font-extrabold text-primary">
          {countdown}
        </div>
        <p className="mt-4 text-xs font-semibold text-muted-foreground">استنى ثوانٍ… بنجهّز نتيجتك</p>
      </div>
    );
  }

  if (phase === "result" && submitted) {
    const percent = submitted.max_score ? Math.round((submitted.score / submitted.max_score) * 100) : 0;
    const canReview = submitted.allow_review && submitted.attempts_left <= 0;
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/15 via-card to-accent/10 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <p className="mt-4 font-heading text-xl font-extrabold">تم تسليم الامتحان</p>
        <p className="mt-1 text-sm text-muted-foreground">{data.exam.title}</p>

        {submitted.show_result ? (
          <>
            <p className="mt-5 font-heading text-4xl font-extrabold text-primary">{submitted.score} / {submitted.max_score}</p>
            <p className="mt-1 text-xs text-muted-foreground">النسبة {percent}%</p>
            <ExamSticker percent={percent} fullMarks={submitted.full_marks} passed={submitted.passed} />
          </>
        ) : (
          <p className="mt-5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-[11px] font-semibold text-amber-400">
            تم استلام إجاباتك. عرض النتيجة متوقف حاليًا من الإدارة — هتظهرلك أول ما يتم تفعيلها.
          </p>
        )}

        {submitted.needs_grading && (
          <p className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] font-semibold text-amber-400">
            توجد أسئلة مقالية قيد التصحيح — ستظهر الدرجة النهائية بعد المراجعة.
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {canReview && (
            <Link to={`/portal/exam-review/${id}`} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white">
              <Eye className="h-4 w-4" /> شوف إجاباتك
            </Link>
          )}
          <Link to="/portal/results" className="rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground">درجاتي</Link>
          <Link to="/portal/exams" className="rounded-xl border border-border px-5 py-2.5 text-xs font-bold">الامتحانات</Link>
        </div>
      </div>
    );
  }

  const minutes = remaining !== null ? Math.floor(remaining / 60) : null;
  const seconds = remaining !== null ? remaining % 60 : null;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <ToneWatch active={!submitted} mode="exam" />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/60 p-4">
        <div>
          <h1 className="font-heading text-lg font-extrabold">{data.exam.title}</h1>
          <p className="text-[11px] text-muted-foreground">{data.questions.length} سؤال • الدرجة {data.exam.total_score}</p>
        </div>
        {remaining !== null && (
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3.5 py-2 font-mono text-sm font-bold text-primary">
            <Timer className="h-4 w-4" /> {minutes}:{String(seconds).padStart(2, "0")}
          </div>
        )}
      </div>

      {leaves > 0 && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-[11px] font-bold text-amber-400">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            سجلنا {leaves} خروج من شاشة الامتحان. النسخ أو التصوير أو السؤال بالخارج بيتسجل عند الإدارة وممكن يترفض الامتحان.
          </span>
        </div>
      )}

      <SecureQuestionArea onSignal={(code, detail) => guard(code, detail)}>
        <div className="space-y-4">
          {data.questions.map((q, index) => (
            <div key={q.id} className="rounded-2xl border border-border bg-card/60 p-5">
              <p className="text-xs font-bold text-primary">السؤال {index + 1} • {q.points} درجة</p>
              {q.text && <p className="mt-2 text-sm leading-relaxed">{q.text}</p>}
              {q.image_url && <img src={q.image_url} alt="question" className="mt-3 max-h-72 rounded-xl border border-border object-contain" />}

              {q.type === "written" ? (
                <textarea
                  value={answers[q.id]?.text || ""}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: { ...a[q.id], text: e.target.value } }))}
                  rows={3}
                  placeholder="اكتب إجابتك"
                  className="mt-3 w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm"
                />
              ) : (
                <div className="mt-3 space-y-1.5">
                  {(q.options || []).map((opt, optIndex) => (
                    <button
                      key={optIndex}
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: { index: optIndex } }))}
                      className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-right text-xs transition ${
                        answers[q.id]?.index === optIndex ? "border-primary bg-primary/10 font-bold text-primary" : "border-border bg-background/50"
                      }`}
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current text-[10px]">{optIndex + 1}</span>
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </SecureQuestionArea>

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <button onClick={submit} disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} تسليم الامتحان
      </button>
      <p className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
        <Clock className="h-3 w-3" /> لن تستطيع التعديل بعد التسليم
      </p>
    </div>
  );
}