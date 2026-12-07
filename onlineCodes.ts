// درس أون لاين بكود: الأدمن بيولّد أكواد لدرس أونلاين، والطالب بيفتح الدرس بكوده مرة واحدة
import { rows, ok, fail, audit, randomChars } from "./zad.ts";

const clean = (v: any, max = 400) => String(v ?? "").trim().slice(0, max);
const normalize = (v: any) => String(v ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
const CODE_PREFIX = "ZADL";
const MAX_BATCH = 5000;

const displayCode = () => `${CODE_PREFIX}-${randomChars(4)}-${randomChars(4)}`;

const lessonPayload = (lesson: any) => ({
  id: lesson.id,
  title: lesson.title,
  description: lesson.description || "",
  video_url: lesson.video_url || "",
  cover_url: lesson.cover_url || "",
  attachment_url: lesson.attachment_url || "",
  attachment_name: lesson.attachment_name || "",
  join_url: lesson.join_url || "",
  session_at: lesson.session_at || "",
  grade: lesson.grade || "",
  required_watch_percent: Number(lesson.required_watch_percent || 80),
  duration_minutes: Number(lesson.duration_minutes || 0),
  watermark: lesson.watermark !== false,
});

// الدروس اللي ليها أكواد = دروس «أون لاين بكود» — بتظهر في صفحة الكود بس
export async function codedLessonIds(db: any) {
  const ids = new Set<string>();
  try {
    const res = await db.entities.OnlineCode.list({ distinct: "lesson_id" });
    (res?.items || []).forEach((value: any) => value && ids.add(value));
  } catch {
    const page = await db.entities.OnlineCode.filter({}, { limit: 500 });
    rows(page).forEach((code: any) => code.lesson_id && ids.add(code.lesson_id));
  }
  return ids;
}

function chunk<T>(list: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/* ------------------------------ الطالب ------------------------------ */
export async function handleOnlineCodesStudent({ db, action, p, student, isParent }: any) {
  if (!String(action || "").startsWith("online_code.")) return null;

  // كل الدروس المفتوحة بكود — بتظهر للطالب مقفولة لحد ما يكتب الكود الصحيح
  if (action === "online_code.lessons") {
    const coded = await codedLessonIds(db);
    const items = rows(await db.entities.OnlineLesson.filter({ status: "published" }, { sort: "order", limit: 200 })).filter(
      (l: any) => coded.has(l.id) && (!l.grade || l.grade === student.grade),
    );
    const [unlocks, watches] = await Promise.all([
      db.entities.OnlineUnlock.filter({ student_id: student.id }, { limit: 300 }),
      db.entities.LessonWatch.filter({ student_id: student.id }, { limit: 300 }),
    ]);
    const unlockedIds = new Set(rows(unlocks).map((u: any) => u.lesson_id));
    const byLesson = new Map(rows(watches).map((w: any) => [w.lesson_id, w]));
    return ok({
      items: items.map((lesson: any) => {
        const watch: any = byLesson.get(lesson.id) || null;
        return {
          ...lessonPayload(lesson),
          unlocked: unlockedIds.has(lesson.id),
          progress: {
            percent: Number(watch?.percent || 0),
            completed: !!watch?.completed,
            required_percent: Number(lesson.required_watch_percent || 80),
          },
        };
      }),
    });
  }

  if (action === "online_code.open") {
    if (isParent) return fail("فتح الدرس بالكود متاح للطالب من حسابه");
    const key = normalize(p.code);
    if (key.length < 6) return fail("اكتب كود الدرس كامل");
    const record = rows(await db.entities.OnlineCode.filter({ code_key: key }, { limit: 1 }))[0];
    if (!record) return fail("الكود غير صحيح — راجع الكود وحاول تاني");
    const wanted = clean(p.lesson_id, 60);
    if (wanted && record.lesson_id !== wanted) return fail("الكود ده لدرس تاني — اكتب كود الدرس اللي انت عايزه");
    if (record.status === "revoked") return fail("الكود ده ملغي — كلّم الإدارة");
    if (record.status === "used" && record.student_id && record.student_id !== student.id) {
      return fail("الكود ده مستخدم بالفعل على حساب تاني");
    }
    if (record.expires_at) {
      const expiry = new Date(`${String(record.expires_at).slice(0, 10)}T23:59:59`).getTime();
      if (!Number.isNaN(expiry) && expiry < Date.now()) return fail("الكود ده انتهت صلاحيته — كلّم الإدارة");
    }
    const lesson = await db.entities.OnlineLesson.get(record.lesson_id).catch(() => null);
    if (!lesson || lesson.status !== "published") return fail("الدرس مش متاح حاليًا — كلّم الإدارة");

    const reopened = record.status === "used";
    if (!reopened) {
      await db.entities.OnlineCode.update(record.id, {
        status: "used",
        student_id: student.id,
        student_name: student.full_name,
        student_code: student.code,
        used_at: new Date().toISOString(),
      });
      const unlocked = rows(
        await db.entities.OnlineUnlock.filter({ student_id: student.id, lesson_id: lesson.id }, { limit: 1 }),
      )[0];
      if (!unlocked) {
        await db.entities.OnlineUnlock.create({
          student_id: student.id,
          student_name: student.full_name,
          student_code: student.code,
          lesson_id: lesson.id,
          lesson_title: lesson.title,
          unlocked_at: new Date().toISOString(),
        });
      }
      await audit(
        db, { type: "student", id: student.id, name: student.full_name },
        "online_code_used", "OnlineCode", record.id, { code: record.code, lesson: lesson.title },
      );
    }
    return ok({ lesson: lessonPayload(lesson), code: record.code, reopened });
  }

  if (action === "online_code.mine") {
    const unlocks = rows(
      await db.entities.OnlineUnlock.filter({ student_id: student.id }, { sort: "-created_date", limit: 100 }),
    );
    const ids = [...new Set(unlocks.map((u: any) => u.lesson_id).filter(Boolean))];
    const lessons = ids.length
      ? rows(await db.entities.OnlineLesson.filter({ id: { $in: ids } }, { limit: 200 }))
      : [];
    return ok({
      items: lessons.filter((l: any) => l.status === "published").map(lessonPayload),
    });
  }

  return null;
}

/* ------------------------------ الإدارة ------------------------------ */
export async function handleOnlineCodesStaff({ db, action, p, guard, actor, isAdmin }: any) {
  if (!String(action || "").startsWith("onlineCodes.")) return null;
  if (guard("courses")) return guard("courses");

  if (action === "onlineCodes.lessons") {
    const items = rows(await db.entities.OnlineLesson.filter({}, { sort: "order", limit: 300 }));
    return ok({
      items: items.map((l: any) => ({ id: l.id, title: l.title, grade: l.grade || "", status: l.status })),
    });
  }

  if (action === "onlineCodes.generate") {
    const lessonId = clean(p.lesson_id, 60);
    const lesson = lessonId ? await db.entities.OnlineLesson.get(lessonId).catch(() => null) : null;
    if (!lesson) return fail("اختار الدرس الأول");
    const count = Math.min(MAX_BATCH, Math.max(1, Math.round(Number(p.count || 0))));
    if (!count) return fail("اكتب عدد الأكواد المطلوب");
    const expiresAt = clean(p.expires_at, 20);
    const batchId = `${Date.now().toString(36)}${randomChars(3)}`.toUpperCase();

    const seen = new Set<string>();
    const records: any[] = [];
    while (records.length < count) {
      const code = displayCode();
      const key = normalize(code);
      if (seen.has(key)) continue;
      seen.add(key);
      records.push({
        code,
        code_key: key,
        lesson_id: lesson.id,
        lesson_title: lesson.title,
        batch_id: batchId,
        status: "unused",
        expires_at: expiresAt,
        note: "",
        created_by: actor?.name || "",
      });
    }
    for (const part of chunk(records, 400)) await db.entities.OnlineCode.bulkCreate(part);
    await audit(db, actor, "online_codes_generated", "OnlineCode", batchId, { lesson: lesson.title, count });
    return ok({
      batch_id: batchId,
      count: records.length,
      lesson_id: lesson.id,
      lesson_title: lesson.title,
      codes: records.map((r) => r.code),
    });
  }

  if (action === "onlineCodes.list") {
    const query: any = {};
    if (p.lesson_id) query.lesson_id = clean(p.lesson_id, 60);
    if (p.batch_id) query.batch_id = clean(p.batch_id, 40);
    if (p.status) query.status = p.status;
    const search = clean(p.search, 60);
    if (search) query.code_key = { $regex: normalize(search) };
    const limit = Math.min(2000, Math.max(20, Number(p.limit || 1000)));
    const items = rows(await db.entities.OnlineCode.filter(query, { sort: "-created_date", limit }));
    return ok({ items, has_more: items.length >= limit });
  }

  if (action === "onlineCodes.batches") {
    const recent = rows(await db.entities.OnlineCode.filter({}, { sort: "-created_date", limit: 2000 }));
    const map = new Map<string, any>();
    recent.forEach((item: any) => {
      const key = item.batch_id || "—";
      const entry = map.get(key) || {
        batch_id: key,
        lesson_id: item.lesson_id,
        lesson_title: item.lesson_title || "",
        created_date: item.created_date,
        expires_at: item.expires_at || "",
        total: 0,
        used: 0,
        revoked: 0,
      };
      entry.total += 1;
      if (item.status === "used") entry.used += 1;
      if (item.status === "revoked") entry.revoked += 1;
      map.set(key, entry);
    });
    return ok({ items: [...map.values()].slice(0, 40) });
  }

  if (action === "onlineCodes.revoke") {
    const record = await db.entities.OnlineCode.get(clean(p.id, 60)).catch(() => null);
    if (!record) return fail("الكود غير موجود");
    if (record.status === "used") return fail("الكود ده مستخدم — مش ممكن إلغاؤه");
    await db.entities.OnlineCode.update(record.id, { status: "revoked" });
    await audit(db, actor, "online_code_revoked", "OnlineCode", record.id, { code: record.code });
    return ok({ revoked: true });
  }

  if (action === "onlineCodes.deleteBatch") {
    if (!isAdmin) return fail("مسح دفعة أكواد متاح للمدير فقط");
    const batchId = clean(p.batch_id, 40);
    if (!batchId) return fail("اختار الدفعة الأول");
    await db.entities.OnlineCode.deleteMany({ batch_id: batchId });
    await audit(db, actor, "online_codes_batch_deleted", "OnlineCode", batchId, {});
    return ok({ deleted: true });
  }

  return null;
}