import { useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { dayPartFor, cairoClock } from "@/lib/daypart";
import { Loader2, PlayCircle, Wallet, BookOpen, Megaphone, ArrowLeft, Flame, Star, Bell, Users, Trophy, ShoppingBag, Gamepad2 } from "lucide-react";
import ProgressRing from "@/components/ProgressRing";
import { api } from "@/lib/session";
import { useShared } from "@/lib/useShared";
import { DASHBOARD_KEY, DASHBOARD_TTL } from "@/lib/portalKeys";
import { money, fmtDateTime } from "@/lib/format";
import Sticker from "@/components/Sticker";
import DailyReminderCard from "@/components/portal/DailyReminderCard";
import { STICKERS } from "@/lib/stickers";

const MOTIVATION = [
  STICKERS.tawfiq, STICKERS.youCan, STICKERS.easyEnglish,
  STICKERS.practice, STICKERS.inshallah, STICKERS.egypt,
];

export default function PortalHome() {
  // بيانات الصفحة الرئيسية مشتركة مع صفحة الحساب — بتتحمّل مرة واحدة وبتتخزن كاش قصير
  const { data, error } = useShared(DASHBOARD_KEY, DASHBOARD_TTL, () => api("zadPortal", "dashboard"));

  // تحية الوقت: صباح الخير / مساء الخير — مرة واحدة في اليوم أول ما يدخل
  useEffect(() => {
    const name = data?.student?.full_name;
    if (!name) return;
    const key = `zad_greeting_${new Date().toISOString().slice(0, 10)}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    const part = dayPartFor();
    toast(`${part.greeting} يا ${String(name).trim().split(" ")[0]} ${part.icon}`, {
      description: "منصة ZAD مستنياك — ابدأ بدرس صغير والفرق هيبان.",
      duration: 6000,
    });
  }, [data]);

  if (error && !data) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const {
    student, wallet, completedLessons, totalLessons, weekCompleted, weekPercent, nextLesson,
    announcements, transactions, notifications, unread_count, points, streak_days, points_enabled,
    week_breakdown = {}, week_total = 0, week_goal = 0,
    reminder, reminder_settings,
  } = data;
  const weekChips = [
    { key: "lessons", label: "دروس", value: week_breakdown.lessons || 0 },
    { key: "attendance", label: "حضور", value: week_breakdown.attendance || 0 },
    { key: "homework", label: "واجبات", value: week_breakdown.homework || 0 },
    { key: "exams", label: "امتحانات", value: week_breakdown.exams || 0 },
  ];
  const latestCredit = (transactions || []).find((t) => t.direction === "credit");
  const part = dayPartFor();
  const firstName = String(student.full_name || "").trim().split(" ")[0];
  const clock = cairoClock();

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/15 via-card to-accent/10 p-6">
        <div className="aurora absolute inset-0 opacity-60" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/60 px-3 py-1 text-[11px] font-bold text-muted-foreground">
              <span className="text-sm leading-none">{part.icon}</span>
              {part.label}
              <span className="opacity-40">•</span>
              <span dir="ltr" className="font-mono">{clock}</span>
            </p>
            <h1 className="mt-3 font-heading text-2xl font-extrabold md:text-3xl">
              {part.greeting} يا {firstName}
            </h1>
            <p className="mt-1.5 text-sm font-semibold text-muted-foreground">{student.full_name}</p>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
              <span className="rounded-full bg-primary/15 px-2.5 py-1 font-mono font-bold text-primary" dir="ltr">{student.code}</span>
              <span>{student.grade}</span>
              {student.group && <span>• مجموعة {student.group}</span>}
            </p>
          </div>
          <ProgressRing
            percent={weekPercent || 0}
            label="تقدمك الأسبوع الحالي"
            sub={`${week_total} من ${week_goal} نشاط`}
          />
        </div>

        <div className="relative mt-4 flex flex-wrap gap-1.5">
          {weekChips.map((chip) => (
            <span
              key={chip.key}
              className="rounded-full border border-border/70 bg-background/50 px-2.5 py-1 text-[10px] font-bold text-muted-foreground"
            >
              {chip.label} <span className="text-primary" dir="ltr">{chip.value}</span>
            </span>
          ))}
          <Link to="/portal/my-courses" className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary">
            {completedLessons} من {totalLessons} درس مكتمل
          </Link>
        </div>
      </div>

      <DailyReminderCard reminder={reminder} settings={reminder_settings} nextLesson={nextLesson} />

      <Link
        to="/portal/study-buddy"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-gradient-to-l from-primary/15 via-card to-accent/10 p-4 transition hover:border-primary/60"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary"><Users className="h-5 w-5" /></span>
          <div className="min-w-0">
            <p className="font-heading text-sm font-extrabold">صاحبك في المذاكرة</p>
            <p className="truncate text-[11px] text-muted-foreground">اختار صاحبك، اتفقوا على هدف يومي، وخدوا مكافآت على الاستريك</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground">
          افتح Study Buddy <ArrowLeft className="h-3.5 w-3.5" />
        </span>
      </Link>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Flame className="h-3.5 w-3.5 text-amber-400" /> دروس أكملتها هذا الأسبوع</p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold">{weekCompleted}</p>
        </div>
        <Link to="/portal/wallet" className="rounded-2xl border border-border bg-card/60 p-4 transition hover:border-primary/40">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Wallet className="h-3.5 w-3.5 text-accent" /> رصيد المحفظة</p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold text-accent">{money(wallet.balance_piastres)}</p>
        </Link>
        <Link to="/portal/my-courses" className="rounded-2xl border border-border bg-card/60 p-4 transition hover:border-primary/40">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><BookOpen className="h-3.5 w-3.5 text-primary" /> كورساتي</p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold">{data.courses.length}</p>
        </Link>
        <Link to="/portal/points" className="rounded-2xl border border-border bg-card/60 p-4 transition hover:border-primary/40">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Star className="h-3.5 w-3.5 text-primary" /> نقاطي</p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold text-primary" dir="ltr">{points_enabled ? points : "—"}</p>
        </Link>
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card/60 p-4">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Flame className="h-3.5 w-3.5 text-amber-400" /> استريك</p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold" dir="ltr">{streak_days} <span className="text-xs font-bold text-muted-foreground">يوم</span></p>
          <div className="absolute -bottom-3 -left-3">
            <Sticker src={STICKERS.clock} size="h-14 w-14" rotate={-8} float={false} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { to: "/portal/my-courses", label: "دروسي", icon: BookOpen },
          { to: "/portal/exams", label: "الامتحانات", icon: Trophy },
          { to: "/portal/store", label: "المتجر", icon: ShoppingBag },
          { to: "/portal/play", label: "ZAD PLAY", icon: Gamepad2 },
        ].map((action) => (
          <Link
            key={action.to}
            to={action.to}
            className="group flex items-center gap-2.5 rounded-2xl border border-border bg-card/60 p-3 transition hover:border-primary/50 hover:bg-primary/5"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition group-hover:scale-110">
              <action.icon className="h-4 w-4" />
            </span>
            <span className="truncate text-[11px] font-bold">{action.label}</span>
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-3 overflow-x-auto rounded-2xl border border-border bg-card/40 px-4 py-3">
        <p className="shrink-0 text-[11px] font-bold text-muted-foreground">جرعة تحفيز</p>
        {MOTIVATION.map((s, i) => (
          <Sticker key={s} src={s} size="h-12 w-12" rotate={i % 2 ? 6 : -6} float={false} />
        ))}
      </div>

      {notifications?.length > 0 && (
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-2 font-heading text-base font-bold">
              <Bell className="h-4 w-4 text-primary" /> إشعاراتك
              {unread_count > 0 && <span className="rounded-full bg-destructive px-1.5 py-0.5 text-[10px] font-bold text-destructive-foreground" dir="ltr">{unread_count}</span>}
            </p>
            <Link to="/portal/notifications" className="text-[11px] font-bold text-primary">كل الإشعارات</Link>
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="rounded-xl border border-border bg-background/50 p-3">
                <p className="text-xs font-bold">{n.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{n.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {latestCredit && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3">
          <p className="text-xs font-bold text-emerald-400">
            تم شحن رصيد إلى محفظتك بنجاح — {money(latestCredit.amount_piastres)}
          </p>
          <Link to="/portal/wallet" className="text-[11px] font-bold text-emerald-400 underline">كشف المحفظة</Link>
        </div>
      )}

      {nextLesson ? (
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
          <p className="text-xs font-bold text-primary">تابع من حيث توقفت</p>
          <p className="mt-1.5 font-heading text-lg font-bold">{nextLesson.title}</p>
          <Link
            to={`/portal/lesson/${nextLesson.id}`}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground"
          >
            <PlayCircle className="h-4 w-4" /> متابعة التعلم
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-5 text-center">
          <p className="text-sm font-bold">لا يوجد درس قادم</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {totalLessons === 0 ? "اشترك في كورس للبدء." : "أكملت كل الدروس المتاحة — أحسنت!"}
          </p>
          <Link to="/portal/courses" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">
            تصفح الكورسات <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {announcements.length > 0 && (
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="mb-3 inline-flex items-center gap-2 font-heading text-base font-bold"><Megaphone className="h-4 w-4 text-accent" /> إعلانات</p>
          <div className="space-y-2">
            {announcements.map((a) => (
              <div key={a.id} className="rounded-xl border border-border bg-background/50 p-3">
                <p className="text-xs font-bold">{a.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{a.body}</p>
                <p className="mt-1.5 text-[10px] text-muted-foreground">{fmtDateTime(a.published_at || a.created_date)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}