// المواعيد · الدروس الأونلاين · أجهزة الدخول
import { rows, ok, fail, audit, notify, studentAudience, notifyMany, randomChars } from "./zad.ts";
import { codedLessonIds } from "./onlineCodes.ts";

export const DEVICE_LIMIT = 3;
const clean = (v, max = 300) => String(v || "").trim().slice(0, max);
// كود الحصة: ٦ حروف/أرقام سهلة القراءة
const newCode = () => randomChars(6).toUpperCase();

export async function resetStudentDevices(db, student, actorName = "الإدارة") {
  const devices = rows(await db.entities.StudentDevice.filter({ student_id: student.id }, { limit: 200 }));
  for (const device of devices) await db.entities.StudentDevice.delete(device.id);
  await db.entities.Student.update(student.id, { status: "active" });
  await audit(db, { type: "staff", id: "system", name: actorName }, "devices_reset", "Student", student.id, { count: devices.length });
  await notify(
    db, student.id, "success", "تم تفعيل حسابك",
    "تم تفعيل حسابك من جديد، والأجهزة القديمة اتشالت. سجّل دخول من الأجهزة اللي تحبها (٣ أجهزة كحد أقصى).",
    "/portal/devices",
  );
  return devices.length;
}

export async function handleCatalogAdmin({ db, action, p, isAdmin, guard, actor, account }) {
  /* ------------------------------ المواعيد ------------------------------ */
  if (action === "schedules.list") {
    if (guard("courses")) return guard("courses");
    return ok({ items: rows(await db.entities.Schedule.filter({}, { sort: "order", limit: 200 })) });
  }

  if (action === "schedules.save") {
    if (guard("courses")) return guard("courses");
    if (!clean(p.title)) return fail("اكتب عنوان الميعاد");
    const data = {
      title: clean(p.title, 160),
      grade: clean(p.grade, 80),
      image_url: p.image_url || "",
      note: clean(p.note, 800),
      order: Number(p.order || 0),
      status: p.status === "draft" ? "draft" : "published",
    };
    const saved = p.id
      ? await db.entities.Schedule.update(p.id, data)
      : await db.entities.Schedule.create(data);
    await audit(db, actor, p.id ? "schedule_updated" : "schedule_created", "Schedule", saved.id, { title: data.title });
    // إشعار تلقائي للطلاب مع أي إضافة أو تحديث في جدول المواعيد
    let notified = 0;
    if (data.status === "published") {
      const audience = await studentAudience(db, data.grade, "");
      notified = await notifyMany(
        db, audience, "info", "تحديث في جدول المواعيد",
        `${data.title}${data.grade ? ` — ${data.grade}` : ""}. شوف المواعيد من صفحة «مواعيدنا».`,
        "/schedules",
      );
    }
    return ok({ item: saved, notified });
  }

  if (action === "schedules.delete") {
    if (guard("courses")) return guard("courses");
    await db.entities.Schedule.delete(p.id);
    await audit(db, actor, "schedule_deleted", "Schedule", p.id, {});
    return ok({ deleted: true });
  }

  /* ------------------------------ دروس أونلاين ------------------------------ */
  if (action === "online.list") {
    if (guard("courses")) return guard("courses");
    return ok({ items: rows(await db.entities.OnlineLesson.filter({}, { sort: "order", limit: 200 })) });
  }

  if (action === "online.save") {
    if (guard("courses")) return guard("courses");
    if (!clean(p.title)) return fail("اكتب عنوان الدرس");
    const data = {
      title: clean(p.title, 160),
      grade: clean(p.grade, 80),
      description: clean(p.description, 800),
      video_url: clean(p.video_url, 500),
      cover_url: p.cover_url || "",
      attachment_url: p.attachment_url || "",
      attachment_name: clean(p.attachment_name, 160),
      required_watch_percent: Math.min(100, Math.max(1, Math.round(Number(p.required_watch_percent || 80)))),
      duration_minutes: Math.max(0, Math.round(Number(p.duration_minutes || 0))),
      watermark: p.watermark !== false,
      order: Number(p.order || 0),
      status: p.status === "draft" ? "draft" : "published",
    };
    const saved = p.id
      ? await db.entities.OnlineLesson.update(p.id, data)
      : await db.entities.OnlineLesson.create(data);
    await audit(db, actor, p.id ? "online_lesson_updated" : "online_lesson_created", "OnlineLesson", saved.id, { title: data.title });
    return ok({ item: saved });
  }

  if (action === "online.delete") {
    if (guard("courses")) return guard("courses");
    await db.entities.OnlineLesson.delete(p.id);
    await audit(db, actor, "online_lesson_deleted", "OnlineLesson", p.id, {});
    return ok({ deleted: true });
  }

  /* ------------------------------ أسئلة الطلاب ------------------------------ */
  if (action === "sq.list") {
    const query: any = {};
    if (p.status) query.status = p.status;
    const items = rows(await db.entities.StudentQuestion.filter(query, { sort: "-created_date", limit: 200 }));
    const signed = async (uri: string) => {
      if (!uri) return "";
      try {
        const res = await db.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 3600 });
        return res.signed_url;
      } catch {
        return "";
      }
    };
    const withFiles = await Promise.all(items.map(async (q) => ({
      ...q,
      attachment_url: await signed(q.attachment_uri),
      audio_url: await signed(q.audio_uri),
      answer_audio_url: await signed(q.answer_audio_uri),
    })));
    return ok({ items: withFiles });
  }

  if (action === "sq.answer") {
    const answerText = String(p.answer || "").trim();
    const answerAudio = String(p.answer_audio_uri || "");
    if (!p.id || (!answerText && !answerAudio)) return fail("اكتب الرد أو سجّله صوتيًا");
    const question = await db.entities.StudentQuestion.get(p.id);
    if (!question) return fail("السؤال غير موجود");
    const updated = await db.entities.StudentQuestion.update(p.id, {
      answer: answerText,
      answer_audio_uri: answerAudio,
      answer_audio_name: String(p.answer_audio_name || "").slice(0, 120),
      status: "answered",
      answered_by: account.full_name || account.email,
      answered_at: new Date().toISOString(),
    });
    await notify(
      db,
      question.student_id,
      "success",
      "رد المستر على سؤالك",
      answerText ? answerText.slice(0, 160) : "المستر بعتلك رد صوتي 🎙️",
      "/portal/questions",
    );
    return ok({ item: updated });
  }

  if (action === "sq.delete") {
    await db.entities.StudentQuestion.delete(p.id);
    return ok({ deleted: true });
  }

  /* ------------------------------ أجهزة الطالب ------------------------------ */
  if (action === "devices.list") {
    if (guard("students.view")) return guard("students.view");
    const items = rows(await db.entities.StudentDevice.filter({ student_id: p.student_id }, { sort: "-last_seen", limit: 50 }));
    return ok({ items, limit: DEVICE_LIMIT });
  }

  if (action === "devices.reset") {
    if (!isAdmin) return fail("تفعيل الحساب متاح للمدير فقط");
    const student = await db.entities.Student.get(p.student_id);
    if (!student) return fail("الطالب غير موجود");
    const count = await resetStudentDevices(db, student, account.full_name || account.email);
    await audit(db, actor, "student_activated", "Student", student.id, { devices_cleared: count });
    return ok({ activated: true, cleared: count });
  }

  return null;
}

export async function handleCatalogStudent({ db, action, p, student, isParent }) {
  if (action === "devices") {
    const items = rows(await db.entities.StudentDevice.filter({ student_id: student.id }, { sort: "-last_seen", limit: 50 }))
      .filter((d) => d.status === "active");
    return ok({ items, limit: DEVICE_LIMIT, suspended: student.status === "suspended" });
  }

  if (action === "online_lessons") {
    // الدروس اللي ليها أكواد بتتفتح من صفحة «دروس أونلاين بكود» بس
    const coded = await codedLessonIds(db);
    const items = rows(await db.entities.OnlineLesson.filter({ status: "published" }, { sort: "order", limit: 200 }))
      .filter((l) => !l.grade || l.grade === student.grade)
      .filter((l) => !coded.has(l.id));
    // نسبة مشاهدة الطالب لكل درس — بتظهر على الكارت وعلى شريط التقدم
    const watches = rows(await db.entities.LessonWatch.filter({ student_id: student.id }, { limit: 300 }));
    const byLesson = new Map(watches.map((w: any) => [w.lesson_id, w]));
    return ok({
      items: items.map((lesson) => {
        const watch: any = byLesson.get(lesson.id) || null;
        return {
          ...lesson,
          progress: {
            percent: Number(watch?.percent || 0),
            completed: !!watch?.completed,
            required_percent: Number(lesson.required_watch_percent || 80),
            watched_seconds: Number(watch?.watched_seconds || 0),
          },
        };
      }),
    });
  }

  return null;
}