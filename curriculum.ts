// المنهج — الإدارة بتدخل منهج كل صف والطالب بيشوف منهجه ومهامه اللي خلصت
import { rows, ok, fail, audit, notifyMany, studentAudience } from "./zad.ts";

const clean = (v: any, max = 200) => String(v || "").trim().slice(0, max);

function sortTopics(items: any[]) {
  return [...items].sort(
    (a, b) =>
      Number(a.unit_order || 0) - Number(b.unit_order || 0) ||
      String(a.unit_title || "").localeCompare(String(b.unit_title || ""), "ar") ||
      Number(a.order || 0) - Number(b.order || 0),
  );
}

function groupByUnit(items: any[]) {
  const units: any[] = [];
  for (const item of sortTopics(items)) {
    const key = item.unit_title || "بدون وحدة";
    let unit = units.find((u) => u.title === key);
    if (!unit) {
      unit = { title: key, order: Number(item.unit_order || 0), topics: [] };
      units.push(unit);
    }
    unit.topics.push(item);
  }
  return units;
}

export async function handleCurriculumAdmin({ db, action, p, guard, actor }: any) {
  if (action === "curriculum.list") {
    if (guard("courses")) return guard("courses");
    const query: any = {};
    if (p.grade) query.grade = p.grade;
    const items = sortTopics(rows(await db.entities.CurriculumTopic.filter(query, { limit: 600 })));
    return ok({ items, units: groupByUnit(items) });
  }

  if (action === "curriculum.save") {
    if (guard("courses")) return guard("courses");
    if (!clean(p.grade)) return fail("اختار الصف الأول");
    if (!clean(p.unit_title)) return fail("اكتب اسم الوحدة");
    if (!clean(p.title)) return fail("اكتب عنوان الدرس");
    const data = {
      grade: clean(p.grade, 80),
      unit_title: clean(p.unit_title, 120),
      unit_order: Number(p.unit_order || 0),
      title: clean(p.title, 200),
      summary: clean(p.summary, 600),
      order: Number(p.order || 0),
      done: p.done === true,
      done_at: p.done === true ? new Date().toISOString() : "",
      done_by: p.done === true ? actor?.name || "" : "",
    };
    const previous = p.id ? await db.entities.CurriculumTopic.get(p.id).catch(() => null) : null;
    const saved = p.id
      ? await db.entities.CurriculumTopic.update(p.id, data)
      : await db.entities.CurriculumTopic.create(data);
    await audit(db, actor, p.id ? "curriculum_updated" : "curriculum_created", "CurriculumTopic", saved.id, {
      grade: data.grade,
      unit: data.unit_title,
      title: data.title,
    });
    // أول ما الدرس يتعلّم كمكتمل، الطلاب بتوصلهم مهامة جديدة في صفحة «منهجي»
    let notified = 0;
    if (data.done && !previous?.done) {
      const audience = await studentAudience(db, data.grade, "");
      notified = await notifyMany(
        db,
        audience,
        "success",
        "درس اتشرح في منهجك ✅",
        `${data.unit_title} — ${data.title}`,
        "/portal/curriculum",
      );
    }
    return ok({ item: saved, notified });
  }

  if (action === "curriculum.toggle") {
    if (guard("courses")) return guard("courses");
    const topic = await db.entities.CurriculumTopic.get(p.id).catch(() => null);
    if (!topic) return fail("الدرس غير موجود في المنهج");
    const done = p.done === undefined ? !topic.done : p.done === true;
    const updated = await db.entities.CurriculumTopic.update(p.id, {
      done,
      done_at: done ? new Date().toISOString() : "",
      done_by: done ? actor?.name || "" : "",
    });
    await audit(db, actor, done ? "curriculum_done" : "curriculum_undone", "CurriculumTopic", topic.id, {
      grade: topic.grade,
      unit: topic.unit_title,
      title: topic.title,
    });
    let notified = 0;
    if (done) {
      const audience = await studentAudience(db, topic.grade, "");
      notified = await notifyMany(
        db,
        audience,
        "success",
        "درس اتشرح في منهجك ✅",
        `${topic.unit_title} — ${topic.title}`,
        "/portal/curriculum",
      );
    }
    return ok({ item: updated, notified });
  }

  if (action === "curriculum.delete") {
    if (guard("courses")) return guard("courses");
    const topic = await db.entities.CurriculumTopic.get(p.id).catch(() => null);
    if (!topic) return fail("الدرس غير موجود");
    await db.entities.CurriculumTopic.delete(p.id);
    await audit(db, actor, "curriculum_deleted", "CurriculumTopic", p.id, { grade: topic.grade, title: topic.title });
    return ok({ deleted: true });
  }

  if (action === "curriculum.unit_delete") {
    if (guard("courses")) return guard("courses");
    const items = rows(await db.entities.CurriculumTopic.filter({ grade: p.grade, unit_title: p.unit_title }, { limit: 300 }));
    if (!items.length) return fail("الوحدة فاضية بالفعل");
    await db.entities.CurriculumTopic.deleteMany({ grade: p.grade, unit_title: p.unit_title });
    await audit(db, actor, "curriculum_unit_deleted", "CurriculumTopic", "", { grade: p.grade, unit: p.unit_title, count: items.length });
    return ok({ deleted: items.length });
  }

  if (action === "curriculum.unit_rename") {
    if (guard("courses")) return guard("courses");
    const to = clean(p.to, 120);
    if (!to) return fail("اكتب الاسم الجديد للوحدة");
    const items = rows(await db.entities.CurriculumTopic.filter({ grade: p.grade, unit_title: p.unit_title }, { limit: 300 }));
    for (const item of items) await db.entities.CurriculumTopic.update(item.id, { unit_title: to });
    await audit(db, actor, "curriculum_unit_renamed", "CurriculumTopic", "", { grade: p.grade, from: p.unit_title, to });
    return ok({ renamed: items.length });
  }

  return null;
}

export async function handleCurriculumStudent({ db, action, student, isParent }: any) {
  if (action !== "curriculum") return null;
  const items = sortTopics(rows(await db.entities.CurriculumTopic.filter({ grade: student.grade }, { limit: 600 })));
  const done = items.filter((t) => t.done).length;
  return ok({
    grade: student.grade || "",
    total: items.length,
    done,
    percent: items.length ? Math.round((done / items.length) * 100) : 0,
    units: groupByUnit(items),
  });
}