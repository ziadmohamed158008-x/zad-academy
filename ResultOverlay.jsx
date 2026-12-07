import { Link } from "react-router-dom";
import { Crown, RotateCcw, Home, Trophy, Star, ArrowLeft } from "lucide-react";

export default function ResultOverlay({ result, achievements, nextStage, onRetry, onNext, busy }) {
  if (!result) return null;
  const stars = Number(result.stars || 0);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-background/85 p-4 backdrop-blur">
      <div className="w-full max-w-md rounded-[26px] border border-amber-500/30 bg-card p-5 text-center shadow-2xl">
        <div className="relative mx-auto mb-2 grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-amber-400/30 to-amber-500/10 ring-1 ring-amber-400/50">
          {result.passed ? <Trophy className="h-10 w-10 text-amber-400" /> : <RotateCcw className="h-9 w-9 text-muted-foreground" />}
          {result.passed && <Crown className="absolute -top-3 h-6 w-6 text-amber-300" />}
        </div>
        <h2 className="font-heading text-xl font-extrabold">{result.passed ? "عاش! المستوى خلص 🔥" : "قربت… جرّب تاني"}</h2>
        <p className="text-[11px] text-muted-foreground">{result.stage_title}</p>

        <div className="mt-2 flex justify-center gap-1">
          {[1, 2, 3].map((n) => (
            <Star key={n} className={`h-6 w-6 ${n <= stars ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
          ))}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-border bg-background/50 px-2 py-2">
            <p className="text-[9px] text-muted-foreground">الإجابات</p>
            <p className="font-heading text-base font-extrabold" dir="ltr">{result.correct_count}/{result.question_count}</p>
          </div>
          <div className="rounded-xl border border-border bg-background/50 px-2 py-2">
            <p className="text-[9px] text-muted-foreground">الوقت</p>
            <p className="font-heading text-base font-extrabold" dir="ltr">{Math.floor(result.time_seconds / 60)}:{String(result.time_seconds % 60).padStart(2, "0")}</p>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-2 py-2">
            <p className="text-[9px] text-amber-400">النقاط</p>
            <p className="font-heading text-base font-extrabold text-amber-400" dir="ltr">+{result.points_awarded}</p>
          </div>
        </div>

        {!!achievements?.length && (
          <div className="mt-3 rounded-xl border border-primary/30 bg-primary/5 p-2.5 text-[11px] font-bold text-primary">
            {achievements.map((a) => <p key={a.name}>{a.icon} إنجاز جديد: {a.name}</p>)}
          </div>
        )}

        <div className="mt-4 space-y-2">
          {nextStage && (
            <button
              type="button"
              onClick={onNext}
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-2.5 text-sm font-extrabold text-slate-900 disabled:opacity-60"
            >
              {busy ? "جارٍ التحميل…" : "المستوى التالي"} <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onRetry}
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-xs font-bold disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" /> العب تاني
          </button>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/portal/play" className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border py-2.5 text-xs font-bold">
              <Home className="h-3.5 w-3.5" /> الرئيسية
            </Link>
            <Link to="/portal/play/leaderboard" className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border py-2.5 text-xs font-bold">
              <Trophy className="h-3.5 w-3.5 text-amber-400" /> الترتيب
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}