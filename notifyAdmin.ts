// لوحة إشعارات الإدارة: إرسال إشعارات (كل المنصة / صف / مجموعة / طالب) + تحذير وإيقاف حساب
import { rows, ok, fail, audit, notify, platformSettings } from "./zad.ts";

const MAX_RECIPIENTS = 500;

async function recipients(db: any, p: any) {
  if (p.audience === "student") {
    if (!p.student_id) return [];
    const student = await db.entities.Student.get(p.student_id).catch(() => null);
    return student ? [student] : [];
  }
  const query: any = { status: "active" };
  if (p.audience === "grade") {
    if (!p.grade) return [];
    query.grade = p.grade;
  }
  if (p.audience === "group") {
    if (!p.group_id) return [];
    query.group_id = p.group_id;
  }
  return rows(await db.entities.Student.filter(query, { limit: MAX_RECIPIENTS }));
}

export async function handleNotifyAdmin({ db, action, p, guard, actor, isAdmin }: any) {
  if (!String(action || "").startsWith("notify.") && !String(action || "").startsWith("students.warn") && !String(action || "").startsWith("students.suspend") && action !== "students.reactivate") return null;
  const denied = guard("announcements");
  if (denied) return denied;

  if (action === "notify.audience") {
    const settings = await platformSettings(db);
    const grades = rows(await db.entities.Student.filter({ status: "active" }, { limit: 500 }))
      .reduce((map: any, s: any) => {
        const key = s.grade || "غير محدد";
        map[key] = (map[key] || 0) + 1;
        return map;
      }, {});
    const groups = rows(await db.entities.CenterGroup.filter({}, { limit: 200 })).map((g: any) => ({
      id: g.id, name: g.name || g.title || "", grade: g.grade || "",
    }));
    return ok({
      total: rows(await db.entities.Student.filter({ status: "active" }, { limit: MAX_RECIPIENTS })).length,
      grades: Object.entries(grades).map(([name, count]) => ({ name, count })),
      groups,
      settings_grades: settings?.grades || [],
      templates: [],
    });
  }

  if (action === "notify.send") {
    const title = String(p.title || "").trim();
    const body = String(p.body || "").trim();
    if (title.length < 3) return fail("اكتب عنوان الإشعار");
    const list = await recipients(db, p);
    if (!list.length) return fail("مفيش طلاب مطابقين للاختيار ده");
    const link = String(p.link || "").trim();
    const payload = list.map((s: any) => ({
      student_id: s.id,
      kind: p.kind || "info",
      title,
      body,
      link,
      read: false,
    }));
    const created = await db.entities.Notification.bulkCreate(payload);
    await audit(db, actor, "notifications_sent", "Notification", "", { count: payload.length, title, audience: p.audience || "all" });
    return ok({ sent: Array.isArray(created) ? created.length : payload.length, recipients: payload.length });
  }

  if (action === "students.warn") {
    const student = await db.entities.Student.get(p.student_id).catch(() => null);
    if (!student) return fail("الطالب غير موجود");
    const reason = String(p.reason || "").trim() || "سلوك مخالف لقواعد المنصة";
    await notify(db, student.id, "warning", "تحذير رسمي من إدارة ZAD ⚠️", reason, "/portal/notifications");
    await audit(db, actor, "student_warned", "Student", student.id, { reason, name: student.full_name });
    return ok({ warned: true });
  }

  if (action === "students.suspend") {
    if (!isAdmin) return fail("إيقاف الحسابات متاح للمدير فقط");
    const student = await db.entities.Student.get(p.student_id).catch(() => null);
    if (!student) return fail("الطالب غير موجود");
    const reason = String(p.reason || "").trim() || "محاولة غش أو مخالفة قواعد المنصة";
    await db.entities.Student.update(student.id, { status: "suspended", notes: reason });
    await db.entities.PortalSession.updateMany(
      { subject_type: "student", subject_id: student.id },
      { $set: { revoked: true } },
    );
    await notify(db, student.id, "error", "تم إيقاف حسابك", reason, "");
    await audit(db, actor, "student_suspended", "Student", student.id, { reason, name: student.full_name });
    return ok({ suspended: true });
  }

  if (action === "students.reactivate") {
    if (!isAdmin) return fail("تشغيل الحسابات متاح للمدير فقط");
    const student = await db.entities.Student.get(p.student_id).catch(() => null);
    if (!student) return fail("الطالب غير موجود");
    await db.entities.Student.update(student.id, { status: "active" });
    await notify(db, student.id, "success", "حسابك رجع شغال", "تم تفعيل حسابك تاني — التزم بالقواعد وكمّل مذاكرتك", "/portal");
    await audit(db, actor, "student_reactivated", "Student", student.id, { name: student.full_name });
    return ok({ active: true });
  }

  return null;
}