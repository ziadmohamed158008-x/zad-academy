import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Trophy, Flame, Target, Star, Award, CalendarDays } from "lucide-react";
import { Image } from "@/components/ui/image";
import PlayBackdrop from "@/components/play/PlayBackdrop";
import { PlayStat, PlayProgress } from "@/components/play/PlayBits";
import { PLAY_SUBJECTS, playApi } from "@/lib/play";

export default function PortalPlayProfile() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    playApi("play.profile").then(setData).catch((err) => setError(err.message));
  }, []);

  if (!data) {
    return (
      <div className="relative">
        <PlayBackdrop />
        {error ? <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>
          : <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
      </div>
    );
  }

  const { student, player, level, ranks, achievements, seasons, recent } = data;

  return (
    <div className="relative pb-10">
      <PlayBackdrop />
      <div className="rounded-[24px] border border-primary/25 bg-card/65 p-4 backdrop-blur md:p-5">
        <div className="flex flex-wrap items-center gap-3">
          {student.photo_url || student.avatar ? (
            <Image src={student.photo_url || student.avatar} alt={student.full_name} className="h-20 w-20 rounded-2xl object-cover ring-2 ring-primary/50" />
          ) : (
            <span className="grid h-20 w-20 place-items-center rounded-2xl bg-primary/15 font-heading text-2xl font-extrabold text-primary">{student.full_name?.charAt(0)}</span>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="font-heading text-xl font-extrabold">{student.full_name}</h1>
            <p className="text-[11px] text-muted-foreground">{student.grade}{student.group ? ` • ${student.group}` : ""}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 font-mono text-[10px] font-bold text-primary" dir="ltr">{student.code}</p>
          </div>
          <div className="text-center">
            <p className="text-[9px] font-bold text-muted-foreground">المستوى</p>
            <p className="font-heading text-lg font-extrabold text-amber-400">{level.name}</p>
            <p className="text-[9px] text-muted-foreground">{level.ar}</p>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold">
            <span>شريط تقدم المستوى</span>
            <span className="text-muted-foreground" dir="ltr">{player.total_xp} / {level.next_at || "MAX"}</span>
          </div>
          <PlayProgress percent={level.percent} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <PlayStat label="إجمالي XP" value={player.total_xp} icon="🏆" tone="text-amber-400" />
          <PlayStat label="نقاط الموسم" value={player.season_xp} icon="⚡" />
          <PlayStat label="المراحل المكتملة" value={player.stages_completed} icon="🏁" />
          <PlayStat label="نسبة الإجابات الصح" value={`${player.accuracy}%`} icon="🎯" tone="text-emerald-400" />
          <PlayStat label="أفضل سلسلة فوز" value={player.best_streak} icon="🔥" tone="text-amber-400" />
          <PlayStat label="ترتيبي" value={`#${ranks.platform.rank || "-"}`} hint={`فصلي #${ranks.class.rank || "-"}`} icon="🌍" />
        </div>
      </div>

      <section className="mt-4 rounded-2xl border border-border bg-card/65 p-4 backdrop-blur">
        <p className="mb-2 flex items-center gap-1.5 font-heading text-sm font-extrabold"><Star className="h-4 w-4 text-primary" /> نقاطي حسب القسم</p>
        <div className="space-y-2">
          {PLAY_SUBJECTS.map((s) => {
            const xp = Number(player.subjects?.[s.key] || 0);
            const max = Math.max(1, ...Object.values(player.subjects || {}));
            return (
              <div key={s.key} className="flex items-center gap-2">
                <span className="w-24 shrink-0 text-[10px] font-bold">{s.icon} {s.label}</span>
                <PlayProgress percent={Math.round((xp / max) * 100)} />
                <span className="w-10 shrink-0 text-left text-[10px] font-bold text-muted-foreground" dir="ltr">{xp}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-border bg-card/65 p-4 backdrop-blur">
        <p className="mb-2 flex items-center gap-1.5 font-heading text-sm font-extrabold"><Award className="h-4 w-4 text-amber-400" /> شاراتي وإنجازاتي</p>
        {achievements?.length ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {achievements.map((a) => (
              <div key={a.id} className="flex items-center gap-2 rounded-xl border border-border bg-background/50 px-2.5 py-2">
                <span className="text-xl">{a.icon}</span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold">{a.name}</p>
                  <p className="text-[9px] text-muted-foreground">{String(a.unlocked_at || "").slice(0, 10)}{Number(a.reward_points || 0) ? ` • +${a.reward_points} XP` : ""}</p>
                </div>
              </div>
            ))}
          </div>
        ) : <p className="text-[11px] text-muted-foreground">لسه مفيش إنجازات مفتوحة.</p>}
      </section>

      <section className="mt-4 rounded-2xl border border-border bg-card/65 p-4 backdrop-blur">
        <p className="mb-2 flex items-center gap-1.5 font-heading text-sm font-extrabold"><CalendarDays className="h-4 w-4 text-accent" /> سجل المواسم</p>
        {seasons?.length ? (
          <div className="space-y-1.5">
            {seasons.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-2.5 py-2 text-[11px]">
                <span className="font-bold">{s.name}<span className="ms-1 text-[9px] text-muted-foreground" dir="ltr">({s.ends_at})</span></span>
                <span className={`font-extrabold ${s.rank && s.rank <= 3 ? "text-amber-400" : "text-primary"}`}>{s.rank ? `#${s.rank} — ${s.xp} XP` : "شاركت"}</span>
              </div>
            ))}
          </div>
        ) : <p className="text-[11px] text-muted-foreground">مفيش مواسم مغلقة لسه.</p>}
      </section>

      <section className="mt-4 rounded-2xl border border-border bg-card/65 p-4 backdrop-blur">
        <p className="mb-2 flex items-center gap-1.5 font-heading text-sm font-extrabold"><Target className="h-4 w-4 text-primary" /> آخر محاولاتي</p>
        {recent?.length ? (
          <div className="space-y-1.5">
            {recent.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-2.5 py-2">
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold">{a.stage_title}</p>
                  <p className="text-[9px] text-muted-foreground" dir="ltr">{String(a.finished_at || "").slice(0, 10)} • {a.percent}%</p>
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold text-primary" dir="ltr">+{a.points} XP</p>
                  <p className="text-[9px] text-amber-400">{"★".repeat(Number(a.stars || 0))}</p>
                </div>
              </div>
            ))}
          </div>
        ) : <p className="text-[11px] text-muted-foreground">لسه مفيش محاولات — ابدأ أول مرحلة.</p>}
      </section>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Link to="/portal/play" className="rounded-xl border border-border bg-card/70 py-2.5 text-center text-[11px] font-bold">ZAD PLAY</Link>
        <Link to="/portal/play/leaderboard" className="rounded-xl border border-border bg-card/70 py-2.5 text-center text-[11px] font-bold"><Trophy className="mx-auto mb-0.5 h-3.5 w-3.5 text-amber-400" /> الترتيب</Link>
        <Link to="/portal/play/rewards" className="rounded-xl border border-border bg-card/70 py-2.5 text-center text-[11px] font-bold"><Flame className="mx-auto mb-0.5 h-3.5 w-3.5 text-primary" /> جوائزي</Link>
      </div>
    </div>
  );
}