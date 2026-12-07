import { History } from "lucide-react";
import { logLabel, logDetail } from "@/lib/activityLabels";
import { fmtDate } from "@/lib/format";

export default function ParentActivity({ log }) {
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><History className="h-4 w-4 text-primary" /> سجل ابنك</p>
      {!log?.length ? (
        <p className="text-[11px] text-muted-foreground">لا نشاط مسجل بعد.</p>
      ) : (
        <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
          {log.map((entry) => (
            <div key={entry.id} className="rounded-lg border border-border bg-background/50 px-3 py-2 text-[11px]">
              <p className="font-bold">{logLabel(entry.action)}</p>
              {logDetail(entry) && <p className="mt-0.5 text-[10px] text-muted-foreground">{logDetail(entry)}</p>}
              <p className="mt-0.5 text-[10px] text-muted-foreground">{fmtDate(entry.created_date)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}