import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, PlayCircle, BookOpen, Unlock, CheckCircle2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import ProgressRing from "@/components/ProgressRing";
import { api } from "@/lib/session";

export default function PortalMyCourses() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "my_courses")
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div>
      <PageHeader title="كورساتي" description="متابعة تقدّمك في كل كورس" />

      {data.opened?.length > 0 && (
        <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
          <p className="mb-3 inline-flex items-center gap-2 font-heading text-base font-bold">
            <Unlock className="h-4 w-4 text-emerald-400" /> دروس مفتوحة لك
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {data.opened.map((l) => (
              <Link
                key={l.id}
                to={`/portal/lesson/${l.id}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs font-semibold transition hover:border-primary/40"
              >
                <span className="truncate">{l.title}</span>
                {l.completed ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" /> : <PlayCircle className="h-4 w-4 shrink-0 text-primary" />}
              </Link>
            ))}
          </div>
        </div>
      )}

      {data.items.length === 0 ? (
        <EmptyState
          title="لم تشترك في أي كورس"
          description="تصفح الكورسات واشترك للبدء، أو انتظر فتح درس لك من السنتر."
          action={<Link to="/portal/courses" className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">تصفح الكورسات</Link>}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.items.map((c) => (
            <div key={c.id} className="rounded-2xl border border-border bg-card/60 p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-2 font-heading text-base font-bold"><BookOpen className="h-4 w-4 text-primary" /> {c.title}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{c.grade} • {c.completed} من {c.lessons} درس</p>
                  {c.next_lesson_id ? (
                    <Link
                      to={`/portal/lesson/${c.next_lesson_id}`}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-[11px] font-bold text-primary-foreground"
                    >
                      <PlayCircle className="h-3.5 w-3.5" /> {c.percent >= 100 ? "راجع الكورس" : "متابعة التعلم"}
                    </Link>
                  ) : (
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-[11px] font-bold text-muted-foreground">
                      لا توجد دروس في هذا الكورس بعد
                    </span>
                  )}
                </div>
                <ProgressRing percent={c.percent} size={92} stroke={7} />
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-gradient-to-l from-primary to-accent transition-all" style={{ width: `${c.percent}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}