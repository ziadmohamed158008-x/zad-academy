import { ClipboardList, FileText, CheckCircle2, XCircle } from "lucide-react";
import { fmtDate } from "@/lib/format";

export default function ParentHomeworkList({ items, centerItems = [] }) {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><ClipboardList className="h-4 w-4 text-primary" /> الواجبات المسلّمة ({items.length})</p>
        {items.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">لا واجبات مسلّمة بعد.</p>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.id} className="rounded-xl border border-border bg-background/50 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-bold">{item.lesson_title}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.status === "reviewed" ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"}`}>
                    {item.status === "reviewed" ? "تمت المراجعة" : "بانتظار التصحيح"}
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">{fmtDate(item.date)}{item.score ? ` • الدرجة ${item.score}` : ""}</p>
                {item.feedback && <p className="mt-1.5 rounded-lg bg-muted/40 px-2 py-1.5 text-[11px] text-foreground/80">ملاحظة المستر: {item.feedback}</p>}
                {item.file_url && (
                  <a href={item.file_url} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-primary">
                    <FileText className="h-3 w-3" /> الملف المرفوع
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><ClipboardList className="h-4 w-4 text-accent" /> واجبات السنتر ({centerItems.length})</p>
        {centerItems.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">لا سجل لواجبات السنتر بعد.</p>
        ) : (
          <div className="space-y-1.5">
            {centerItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2.5 text-[11px]">
                <div className="min-w-0">
                  <p className="truncate font-bold">{item.homework_title}</p>
                  <p className="text-[10px] text-muted-foreground">{fmtDate(item.date)}{item.note ? ` • ${item.note}` : ""}</p>
                </div>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${item.solved ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"}`}>
                  {item.solved ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                  {item.solved ? "تم التسليم" : "لم يُسلَّم"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}