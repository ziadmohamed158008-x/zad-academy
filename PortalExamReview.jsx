import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2, CheckCircle2, XCircle, Clock } from "lucide-react";
import { api } from "@/lib/session";

function ResultBadge({ item }) {
  if (item.correct === null || item.correct === undefined) {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[10px] font-bold text-amber-400">
        <Clock className="h-3 w-3" /> قيد التصحيح
      </span>
    );
  }
  return item.correct ? (
    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-400">
      <CheckCircle2 className="h-3 w-3" /> إجابة صحيحة
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 text-[10px] font-bold text-rose-400">
      <XCircle className="h-3 w-3" /> إجابة خاطئة
    </span>
  );
}

export default function PortalExamReview() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "exam_review", { exam_id: id })
      .then(setData)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <h1 className="font-heading text-lg font-extrabold">إجاباتك في: {data.exam.title}</h1>
        <p className="mt-1 text-[11px] text-muted-foreground">
          المحاولة الأخيرة • {data.attempt.attempt_no} محاولة
        </p>
        {data.show_result && (
          <p className="mt-3 font-heading text-2xl font-extrabold text-primary">
            {data.attempt.score} / {data.attempt.max_score}
          </p>
        )}
        <p className="mt-3 flex flex-wrap gap-3 text-[11px] font-bold">
          <span className="text-emerald-400">■ الإجابة الصحيحة</span>
          <span className="text-rose-400">■ إجابتك الغلط</span>
        </p>
      </div>

      {data.questions.map((q, index) => (
        <div key={q.id} className="rounded-2xl border border-border bg-card/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-primary">السؤال {index + 1} • {q.points} درجة</p>
            <ResultBadge item={q} />
          </div>
          {q.text && <p className="mt-2 text-sm leading-relaxed">{q.text}</p>}
          {q.image_url && <img src={q.image_url} alt="question" className="mt-3 max-h-64 rounded-xl border border-border object-contain" />}

          {q.type === "written" ? (
            <div className="mt-3 space-y-2">
              <p className={`rounded-xl border px-3.5 py-2.5 text-xs ${q.correct ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300" : "border-rose-500/50 bg-rose-500/10 text-rose-300"}`}>
                <span className="mb-1 block text-[10px] font-bold opacity-80">إجابتك</span>
                {q.answer_text || "لم تجب"}
              </p>
              {q.correct_text && (
                <p className="rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
                  <span className="mb-1 block text-[10px] font-bold opacity-80">الإجابة الصحيحة</span>
                  {q.correct_text}
                </p>
              )}
              {!q.correct_text && !q.correct && (
                <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-400">
                  سؤال مقالي — بيتصحح يدوي من الإدارة
                </p>
              )}
            </div>
          ) : (
            <div className="mt-3 space-y-1.5">
              {(q.options || []).map((opt, optIndex) => {
                const isCorrect = optIndex === q.correct_index;
                const isMine = q.index === optIndex;
                const wrongMine = isMine && !isCorrect;
                return (
                  <div
                    key={optIndex}
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-right text-xs ${
                      isCorrect
                        ? "border-emerald-500/60 bg-emerald-500/10 font-bold text-emerald-300"
                        : wrongMine
                          ? "border-rose-500/60 bg-rose-500/10 font-bold text-rose-300"
                          : "border-border bg-background/50"
                    }`}
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current text-[10px]">{optIndex + 1}</span>
                    <span className="flex-1">{opt}</span>
                    {isCorrect && <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold">الصح</span>}
                    {isMine && <span className="rounded-md bg-current/20 px-1.5 py-0.5 text-[10px] font-bold">إجابتك</span>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}

      <Link to="/portal/exams" className="inline-flex w-full items-center justify-center rounded-xl border border-border py-3 text-xs font-bold">
        رجوع للامتحانات
      </Link>
    </div>
  );
}