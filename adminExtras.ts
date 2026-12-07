// إجراءات إضافية للوحة الإدارة: سبورات الحصص، إعدادات الذكاء الاصطناعي، المنح، وأرشيف السنة
import { audit, notify, rows, ok, fail, studentAudience, notifyMany } from "./zad.ts";
import { buildZip, toCsv, safeRecords, yearRange, YEAR_SCOPED, STRUCTURAL } from "./archive.ts";

const enc = new TextEncoder();

async function fetchYear(db, entity, query, cap = 2000) {
  const page = await db.entities[entity].filter(query, { limit: cap });
  return { items: safeRecords(rows(page)), truncated: !!page?.has_more };
}

export async function handleAdminExtras({ db, action, p, isAdmin, guard, actor, account }) {
  /* ------------------------------ سبورات الحصص ------------------------------ */
  if (action === "boards.list") {
    if (guard("courses")) return guard("courses");
    // السبورات القديمة قبل ما نضيف النوع بتتحسب أونلاين
    const items = rows(await db.entities.LessonBoard.filter({}, { sort: "-created_date", limit: 300 }));
    return ok({
      items: items.filter((b: any) => {
        if (p.mode && (b.mode || "online") !== p.mode) return false;
        if (p.lesson_id && b.lesson_id !== p.lesson_id) return false;
        if (p.group_id && b.group_id !== p.group_id) return false;
        if (p.grade && b.grade !== p.grade) return false;
        return true;
      }),
    });
  }

  if (action === "boards.save") {
    if (guard("courses")) return guard("courses");
    if (p.id) {
      const updated = await db.entities.LessonBoard.update(p.id, {
        title: String(p.title || "سبورة الحصة").slice(0, 200),
        note: p.note || "",
        visible: p.visible !== false,
      });
      await audit(db, actor, "board_updated", "LessonBoard", p.id, {});
      return ok({ board: updated });
    }

    const mode = p.mode === "center" ? "center" : "online";
    let lesson = null;
    if (p.lesson_id) lesson = await db.entities.Lesson.get(p.lesson_id).catch(() => null);
    if (mode === "online" && !lesson) return fail("اختر الدرس أولًا");

    let group = null;
    let center = null;
    if (mode === "center") {
      if (!p.group_id) return fail("اختر السنتر والمجموعة أولًا");
      group = await db.entities.CenterGroup.get(p.group_id).catch(() => null);
      if (!group) return fail("المجموعة غير موجودة");
      if (group.center_id) center = await db.entities.Center.get(group.center_id).catch(() => null);
    }

    if (!p.file_uri && !p.url) return fail("ارفع ملف السبورة أو أضف رابطها");
    const saved = await db.entities.LessonBoard.create({
      mode,
      lesson_id: lesson?.id || "",
      lesson_title: lesson?.title || "",
      course_id: lesson?.course_id || "",
      grade: group?.grade || p.grade || "",
      center_id: group?.center_id || "",
      center_name: center?.name || "",
      group_id: group?.id || "",
      group_name: group?.name || "",
      title: String(p.title || (mode === "center" ? `سبورة ${group?.name || "السنتر"}` : `سبورة ${lesson?.title || "الحصة"}`)).slice(0, 200),
      kind: p.url ? "link" : p.kind === "image" ? "image" : "pdf",
      file_uri: p.file_uri || "",
      url: p.url || "",
      note: p.note || "",
      visible: p.visible !== false,
      uploaded_by: account.full_name || account.email,
    });
    await audit(db, actor, "board_created", "LessonBoard", saved.id, { mode, lesson: lesson?.title || "", group: group?.name || "" });
    return ok({ board: saved });
  }

  if (action === "boards.delete") {
    if (guard("courses")) return guard("courses");
    await db.entities.LessonBoard.delete(p.id);
    await audit(db, actor, "board_deleted", "LessonBoard", p.id, {});
    return ok({ deleted: true });
  }


  if (action === "grants.list") {
    if (!isAdmin) return fail("الأدوات الإضافية متاحة للمدير فقط");
    return ok({ items: rows(await db.entities.StudentGrant.filter({}, { sort: "-created_date", limit: 100 })) });
  }

  if (action === "grants.grant") {
    if (!isAdmin) return fail("الأدوات الإضافية متاحة للمدير فقط");
    const student = await db.entities.Student.get(p.student_id).catch(() => null);
    if (!student) return fail("اختر الطالب أولًا");
    const kind = p.kind === "exam_attempt" ? "exam_attempt" : "lesson_views";
    const amount = Math.min(20, Math.max(1, Math.round(Number(p.amount || 1))));
    const base = {
      student_id: student.id,
      student_name: student.full_name || "",
      kind,
      amount,
      source: p.source === "ai" ? "ai" : "admin",
      note: p.note || "",
      created_by: account.full_name || account.email,
    };
    if (kind === "lesson_views") {
      const lesson = await db.entities.Lesson.get(p.lesson_id).catch(() => null);
      if (!lesson) return fail("اختر الدرس أولًا");
      Object.assign(base, { lesson_id: lesson.id, lesson_title: lesson.title });
    } else {
      const exam = await db.entities.Exam.get(p.exam_id).catch(() => null);
      if (!exam) return fail("اختر الامتحان أولًا");
      Object.assign(base, { exam_id: exam.id, exam_title: exam.title });
    }
    const saved = await db.entities.StudentGrant.create(base);
    await notify(
      db, student.id, "success",
      kind === "lesson_views" ? "زيادة مشاهدات" : "محاولة إضافية",
      kind === "lesson_views"
        ? `تمت زيادة عدد مشاهداتك في «${base.lesson_title}» بمقدار ${amount}`
        : `تمت إضافة ${amount} محاولة في «${base.exam_title}»`,
      kind === "lesson_views" ? `/portal/lesson/${base.lesson_id}` : "/portal/exams",
    );
    await audit(db, actor, "grant_created", "StudentGrant", saved.id, { student: student.full_name, kind, amount });
    return ok({ grant: saved });
  }

  /* ---------------------------- الدروس التكميلية ---------------------------- */
  if (action === "supp.list") {
    if (guard("courses")) return guard("courses");
    const items = rows(await db.entities.SupplementaryLesson.filter({}, { sort: "order", limit: 200 }));
    return ok({ items });
  }

  if (action === "supp.options") {
    if (guard("courses")) return guard("courses");
    const items = rows(await db.entities.SupplementaryLesson.filter({ status: "published" }, { sort: "order", limit: 200 }));
    return ok({ items: items.map((s) => ({ id: s.id, title: s.title, grade: s.grade || "" })) });
  }

  if (action === "supp.save") {
    if (guard("courses")) return guard("courses");
    const title = String(p.title || "").trim().slice(0, 200);
    if (!title) return fail("اكتب عنوان الدرس التكميلي");
    if (!p.id && !String(p.video_url || "").trim()) return fail("أضف رابط الفيديو");
    const data = {
      title,
      description: String(p.description || "").slice(0, 2000),
      video_url: String(p.video_url || "").trim(),
      grade: p.grade || "",
      group: p.group || "",
      course_id: p.course_id || "",
      order: Math.round(Number(p.order || 0)),
      allowed_views: Math.max(0, Math.round(Number(p.allowed_views || 0))),
      required_watch_percent: Math.min(100, Math.max(1, Math.round(Number(p.required_watch_percent || 80)))),
      watermark: p.watermark !== false,
      status: p.status === "draft" ? "draft" : "published",
      created_by: account.full_name || account.email,
    };
    const saved = p.id
      ? await db.entities.SupplementaryLesson.update(p.id, data)
      : await db.entities.SupplementaryLesson.create(data);
    await audit(db, actor, p.id ? "supp_lesson_updated" : "supp_lesson_created", "SupplementaryLesson", saved.id, { title });
    // إشعار تلقائي للطلاب أول ما نضيف درس تكميلي جديد ومنشور
    let notified = 0;
    if (!p.id && data.status === "published") {
      const audience = await studentAudience(db, data.grade, data.group);
      notified = await notifyMany(
        db, audience, "success", "درس تكميلي جديد",
        `${title} — الدرس متاح الآن في «دروسي التكميلية»`,
        "/portal/supplementary",
      );
    }
    return ok({ lesson: saved, notified });
  }

  /* ------------------------- إشعارات واتساب للمجموعة ------------------------- */
  if (action === "notify.recipients") {
    if (guard("courses")) return guard("courses");
    const audience = await studentAudience(db, p.grade || "", p.group || "");
    return ok({
      items: audience.map((s) => ({
        id: s.id,
        full_name: s.full_name,
        code: s.code,
        grade: s.grade || "",
        group: s.group || "",
        phone: s.guardian_phone || s.contact_phone || "",
      })),
    });
  }

  if (action === "supp.delete") {
    if (guard("courses")) return guard("courses");
    await db.entities.SupplementaryLesson.delete(p.id);
    await db.entities.SuppAccess.deleteMany({ supp_id: p.id });
    await audit(db, actor, "supp_lesson_deleted", "SupplementaryLesson", p.id, {});
    return ok({ deleted: true });
  }

  /* ---------------------------- صفحاتنا وجروبي ---------------------------- */
  if (action === "pages.list") {
    if (guard("courses")) return guard("courses");
    const query = p.kind ? { kind: p.kind } : {};
    return ok({ items: rows(await db.entities.PageLink.filter(query, { sort: "order", limit: 200 })) });
  }

  if (action === "pages.save") {
    if (guard("courses")) return guard("courses");
    const title = String(p.title || "").trim().slice(0, 120);
    const url = String(p.url || "").trim().slice(0, 500);
    if (!title) return fail("اكتب اسم الصفحة أو الجروب");
    if (!/^https?:\/\//i.test(url)) return fail("أضف رابطًا صحيحًا يبدأ بـ https://");
    const data = {
      title,
      url,
      kind: p.kind === "group" ? "group" : "social",
      owner_name: String(p.owner_name || "").slice(0, 120),
      grade: p.grade || "",
      note: String(p.note || "").slice(0, 300),
      icon: String(p.icon || "").slice(0, 30),
      order: Math.round(Number(p.order || 0)),
      status: p.status === "hidden" ? "hidden" : "published",
    };
    const saved = p.id
      ? await db.entities.PageLink.update(p.id, data)
      : await db.entities.PageLink.create(data);
    await audit(db, actor, p.id ? "page_link_updated" : "page_link_created", "PageLink", saved.id, { title, kind: data.kind });
    return ok({ link: saved });
  }

  if (action === "pages.delete") {
    if (guard("courses")) return guard("courses");
    await db.entities.PageLink.delete(p.id);
    await audit(db, actor, "page_link_deleted", "PageLink", p.id, {});
    return ok({ deleted: true });
  }

  /* ------------------------------ أرشيف السنة ------------------------------ */
  if (action === "year.stats") {
    if (!isAdmin) return fail("أرشيف السنة متاح للمدير فقط");
    const year = String(p.year || new Date().getFullYear());
    const range = yearRange(year);
    const settled = await Promise.allSettled(
      YEAR_SCOPED.map(async ([key, entity]) => [key, await db.entities[entity].count({ created_date: range })]),
    );
    const counts = {};
    for (const item of settled) {
      if (item.status === "fulfilled") counts[item.value[0]] = item.value[1];
    }
    const settings = rows(await db.entities.Settings.filter({ key: "platform" }, { limit: 1 }))[0] || null;
    return ok({ year, counts, academic_year: settings?.academic_year || "" });
  }

  if (action === "year.export") {
    if (!isAdmin) return fail("تصدير بيانات السنة متاح للمدير فقط");
    const year = String(p.year || new Date().getFullYear());
    const range = yearRange(year);
    const summary = { year, platform: "ZAD ACADEMY", generated_at: new Date().toISOString(), counts: {}, truncated: [] };
    const backup = {};
    const files = [];

    for (const [key, entity] of YEAR_SCOPED) {
      const { items, truncated } = await fetchYear(db, entity, { created_date: range });
      if (truncated) summary.truncated.push(key);
      summary.counts[key] = items.length;
      backup[key] = items;
      files.push({ name: `data/${key}.csv`, data: enc.encode(toCsv(items)) });
    }
    for (const entity of STRUCTURAL) {
      const key = entity.toLowerCase();
      const { items, truncated } = await fetchYear(db, entity, {}, 3000);
      if (truncated) summary.truncated.push(key);
      summary.counts[key] = items.length;
      backup[key] = items;
      files.push({ name: `data/${key}.csv`, data: enc.encode(toCsv(items)) });
    }

    const readme = [
      `ZAD ACADEMY — أرشيف سنة ${year}`,
      `تاريخ الإنشاء: ${new Date().toISOString()}`,
      "",
      "محتوى الملف:",
      "- مجلد data: ملف CSV لكل نوع بيانات (يفتح على Excel مباشرة بالعربي)",
      "- backup.json: كل السجلات كاملة بصيغة JSON (نسخة احتياطية كاملة)",
      "",
      "ملاحظة: كلمات المرور والرموز السرية لا تُصدَّر حفاظًا على أمان الطلاب.",
    ].join("\n");
    files.push({ name: "backup.json", data: enc.encode(JSON.stringify({ summary, data: backup })) });
    files.push({ name: "README.txt", data: enc.encode(readme) });

    await audit(db, actor, "year_exported", "Settings", "", { year });
    const zip = buildZip(files);
    return new Response(zip, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="ZAD-backup-${year}.zip"`,
      },
    });
  }

  if (action === "year.reset") {
    if (!isAdmin) return fail("حذف بيانات السنة متاح للمدير فقط");
    const year = String(p.year || "");
    if (!/^\d{4}$/.test(year)) return fail("حدد السنة أولًا");
    if (String(p.confirm || "") !== year) return fail("اكتب السنة للتأكيد");
    const range = yearRange(year);
    const deleted = {};
    for (const [key, entity] of YEAR_SCOPED) {
      let removed = 0;
      for (let round = 0; round < 20; round++) {
        const page = await db.entities[entity].filter({ created_date: range }, { limit: 400 });
        const ids = rows(page).map((record) => record.id);
        if (!ids.length) break;
        await db.entities[entity].deleteMany({ id: { $in: ids } });
        removed += ids.length;
        if (!page?.has_more) break;
      }
      deleted[key] = removed;
    }
    const found = rows(await db.entities.Settings.filter({ key: "platform" }, { limit: 1 }));
    const nextYear = String(Number(year) + 1);
    if (found.length) await db.entities.Settings.update(found[0].id, { academic_year: nextYear });
    else await db.entities.Settings.create({ key: "platform", academic_year: nextYear });
    await audit(db, actor, "year_reset", "Settings", "", { year, next_year: nextYear, deleted });
    return ok({ deleted, academic_year: nextYear });
  }

  return null;
}