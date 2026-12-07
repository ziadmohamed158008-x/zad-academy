import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Play, Trophy, Medal, UserRound, Flame, Crown, Sparkles, CalendarDays, ArrowLeft } from "lucide-react";
import { Image } from "@/components/ui/image";
import PlayBackdrop from "@/components/play/PlayBackdrop";
import { PlayStat, PlayProgress } from "@/components/play/PlayBits";
import { PLAY_ASSETS, PLAY_SUBJECTS, playApi } from "@/lib/play";

export default function PortalPlay() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    playApi("play.home").then(setData).catch((err) => setError(err.message));
  }, []);

  if (!data) {
    return (
      <div className="relative">
        <PlayBackdrop />
        {error ? (
          <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>
        ) : (
          <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        )}
      </div>
    );
  }

  if (data.enabled === false) {
    return (
      <div className="relative pb-10">
        <PlayBackdrop />
        <div className="rounded-[26px] border border-amber-500/30 bg-card/70 p-6 text-center backdrop-blur">
          <Image src={PLAY_ASSETS.logo} alt="ZAD PLAY" className="mx-auto h-14 w-14 rounded-2xl object-cover" />
          <h1 className="mt-2 font-heading text-2xl font-extrabold">ZAD PLAY</h1>
          <p className="text-[11px] tracking-[0.18em] text-accent" dir="ltr">CHALLENGE • LEARN • COMPETE • WIN</p>
          <p className="mt-3 text-sm font-bold text-amber-400">اللعبة متوقفة مؤقتًا</p>
          <p className="mt-1 text-xs text-muted-foreground">المستر بيجهّز تحديات جديدة — استعد، وهتلاقي كل حاجة جاهزة هنا.</p>
          <Link to="/portal" className="mt-4 inline-flex rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold">رجوع للرئيسية</Link>
        </div>
      </div>
    );
  }

  const { player, level, ranks, season, challenges, achievements, subjects } = data;
  const activeSubjects = (subjects || []).filter((s) => s.enabled && s.stages > 0);
  const firstSubject = activeSubjects[0]?.key;

  return (
    <div className="relative pb-10">
      <PlayBackdrop />

      <div className="rounded-[26px] border border-primary/25 bg-card/60 p-5 backdrop-blur md:p-7">
        <div className="flex flex-col items-center gap-5 text-center md:flex-row md:items-center md:text-right">
          <div className="relative shrink-0">
            <div className="absolute inset-0 -z-10 animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,hsl(var(--primary)),hsl(var(--accent)),hsl(45_95%_60%),hsl(var(--primary)))] blur-md opacity-70" />
            <Image
              src={PLAY_ASSETS.mentor}
              alt="مستر خالد أبو العنين"
              fittingType="fill"
              className="h-28 w-28 rounded-full border-4 border-background object-cover ring-2 ring-primary/70 md:h-32 md:w-32"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-center gap-2 md:justify-start">
              <Image src={PLAY_ASSETS.logo} alt="ZAD ACADEMY" className="h-8 w-8 rounded-lg object-cover" />
              <span className="font-heading text-2xl font-extrabold tracking-tight">ZAD PLAY</span>
              <Crown className="h-5 w-5 text-amber-400" />
            </div>
            <p className="mt-1 text-[11px] font-bold tracking-[0.18em] text-accent" dir="ltr">CHALLENGE • LEARN • COMPETE • WIN</p>
            <p className="mt-2 text-sm text-muted-foreground">جاهز للتحدي؟ اختر القسم وابدأ رحلتك — كل إجابة بتقرّبك من القمة.</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <Link to="/portal/play/levels" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-900 shadow-lg shadow-amber-500/20 transition hover:brightness-110">
                <Play className="h-4 w-4" /> ابدأ اللعب — ١٢٠ ألف مستوى
              </Link>
              {firstSubject && (
                <Link to={`/portal/play/subject/${firstSubject}`} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/80 px-4 py-2.5 text-xs font-bold transition hover:border-primary/40">
                  حسب القسم
                </Link>
              )}
              <Link to="/portal/play/leaderboard" className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/80 px-4 py-2.5 text-xs font-bold transition hover:border-primary/40">
                <Trophy className="h-4 w-4 text-amber-400" /> لوحة الترتيب
              </Link>
              <Link to="/portal/play/rewards" className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/80 px-4 py-2.5 text-xs font-bold transition hover:border-primary/40">
                <Medal className="h-4 w-4 text-primary" /> جوائزي
              </Link>
              <Link to="/portal/play/profile" className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/80 px-4 py-2.5 text-xs font-bold transition hover:border-primary/40">
                <UserRound className="h-4 w-4 text-accent" /> ملفي
              </Link>
            </div>
          </div>
        </div>

        {data.enabled === false && (
          <p className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-400">
            ZAD PLAY متوقف حاليًا — استعد، هيشتغل قريب جدًا.
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <PlayStat label="موسمّي XP" value={player.season_xp} icon="⚡" />
          <PlayStat label="إجمالي XP" value={player.total_xp} icon="🏆" tone="text-amber-400" />
          <PlayStat label="مستواي" value={level.name} hint={`التالي: ${level.next || "الأعلى"}`} icon="🎖️" tone="text-accent" />
          <PlayStat label="ترتيب المنصة" value={`#${ranks.platform.rank || "-"}`} hint={`من ${ranks.platform.total}`} icon="🌍" />
          <PlayStat label="ترتيب فصلي" value={`#${ranks.class.rank || "-"}`} hint={`من ${ranks.class.total}`} icon="👥" />
          <PlayStat label="الاستريك" value={`${player.current_streak} 🔥`} hint={`أفضل: ${player.best_streak}`} icon="🔥" tone="text-amber-400" />
        </div>

        <div className="mt-4 rounded-2xl border border-border bg-card/70 p-3.5">
          <div className="mb-2 flex items-center justify-between text-[11px] font-bold">
            <span>التقدم للمستوى {level.index} — {level.ar}</span>
            <span className="text-muted-foreground" dir="ltr">{player.total_xp} / {level.next_at || "MAX"}</span>
          </div>
          <PlayProgress percent={level.percent} />
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400"><CalendarDays className="h-3.5 w-3.5" /> الموسم الحالي</p>
            {season ? (
              <>
                <p className="mt-1 font-heading text-sm font-extrabold">{season.name}</p>
                <p className="text-[10px] text-muted-foreground" dir="ltr">{season.starts_at} → {season.ends_at}</p>
                <p className="mt-1 text-[11px] font-bold text-amber-400">باقي {season.days_left} يوم على إغلاق الموسم</p>
              </>
            ) : (
              <p className="mt-1 text-[11px] text-muted-foreground">لا يوجد موسم نشط حاليًا — نقاطك بتتحسب على إجمالي XP.</p>
            )}
          </div>
          <div className="rounded-2xl border border-border bg-card/70 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-primary"><Sparkles className="h-3.5 w-3.5" /> آخر إنجازاتك</p>
            {achievements?.length ? (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {achievements.slice(0, 4).map((a) => (
                  <span key={a.id} className="rounded-full border border-border bg-background/60 px-2 py-1 text-[10px] font-bold">{a.icon} {a.name}</span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-muted-foreground">لسه مفيش إنجازات — ابدأ أول تحدي وافتح شاراتك.</p>
            )}
          </div>
        </div>
      </div>

      <section className="mt-6">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="font-heading text-lg font-extrabold">اختار التحدي</h2>
            <p className="text-[11px] text-muted-foreground">٢٠ ألف مستوى لكل قسم × ١٠ أسئلة = ١.٢ مليون سؤال — أغلبهم صعبين. كل إجابة صحيحة = نقطة + XP في أول محاولة بس</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {(subjects || []).map((s) => {
            const meta = PLAY_SUBJECTS.find((x) => x.key === s.key) || s;
            const disabled = !s.enabled;
            return (
              <Link
                key={s.key}
                to={disabled || !s.stages ? "/portal/play" : `/portal/play/subject/${s.key}`}
                className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-3.5 transition ${meta.tone} ${disabled ? "opacity-60" : "hover:-translate-y-0.5 hover:shadow-lg"}`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-2xl">{s.icon}</span>
                  {disabled && <span className="rounded-full bg-background/70 px-2 py-0.5 text-[9px] font-bold text-muted-foreground">متوقف</span>}
                  {!disabled && !s.stages && <span className="rounded-full bg-background/70 px-2 py-0.5 text-[9px] font-bold text-muted-foreground">قريبًا</span>}
                </div>
                <p className="mt-2 font-heading text-sm font-extrabold">{s.label} <span className="text-[10px] font-bold text-muted-foreground">— {s.ar}</span></p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{s.stages} مستوى • {s.levels.filter((l) => l.stages > 0).length} درجات صعوبة</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-primary">ابدأ التحدي <ArrowLeft className="h-3 w-3" /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="font-heading text-lg font-extrabold">التحديات اليومية والأسبوعية</h2>
            <p className="text-[11px] text-muted-foreground">التقدم بيتحسب من نشاطك الفعلي في اللعبة</p>
          </div>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {(challenges || []).map((c) => (
            <div key={c.id} className="rounded-2xl border border-border bg-card/70 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold"><span className="me-1">{c.icon}</span>{c.title}</p>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${c.done ? "bg-emerald-500/15 text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                  {c.done ? "مكتمل" : `+${c.reward} XP`}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <PlayProgress percent={c.percent} tone={c.done ? "from-emerald-500 to-emerald-400" : "from-primary to-accent"} />
                <span className="shrink-0 text-[10px] font-bold text-muted-foreground" dir="ltr">{c.current}/{c.target}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link to="/portal/play/leaderboard" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card/70 px-3.5 py-2 text-[11px] font-bold transition hover:border-primary/40">
          <Medal className="h-3.5 w-3.5 text-amber-400" /> كل الترتيب
        </Link>
        <Link to="/portal/points" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card/70 px-3.5 py-2 text-[11px] font-bold transition hover:border-primary/40">
          <Flame className="h-3.5 w-3.5 text-primary" /> نقاطي ومكافآت المنصة
        </Link>
      </div>
    </div>
  );
}