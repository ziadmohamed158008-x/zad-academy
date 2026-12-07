import { useEffect, useState } from "react";
import { Loader2, Users, Gamepad2, HelpCircle, Coins, Trophy, Crown } from "lucide-react";
import { playApi, PLAY_SUBJECTS } from "@/lib/play";

export default function PlayDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    playApi("playAdmin.overview").then(setData).catch((err) => setError(err.message));
  }, []);

  if (!data) return error ? <p className="text-sm text-destructive">{error}</p> : <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;

  const cards = [
    { label: "لاعبين", value: data.players, icon: Users },
    { label: "محاولات", value: data.attempts, icon: Gamepad2 },
    { label: "أسئلة نشطة", value: data.questions, icon: HelpCircle },
    { label: "إجابات مسجلة", value: data.answered, icon: Coins },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-border bg-card/70 p-3.5">
            <p className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground"><c.icon className="h-3.5 w-3.5 text-primary" /> {c.label}</p>
            <p className="mt-1 font-heading text-2xl font-extrabold">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card/70 p-4">
          <p className="mb-2 flex items-center gap-1.5 font-heading text-sm font-extrabold"><Trophy className="h-4 w-4 text-amber-400" /> إجمالي نقاط اللعب</p>
          <p className="font-heading text-3xl font-extrabold text-amber-400" dir="ltr">{data.totalXp}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">{data.stages} مرحلة • {data.season ? `${data.season.name} (باقي ${data.season.days_left} يوم)` : "لا يوجد موسم نشط"}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card/70 p-4">
          <p className="mb-2 font-heading text-sm font-extrabold">أكثر الأقسام لعبًا</p>
          <div className="space-y-1.5">
            {data.per_subject.map((s) => {
              const meta = PLAY_SUBJECTS.find((x) => x.key === s.key);
              const max = Math.max(1, ...data.per_subject.map((x) => x.attempts));
              return (
                <div key={s.key} className="flex items-center gap-2">
                  <span className="w-24 shrink-0 text-[10px] font-bold">{meta?.icon} {s.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${Math.round((s.attempts / max) * 100)}%` }} />
                  </div>
                  <span className="w-8 shrink-0 text-left text-[10px] font-bold text-muted-foreground">{s.attempts}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card/70 p-4">
          <p className="mb-2 flex items-center gap-1.5 font-heading text-sm font-extrabold"><Crown className="h-4 w-4 text-amber-400" /> أكثر الطلاب نشاطًا</p>
          {data.top.length ? data.top.map((p, i) => (
            <div key={p.student_id} className="flex items-center justify-between border-b border-border/50 py-1.5 last:border-0">
              <span className="text-[11px] font-bold">#{i + 1} {p.student_name}</span>
              <span className="text-[10px] font-bold text-primary" dir="ltr">{p.total_xp} XP • {p.level.name}</span>
            </div>
          )) : <p className="text-[11px] text-muted-foreground">مفيش نشاط لسه.</p>}
        </div>
        <div className="rounded-2xl border border-border bg-card/70 p-4">
          <p className="mb-2 font-heading text-sm font-extrabold">آخر المحاولات</p>
          {data.recent.length ? data.recent.map((a) => (
            <div key={a.id} className="flex items-center justify-between border-b border-border/50 py-1.5 last:border-0">
              <span className="text-[11px] font-bold">{a.student_name} — {a.stage_title}</span>
              <span className={`text-[10px] font-bold ${a.passed ? "text-emerald-400" : "text-muted-foreground"}`} dir="ltr">{a.correct_count}/{a.question_count}</span>
            </div>
          )) : <p className="text-[11px] text-muted-foreground">مفيش محاولات لسه.</p>}
        </div>
      </div>
    </div>
  );
}