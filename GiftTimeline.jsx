import { Check, Clock, X } from "lucide-react";

const ICON = { done: Check, current: Clock, next: Clock, cancelled: X };

// شريط تتبع الطلب: تم استبدال النقاط ← تأكيد ← تجهيز ← جاهز ← تسليم
export default function GiftTimeline({ stages = [] }) {
  return (
    <ol className="relative space-y-3 pr-7">
      <span className="absolute bottom-2 right-3 top-2 w-px bg-border" aria-hidden />
      {stages.map((stage) => {
        const Icon = ICON[stage.state] || Clock;
        const tone =
          stage.state === "done" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
            : stage.state === "current" ? "bg-primary/20 text-primary border-primary/50 pulse-ring"
              : stage.state === "cancelled" ? "bg-rose-500/15 text-rose-300 border-rose-500/40"
                : "bg-muted text-muted-foreground border-border";
        return (
          <li key={stage.key} className="relative">
            <span className={`absolute -right-7 grid h-6 w-6 place-items-center rounded-full border ${tone}`}>
              <Icon className="h-3 w-3" />
            </span>
            <p className={`text-xs font-bold ${stage.state === "next" ? "text-muted-foreground" : ""}`}>{stage.label}</p>
            <p className="text-[10px] text-muted-foreground">{stage.desc}</p>
            {stage.at && (
              <p className="mt-0.5 text-[10px] text-muted-foreground" dir="ltr">
                {new Date(stage.at).toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" })}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}