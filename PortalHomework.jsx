import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, ClipboardList, CheckCircle2, Play, Timer } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";

const pct = (item) => {
  const required = Number(item.required_seconds || 0);
  const watched = Number(item.progress?.watched_seconds || 0);
  if (item.progress?.completed) return 100;
  if (!required) return 0;
  return Math.min(100, Math.round((watched / required) * 100));
};

export default function PortalHomework() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "homework_list")
      .then((res) => setItems(res.items))
      .catch((err) => setError(err.message));
  }, []);

  if (!items) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div>
      <PageHeader title="واجبات الفيديو" description="شاهد فيديو شرح الواجب — الإكمال يفتح الدرس التالي تلقائيًا" />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {items.length === 0 ? (
        <EmptyState title="لا واجبات حالياً" description="سيظهر الواجب هنا عند إضافته من الإدارة." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((h) => {
            const percent = pct(h);
            return (
              <Link
                key={h.id}
                to={`/portal/homework/${h.id}`}
                className="card-hover group rounded-2xl border border-border bg-card/60 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-2 font-heading text-sm font-bold">
                      <ClipboardList className="h-4 w-4 shrink-0 text-accent" />
                      <span className="truncate">{h.title}</span>
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <Timer className="h-3 w-3" /> مشاهدة مطلوبة {Math.round((h.required_seconds || 0) / 60)} دقيقة
                    </p>
                  </div>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/15 text-primary transition group-hover:scale-110">
                    <Play className="h-4 w-4" />
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-gradient-to-l from-primary to-accent" style={{ width: `${percent}%` }} />
                  </div>
                  <span className="font-mono text-[10px] font-bold text-muted-foreground" dir="ltr">{percent}%</span>
                </div>

                {percent === 100 ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> الواجب مكتمل
                  </p>
                ) : (
                  <p className="mt-2 text-[10px] text-muted-foreground">لم يكتمل بعد — أكمل المشاهدة لفتح الدرس التالي</p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}