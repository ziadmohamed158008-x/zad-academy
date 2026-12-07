import { useEffect, useState } from "react";
import { Loader2, BarChart3, CheckCircle2, Clock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";

export default function PortalResults() {
  const [items, setItems] = useState(null);
  const [center, setCenter] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "attempts")
      .then((res) => setItems(res.items))
      .catch((err) => setError(err.message));
    api("zadPortal", "center_results")
      .then((res) => setCenter(res.items || []))
      .catch(() => {});
  }, []);

  if (error) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!items) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div>
      <PageHeader title="درجاتي" description="سجل كل امتحاناتك ونتائجها" />

      {center.length > 0 && (
        <div className="mb-4 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4">
          <p className="mb-2 text-sm font-bold text-violet-300">درجات امتحانات السنتر</p>
          <div className="space-y-1.5">
            {center.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2 text-[11px]">
                <div className="min-w-0">
                  <p className="truncate font-bold">{r.exam_title}</p>
                  <p className="text-[10px] text-muted-foreground">{fmtDateTime(r.created_date)}</p>
                </div>
                <div className="text-left">
                  <p className="font-bold" dir="ltr">{r.score} / {r.max_score}</p>
                  <p className={`text-[10px] font-bold ${r.percent >= 50 ? "text-emerald-400" : "text-rose-400"}`} dir="ltr">{r.percent}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState title="لا نتائج بعد" description="ستظهر نتائجك بعد تقديم أول امتحان." />
      ) : (
        <div className="space-y-2">
          {items.map((a) => {
            const percent = a.max_score ? Math.round((a.score / a.max_score) * 100) : 0;
            return (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/60 p-4">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-2 text-sm font-bold"><BarChart3 className="h-4 w-4 text-primary" /> {a.exam_title || "امتحان"}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">{fmtDateTime(a.submitted_at || a.created_date)}</p>
                </div>
                <div className="text-left">
                  <p className="font-heading text-lg font-extrabold" dir="ltr">{a.score} / {a.max_score}</p>
                  <p className={`text-[10px] font-bold ${percent >= 50 ? "text-emerald-400" : "text-rose-400"}`}>{percent}%</p>
                </div>
                {a.needs_grading ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[10px] font-bold text-amber-400"><Clock className="h-3 w-3" /> قيد التصحيح</span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-400"><CheckCircle2 className="h-3 w-3" /> مصحح</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}