import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Trophy, Clock, CheckCircle2, Eye } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";

export default function PortalExams() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "exams")
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div>
      <PageHeader title="الامتحانات" description="امتحانات كورساتك المتاحة" />
      {data.items.length === 0 ? (
        <EmptyState title="لا امتحانات متاحة" description="ستظهر الامتحانات هنا عند نشرها." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.items.map((e) => (
            <div key={e.id} className="rounded-2xl border border-border bg-card/60 p-5">
              <p className="inline-flex items-center gap-2 font-heading text-base font-bold"><Trophy className="h-4 w-4 text-accent" /> {e.title}</p>
              <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
                <span>{e.total_score} درجة</span>
                {e.time_limit_minutes > 0 && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {e.time_limit_minutes} دقيقة</span>}
                <span>النجاح {e.pass_score}</span>
                <span>{e.attempts_used}/{e.max_attempts} محاولة</span>
              </div>
              {e.best_score !== null && (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> أفضل نتيجة: {e.best_score}
                </p>
              )}
              {e.can_attempt ? (
                <Link to={`/portal/exam/${e.id}`} className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground">
                  بدء الامتحان
                </Link>
              ) : (
                <div className="mt-3 space-y-2">
                  {e.review_enabled && (
                    <Link to={`/portal/exam-review/${e.id}`} className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-white">
                      <Eye className="h-4 w-4" /> شوف إجاباتك
                    </Link>
                  )}
                  <button disabled className="inline-flex w-full items-center justify-center rounded-xl border border-border py-2.5 text-xs font-bold opacity-50">
                    استنفدت المحاولات
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}