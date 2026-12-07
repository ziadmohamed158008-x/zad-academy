import { CalendarCheck } from "lucide-react";
import { fmtDate } from "@/lib/format";

export default function ParentAttendance({ items, stats }) {
  const status = (value) =>
    value === "present" ? { label: "حاضر", tone: "text-emerald-400" } : value === "late" ? { label: "متأخر", tone: "text-amber-400" } : { label: "غائب", tone: "text-rose-400" };

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><CalendarCheck className="h-4 w-4 text-primary" /> الحضور والغياب</p>

      <div className="mb-3 grid grid-cols-4 gap-2 text-center">
        <div className="rounded-xl border border-border bg-background/50 py-2">
          <p className="text-[10px] text-muted-foreground">حضر</p>
          <p className="font-bold text-emerald-400" dir="ltr">{stats.present}</p>
        </div>
        <div className="rounded-xl border border-border bg-background/50 py-2">
          <p className="text-[10px] text-muted-foreground">تأخر</p>
          <p className="font-bold text-amber-400" dir="ltr">{stats.late}</p>
        </div>
        <div className="rounded-xl border border-border bg-background/50 py-2">
          <p className="text-[10px] text-muted-foreground">غاب</p>
          <p className="font-bold text-rose-400" dir="ltr">{stats.absent}</p>
        </div>
        <div className="rounded-xl border border-border bg-background/50 py-2">
          <p className="text-[10px] text-muted-foreground">نسبة الحضور</p>
          <p className="font-bold" dir="ltr">{stats.rate}%</p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-[11px] text-muted-foreground">لا سجل حضور.</p>
      ) : (
        <div className="space-y-1.5">
          {items.map((item) => {
            const state = status(item.status);
            return (
              <div key={item.id} className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-3 py-2 text-[11px]">
                <span>{fmtDate(item.session_date)} — {item.session_label}</span>
                <span className={`font-bold ${state.tone}`}>{state.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}