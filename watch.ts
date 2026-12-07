// متابعة مشاهدة الدروس أونلاين: نسبة مشاهدة الطالب + تقرير الإدارة
import { rows, ok, fail, notify, awardPoints, bumpStreak, platformSettings, POINT_RULES } from "./zad.ts";
import { codedLessonIds } from "./onlineCodes.ts";

const percentOf = (watched, required) => (required > 0 ? Math.min(100, Math.round((watched / required) * 100)) : 0);

// نسبة المشاهدة المطلوبة من إعدادات الدرس (افتراضي ٨٠٪)
const requiredPercentOf = (lesson) => Math.min(100, Math.max(1, Math.round(Number(lesson?.required_watch_percent || 80))));

export async function handleWatchStudent({ db, action, p, student }) {
  if (action !== "watch.start" && action !== "watch.progress") return null;
  if (!student) return fail("سجّل الدخول الأول");

  const lesson = await db.entities.OnlineLesson.get(p.lesson_id).catch(() => null);
  if (!lesson || lesson.status !== "published") return fail("هذا الدرس غير متاح حاليًا");
  if (lesson.grade && lesson.grade !== student.grade) return fail("هذا الدرس مش لصفك");

  const found =
    rows(await db.entities.LessonWatch.filter({ student_id: student.id, lesson_id: lesson.id }, { limit: 1 }))[0] || null;
  const requiredPercent = requiredPercentOf(lesson);
  const identity = {
    student_name: student.full_name || "",
    student_code: student.code || "",
    grade: student.grade || "",
    lesson_title: lesson.title || "",
  };

  if (action === "watch.start") {
    // الدرس اللي ليه أكواد ميفتحش غير بعد ما الطالب يدخل الكود الصحيح
    const coded = await codedLessonIds(db);
    if (coded.has(lesson.id)) {
      const unlocked = rows(
        await db.entities.OnlineUnlock.filter({ student_id: student.id, lesson_id: lesson.id }, { limit: 1 }),
      );
      if (!unlocked.length) return fail("الدرس ده بيتفتح بكود — افتحه من صفحة «دروس أونلاين بكود»");
    }
    const views = Number(found?.views || 0) + 1;
    const record = found
      ? await db.entities.LessonWatch.update(found.id, { ...identity, views, last_seen: new Date().toISOString() })
      : await db.entities.LessonWatch.create({
          lesson_id: lesson.id,
          ...identity,
          student_id: student.id,
          watched_seconds: 0,
          required_seconds: 0,
          duration_seconds: 0,
          position_seconds: 0,
          percent: 0,
          required_percent: requiredPercent,
          views: 1,
          completed: false,
          completed_date: "",
          last_seen: new Date().toISOString(),
        });
    const required = Number(record.required_seconds || 0);
    const watched = Number(record.watched_seconds || 0);
    return ok({
      lesson: {
        id: lesson.id,
        title: lesson.title,
        description: lesson.description || "",
        video_url: lesson.video_url || "",
        watermark: lesson.watermark !== false,
        attachment_url: lesson.attachment_url || "",
        attachment_name: lesson.attachment_name || "",
        duration_minutes: Number(lesson.duration_minutes || 0),
      },
      progress: {
        watched_seconds: watched,
        required_seconds: required,
        position_seconds: Number(record.position_seconds || 0),
        percent: required > 0 ? percentOf(watched, required) : Number(record.percent || 0),
        required_percent: requiredPercent,
        completed: !!record.completed,
      },
      views,
    });
  }

  /* ------------------------------ تسجيل التقدم ------------------------------ */
  if (!found) return fail("افتح الدرس الأول");
  const add = Math.min(120, Math.max(0, Math.round(Number(p.add_seconds || 0))));
  const duration = Math.max(0, Math.round(Number(p.duration || 0)));
  const baseDuration =
    duration || Number(found.duration_seconds || 0) || Math.round(Number(lesson.duration_minutes || 0) * 60);
  const required = baseDuration > 0 ? Math.round((baseDuration * requiredPercent) / 100) : Number(found.required_seconds || 0);
  const watched = Math.min(baseDuration > 0 ? baseDuration : 1000000, Number(found.watched_seconds || 0) + add);
  const percent = required > 0 ? percentOf(watched, required) : p.finished ? 100 : 0;
  const done = percent >= 100;

  const patch: any = {
    ...identity,
    watched_seconds: watched,
    required_seconds: required,
    duration_seconds: baseDuration,
    percent,
    required_percent: requiredPercent,
    position_seconds: Math.max(0, Math.round(Number(p.position || 0))),
    last_seen: new Date().toISOString(),
  };
  if (done && !found.completed) {
    patch.completed = true;
    patch.completed_date = new Date().toISOString();
  }
  const updated = await db.entities.LessonWatch.update(found.id, patch);

  let awarded = 0;
  if (patch.completed) {
    const settings = await platformSettings(db);
    if (settings?.points_enabled) {
      const award = await awardPoints(
        db,
        student.id,
        Number(settings.points_per_lesson ?? POINT_RULES.lesson),
        "lesson",
        `إكمال درس أونلاين: ${lesson.title}`,
        { ref_type: "online", ref_id: lesson.id },
        student.full_name,
      );
      awarded = award.awarded || 0;
    }
    await bumpStreak(db, student.id);
    await notify(
      db,
      student.id,
      "success",
      "أكملت الدرس أونلاين",
      `${lesson.title}${awarded > 0 ? ` — حصلت على ${awarded} نقطة` : " — استمر في التقدم!"}`,
      "/portal/online",
    );
  }

  return ok({
    watched_seconds: updated.watched_seconds,
    required_seconds: required,
    percent,
    required_percent: requiredPercent,
    completed: !!updated.completed,
    awarded_points: awarded,
  });
}

/* ------------------------ تقرير مشاهدة الطلاب ------------------------ */

export async function handleWatchStaff({ db, action, p, guard }) {
  if (action !== "watch.report") return null;
  if (guard("courses")) return guard("courses");

  const kind = p.kind === "supp" ? "supp" : p.kind === "online" ? "online" : "all";
  const lessonId = String(p.lesson_id || "");
  const search = String(p.search || "").trim().toLowerCase();

  const onlineLessons = rows(await db.entities.OnlineLesson.filter({}, { sort: "order", limit: 300 }));
  const suppLessons = rows(await db.entities.SupplementaryLesson.filter({}, { sort: "order", limit: 300 }));
  const items: any[] = [];

  if (kind !== "supp") {
    const query: any = {};
    if (lessonId) query.lesson_id = lessonId;
    const records = rows(await db.entities.LessonWatch.filter(query, { sort: "-last_seen", limit: 400 }));
    records.forEach((r: any) => {
      const required = Number(r.required_seconds || 0);
      const watched = Number(r.watched_seconds || 0);
      items.push({
        id: r.id,
        kind: "online",
        lesson_id: r.lesson_id,
        lesson_title: r.lesson_title || onlineLessons.find((l: any) => l.id === r.lesson_id)?.title || "درس أونلاين",
        student_id: r.student_id,
        student_name: r.student_name || "",
        student_code: r.student_code || "",
        grade: r.grade || "",
        watched_seconds: watched,
        required_seconds: required,
        percent: required > 0 ? percentOf(watched, required) : Number(r.percent || 0),
        required_percent: Number(r.required_percent || 80),
        views: Number(r.views || 0),
        completed: !!r.completed,
        last_at: r.last_seen || r.updated_date || r.created_date || "",
      });
    });
  }

  if (kind !== "online") {
    const query: any = { status: "active" };
    if (lessonId) query.supp_id = lessonId;
    const records = rows(await db.entities.SuppAccess.filter(query, { sort: "-last_seen", limit: 400 }));
    records.forEach((r: any) => {
      const lesson = suppLessons.find((l: any) => l.id === r.supp_id);
      const required = Number(r.required_seconds || 0);
      const watched = Number(r.watched_seconds || 0);
      items.push({
        id: r.id,
        kind: "supp",
        lesson_id: r.supp_id,
        lesson_title: r.supp_title || lesson?.title || "درس تكميلي",
        student_id: r.student_id,
        student_name: r.student_name || "",
        student_code: "",
        grade: lesson?.grade || "",
        watched_seconds: watched,
        required_seconds: required,
        percent: percentOf(watched, required),
        required_percent: Number(lesson?.required_watch_percent || 80),
        views: Number(r.views || 0),
        completed: !!r.completed,
        last_at: r.last_seen || r.updated_date || r.created_date || "",
      });
    });
  }

  // بيانات الطالب (الكود والتليفون) للبحث والعرض
  const ids = [...new Set(items.map((i) => i.student_id).filter(Boolean))];
  const students = ids.length
    ? rows(await db.entities.Student.filter({ id: { $in: ids } }, { limit: 500 }))
    : [];
  const studentMap = new Map(students.map((s: any) => [s.id, s]));

  const withStudent = items.map((i) => {
    const s: any = studentMap.get(i.student_id) || null;
    return {
      ...i,
      student_name: s?.full_name || i.student_name,
      student_code: s?.code || i.student_code,
      student_phone: s?.contact_phone || s?.guardian_phone || "",
      grade: i.grade || s?.grade || "",
    };
  });

  const filtered = search
    ? withStudent.filter((i) =>
        [i.student_name, i.student_code, i.student_phone, i.grade, i.lesson_title]
          .filter(Boolean)
          .some((value: string) => String(value).toLowerCase().includes(search)),
      )
    : withStudent;

  filtered.sort((a, b) => String(b.last_at || "").localeCompare(String(a.last_at || "")));

  return ok({
    items: filtered,
    lessons: [
      ...onlineLessons.map((l: any) => ({ id: l.id, title: l.title, kind: "online" })),
      ...suppLessons.map((l: any) => ({ id: l.id, title: l.title, kind: "supp" })),
    ],
  });
}