import { useState } from "react";
import { Lock, Play, Star, Clock, Loader2, CheckCircle2, Zap } from "lucide-react";
import { XP_PER_CORRECT } from "@/lib/play";

export default function StageCard({ stage, onStart, starting }) {
  const [error, setError] = useState("");
  const locked = stage.locked;
  const stars = Number(stage.stars || 0);
  const minutes = Math.max(1, Math.round(Number(stage.time_seconds || 300) / 60));

  const start = async () => {
    setError("");
    await onStart(stage, setError);
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl border p-3.5 transition ${locked ? "border-border bg-card/40 opacity-70" : "border-primary/25 bg-card/70 hover:-translate-y-0.5 hover:border-primary/50"} ${stage.passed ? "ring-1 ring-emerald-500/25" : ""}`}>
      {stage.passed && <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-emerald-500/0 via-emerald-400 to-emerald-500/0" />}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-heading text-sm font-extrabold">{stage.title}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
            <span className="rounded-full bg-muted px-2 py-0.5 font-bold">{stage.level_ar}</span>
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {minutes} د</span>
            <span className="inline-flex items-center gap-1 text-amber-400"><Zap className="h-3 w-3" /> {XP_PER_CORRECT} نقطة/إجابة</span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {[1, 2, 3].map((n) => (
            <Star key={n} className={`h-3.5 w-3.5 ${n <= stars ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} />
          ))}
        </div>
      </div>

      {stage.description && <p className="mt-2 line-clamp-2 text-[10px] leading-relaxed text-muted-foreground">{stage.description}</p>}

      <div className="mt-2 flex items-center justify-between text-[10px] font-bold">
        <span className={stage.passed ? "text-emerald-400" : "text-muted-foreground"}>
          {stage.passed ? <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> مكتملة — أفضل {stage.best}%</span> : `أفضل نتيجة: ${stage.best || 0}%`}
        </span>
        <span className="text-muted-foreground" dir="ltr">{stage.question_count} Q • {stage.attempts_used} T</span>
      </div>

      {locked ? (
        <div className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-border bg-background/50 px-3 py-2 text-[10px] font-bold text-muted-foreground">
          <Lock className="h-3.5 w-3.5" /> {stage.reason || "مقفولة"}
        </div>
      ) : (
        <button
          type="button"
          onClick={start}
          disabled={starting || stage.attempts_left <= 0}
          className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-2 text-xs font-extrabold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
        >
          {starting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
          {stage.attempts_left <= 0 ? "استنفدت المحاولات" : stage.passed ? "تدريب — بدون نقاط" : "ابدأ المستوى"}
        </button>
      )}
      {error && <p className="mt-1.5 text-[10px] font-bold text-destructive">{error}</p>}
    </div>
  );
}