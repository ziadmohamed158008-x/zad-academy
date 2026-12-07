// تقييمات النجوم وكتاب المقترحات — من الطالب للإدارة
import { rows, ok, fail, audit } from "./zad.ts";

const clean = (value: any, max = 600) => String(value || "").trim().slice(0, max);

function avg(list: any[]) {
  const rated = list.filter((r: any) => Number(r.stars || 0) > 0);
  if (!rated.length) return 0;
  return Math.round((rated.reduce((s: number, r: any) => s + Number(r.stars || 0), 0) / rated.length) * 10) / 10;
}

export async function handleFeedbackStudent({ db, action, p, student }: any) {
  if (action === "feedback_save") {
    const kind = p.kind === "suggestion" ? "suggestion" : "rating";
    const targetType = ["course", "lesson", "platform"].includes(p.target_type) ? p.target_type : "course";
    const stars = Math.max(0, Math.min(5, Math.round(Number(p.stars || 0))));
    const comment = clean(p.comment);
    if (kind === "rating" && stars < 1) return fail("اختار عدد النجوم الأول");
    if (kind === "suggestion" && !comment) return fail("اكتب اقتراحك الأول");

    let targetTitle = clean(p.target_title, 160);
    if (targetType === "course" && p.target_id) {
      const course = await db.entities.Course.get(p.target_id).catch(() => null);
      targetTitle = course?.title || targetTitle;
    }
    if (targetType === "lesson" && p.target_id) {
      const lesson = await db.entities.Lesson.get(p.target_id).catch(() => null);
      targetTitle = lesson?.title || targetTitle;
    }

    const base = {
      student_id: student.id,
      student_name: student.full_name || "",
      student_code: student.code || "",
      target_type: targetType,
      target_id: String(p.target_id || ""),
      target_title: targetTitle,
      kind,
      comment,
      status: "new",
    };

    if (kind === "rating") {
      const existing = rows(
        await db.entities.LessonFeedback.filter(
          { student_id: student.id, kind: "rating", target_type: targetType, target_id: base.target_id },
          { limit: 1 },
        ),
      )[0];
      if (existing) {
        const updated = await db.entities.LessonFeedback.update(existing.id, { stars, comment: comment || existing.comment });
        return ok({ feedback: updated });
      }
    }

    const created = await db.entities.LessonFeedback.create({ ...base, stars: kind === "rating" ? stars : 0 });
    await audit(db, { type: "student", id: student.id, name: student.full_name }, `feedback_${kind}`, "LessonFeedback", created.id, {
      target: targetTitle,
      stars,
    });
    return ok({ feedback: created });
  }

  if (action === "feedback_summary") {
    const all = rows(await db.entities.LessonFeedback.filter({ kind: "rating" }, { limit: 2000 }));
    const courseIds = [...new Set([...(p.course_ids || []), ...all.map((r: any) => r.target_id)])].filter(Boolean);
    const stats: any = {};
    courseIds.forEach((id: any) => {
      const list = all.filter((r: any) => r.target_type === "course" && r.target_id === id);
      if (list.length) stats[id] = { avg: avg(list), count: list.filter((r: any) => Number(r.stars || 0) > 0).length };
    });
    const mine = rows(
      await db.entities.LessonFeedback.filter({ student_id: student.id, kind: "rating" }, { limit: 200 }),
    );
    return ok({ stats, mine });
  }

  return null;
}

export async function handleFeedbackStaff({ db, action, p, guard, actor, isAdmin }: any) {
  if (action === "feedback.list") {
    if (guard("students.view")) return guard("students.view");
    const query: any = {};
    if (p.kind) query.kind = p.kind;
    if (p.status) query.status = p.status;
    const [ratings, suggestions] = await Promise.all([
      db.entities.LessonFeedback.filter({ kind: "rating" }, { sort: "-created_date", limit: 300 }),
      db.entities.LessonFeedback.filter({ kind: "suggestion" }, { sort: "-created_date", limit: 300 }),
    ]);
    const ratingRows = rows(ratings);
    const grouped: any = {};
    ratingRows.forEach((r: any) => {
      const key = `${r.target_type}:${r.target_id}`;
      if (!grouped[key]) grouped[key] = { target_type: r.target_type, target_id: r.target_id, target_title: r.target_title, stars: [], comments: [] };
      if (Number(r.stars || 0) > 0) grouped[key].stars.push(Number(r.stars));
      if (r.comment) grouped[key].comments.push({ id: r.id, student: r.student_name, comment: r.comment, stars: Number(r.stars || 0), date: r.created_date });
    });
    const courseStats = Object.values(grouped).map((g: any) => ({
      ...g,
      avg: g.stars.length ? Math.round((g.stars.reduce((s: number, x: number) => s + x, 0) / g.stars.length) * 10) / 10 : 0,
      count: g.stars.length,
    })).sort((a: any, b: any) => b.count - a.count);
    const items = rows(await db.entities.LessonFeedback.filter(query, { sort: "-created_date", limit: 300 }));
    return ok({ items, courses: courseStats, suggestions: rows(suggestions) });
  }

  if (action === "feedback.reply") {
    if (!isAdmin && guard("students.edit")) return guard("students.edit");
    const target = await db.entities.LessonFeedback.get(p.id).catch(() => null);
    if (!target) return fail("التقييم غير موجود");
    const updated = await db.entities.LessonFeedback.update(p.id, {
      status: "read",
      reply: clean(p.reply, 600),
    });
    await audit(db, actor, "feedback_replied", "LessonFeedback", p.id, { kind: target.kind });
    return ok({ feedback: updated });
  }

  if (action === "feedback.delete") {
    if (!isAdmin) return fail("الحذف متاح للمدير فقط");
    await db.entities.LessonFeedback.delete(p.id);
    await audit(db, actor, "feedback_deleted", "LessonFeedback", p.id, {});
    return ok({ deleted: true });
  }

  return null;
}