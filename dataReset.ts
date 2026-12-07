// مسح البيانات من لوحة الإدارة: كل قسم له قائمة بيانات محددة، والتأكيد بكلمة «احذف»
import { rows, ok, fail, audit } from "./zad.ts";

const STUDENT_SCOPE = [
  ["Attendance", {}],
  ["WalletTransaction", {}],
  ["Wallet", {}],
  ["LessonProgress", {}],
  ["ExamAttempt", {}],
  ["HomeworkSubmission", {}],
  ["PointEntry", {}],
  ["RewardRedemption", {}],
  ["StudentQuestion", {}],
  ["LessonAccess", {}],
  ["SuppAccess", {}],
  ["StudentDevice", {}],
  ["CenterHomeworkRecord", {}],
  ["CenterExamResult", {}],
  ["StudentGrant", {}],
  ["Enrollment", {}],
  ["Notification", {}],
  ["AiMessage", {}],
  ["PortalSession", { subject_type: "student" }],
  ["Student", {}],
];

const COURSES_SCOPE = [
  ["LessonBoard", {}],
  ["LessonAccess", {}],
  ["LessonProgress", {}],
  ["HomeworkSubmission", {}],
  ["Lesson", {}],
  ["Unit", {}],
  ["Enrollment", {}],
  ["Course", {}],
];

const EXAMS_SCOPE = [
  ["ExamAttempt", {}],
  ["Question", {}],
  ["Exam", {}],
  ["CenterExamResult", {}],
  ["CenterExam", {}],
];

const ATTENDANCE_SCOPE = [
  ["Attendance", {}],
  ["CenterSession", {}],
];

const WALLET_SCOPE = [
  ["WalletTransaction", {}],
  ["Wallet", {}],
  ["RechargeCode", {}],
];

const POINTS_SCOPE = [
  ["PointEntry", {}],
  ["RewardRedemption", {}],
  ["Reward", {}],
];

const HOMEWORK_SCOPE = [
  ["HomeworkSubmission", {}],
  ["CenterHomeworkRecord", {}],
  ["CenterHomework", {}],
];

const SUPP_SCOPE = [
  ["SuppAccess", {}],
  ["SupplementaryLesson", {}],
];

const CONTENT_SCOPE = [
  ["Schedule", {}],
  ["OnlineLesson", {}],
  ["OnlineUnlock", {}],
  ["LiveSession", {}],
  ["LiveUnlock", {}],
  ["CurriculumTopic", {}],
  ["PageLink", {}],
];

const COMMUNICATION_SCOPE = [
  ["Notification", {}],
  ["Announcement", {}],
  ["AiMessage", {}],
];

export const DATA_SCOPES = {
  students: { label: "الطلاب وكل سجلاتهم", hint: "الطلاب، المحافظ، الحضور، الدرجات، النقاط، الأجهزة، الإشعارات", entities: STUDENT_SCOPE },
  courses: { label: "الكورسات والدروس", hint: "الكورسات، الوحدات، الدروس، السبورات، التسجيلات والتقدم", entities: COURSES_SCOPE },
  exams: { label: "الامتحانات والأسئلة والحلول", hint: "الامتحانات، الأسئلة، المحاولات، امتحانات ودرجات السنتر", entities: EXAMS_SCOPE },
  attendance: { label: "الحضور والحصص", hint: "سجلات الحضور وكل الحصص المجدولة", entities: ATTENDANCE_SCOPE },
  wallet: { label: "المحافظ وأكواد الشحن", hint: "أرصدة المحافظ والحركات وأكواد الشحن", entities: WALLET_SCOPE },
  points: { label: "النقاط والمكافآت", hint: "حركات النقاط والمكافآت وطلبات الاستبدال", entities: POINTS_SCOPE },
  homework: { label: "الواجبات (فيديو وسنتر)", hint: "تسليمات واجبات الفيديو وواجبات السنتر", entities: HOMEWORK_SCOPE },
  supplementary: { label: "الدروس التكميلية", hint: "الدروس التكميلية ومَن فُتحت له", entities: SUPP_SCOPE },
  content: { label: "المواعيد والدروس الأونلاين", hint: "المواعيد وجروبات الواتساب والدروس الأونلاين", entities: CONTENT_SCOPE },
  communication: { label: "الإشعارات والإعلانات", hint: "إشعارات الطلاب والإعلانات ومحادثات المساعد", entities: COMMUNICATION_SCOPE },
  audit: { label: "سجل التدقيق والأنشطة", hint: "سجلات أفعال الطلاب والإدارة", entities: [["AuditLog", {}]] },
};

function unionScopes() {
  const map = new Map();
  Object.values(DATA_SCOPES).forEach((scope) => {
    scope.entities.forEach(([entity, filter]) => {
      map.set(entity, [entity, filter]);
    });
  });
  return [...map.values()];
}

DATA_SCOPES.all = {
  label: "مسح كل البيانات",
  hint: "كل ما سبق مرة واحدة — بدون حسابات الإدارة أو الإعدادات",
  entities: unionScopes(),
};

export async function handleDataReset({ db, action, p, isAdmin, actor }) {
  if (!String(action || "").startsWith("data.")) return null;
  if (!isAdmin) return fail("مسح البيانات متاح للمدير فقط");

  if (action === "data.scopes") {
    const items = [];
    for (const [key, scope] of Object.entries(DATA_SCOPES)) {
      let records = 0;
      for (const [entity, filter] of scope.entities) {
        try {
          records += await db.entities[entity].count(filter);
        } catch {
          // تجاهل أي جدول غير متاح
        }
      }
      items.push({ key, label: scope.label, hint: scope.hint, records });
    }
    return ok({ items });
  }

  if (action === "data.clear") {
    const scope = DATA_SCOPES[p.scope];
    if (!scope) return fail("قسم غير معروف");
    if (String(p.confirm || "").trim() !== "احذف") return fail("اكتب «احذف» للتأكيد");
    const deleted = {};
    for (const [entity, filter] of scope.entities) {
      let removed = 0;
      for (let round = 0; round < 60; round++) {
        const page = await db.entities[entity].filter(filter, { limit: 400 });
        const ids = rows(page).map((record) => record.id);
        if (!ids.length) break;
        await db.entities[entity].deleteMany({ id: { $in: ids } });
        removed += ids.length;
        if (!page?.has_more) break;
      }
      deleted[entity] = removed;
    }
    await audit(db, actor, "data_cleared", "Settings", "", { scope: p.scope, deleted });
    return ok({ deleted });
  }

  return fail("إجراء غير معروف");
}