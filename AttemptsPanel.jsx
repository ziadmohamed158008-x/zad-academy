import { useCallback, useEffect, useState } from "react";
import { Loader2, CheckCircle2, Clock } from "lucide-react";
import { api } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";

export default function AttemptsPanel({ examId, onGraded }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scores, setScores] = useState({});
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api("zadStaff", "attempts.list", { exam_id: examId });
      setItems(res.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [examId]);

  useEffect(() => { load(); }, [load]);

  const grade = async (id) => {
    try {
      await api("zadStaff", "attempt.grade", { id, score: Number(scores[id] || 0) });
      await load();
      onGraded?.();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="grid place-items-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  if (items.length === 0) return <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">لا توجد محاولات بعد.</p>;

  return (
    <div className="space-y-2">
      {error && <p className="text-xs text-destructive">{error}</p>}
      {items.map((a) => (
        <div key={a.id} className="rounded-xl border border-border bg-background/50 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold">{a.student_name} <span className="font-mono text-[10px] text-primary" dir="ltr">{a.student_code}</span></p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">{fmtDateTime(a.submitted_at || a.created_date)}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-muted px-2 py-1 text-[11px] font-bold" dir="ltr">{a.score} / {a.max_score}</span>
              {a.needs_grading ? (
                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[10px] font-bold text-amber-400"><Clock className="h-3 w-3" /> يحتاج تصحيح</span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-400"><CheckCircle2 className="h-3 w-3" /> مصحح</span>
              )}
            </div>
          </div>
          {a.needs_grading && (
            <div className="mt-2 flex gap-2">
              <input
                type="number"
                min="0"
                max={a.max_score}
                value={scores[a.id] ?? ""}
                onChange={(e) => setScores((s) => ({ ...s, [a.id]: e.target.value }))}
                placeholder={`الدرجة من ${a.max_score}`}
                className="w-32 rounded-lg border border-border bg-background/70 px-3 py-1.5 text-xs"
              />
              <button onClick={() => grade(a.id)} className="rounded-lg bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground">رصد الدرجة</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}