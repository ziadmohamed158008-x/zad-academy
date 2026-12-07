import { useEffect, useState } from "react";
import { Loader2, CheckCircle2, Circle, BookOpenCheck, Sparkles, Trophy } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";

export default function PortalCurriculum() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "curriculum")
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (!data && !error) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!data) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;

  const remaining = Math.max(0, data.total - data.done);

  return (
    <div className="space-y-4">
      <PageHeader title="منهجي" description={`منهج ${data.grade || "صفك"} — كل درس المستر خلّصه بيظهرلك هنا كمهمة مكتملة ✅`} />

      <div className="rounded-2xl border border-primary/30 bg-primary/10 p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <BookOpenCheck className="h-3.5 w-3.5 text-primary" /> تقدّمك في المنهج
            </p>
            <p className="mt-1 font-heading text-4xl font-extrabold text-primary" dir="ltr">{data.percent}%</p>
          </div>
          <div className="flex gap-2">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-center">
              <p className="text-[10px] text-muted-foreground">اتشرح</p>
              <p className="font-heading text-lg font-extrabold text-emerald-400" dir="ltr">{data.done}</p>
            </div>
            <div className="rounded-xl border border-border bg-card/60 px-3.5 py-2 text-center">
              <p className="text-[10px] text-muted-foreground">الباقي</p>
              <p className="font-heading text-lg font-extrabold" dir="ltr">{remaining}</p>
            </div>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-primary" style={{ width: `${data.percent}%` }} />
        </div>
        {remaining === 0 && data.total > 0 && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
            <Trophy className="h-3.5 w-3.5" /> خلّصت منهج {data.grade} كله — جامد جدًا!
          </p>
        )}
      </div>

      {data.total === 0 ? (
        <EmptyState title="منهجك لسه مش منزّل" description="المستر هينزل منهج صفك هنا قريبًا." />
      ) : (
        <div className="space-y-3">
          {data.units.map((unit, index) => {
            const done = unit.topics.filter((t) => t.done).length;
            const percent = unit.topics.length ? Math.round((done / unit.topics.length) * 100) : 0;
            return (
              <div key={unit.title} className="rounded-2xl border border-border bg-card/60 p-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary/15 font-heading text-xs font-extrabold text-primary">{index + 1}</span>
                    <p className="truncate font-heading text-sm font-extrabold">{unit.title}</p>
                  </div>
                  <span className="text-[10px] font-bold text-muted-foreground">{done} / {unit.topics.length} · {percent}%</span>
                </div>

                <div className="space-y-1.5">
                  {unit.topics.map((topic) => (
                    <div
                      key={topic.id}
                      className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 ${topic.done ? "border-emerald-500/30 bg-emerald-500/5" : "border-border bg-background/40"}`}
                    >
                      {topic.done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-bold ${topic.done ? "text-emerald-300" : ""}`}>{topic.title}</p>
                        {topic.summary && <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{topic.summary}</p>}
                      </div>
                      <span className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${topic.done ? "bg-emerald-500/15 text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                        {topic.done ? "اتشرح ✅" : "لسه"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Sparkles className="h-3.5 w-3.5 text-primary" /> علامة الصح معناها إن المستر شرح الدرس ده خلاص في الحصة.
      </p>
    </div>
  );
}