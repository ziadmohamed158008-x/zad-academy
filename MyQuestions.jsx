import { CheckCircle2, Clock, MessageCircleQuestion } from "lucide-react";
import { fmtDate } from "@/lib/format";

export default function MyQuestions({ items, loading }) {
  if (loading) {
    return <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">بنجهّز أسئلتك…</p>;
  }
  if (!items.length) {
    return (
      <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
        مفيش أسئلة لسه — اسأل من الردود السريعة فوق أو اكتب سؤالك.
      </p>
    );
  }
  return (
    <div className="space-y-2">
      {items.map((q) => (
        <div key={q.id} className="rounded-xl border border-border bg-background/50 p-3">
          <div className="flex items-start justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
              <MessageCircleQuestion className="h-3.5 w-3.5" /> {fmtDate(q.created_date)}
            </p>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                q.status === "answered" ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"
              }`}
            >
              {q.status === "answered" ? (
                <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> تم الرد</span>
              ) : (
                <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> بانتظار الرد</span>
              )}
            </span>
          </div>
          <p className="mt-1.5 whitespace-pre-line text-xs">{q.question}</p>
          {q.answer && (
            <p className="mt-2 rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-2 text-[11px] text-primary">
              {q.answer}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}