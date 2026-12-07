import { CalendarDays, Clock, Timer } from "lucide-react";

const CARDS = [
  { key: "daily", label: "تقرير اليوم", days: 1 },
  { key: "weekly", label: "تقرير الأسبوع", days: 7 },
  { key: "monthly", label: "تقرير الشهر", days: 30 },
];

export default function ParentReportCards({ report }) {
  if (!report) return null;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Clock className="h-3.5 w-3.5 text-primary" /> ساعات التعلم المسجلة</p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold" dir="ltr">{report.learning.total_hours} ساعة</p>
        </div>
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Timer className="h-3.5 w-3.5 text-accent" /> مشاهدة اليوم</p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold" dir="ltr">{report.learning.today_minutes} دقيقة</p>
        </div>
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><CalendarDays className="h-3.5 w-3.5 text-emerald-400" /> متوسط نسبة المشاهدة</p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold" dir="ltr">{report.watch.avg_percent}%</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {CARDS.map((card) => {
          const stat = report.reports[card.key];
          return (
            <div key={card.key} className="rounded-2xl border border-border bg-card/60 p-5">
              <p className="mb-2 text-sm font-bold">{card.label}</p>
              <ul className="space-y-1.5 text-[11px]">
                <li className="flex justify-between"><span className="text-muted-foreground">دروس مكتملة</span><span className="font-bold" dir="ltr">{stat.lessonsDone}</span></li>
                <li className="flex justify-between"><span className="text-muted-foreground">نقاط XP</span><span className="font-bold text-primary" dir="ltr">+{stat.xp}</span></li>
                <li className="flex justify-between"><span className="text-muted-foreground">امتحانات</span><span className="font-bold" dir="ltr">{stat.exams}{stat.avgExam !== null ? ` • ${stat.avgExam}%` : ""}</span></li>
                <li className="flex justify-between"><span className="text-muted-foreground">واجبات مسلّمة</span><span className="font-bold" dir="ltr">{stat.tasks}</span></li>
                <li className="flex justify-between"><span className="text-muted-foreground">حضور / غياب</span><span className="font-bold" dir="ltr">{stat.present} / {stat.absent}</span></li>
              </ul>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="mb-3 text-sm font-bold">الدروس اللي لسه محتاجة تكتمل</p>
        {report.late_lessons.length === 0 ? (
          <p className="text-[11px] text-emerald-400">مفيش دروس متأخرة — كل حاجة متكملة.</p>
        ) : (
          <div className="space-y-1.5">
            {report.late_lessons.map((lesson) => (
              <div key={lesson.id} className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px]">
                <span>{lesson.title}</span>
                <span className="text-[10px] text-muted-foreground">{lesson.course_title}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="mb-3 text-sm font-bold">نسبة مشاهدة الفيديوهات</p>
        {report.watch.items.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">لا مشاهدات مسجلة بعد.</p>
        ) : (
          <div className="space-y-2">
            {report.watch.items.map((item) => (
              <div key={item.id} className="rounded-xl border border-border bg-background/50 px-3 py-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="truncate font-bold">{item.lesson_title}</span>
                  <span className={`font-bold ${item.completed ? "text-emerald-400" : "text-amber-400"}`} dir="ltr">{item.percent}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className={`h-full rounded-full ${item.completed ? "bg-emerald-500" : "bg-amber-500"}`} style={{ width: `${item.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}