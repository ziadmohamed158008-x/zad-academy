import { FileDown, CalendarDays, TrendingUp, TrendingDown, Minus, Wallet, ClipboardCheck, Trophy } from "lucide-react";
import { openWeeklyReport } from "@/lib/parentWeeklyPdf";
import { fmtDate } from "@/lib/format";
import { money } from "@/lib/format";

const compare = (current, previous, suffix = "") => {
  const a = Number(current || 0);
  const b = Number(previous || 0);
  if (a === b) return { icon: Minus, tone: "text-muted-foreground", diff: "ثابت" };
  const up = a > b;
  return {
    icon: up ? TrendingUp : TrendingDown,
    tone: up ? "text-emerald-400" : "text-rose-400",
    diff: `${up ? "+" : ""}${a - b}${suffix}`,
  };
};

export default function ParentDailyReport({ report }) {
  const daily = report?.daily || {};
  const current = report?.weekly_compare?.current || {};
  const previous = report?.weekly_compare?.previous || {};
  const items = [
    { label: "دروس مكتملة", current: current.lessonsDone || 0, previous: previous.lessonsDone || 0 },
    { label: "متوسط الامتحانات", current: current.avgExam ?? 0, previous: previous.avgExam ?? 0, suffix: "%" },
    { label: "حصص حضور", current: current.present || 0, previous: previous.present || 0 },
    { label: "حصص غياب", current: current.absent || 0, previous: previous.absent || 0 },
    { label: "واجبات مسلّمة", current: current.tasks || 0, previous: previous.tasks || 0 },
    { label: "دقائق مشاهدة", current: current.watchMinutes || 0, previous: previous.watchMinutes || 0 },
  ];

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-accent/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-2 font-heading text-base font-bold"><CalendarDays className="h-4 w-4 text-primary" /> تقرير اليوم</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{fmtDate(daily.date || new Date().toISOString())}</p>
          </div>
          <button
            onClick={() => openWeeklyReport(report)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-[11px] font-bold text-primary-foreground"
          >
            <FileDown className="h-4 w-4" /> تقرير أسبوعي PDF
          </button>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-background/50 p-3">
            <p className="mb-1.5 text-[11px] font-bold">حضور النهاردة</p>
            {(daily.attendance || []).length === 0 ? (
              <p className="text-[10px] text-muted-foreground">لا حصص مسجلة النهاردة.</p>
            ) : (
              daily.attendance.map((a) => (
                <p key={a.id} className="text-[11px]">
                  {a.session_label || "حصة"} —{" "}
                  <span className={a.status === "present" ? "text-emerald-400" : a.status === "late" ? "text-amber-400" : "text-rose-400"}>
                    {a.status === "present" ? "حاضر" : a.status === "late" ? "متأخر" : "غائب"}
                  </span>
                </p>
              ))
            )}
          </div>

          <div className="rounded-xl border border-border bg-background/50 p-3">
            <p className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-bold"><Trophy className="h-3 w-3 text-primary" /> درجات النهاردة</p>
            {(daily.online_exams || []).length + (daily.center_exams || []).length === 0 ? (
              <p className="text-[10px] text-muted-foreground">لا امتحانات النهاردة.</p>
            ) : (
              <>
                {(daily.online_exams || []).map((e) => (
                  <p key={e.id} className="text-[11px]">{e.exam_title}: <b dir="ltr">{e.score}/{e.max_score}</b></p>
                ))}
                {(daily.center_exams || []).map((e) => (
                  <p key={e.id} className="text-[11px]">{e.exam_title} (سنتر): <b dir="ltr">{e.score}/{e.max_score}</b></p>
                ))}
              </>
            )}
          </div>

          <div className="rounded-xl border border-border bg-background/50 p-3">
            <p className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-bold"><ClipboardCheck className="h-3 w-3 text-primary" /> واجبات النهاردة</p>
            {(daily.homework || []).length === 0 ? (
              <p className="text-[10px] text-muted-foreground">لا واجبات مسلّمة النهاردة.</p>
            ) : (
              daily.homework.map((h) => <p key={h.id} className="text-[11px]">{h.title}</p>)
            )}
          </div>

          <div className="rounded-xl border border-border bg-background/50 p-3">
            <p className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-bold"><Wallet className="h-3 w-3 text-primary" /> مدفوعات النهاردة</p>
            {(daily.payments || []).length === 0 ? (
              <p className="text-[10px] text-muted-foreground">لا حركات مالية النهاردة.</p>
            ) : (
              daily.payments.map((t) => (
                <p key={t.id} className="text-[11px]">
                  {t.reason || "حركة"} — <b className={t.direction === "credit" ? "text-emerald-400" : "text-rose-400"}>{t.direction === "credit" ? "+" : "-"}{money(t.amount_piastres)}</b>
                </p>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><TrendingUp className="h-4 w-4 text-accent" /> مقارنة بالأسبوع السابق</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const state = compare(item.current, item.previous, item.suffix || "");
            const Icon = state.icon;
            return (
              <div key={item.label} className="rounded-xl border border-border bg-background/50 p-3">
                <p className="text-[10px] text-muted-foreground">{item.label}</p>
                <div className="mt-1 flex items-center justify-between">
                  <p className="text-sm font-bold" dir="ltr">{item.current}{item.suffix || ""}</p>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${state.tone}`}>
                    <Icon className="h-3 w-3" /> {state.diff}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-muted-foreground">الأسبوع السابق: {item.previous}{item.suffix || ""}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}