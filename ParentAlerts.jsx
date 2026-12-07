import { Bell } from "lucide-react";
import { fmtDateTime } from "@/lib/format";

const TONE = {
  blue: "border-primary/40 bg-primary/10 text-primary",
  green: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  amber: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  red: "border-rose-500/40 bg-rose-500/10 text-rose-400",
  violet: "border-violet-500/40 bg-violet-500/10 text-violet-400",
};

export default function ParentAlerts({ alerts }) {
  if (!alerts?.length) return null;
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><Bell className="h-4 w-4 text-primary" /> تنبيهات آخر ١٠ أيام</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {alerts.map((alert) => (
          <div key={alert.id} className={`rounded-xl border px-3 py-2.5 ${TONE[alert.tone] || TONE.blue}`}>
            <p className="text-[11px] font-bold">{alert.title}</p>
            <p className="mt-0.5 text-[11px] text-foreground/80">{alert.body}</p>
            <p className="mt-1 text-[10px] text-muted-foreground">{fmtDateTime(alert.date)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}