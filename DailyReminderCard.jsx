import { Link } from "react-router-dom";
import { BellRing, ArrowLeft, Clock } from "lucide-react";
import Sticker from "@/components/Sticker";
import { STICKERS } from "@/lib/stickers";

// تذكير الاستذكار اليومي — بيتولد مرة واحدة كل يوم من السيرفر
export default function DailyReminderCard({ reminder, settings, nextLesson }) {
  if (!reminder || settings?.enabled === false) return null;
  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-500/40 bg-gradient-to-l from-amber-500/15 via-card to-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 font-heading text-base font-bold text-amber-400">
            <BellRing className="h-4 w-4" /> تذكير الاستذكار اليومي
          </p>
          <p className="mt-1.5 text-sm font-bold">{reminder.title}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{reminder.body}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {settings?.time && (
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background/60 px-2.5 py-1 text-[10px] font-bold text-muted-foreground">
                <Clock className="h-3 w-3" /> موعد التنبيه {settings.time}
              </span>
            )}
            <Link
              to={nextLesson ? `/portal/lesson/${nextLesson.id}` : "/portal/my-courses"}
              className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-[10px] font-bold text-primary-foreground"
            >
              ابدأ مذاكرة النهاردة <ArrowLeft className="h-3 w-3" />
            </Link>
            <Link to="/portal/account" className="text-[10px] font-bold text-muted-foreground underline">
              تعديل التنبيه
            </Link>
          </div>
        </div>
        <Sticker src={STICKERS.studyHard} size="h-24 w-24" rotate={6} float={false} />
      </div>
    </div>
  );
}