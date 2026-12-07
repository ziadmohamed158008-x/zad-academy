import { Trophy } from "lucide-react";
import { fmtDate } from "@/lib/format";

export default function ParentExamList({ items }) {
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><Trophy className="h-4 w-4 text-accent" /> درجات الامتحانات ({items.length})</p>
      {items.length === 0 ? (
        <p className="text-[11px] text-muted-foreground">لا نتائج بعد.</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => {
            const percent = Number(item.max_score || 0) ? Math.round((Number(item.score || 0) / Number(item.max_score)) * 100) : 0;
            return (
              <div key={item.id} className="rounded-xl border border-border bg-background/50 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-bold">
                    {item.exam_title}
                    <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] ${item.source === "center" ? "bg-violet-500/15 text-violet-400" : "bg-primary/15 text-primary"}`}>
                      {item.source === "center" ? "سنتر" : "أونلاين"}
                    </span>
                  </span>
                  <span className={`shrink-0 font-bold ${percent >= 50 ? "text-emerald-400" : "text-rose-400"}`} dir="ltr">
                    {item.needs_grading ? "بيتصحح" : `${item.score} / ${item.max_score}`}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>{fmtDate(item.date)}</span>
                  {!item.needs_grading && <span dir="ltr">{percent}%</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}