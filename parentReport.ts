// تقرير ولي الأمر: المشاهدة، الواجبات، الامتحانات، الحضور، المحفظة، والتقارير الدورية
import { rows } from "./zad.ts";

const DAY = 86400000;
const ts = (value) => new Date(value || 0).getTime();

export async function buildParentReport({ db, student, summary, lessons = [], courses = [] }) {
  const progress = summary.progress || [];
  const lessonMap = new Map(lessons.map((l) => [l.id, l]));
  const courseMap = new Map(courses.map((c) => [c.id, c]));

  const watch = progress
    .map((row) => {
      const lesson = lessonMap.get(row.lesson_id) || {};
      const required = Number(lesson.required_seconds || 0);
      const watched = Number(row.watched_seconds || 0);
      const percent = required > 0 ? Math.min(100, Math.round((watched / required) * 100)) : row.completed ? 100 : 0;
      return {
        id: row.id,
        lesson_title: lesson.title || "درس",
        course_title: courseMap.get(row.course_id || lesson.course_id)?.title || "",
        percent,
        watched_seconds: watched,
        required_seconds: required,
        completed: !!row.completed,
        last_seen: row.last_seen || "",
      };
    })
    .sort((a, b) => ts(b.last_seen) - ts(a.last_seen));

  const avgPercent = watch.length ? Math.round(watch.reduce((s, w) => s + w.percent, 0) / watch.length) : 0;
  const totalSeconds = watch.reduce((s, w) => s + w.watched_seconds, 0);
  const today = new Date().toISOString().slice(0, 10);

  const homework = rows(await db.entities.HomeworkSubmission.filter({ student_id: student.id }, { sort: "-created_date", limit: 40 }));
  const attempts = summary.attempts || [];
  const attendance = summary.attendance || [];
  const transactions = rows(await db.entities.WalletTransaction.filter({ student_id: student.id }, { sort: "-created_date", limit: 25 }));
  const points = rows(
    await db.entities.PointEntry.filter(
      { student_id: student.id, created_date: { $gte: new Date(Date.now() - 31 * DAY).toISOString() } },
      { sort: "-created_date", limit: 300 },
    ),
  );

  const completedIds = new Set(progress.filter((x) => x.completed).map((x) => x.lesson_id));
  const enrolledIds = new Set((summary.courses || []).map((c) => c.id));
  const lateLessons = lessons
    .filter((l) => enrolledIds.has(l.course_id) && !completedIds.has(l.id))
    .sort((a, b) => Number(a.order || 0) - Number(b.order || 0))
    .slice(0, 10)
    .map((l) => ({ id: l.id, title: l.title, course_title: courseMap.get(l.course_id)?.title || "" }));

  const windowStat = (fromDays, toDays) => {
    const from = Date.now() - fromDays * DAY;
    const to = Date.now() - toDays * DAY;
    const within = (value) => ts(value) > from && ts(value) <= to;
    const examRows = attempts.filter((a) => within(a.created_date));
    const rated = examRows.filter((a) => Number(a.max_score || 0) > 0);
    return {
      days: fromDays - toDays,
      lessonsDone: progress.filter((x) => x.completed && within(x.completed_date)).length,
      xp: points.filter((e) => e.kind !== "redeem" && within(e.created_date)).reduce((s, e) => s + Number(e.amount || 0), 0),
      exams: examRows.length,
      avgExam: rated.length ? Math.round(rated.reduce((s, a) => s + (Number(a.score || 0) / Number(a.max_score)) * 100, 0) / rated.length) : null,
      present: attendance.filter((a) => within(a.session_date) && a.status !== "absent").length,
      absent: attendance.filter((a) => within(a.session_date) && a.status === "absent").length,
      tasks: homework.filter((h) => within(h.created_date)).length,
      watchMinutes: Math.round(watch.filter((w) => within(w.last_seen)).reduce((s, w) => s + w.watched_seconds, 0) / 60),
      paid: transactions.filter((t) => within(t.created_date) && t.direction === "credit").reduce((s, t) => s + Number(t.amount_piastres || 0), 0),
      centerExams: attendance.filter(() => false).length,
    };
  };

  const stat = (days) => {
    const since = Date.now() - days * DAY;
    const examRows = attempts.filter((a) => ts(a.created_date) > since);
    const rated = examRows.filter((a) => Number(a.max_score || 0) > 0);
    return {
      days,
      lessonsDone: progress.filter((x) => x.completed && ts(x.completed_date) > since).length,
      xp: points.filter((e) => e.kind !== "redeem" && ts(e.created_date) > since).reduce((s, e) => s + Number(e.amount || 0), 0),
      exams: examRows.length,
      avgExam: rated.length ? Math.round(rated.reduce((s, a) => s + (Number(a.score || 0) / Number(a.max_score)) * 100, 0) / rated.length) : null,
      present: attendance.filter((a) => ts(a.session_date) > since && a.status !== "absent").length,
      absent: attendance.filter((a) => ts(a.session_date) > since && a.status === "absent").length,
      tasks: homework.filter((h) => ts(h.created_date) > since).length,
      watchMinutes: Math.round(watch.filter((w) => ts(w.last_seen) > since).reduce((s, w) => s + w.watched_seconds, 0) / 60),
    };
  };

  const alerts = [];
  homework
    .filter((h) => ts(h.created_date) > Date.now() - 7 * DAY)
    .forEach((h) =>
      alerts.push({
        id: `hw-${h.id}`,
        tone: "blue",
        title: "تسليم واجب",
        body: h.lesson_title ? `تم تسليم واجب «${h.lesson_title}»` : "تم تسليم واجب جديد",
        date: h.created_date,
      }),
    );
  attempts
    .filter((a) => !a.needs_grading && ts(a.created_date) > Date.now() - 10 * DAY)
    .forEach((a) =>
      alerts.push({
        id: `ex-${a.id}`,
        tone: Number(a.max_score || 0) && Number(a.score || 0) / Number(a.max_score) >= 0.5 ? "green" : "amber",
        title: "نتيجة امتحان",
        body: `${a.exam_title || "امتحان"} — ${a.score} من ${a.max_score}`,
        date: a.created_date,
      }),
    );
  transactions
    .filter((t) => ts(t.created_date) > Date.now() - 10 * DAY)
    .forEach((t) =>
      alerts.push({
        id: `tx-${t.id}`,
        tone: t.direction === "credit" ? "green" : "amber",
        title: t.direction === "credit" ? "إيداع في المحفظة" : "خصم من المحفظة",
        body: `${t.reason || "حركة محفظة"} — ${(Number(t.amount_piastres || 0) / 100).toFixed(2)} جنيه`,
        date: t.created_date,
      }),
    );
  attendance
    .filter((a) => a.status === "absent" && ts(a.session_date) > Date.now() - 14 * DAY)
    .forEach((a) =>
      alerts.push({
        id: `at-${a.id}`,
        tone: "red",
        title: "غياب",
        body: `غياب في «${a.session_label || "حصة"}»`,
        date: a.session_date,
      }),
    );
  lessons
    .filter((l) => enrolledIds.has(l.course_id) && l.kind === "homework" && ts(l.created_date) > Date.now() - 7 * DAY)
    .forEach((l) =>
      alerts.push({
        id: `nl-${l.id}`,
        tone: "violet",
        title: "واجب جديد",
        body: `تمت إضافة «${l.title}»`,
        date: l.created_date,
      }),
    );
  const [centerResultsRaw, centerExamRows, centerHomeworkRecords] = await Promise.all([
    db.entities.CenterExamResult.filter({ student_id: student.id }, { sort: "-created_date", limit: 20 }),
    db.entities.CenterExam.filter({}, { limit: 200 }),
    db.entities.CenterHomeworkRecord.filter({ student_id: student.id }, { sort: "-recorded_at", limit: 20 }),
  ]);
  const centerResults = rows(centerResultsRaw);
  const centerHomeworkList = rows(centerHomeworkRecords);
  const centerExamMap = new Map(rows(centerExamRows).map((e) => [e.id, e]));
  const centerHomework = student.group_id
    ? rows(await db.entities.CenterHomework.filter({ group_id: student.group_id, status: "open" }, { sort: "-created_date", limit: 5 }))
    : [];
  centerHomework
    .filter((h) => ts(h.created_date) > Date.now() - 10 * DAY)
    .forEach((h) =>
      alerts.push({
        id: `ch-${h.id}`,
        tone: "violet",
        title: "واجب سنتر جديد",
        body: h.title,
        date: h.created_date,
      }),
    );

  // تنبيهات المستوى والغياب
  const recentRated = attempts.filter(
    (a) => !a.needs_grading && Number(a.max_score || 0) > 0 && ts(a.created_date) > Date.now() - 10 * DAY,
  );
  const recentAvg = recentRated.length
    ? Math.round(recentRated.reduce((s, a) => s + (Number(a.score || 0) / Number(a.max_score)) * 100, 0) / recentRated.length)
    : null;
  if (recentAvg !== null && recentAvg < 50) {
    alerts.push({
      id: "low-perf",
      tone: "red",
      title: "انخفاض في المستوى",
      body: `متوسط درجات الامتحانات آخر ١٠ أيام ${recentAvg}% — محتاج متابعة`,
      date: new Date().toISOString(),
    });
  }
  const absentWeek = attendance.filter((a) => a.status === "absent" && ts(a.session_date) > Date.now() - 7 * DAY).length;
  if (absentWeek >= 2) {
    alerts.push({
      id: "absent-many",
      tone: "red",
      title: "تكرار الغياب",
      body: `غياب ${absentWeek} حصص خلال آخر أسبوع`,
      date: new Date().toISOString(),
    });
  }

  const todayAttendance = attendance.filter((a) => String(a.session_date || "").slice(0, 10) === today);
  const todayPayments = transactions.filter((t) => String(t.created_date || "").slice(0, 10) === today);
  const todayCenterExams = centerResults.filter((r) => String(r.created_date || "").slice(0, 10) === today);
  const todayOnlineExams = attempts.filter((a) => String(a.submitted_at || a.created_date || "").slice(0, 10) === today);
  const todayHomework = homework.filter((h) => String(h.created_date || "").slice(0, 10) === today);

  const attendanceStats = {
    present: attendance.filter((a) => a.status === "present").length,
    late: attendance.filter((a) => a.status === "late").length,
    absent: attendance.filter((a) => a.status === "absent").length,
    rate: attendance.length
      ? Math.round((attendance.filter((a) => a.status !== "absent").length / attendance.length) * 100)
      : 0,
  };

  return {
    student: {
      id: student.id,
      full_name: student.full_name,
      code: student.code,
      grade: student.grade,
      group: student.group || "",
      status: student.status,
    },
    summary: {
      percent: summary.percent,
      completedLessons: summary.completedLessons,
      totalLessons: summary.totalLessons,
      weekPercent: summary.weekPercent,
      balance_piastres: summary.wallet?.balance_piastres || 0,
      points: Number(student.points || 0),
      streak_days: Number(student.streak_days || 0),
    },
    courses: summary.courses || [],
    watch: { avg_percent: avgPercent, total_hours: Math.round((totalSeconds / 3600) * 10) / 10, items: watch.slice(0, 15) },
    homework: homework.map((h) => ({
      id: h.id,
      lesson_title: h.lesson_title || h.session_title || "واجب",
      status: h.status,
      score: h.score,
      feedback: h.feedback || "",
      file_url: h.file_url || "",
      date: h.created_date,
    })),
    exams: [
      ...attempts.slice(0, 20).map((a) => ({
        id: a.id,
        exam_title: a.exam_title || "امتحان",
        score: a.score,
        max_score: a.max_score,
        needs_grading: !!a.needs_grading,
        date: a.created_date,
        source: "online",
      })),
      ...centerResults.slice(0, 20).map((r) => ({
        id: r.id,
        exam_title: centerExamMap.get(r.exam_id)?.title || "امتحان سنتر",
        score: r.score,
        max_score: r.max_score,
        needs_grading: false,
        date: r.created_date,
        source: "center",
      })),
    ].sort((a, b) => ts(b.date) - ts(a.date)),
    center_homework: centerHomeworkList.map((r) => ({
      id: r.id,
      homework_title: r.homework_title || "واجب سنتر",
      solved: !!r.solved,
      note: r.note || "",
      date: r.recorded_at || r.created_date,
    })),
    daily: {
      date: today,
      attendance: todayAttendance,
      online_exams: todayOnlineExams,
      center_exams: todayCenterExams.map((r) => ({
        id: r.id,
        exam_title: centerExamMap.get(r.exam_id)?.title || "امتحان سنتر",
        score: r.score,
        max_score: r.max_score,
      })),
      homework: todayHomework.map((h) => ({ id: h.id, title: h.lesson_title || "واجب", status: h.status })),
      payments: todayPayments,
    },
    weekly_compare: { current: windowStat(7, 0), previous: windowStat(14, 7) },
    attendance: attendance.slice(0, 20),
    attendance_stats: attendanceStats,
    wallet: { balance_piastres: summary.wallet?.balance_piastres || 0, transactions: transactions },
    time_spent: {
      total_seconds: Number(student.time_spent_seconds || 0),
      total_hours: Math.round((Number(student.time_spent_seconds || 0) / 3600) * 10) / 10,
      today_seconds: String(student.time_today_date || "") === today ? Number(student.time_today_seconds || 0) : 0,
      today_minutes: Math.round((String(student.time_today_date || "") === today ? Number(student.time_today_seconds || 0) : 0) / 60),
      last_activity: student.last_activity_date || student.last_login || "",
    },
    learning: {
      total_hours: Math.round((totalSeconds / 3600) * 10) / 10,
      today_minutes: Math.round(
        watch.filter((w) => String(w.last_seen).slice(0, 10) === today).reduce((s, w) => s + w.watched_seconds, 0) / 60,
      ),
    },
    late_lessons: lateLessons,
    reports: { daily: stat(1), weekly: stat(7), monthly: stat(30) },
    alerts: alerts.sort((a, b) => ts(b.date) - ts(a.date)).slice(0, 10),
  };
}