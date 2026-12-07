import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Flame, Medal } from "lucide-react";
import { api } from "@/lib/session";

// شارات Study Buddy بتظهر في الملف الشخصي (مرة واحدة لكل مرحلة)
export default function BuddyBadgeStrip() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api("zadPortal", "buddy.dashboard").then(setData).catch(() => null);
  }, []);

  if (!data || !data.enabled) return null;

  return (
    <div className="mt-4 rounded-xl border border-border bg-background/50 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground"><Flame className="h-3.5 w-3.5 text-amber-400" /> شارات Study Buddy</p>
        <Link to="/portal/study-buddy" className="text-[10px] font-bold text-primary">افتح Study Buddy</Link>
      </div>
      {data.rewards?.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {data.rewards.map((reward) => (
            <span key={`${reward.stage}-${reward.at}`} className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[10px] font-extrabold text-amber-400">
              <Medal className="h-3 w-3" /> {reward.stage} يوم
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-1.5 text-[10px] text-muted-foreground">
          {data.partner ? `استريكك الحالي ${data.partner.streak_days} يوم — أول شارة على ٣ أيام.` : "لسه مفيش شارات — ابدأ استريك مع صاحبك."}
        </p>
      )}
    </div>
  );
}