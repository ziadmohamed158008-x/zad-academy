import { cn } from "@/lib/utils";

// شريط تقدم متحرك — بيتحرك بسلاسة لأي قيمة جديدة
export default function AnimatedBar({ value = 0, className = "", barClassName = "", label }) {
  const pct = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  return (
    <div className={className}>
      {label && (
        <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-muted-foreground">
          <span>{label}</span>
          <span dir="ltr">{pct}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full bg-gradient-to-l from-primary to-accent transition-[width] duration-700 ease-out", barClassName)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}