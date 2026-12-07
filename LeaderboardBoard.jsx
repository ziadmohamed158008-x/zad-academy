import { Crown, Star } from "lucide-react";
import { Image } from "@/components/ui/image";

function Avatar({ row, size = "h-10 w-10" }) {
  if (row.photo_url) return <Image src={row.photo_url} alt={row.display_name} className={`${size} rounded-full object-cover ring-2 ring-primary/30`} />;
  return <span className={`${size} grid place-items-center rounded-full bg-primary/15 font-heading text-sm font-extrabold text-primary`}>{row.display_name?.charAt(0) || "ط"}</span>;
}

export default function LeaderboardBoard({ rows, me, metricLabel = "XP" }) {
  const top = rows.slice(0, 3);
  const rest = rows.slice(3);

  return (
    <div>
      {top.length > 0 && (
        <div className="mb-4 grid grid-cols-3 items-end gap-2">
          {[top[1], top[0], top[2]].map((row, i) => {
            if (!row) return <div key={`empty-${i}`} />;
            const first = i === 1;
            return (
              <div key={row.student_id} className={`rounded-2xl border bg-card/70 p-2.5 text-center backdrop-blur ${first ? "border-amber-400/50 pb-4 shadow-lg shadow-amber-500/10" : "border-border"}`}>
                {first && <Crown className="mx-auto mb-1 h-4 w-4 text-amber-400" />}
                <div className="relative mx-auto w-fit">
                  <Avatar row={row} size={first ? "h-16 w-16" : "h-12 w-12"} />
                  <span className={`absolute -bottom-1 -left-1 grid h-5 w-5 place-items-center rounded-full text-[9px] font-extrabold ${first ? "bg-amber-400 text-slate-900" : "bg-muted text-foreground"}`}>{row.rank}</span>
                </div>
                <p className="mt-1.5 truncate text-[11px] font-extrabold">{row.display_name}</p>
                <p className="text-[10px] font-bold text-primary" dir="ltr">{row.xp} {metricLabel}</p>
                <p className="truncate text-[9px] text-muted-foreground">{row.level} • {row.stages} مرحلة</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-card/60 backdrop-blur">
        {!rows.length && <p className="px-4 py-8 text-center text-xs text-muted-foreground">مفيش لاعبين في الترتيب ده لسه — كن أول واحد!</p>}
        {rest.map((row) => (
          <div key={row.student_id} className={`flex items-center gap-2.5 border-b border-border/60 px-3 py-2.5 last:border-0 ${row.is_me ? "bg-primary/10" : ""}`}>
            <span className="w-6 shrink-0 text-center text-[11px] font-extrabold text-muted-foreground">#{row.rank}</span>
            <Avatar row={row} size="h-8 w-8" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold">{row.display_name}{row.is_me && <span className="ms-1 text-[9px] font-extrabold text-primary">(أنت)</span>}</p>
              <p className="truncate text-[9px] text-muted-foreground">{row.level} • {row.grade}{row.group ? ` • ${row.group}` : ""}</p>
            </div>
            <div className="text-left">
              <p className="text-xs font-extrabold text-primary" dir="ltr">{row.xp}</p>
              <p className="text-[9px] text-muted-foreground">{row.stages} مرحلة</p>
            </div>
          </div>
        ))}
      </div>

      {me && !rows.some((r) => r.is_me) && (
        <div className="mt-2 flex items-center gap-2.5 rounded-2xl border border-primary/40 bg-primary/10 px-3 py-2.5">
          <span className="w-6 shrink-0 text-center text-[11px] font-extrabold text-primary">#{me.rank}</span>
          <Avatar row={me} size="h-8 w-8" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold">{me.display_name} <span className="text-[9px] text-primary">(أنت)</span></p>
            <p className="text-[9px] text-muted-foreground">{me.level}</p>
          </div>
          <p className="inline-flex items-center gap-1 text-xs font-extrabold text-primary"><Star className="h-3 w-3" /> {me.xp}</p>
        </div>
      )}
    </div>
  );
}