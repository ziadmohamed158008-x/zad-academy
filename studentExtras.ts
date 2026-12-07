// إجراءات بوابة الطالب الإضافية: سبورات الحصص والمساعد الذكي
import { rows, ok, fail, cachedList, platformSettings, notify, audit, awardPoints, bumpStreak, POINT_RULES } from "./zad.ts";
import { listPageLinks } from "./support.ts";

async function accessibleLessons(db, student) {
  const enrollments = rows(await db.entities.Enrollment.filter({ student_id: student.id, status: "active" }, { limit: 100 }));
  const courseIds = enrollments.map((e) => e.course_id);
  const access = rows(await db.entities.LessonAccess.filter({ student_id: student.id, status: "active" }, { limit: 200 }));
  const grantedIds = access.map((a) => a.lesson_id);
  const lessons = await cachedList(db, "Lesson", { status: "published" }, { sort: "order", limit: 800 }, 60000);
  return {
    courseIds,
    lessons: lessons.filter((l) => courseIds.includes(l.course_id) || grantedIds.includes(l.id)),
  };
}

const trackName = (track) => (track === "baccalaureate" ? "نظام البكالوريا" : "الثانوي العام");

export async function handleStudentExtras({ db, action, p, student, isParent }) {
  /* ------------------------------ سبورة الحصة ------------------------------ */
  if (action === "boards") {
    const { lessons } = await accessibleLessons(db, student);
    const allowedIds = new Set(lessons.map((l) => l.id));
    const boards = rows(await db.entities.LessonBoard.filter({ visible: true }, { sort: "-created_date", limit: 300 }))
      .filter((b: any) => {
        // سبورة سنتر: بتظهر لطلاب المجموعة (أو الصف لو السبورة لكل الصف)
        if ((b.mode || "online") === "center") {
          if (student.group_id && b.group_id === student.group_id) return true;
          if (!b.group_id && b.grade && b.grade === student.grade) return true;
          return false;
        }
        return allowedIds.has(b.lesson_id);
      })
      .filter((b: any) => !p.lesson_id || b.lesson_id === p.lesson_id);

    const items = await Promise.all(boards.map(async (b) => {
      let url = b.url || "";
      if (b.file_uri) {
        try {
          const signed = await db.integrations.Core.CreateFileSignedUrl({ file_uri: b.file_uri, expires_in: 3600 });
          url = signed.signed_url;
        } catch {
          url = "";
        }
      }
      return {
        id: b.id,
        title: b.title,
        kind: b.kind || "pdf",
        url,
        note: b.note || "",
        lesson_id: b.lesson_id,
        lesson_title: b.lesson_title || lessons.find((l) => l.id === b.lesson_id)?.title || "",
        course_id: b.course_id || "",
        mode: b.mode || "online",
        group_name: b.group_name || "",
        center_name: b.center_name || "",
        created_date: b.created_date || "",
      };
    }));
    return ok({ items });
  }

  /* ---------------------------- الدروس التكميلية ---------------------------- */
  if (action === "supp.my") {
    const access = rows(await db.entities.SuppAccess.filter({ student_id: student.id, status: "active" }, { sort: "-created_date", limit: 100 }));
    const lessons = rows(await db.entities.SupplementaryLesson.filter({ status: "published" }, { sort: "order", limit: 300 }));
    const map = new Map(lessons.map((l) => [l.id, l]));
    const items = access
      .map((a) => {
        const lesson = map.get(a.supp_id);
        if (!lesson) return null;
        return {
          id: lesson.id,
          title: lesson.title,
          description: lesson.description || "",
          video_url: lesson.video_url || "",
          watermark: lesson.watermark !== false,
          completed: !!a.completed,
          watched_seconds: Number(a.watched_seconds || 0),
          views: Number(a.views || 0),
          allowed_views: Number(lesson.allowed_views || 0),
        };
      })
      .filter(Boolean);
    return ok({ items, viewer: { code: student.code, name: student.full_name } });
  }

  if (action === "supp.lesson") {
    const access = rows(await db.entities.SuppAccess.filter({ student_id: student.id, supp_id: p.supp_id, status: "active" }, { limit: 1 }));
    if (!access.length) return fail("هذا الدرس التكميلي غير متاح لك، سجّل حضورك في السنتر أولًا");
    const lesson = await db.entities.SupplementaryLesson.get(p.supp_id).catch(() => null);
    if (!lesson || lesson.status !== "published") return fail("هذا الدرس غير متاح حاليًا");
    return ok({ lesson, viewer: { code: student.code, name: student.full_name } });
  }

  // الدرس التكميلي بيتفتح ويتسجل تقدمه زي الدرس العادي تمامًا
  if (action === "supp.view_start") {
    const access = rows(await db.entities.SuppAccess.filter({ student_id: student.id, supp_id: p.supp_id, status: "active" }, { limit: 1 }))[0] || null;
    if (!access) return fail("هذا الدرس التكميلي غير متاح لك، سجّل حضورك في السنتر أولًا");
    const lesson = await db.entities.SupplementaryLesson.get(p.supp_id).catch(() => null);
    if (!lesson || lesson.status !== "published") return fail("هذا الدرس غير متاح حاليًا");
    const allowed = Number(lesson.allowed_views || 0);
    const views = Number(access.views || 0);
    if (allowed > 0 && views >= allowed && !access.completed) {
      return fail("انتهى عدد المشاهدات المسموح بها لهذا الدرس");
    }
    await db.entities.SuppAccess.update(access.id, { views: views + 1, last_seen: new Date().toISOString() });
    const required = Number(access.required_seconds || 0);
    const watched = Number(access.watched_seconds || 0);
    return ok({
      lesson,
      viewer: { code: student.code, name: student.full_name },
      progress: {
        watched_seconds: watched,
        position_seconds: Number(access.position_seconds || 0),
        required_seconds: required,
        percent: required ? Math.min(100, Math.round((watched / required) * 100)) : 0,
        completed: !!access.completed,
      },
      views: views + 1,
      allowed_views: allowed,
    });
  }

  if (action === "supp.progress") {
    const access = rows(await db.entities.SuppAccess.filter({ student_id: student.id, supp_id: p.supp_id, status: "active" }, { limit: 1 }))[0] || null;
    if (!access) return fail("هذا الدرس التكميلي غير متاح لك");
    const lesson = await db.entities.SupplementaryLesson.get(p.supp_id).catch(() => null);
    if (!lesson) return fail("الدرس غير موجود");
    const add = Math.min(120, Math.max(0, Math.round(Number(p.add_seconds || 0))));
    const duration = Math.max(0, Math.round(Number(p.duration || 0)));
    // النسبة المطلوبة بتتحدد من إعدادات الدرس التكميلي (افتراضي ٨٠٪ من مدة الفيديو)
    const requiredPercent = Math.min(100, Math.max(1, Math.round(Number(lesson.required_watch_percent || 80))));
    const required = duration > 0 ? Math.round((duration * requiredPercent) / 100) : Number(access.required_seconds || 0);
    const watched = Math.min(duration > 0 ? duration : 1000000, Number(access.watched_seconds || 0) + add);
    const finished = !!p.finished;
    const done = required > 0 ? watched >= required : finished;
    const patch: any = {
      watched_seconds: watched,
      position_seconds: Math.max(0, Math.round(Number(p.position || 0))),
      required_seconds: required,
      last_seen: new Date().toISOString(),
    };
    if (done && !access.completed) {
      patch.completed = true;
      patch.completed_date = new Date().toISOString();
    }
    const updated = await db.entities.SuppAccess.update(access.id, patch);
    let awarded = 0;
    if (patch.completed) {
      const settings = await platformSettings(db);
      if (settings?.points_enabled) {
        const award = await awardPoints(
          db, student.id, Number(settings.points_per_lesson ?? POINT_RULES.lesson), "lesson",
          `إكمال درس تكميلي: ${lesson.title}`, { ref_type: "supp", ref_id: lesson.id }, student.full_name,
        );
        awarded = award.awarded || 0;
      }
      await bumpStreak(db, student.id);
      await notify(
        db, student.id, "success", "أكملت الدرس التكميلي",
        `${lesson.title}${awarded > 0 ? ` — حصلت على ${awarded} نقطة` : " — استمر في التقدم!"}`,
        `/portal/supp/${lesson.id}`,
      );
    }
    return ok({
      id: updated.id,
      awarded_points: awarded,
      watched_seconds: updated.watched_seconds,
      required_seconds: required,
      percent: required > 0 ? Math.min(100, Math.round((watched / required) * 100)) : (done ? 100 : 0),
      completed: !!updated.completed,
    });
  }

  /* -------------------------------- جروبي -------------------------------- */
  if (action === "groups.my") {
    const items = await listPageLinks(db, "group");
    return ok({
      items: items.filter((g) => !g.grade || g.grade === student.grade),
      viewer: { grade: student.grade, name: student.full_name },
    });
  }

  return null;
}