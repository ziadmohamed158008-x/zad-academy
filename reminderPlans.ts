// تذكيرات تلقائية للطلاب وأولياء الأمور: امتحان / واجب / درس — المدير بيحدد الميعاد والنص
import { rows, ok, fail, audit } from "./zad.ts";

export const REMINDER_KINDS = ["exam", "homework", "lesson"];

const KIND_LABEL: any = { exam: "امتحان", homework: "واجب", lesson: "درس" };

const DEFAULTS: any = {
  exam: {
    title: "امتحان مستنيك 📝",
    body: "{name}، امتحان «{item}» متاح على المنصة — ادخل حلّه وانت مركز.",
    link: "/portal/exams",
    send_time: "17:00",
  },
  homework: {
    title: "واجب مستنيك 📋",
    body: "{name}، واجب «{item}» لسه ما اتسلّمش — سلّمه قبل الحصة الجاية.",
    link: "/portal/homework",
    send_time: "18:00",
  },
  lesson: {
    title: "درس مستنيك 📚",
    body: "{name}، فاضل درس في كورسك — ١٠ دقايق مذاكرة النهاردة أحسن من ساعة بكرة.",
    link: "/portal/my-courses",
    send_time: "19:00",
  },
};

const clean = (value: any, max = 400) => String(value ?? "").trim().slice(0, max);

function normalizeTime(value: any) {
  const text = clean(value, 5);
  const match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return "";
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return "";
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

// الوقت الحالي بتوقيت القاهرة — الإرسال مربوط بساعة مصر
function cairoNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value || "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}

const fill = (text: any, name: string, item: string) =>
  String(text || "").replaceAll("{name}", name).replaceAll("{item}", item);

async function ensurePlans(db: any) {
  const existing = rows(await db.entities.ReminderPlan.filter({}, { limit: 20 }));
  const byKind = new Map(existing.map((plan: any) => [plan.kind, plan]));
  const out: any[] = [];
  for (const kind of REMINDER_KINDS) {
    const found = byKind.get(kind);
    if (found) {
      out.push(found);
      continue;
    }
    const created = await db.entities.ReminderPlan.create({
      kind,
      enabled: true,
      send_time: DEFAULTS[kind].send_time,
      title: DEFAULTS[kind].title,
      body: DEFAULTS[kind].body,
      link: DEFAULTS[kind].link,
      last_sent_date: "",
      note: "",
    }).catch(() => null);
    if (created) out.push(created);
  }
  return out;
}

// بيرجّع دالة بتطلع اسم الحاجة المستنية لكل طالب (امتحان/واجب) — استعلامات مرة واحدة للجميع
async function itemFinder(db: any, kind: string) {
  if (kind === "lesson") return () => "";

  if (kind === "exam") {
    const [exams, attempts] = await Promise.all([
      db.entities.Exam.filter({ status: "published" }, { sort: "-created_date", limit: 300 }),
      db.entities.ExamAttempt.filter({}, { limit: 1000 }),
    ]);
    const done = new Set(rows(attempts).map((attempt: any) => `${attempt.student_id}|${attempt.exam_id}`));
    const byGrade = new Map<string, any[]>();
    for (const exam of rows(exams)) {
      const key = String(exam.grade || "");
      if (!byGrade.has(key)) byGrade.set(key, []);
      byGrade.get(key)!.push(exam);
    }
    return (student: any) => {
      const list = byGrade.get(String(student.grade || "")) || [];
      return list.find((exam: any) => !done.has(`${student.id}|${exam.id}`))?.title || "";
    };
  }

  const [lessons, enrollments, submissions] = await Promise.all([
    db.entities.Lesson.filter({ status: "published", kind: "homework" }, { limit: 400 }),
    db.entities.Enrollment.filter({ status: "active" }, { limit: 1000 }),
    db.entities.HomeworkSubmission.filter({}, { limit: 1000 }),
  ]);
  const courses = new Map<string, Set<string>>();
  for (const enrollment of rows(enrollments)) {
    if (!courses.has(enrollment.student_id)) courses.set(enrollment.student_id, new Set());
    courses.get(enrollment.student_id)!.add(enrollment.course_id);
  }
  const submitted = new Set(rows(submissions).map((item: any) => `${item.student_id}|${item.lesson_id}`));
  const homework = rows(lessons);
  return (student: any) => {
    const mine = courses.get(student.id);
    if (!mine) return "";
    return homework.find((lesson: any) => mine.has(lesson.course_id) && !submitted.has(`${student.id}|${lesson.id}`))?.title || "";
  };
}

async function sendPlan(db: any, plan: any) {
  const students = rows(await db.entities.Student.filter({ status: "active" }, { limit: 500 }));
  if (!students.length) return 0;
  const fallback = DEFAULTS[plan.kind] || DEFAULTS.lesson;
  const findItem = await itemFinder(db, plan.kind);
  const payload: any[] = [];
  for (const student of students) {
    const item = findItem(student);
    // مفيش حاجة مستنية الطالب ده — مفيش داعي نزعجه
    if (plan.kind !== "lesson" && !item) continue;
    const name = String(student.full_name || "").split(" ")[0] || "يا بطل";
    const title = fill(plan.title || fallback.title, name, item);
    const body = fill(plan.body || fallback.body, name, item);
    if (!title || !body) continue;
    payload.push({
      student_id: student.id,
      kind: "reminder",
      tag: plan.kind,
      title,
      body,
      link: plan.link || fallback.link,
      read: false,
    });
  }
  if (!payload.length) return 0;
  await db.entities.Notification.bulkCreate(payload);
  return payload.length;
}

// بيتنادى مع أي طلب من البوابة — بيتشغّل مرة كل دقيقة بالكتير، وبيرسل مرة واحدة في اليوم لكل نوع
const RUN_GUARD = { at: 0 };

export async function runDueReminders(db: any) {
  if (Date.now() - RUN_GUARD.at < 60000) return null;
  RUN_GUARD.at = Date.now();
  const plans = await ensurePlans(db);
  const now = cairoNow();
  for (const plan of plans) {
    if (plan.enabled === false) continue;
    if (String(plan.last_sent_date || "") === now.date) continue;
    if (now.time < normalizeTime(plan.send_time) || !normalizeTime(plan.send_time)) continue;
    const count = await sendPlan(db, plan).catch(() => 0);
    await db.entities.ReminderPlan.update(plan.id, {
      last_sent_date: now.date,
      last_sent_at: new Date().toISOString(),
      last_count: count,
    }).catch(() => null);
  }
  return null;
}

export async function handleReminderPlans({ db, action, p, guard, actor }: any) {
  if (!String(action || "").startsWith("reminders.")) return null;
  const denied = guard("announcements");
  if (denied) return denied;

  if (action === "reminders.get") {
    const plans = await ensurePlans(db);
    return ok({
      plans: plans.map((plan: any) => ({ ...plan, label: KIND_LABEL[plan.kind] || plan.kind })),
      now: cairoNow(),
    });
  }

  if (action === "reminders.save") {
    const kind = String(p.kind || "");
    if (!REMINDER_KINDS.includes(kind)) return fail("نوع التذكير غير معروف");
    const plans = await ensurePlans(db);
    const plan = plans.find((item: any) => item.kind === kind);
    if (!plan) return fail("التذكير غير موجود");
    const data: any = {
      enabled: p.enabled !== false,
      send_time: normalizeTime(p.send_time) || plan.send_time || DEFAULTS[kind].send_time,
      title: clean(p.title, 90) || DEFAULTS[kind].title,
      body: clean(p.body, 400) || DEFAULTS[kind].body,
      link: clean(p.link, 120) || DEFAULTS[kind].link,
    };
    const saved = await db.entities.ReminderPlan.update(plan.id, data);
    await audit(db, actor, "reminder_plan_saved", "ReminderPlan", plan.id, { kind, ...data });
    return ok({ plan: saved });
  }

  if (action === "reminders.send_now") {
    const kind = String(p.kind || "");
    if (!REMINDER_KINDS.includes(kind)) return fail("نوع التذكير غير معروف");
    const plans = await ensurePlans(db);
    const plan = plans.find((item: any) => item.kind === kind);
    if (!plan) return fail("التذكير غير موجود");
    const count = await sendPlan(db, plan);
    const now = cairoNow();
    await db.entities.ReminderPlan.update(plan.id, {
      last_sent_date: now.date,
      last_sent_at: new Date().toISOString(),
      last_count: count,
    }).catch(() => null);
    await audit(db, actor, "reminder_sent", "ReminderPlan", plan.id, { kind, count });
    return ok({ sent: count });
  }

  return null;
}