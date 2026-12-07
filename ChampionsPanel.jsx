import { Trophy, Medal, Award } from "lucide-react";

// أبطال الأسبوع + ترتيب الصف + الشارات
export default function ChampionsPanel({ weekly = [], gradeTop = [], badges = [] }) {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
        <p className="mb-2.5 inline-flex items-center gap-1.5 font-heading text-sm font-extrabold text-amber-400">
          <Trophy className="h-4 w-4" /> أبطال الأسبوع
        </p>
        <div className="space-y-1.5">
          {weekly.length === 0 && <p className="text-[11px] text-muted-foreground">لسه محدش جمع نقاط الأسبوع ده — خد المركز الأول.</p>}
          {weekly.map((row) => (
            <div key={row.id} className="flex items-center gap-2 rounded-xl bg-background/50 px-2.5 py-1.5">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-500/15 text-[10px] font-extrabold text-amber-400">{row.rank}</span>
              <span className="min-w-0 flex-1 truncate text-[11px] font-bold">{row.display_name}</span>
              <span className="text-[10px] font-bold text-amber-400">{row.xp} نقطة</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="mb-2.5 inline-flex items-center gap-1.5 font-heading text-sm font-extrabold">
          <Medal className="h-4 w-4 text-primary" /> ترتيب الصف
        </p>
        <div className="space-y-1.5">
          {gradeTop.length === 0 && <p className="text-[11px] text-muted-foreground">ترتيب الصف بيظهر أول ما تبدأ تجمع نقاط.</p>}
          {gradeTop.map((row) => (
            <div key={row.id} className="flex items-center gap-2 rounded-xl border border-border/60 px-2.5 py-1.5">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-muted text-[10px] font-extrabold text-muted-foreground">{row.rank}</span>
              <span className="min-w-0 flex-1 truncate text-[11px] font-bold">{row.display_name}</span>
              <span className="text-[10px] font-bold text-primary">{row.total_xp} XP</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="mb-2.5 inline-flex items-center gap-1.5 font-heading text-sm font-extrabold">
          <Award className="h-4 w-4 text-violet-300" /> شارات الإنجاز
        </p>
        {badges.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">الإدارة لسه مضافتش شارات.</p>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-xl border px-2 py-1.5 text-[10px] font-bold ${
                  badge.earned ? "border-amber-500/40 bg-amber-500/10 text-amber-400" : "border-border text-muted-foreground"
                }`}
              >
                <span className="me-1">{badge.icon}</span>
                {badge.name}
                <span className="mt-0.5 block text-[9px] font-normal text-muted-foreground">
                  {badge.earned ? "تم الحصول عليها" : `${badge.progress}/${badge.threshold}`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}