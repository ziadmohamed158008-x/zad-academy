import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Award, Lock, CheckCircle2, Trophy } from "lucide-react";
import PlayBackdrop from "@/components/play/PlayBackdrop";
import { PlayProgress } from "@/components/play/PlayBits";
import { playApi } from "@/lib/play";

export default function PortalPlayRewards() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    playApi("play.rewards").then(setData).catch((err) => setError(err.message));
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

  const unlocked = data.items.filter((a) => a.unlocked).length;

  return (
    <div className="relative pb-10">
      <PlayBackdrop />
      <div className="rounded-[24px] border border-amber-500/25 bg-card/65 p-4 backdrop-blur md:p-5">
        <h1 className="flex items-center gap-2 font-heading text-xl font-extrabold"><Award className="h-5 w-5 text-amber-400" /> جوائزي والإنجازات</h1>
        <p className="text-[11px] text-muted-foreground">{unlocked} من {data.items.length} إنجاز مفتوح — كل إنجاز بيدّيك نقاط إضافية.</p>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {data.items.map((a) => (
          <div key={a.key} className={`rounded-2xl border p-3.5 ${a.unlocked ? "border-amber-400/40 bg-amber-400/5" : "border-border bg-card/60"}`}>
            <div className="flex items-start gap-2.5">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl ${a.unlocked ? "bg-amber-400/15" : "bg-muted"}`}>{a.unlocked ? a.icon : <Lock className="h-4 w-4 text-muted-foreground" />}</span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-heading text-sm font-extrabold">{a.name} {a.unlocked && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}</p>
                <p className="text-[10px] leading-relaxed text-muted-foreground">{a.description}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <PlayProgress percent={a.progress} tone={a.unlocked ? "from-amber-500 to-amber-400" : "from-primary to-accent"} />
                  <span className="shrink-0 text-[9px] font-bold text-muted-foreground" dir="ltr">{a.value}/{a.threshold}</span>
                </div>
                <p className="mt-1 text-[10px] font-bold text-primary">مكافأة: +{a.reward_points} XP {a.unlocked && a.unlocked_at ? `• فُتح ${String(a.unlocked_at).slice(0, 10)}` : ""}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <section className="mt-4 rounded-2xl border border-border bg-card/65 p-4 backdrop-blur">
        <p className="mb-2 flex items-center gap-1.5 font-heading text-sm font-extrabold"><Trophy className="h-4 w-4 text-amber-400" /> أرشيف المواسم</p>
        {data.seasons?.length ? (
          <div className="space-y-1.5">
            {data.seasons.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-2.5 py-2 text-[11px]">
                <span className="font-bold">{s.name}</span>
                <span className={s.rank && s.rank <= 3 ? "font-extrabold text-amber-400" : "font-bold text-primary"}>
                  {s.rank ? `#${s.rank} — ${s.xp} XP` : "شاركت في الموسم"}
                </span>
              </div>
            ))}
          </div>
        ) : <p className="text-[11px] text-muted-foreground">أول موسم لسه ما اتقفلش — شد حيلك تبقى من العشرة الأوائل.</p>}
      </section>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link to="/portal/play" className="rounded-xl border border-border bg-card/70 py-2.5 text-center text-[11px] font-bold">ZAD PLAY</Link>
        <Link to="/portal/play/leaderboard" className="rounded-xl border border-border bg-card/70 py-2.5 text-center text-[11px] font-bold">لوحة الترتيب</Link>
      </div>
    </div>
  );
}