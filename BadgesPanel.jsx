import { Award, Lock, Sparkles } from "lucide-react";

const STAGE_TONE = {
  3: "from-emerald-500/25 to-emerald-500/5 border-emerald-500/40",
  7: "from-primary/25 to-primary/5 border-primary/40",
  15: "from-violet-500/25 to-violet-500/5 border-violet-500/40",
  30: "from-amber-500/25 to-amber-500/5 border-amber-500/40",
  60: "from-rose-500/25 to-rose-500/5 border-rose-500/40",
  100: "from-cyan-500/25 to-cyan-500/5 border-cyan-500/40",
};

export default function BadgesPanel({ rewards = [], stages = [], config, partner }) {
  const earned = new Map(rewards.map((r) => [r.stage, r]));
  const current = partner?.streak_days || 0;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold"><Award className="h-4 w-4 text-amber-400" /> الشارات والمكافآت</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {stages.map((stage) => {
            const got = earned.get(stage);
            const unlocked = current >= stage || !!got;
            return (
              <div key={stage} className={`rounded-xl border bg-gradient-to-br p-2.5 ${unlocked ? STAGE_TONE[stage] : "border-border from-muted/40 to-transparent"}`}>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-extrabold">{stage} يوم</p>
                  {unlocked ? <Sparkles className="h-3.5 w-3.5 text-amber-400" /> : <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
                </div>
                <p className="mt-0.5 text-[9px] text-muted-foreground">{config?.rewards?.[stage] || 0} نقطة</p>
                <p className="text-[9px] font-bold">{got ? `اتقبضت ${new Date(got.at).toLocaleDateString("ar-EG")}` : unlocked ? "جاهزة" : `فاضل ${Math.max(0, stage - current)} يوم`}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="font-heading text-sm font-extrabold">سجل الإنجازات</p>
        {rewards.length === 0 ? (
          <p className="mt-1 text-[11px] text-muted-foreground">أول شارة على ٣ أيام — كمّلوا هدفكم اليومي مع بعض.</p>
        ) : (
          <div className="mt-2 space-y-1.5">
            {rewards.map((reward) => (
              <div key={`${reward.stage}-${reward.at}`} className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-3 py-2">
                <p className="text-[11px] font-bold">🏅 شارة {reward.stage} يوم</p>
                <div className="text-left">
                  <p className="text-[11px] font-extrabold text-emerald-400" dir="ltr">+{reward.points}</p>
                  <p className="text-[9px] text-muted-foreground">{new Date(reward.at).toLocaleDateString("ar-EG")}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}