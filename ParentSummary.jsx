import { Wallet, Star, Flame, BookOpen, Clock } from "lucide-react";
import ProgressRing from "@/components/ProgressRing";
import { money } from "@/lib/format";

export default function ParentSummary({ report }) {
  if (!report) return null;
  const { student, summary, courses } = report;
  const time = report.time_spent || { today_minutes: 0, total_hours: 0 };

  return (
    <div className="rounded-3xl border border-border bg-gradient-to-br from-primary/15 via-card to-accent/10 p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-heading text-lg font-extrabold">{student.full_name}</p>
          <p className="mt-1 font-mono text-[11px] text-primary" dir="ltr">{student.code}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">{student.grade} • مجموعة {student.group || "—"}</p>
        </div>
        <ProgressRing percent={summary.percent} size={104} stroke={8} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl border border-border bg-background/50 p-3">
          <p className="text-[10px] text-muted-foreground">دروس مكتملة</p>
          <p className="mt-1 font-bold" dir="ltr">{summary.completedLessons} / {summary.totalLessons}</p>
        </div>
        <div className="rounded-xl border border-border bg-background/50 p-3">
          <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><Wallet className="h-3 w-3" /> الرصيد</p>
          <p className="mt-1 font-bold text-accent">{money(summary.balance_piastres)}</p>
        </div>
        <div className="rounded-xl border border-border bg-background/50 p-3">
          <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><Star className="h-3 w-3 text-primary" /> النقاط</p>
          <p className="mt-1 font-bold text-primary" dir="ltr">{summary.points}</p>
        </div>
        <div className="rounded-xl border border-border bg-background/50 p-3">
          <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><Flame className="h-3 w-3 text-amber-400" /> استريك</p>
          <p className="mt-1 font-bold" dir="ltr">{summary.streak_days} يوم</p>
        </div>
        <div className="rounded-xl border border-border bg-background/50 p-3">
          <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
            <Clock className="h-3 w-3 text-accent" /> قعدة النهاردة على المنصة
          </p>
          <p className="mt-1 font-bold text-accent" dir="ltr">{time.today_minutes} دقيقة</p>
        </div>
        <div className="rounded-xl border border-border bg-background/50 p-3">
          <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
            <Clock className="h-3 w-3 text-primary" /> إجمالي الوقت
          </p>
          <p className="mt-1 font-bold" dir="ltr">{time.total_hours} ساعة</p>
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-[11px] font-bold">الكورسات</p>
        <div className="space-y-1.5">
          {courses.length === 0 ? (
            <p className="text-[11px] text-muted-foreground">لا اشتراكات بعد.</p>
          ) : (
            courses.map((course) => (
              <div key={course.id} className="flex items-center justify-between rounded-lg border border-border bg-background/50 px-3 py-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5"><BookOpen className="h-3 w-3 text-primary" /> {course.title}</span>
                <span className="font-bold">{course.percent}%</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}