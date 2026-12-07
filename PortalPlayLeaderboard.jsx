import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Search, Trophy, Crown, CalendarDays } from "lucide-react";
import PlayBackdrop from "@/components/play/PlayBackdrop";
import LeaderboardBoard from "@/components/play/LeaderboardBoard";
import { PLAY_SUBJECTS, playApi } from "@/lib/play";
import { GRADES } from "@/lib/constants";

const SCOPES = [
  { key: "platform", label: "كل المنصة" },
  { key: "class", label: "فصلي" },
  { key: "friends", label: "زملائي" },
];

export default function PortalPlayLeaderboard() {
  const [scope, setScope] = useState("platform");
  const [subject, setSubject] = useState("");
  const [period, setPeriod] = useState("season");
  const [grade, setGrade] = useState("");
  const [group, setGroup] = useState("");
  const [search, setSearch] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      playApi("play.leaderboard", { scope, subject, period, grade, group, search, limit: 30 })
        .then((res) => { setData(res); setError(""); })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [scope, subject, period, grade, group, search]);

  return (
    <div className="relative pb-10">
      <PlayBackdrop />
      <div className="rounded-[24px] border border-amber-500/25 bg-card/65 p-4 backdrop-blur md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="flex items-center gap-2 font-heading text-xl font-extrabold"><Trophy className="h-5 w-5 text-amber-400" /> لوحة الترتيب</h1>
            <p className="text-[11px] text-muted-foreground">الترتيب مبني على النقاط المسجلة فعليًا من اللعب</p>
          </div>
          {data?.season && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[10px] font-bold text-amber-400">
              <CalendarDays className="h-3 w-3" /> {data.season.name} • باقي {data.season.days_left} يوم
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {SCOPES.map((s) => (
            <button key={s.key} type="button" onClick={() => setScope(s.key)} className={`rounded-xl px-3.5 py-2 text-[11px] font-bold transition ${scope === s.key ? "bg-primary text-primary-foreground" : "border border-border bg-card text-muted-foreground"}`}>
              {s.label}
            </button>
          ))}
          <span className="mx-1 hidden w-px self-stretch bg-border sm:block" />
          {["season", "all"].map((p) => (
            <button key={p} type="button" onClick={() => setPeriod(p)} className={`rounded-xl px-3 py-2 text-[11px] font-bold transition ${period === p ? "border border-amber-400/50 bg-amber-400/15 text-amber-400" : "border border-border bg-card text-muted-foreground"}`}>
              {p === "season" ? "الموسم" : "كل الأوقات"}
            </button>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setSubject("")} className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${!subject ? "bg-accent/20 text-accent" : "border border-border text-muted-foreground"}`}>كل الأقسام</button>
          {PLAY_SUBJECTS.map((s) => (
            <button key={s.key} type="button" onClick={() => setSubject(s.key)} className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${subject === s.key ? "bg-accent/20 text-accent" : "border border-border text-muted-foreground"}`}>
              {s.icon} {s.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div className="relative sm:col-span-1">
            <Search className="absolute end-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث باسم الطالب" className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs outline-none focus:border-primary" />
          </div>
          <select value={grade} onChange={(e) => setGrade(e.target.value)} className="rounded-xl border border-border bg-background/70 px-3 py-2 text-xs outline-none focus:border-primary">
            <option value="">كل الصفوف</option>
            {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <input value={group} onChange={(e) => setGroup(e.target.value)} placeholder="المجموعة (اختياري)" className="rounded-xl border border-border bg-background/70 px-3 py-2 text-xs outline-none focus:border-primary" />
        </div>

        <div className="mt-4">
          {loading && <div className="grid place-items-center py-14"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>}
          {!loading && error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-bold text-destructive">{error}</p>}
          {!loading && !error && data && (
            <>
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
                <Crown className="h-3 w-3 text-amber-400" /> {data.total} لاعب في هذا الترتيب
              </p>
              <LeaderboardBoard rows={data.rows} me={data.me} metricLabel={subject ? "XP" : period === "season" ? "موسم" : "XP"} />
            </>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link to="/portal/play" className="rounded-xl border border-border bg-card/70 py-2.5 text-center text-[11px] font-bold">ZAD PLAY</Link>
          <Link to="/portal/play/profile" className="rounded-xl border border-border bg-card/70 py-2.5 text-center text-[11px] font-bold">ملفي كلاعب</Link>
        </div>
      </div>
    </div>
  );
}