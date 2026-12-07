import { useEffect, useMemo, useState } from "react";
import { Lightbulb, AlertTriangle, BellRing, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { lineText, toneLines } from "@/lib/tone";

const STYLES = {
  tip: {
    icon: Lightbulb,
    box: "border-primary/30 bg-gradient-to-l from-primary/15 via-card/70 to-card/40",
    iconWrap: "bg-primary/15 text-primary",
    label: "نصيحة اليوم",
  },
  alert: {
    icon: AlertTriangle,
    box: "border-amber-500/35 bg-amber-500/10",
    iconWrap: "bg-amber-500/15 text-amber-400",
    label: "خذ بالك",
  },
  notification: {
    icon: BellRing,
    box: "border-emerald-500/35 bg-emerald-500/10",
    iconWrap: "bg-emerald-500/15 text-emerald-400",
    label: "إشعار",
  },
};

/** شريط الكلام الشعبي: نصيحة / تنبيه / إشعار بيتغيّر لوحده وبيتحرك */
export default function ToneRibbon({ tone, kind = "tip", label, className }) {
  const dialect = tone?.dialect || "masry";
  const list = useMemo(
    () => toneLines(tone).filter((line) => (line.kind || "tip") === kind && lineText(line, dialect)),
    [tone, kind, dialect],
  );
  const [index, setIndex] = useState(0);

  useEffect(() => setIndex(0), [kind, list.length]);

  if (!list.length) return null;

  const style = STYLES[kind] || STYLES.tip;
  const Icon = style.icon;
  const line = list[index % list.length];

  return (
    <div className={cn("relative overflow-hidden rounded-2xl border p-3", style.box, className)}>
      <div className="flex items-center gap-2.5">
        <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", style.iconWrap)}>
          <Icon className="h-4 w-4 animate-float" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-extrabold tracking-wide text-muted-foreground">{label || style.label}</p>
          <p key={`${line.key}-${index}`} className="play-question-in text-[12px] font-bold leading-relaxed text-foreground">
            {lineText(line, dialect)}
          </p>
        </div>
        {list.length > 1 && (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setIndex((value) => value - 1)}
              aria-label="السابق"
              className="grid h-7 w-7 place-items-center rounded-lg border border-border/70 bg-background/40 text-muted-foreground"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((value) => value + 1)}
              aria-label="التالي"
              className="grid h-7 w-7 place-items-center rounded-lg border border-border/70 bg-background/40 text-muted-foreground"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}