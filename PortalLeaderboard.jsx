import { useEffect, useState } from "react";
import { Crown, Loader2, Medal, Star, Trophy, Users } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Sticker from "@/components/Sticker";
import { STICKERS } from "@/lib/stickers";
import { api } from "@/lib/session";
import { Image } from "@/components/ui/image";

const PODIUM = [
  { rank: 2, ring: "ring-slate-300/60", tone: "from-slate-400/25" },
  { rank: 1, ring: "ring-amber-400/70", tone: "from-amber-400/30" },
  { rank: 3, ring: "ring-orange-500/60", tone: "from-orange-500/25" },
];

function BoardAvatar({ row, size = "h-8 w-8" }) {
  if (row?.photo_url) {
    return <Image src={row.photo_url} alt={row.display_name} fittingType="fill" className={`${size} shrink-0 rounded-full object-cover ring-2 ring-border`} />;
  }
  return (
    <span className={`grid ${size} shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary/30 to-accent/30 text-xs font-bold text-primary`}>
      {row?.initial || "ط"}
    </span>
  );
}

const PERIODS = [
  { value: "day", label: "يومي" },
  { value: "week", label: "أسبوعي" },
  { value: "month", label: "شهري" },
  { value: "all", label: "عام" },
];

const SCOPES = [
  { value: "all", label: "كل الطلاب" },
  { value: "grade", label: "مرحلتي" },
  { value: "group", label: "مجموعتي" },
];

const LEVEL_TONE = {
  blue: "border-primary/40 bg-primary/10 text-primary",
  emerald: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  amber: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  violet: "border-violet-500/40 bg-violet-500/10 text-violet-400",
  rose: "border-rose-500/40 bg-rose-500/10 text-rose-400",
};

export default function PortalLeaderboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("week");
  const [scope, setScope] = useState("all");

  useEffect(() => {
    setData(null);
    api("zadPortal", "leaderboard", { period, scope })
      .then(setData)
      .catch((err) => setError(err.message));
  }, [period, scope]);

  if (error) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const level = data.level || { name: "مبتدئ", icon: "🌱", color: "blue", min_xp: 0 };
  const topXp = data.rows?.[0]?.xp || 1;
  const myRank = data.me?.rank || 0;
  const ahead = myRank > 1 ? data.rows.find((r) => r.rank === myRank - 1) : null;
  const gap = ahead && data.me?.xp != null ? Math.max(0, (ahead.xp || 0) - (data.me.xp || 0)) : null;

  return (
    <div className="space-y-4">
      <PageHeader
        title="الترتيب والنقاط"
        description="نقاط XP والترتيب اليومي والأسبوعي والشهري والعام — بياناتك الشخصية مخفية"
        action={<Sticker src={STICKERS.studyHard} size="h-16 w-16 sm:h-20 sm:w-20" rotate={-8} float={false} />}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="text-[11px] text-muted-foreground">مستواك</p>
          <p className="mt-1.5 inline-flex items-center gap-2 font-heading text-xl font-extrabold">
            <span>{level.icon}</span> {level.name}
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground" dir="ltr">≥ {level.min_xp} XP</p>
        </div>
        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-5">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Star className="h-3.5 w-3.5 text-primary" /> مجموع XP</p>
          <p className="mt-1.5 font-heading text-3xl font-extrabold text-primary" dir="ltr">{data.me?.total_xp ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Trophy className="h-3.5 w-3.5 text-accent" /> ترتيبك ({PERIODS.find((p) => p.value === period)?.label})</p>
          <p className="mt-1.5 font-heading text-3xl font-extrabold" dir="ltr">
            {data.me?.rank ? `#${data.me.rank}` : "—"}
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground" dir="ltr">{data.me?.xp ? `${data.me.xp} XP` : "لسه مفيش نقاط في الفترة دي"}</p>
          {gap != null && (
            <p className="mt-1 text-[10px] font-bold text-accent" dir="rtl">
              فاضلك <span dir="ltr">{gap}</span> XP للوصول للمركز <span dir="ltr">#{myRank - 1}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <button key={p.value} onClick={() => setPeriod(p.value)} className={`rounded-xl border px-4 py-2 text-xs font-bold ${period === p.value ? "border-primary bg-primary/10 text-primary" : "border-border bg-card/50"}`}>{p.label}</button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {SCOPES.map((s) => (
          <button key={s.value} onClick={() => setScope(s.value)} className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold ${scope === s.value ? "border-accent/50 bg-accent/10 text-accent" : "border-border text-muted-foreground"}`}>
            <Users className="ml-1 inline h-3 w-3" /> {s.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="mb-3 inline-flex items-center gap-2 font-heading text-base font-bold"><Medal className="h-4 w-4 text-amber-400" /> {data.total} طالب في الترتيب</p>
        {data.rows.length === 0 ? (
          <EmptyState title="مفيش نقاط في الفترة دي" description="أكمل درس أو امتحان وهتلاقي اسمك في الترتيب." />
        ) : (
          <div className="space-y-1.5">
            {data.rows.length > 0 && (
              <div className="mb-4 grid grid-cols-3 items-end gap-2">
                {PODIUM.map((slot) => {
                  const row = data.rows.find((r) => r.rank === slot.rank);
                  if (!row) return <div key={slot.rank} />;
                  return (
                    <div
                      key={slot.rank}
                      className={`rounded-2xl border border-border bg-gradient-to-b ${slot.tone} to-transparent p-3 text-center ${row.is_me ? "border-primary/60" : ""}`}
                    >
                      <div className={`mx-auto overflow-hidden rounded-full ring-2 ${slot.ring} ${row.rank === 1 ? "h-16 w-16" : "h-12 w-12"}`}>
                        <BoardAvatar row={row} size={row.rank === 1 ? "h-16 w-16" : "h-12 w-12"} />
                      </div>
                      {row.rank === 1 && <Crown className="mx-auto -mt-1 h-4 w-4 text-amber-400" />}
                      <p className="mt-2 truncate text-[11px] font-bold">{row.display_name}</p>
                      <p className="text-[10px] text-muted-foreground" dir="ltr">{row.xp} XP</p>
                      <p className="mt-0.5 text-[10px] font-extrabold text-amber-400">
                        {row.rank === 1 ? "🥇" : row.rank === 2 ? "🥈" : "🥉"} #{row.rank}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
            {data.rows.map((row) => (
              <div key={row.id} className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${row.is_me ? "border-primary/50 bg-primary/10" : "border-border bg-background/50"}`}>
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-bold ${row.rank === 1 ? "bg-amber-500/20 text-amber-400" : row.rank === 2 ? "bg-slate-400/20 text-slate-300" : row.rank === 3 ? "bg-orange-500/20 text-orange-400" : "bg-muted text-muted-foreground"}`} dir="ltr">
                  {row.rank}
                </span>
                <BoardAvatar row={row} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold">{row.display_name}{row.is_me ? " (أنت)" : ""}</p>
                  <p className="truncate text-[10px] text-muted-foreground">{row.grade}{row.group ? ` • ${row.group}` : ""}</p>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                      style={{ width: `${Math.max(4, Math.round(((row.xp || 0) / topXp) * 100))}%` }}
                    />
                  </div>
                </div>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${LEVEL_TONE[row.level?.color] || LEVEL_TONE.blue}`}>
                  {row.level?.icon} {row.level?.name}
                </span>
                <span className="shrink-0 font-bold text-primary" dir="ltr">{row.xp} XP</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="mb-3 font-heading text-base font-bold">شاراتك وإنجازاتك</p>
        {data.achievements.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">الإدارة لسه مضافتش إنجازات.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {data.achievements.map((a) => (
              <div key={a.id} className={`rounded-xl border p-3 text-center ${a.earned ? "border-amber-500/40 bg-amber-500/10" : "border-border bg-background/40 opacity-60"}`}>
                <p className="text-2xl">{a.icon}</p>
                <p className="mt-1 text-[11px] font-bold">{a.title}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground" dir="ltr">{a.progress} / {a.threshold}</p>
                {a.earned && <p className="mt-1 text-[10px] font-bold text-amber-400">تم الحصول عليها</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}