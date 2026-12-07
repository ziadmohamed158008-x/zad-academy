// واجب السنتر: تسجيل مين حلّ الواجب ومين لأ، مع بيانات ولي الأمر للتواصل
import { normalizeCode, normalizePhone, todayISO, rows, ok, fail, audit, notify } from "./zad.ts";

function toOption(s) {
  return {
    id: s.id,
    full_name: s.full_name || "",
    code: s.code || "",
    grade: s.grade || "",
    group: s.group || "",
    guardian_phone: normalizePhone(s.guardian_phone || s.contact_phone || ""),
  };
}

async function groupName(db, id) {
  if (!id) return "";
  try {
    const g = await db.entities.CenterGroup.get(id);
    return g?.name || "";
  } catch {
    return "";
  }
}

export async function handleCenterHomework({ db, action, p, guard, actor, account }) {
  if (!String(action || "").startsWith("chw.")) return null;
  const denied = guard("homework");
  if (denied) return denied;

  if (action === "chw.list") {
    const items = rows(await db.entities.CenterHomework.filter({}, { sort: "-session_date", limit: 100 }));
    const records = rows(await db.entities.CenterHomeworkRecord.filter({}, { limit: 2000 }));
    return ok({
      items: items.map((h) => {
        const mine = records.filter((r) => r.homework_id === h.id);
        return {
          ...h,
          total_count: mine.length,
          solved_count: mine.filter((r) => r.solved).length,
          missing_count: mine.filter((r) => !r.solved).length,
        };
      }),
    });
  }

  if (action === "chw.save") {
    if (!String(p.title || "").trim()) return fail("اكتب اسم الواجب أولاً");
    const data = {
      title: String(p.title).trim(),
      grade: p.grade || "",
      group_id: p.group_id || "",
      group_name: p.group_id ? await groupName(db, p.group_id) : "",
      session_date: p.session_date || todayISO(),
      note: p.note || "",
      status: p.status === "closed" ? "closed" : "open",
      created_by: account.full_name || account.email,
    };
    const saved = p.id
      ? await db.entities.CenterHomework.update(p.id, data)
      : await db.entities.CenterHomework.create(data);
    await audit(db, actor, p.id ? "center_homework_updated" : "center_homework_created", "CenterHomework", saved.id, { title: data.title });
    return ok({ homework: saved });
  }

  if (action === "chw.delete") {
    await db.entities.CenterHomeworkRecord.deleteMany({ homework_id: p.id });
    await db.entities.CenterHomework.delete(p.id);
    await audit(db, actor, "center_homework_deleted", "CenterHomework", p.id, {});
    return ok({ deleted: true });
  }

  if (action === "chw.records") {
    const items = rows(await db.entities.CenterHomeworkRecord.filter({ homework_id: p.homework_id }, { sort: "-recorded_at", limit: 500 }));
    return ok({ items });
  }

  if (action === "chw.lookup") {
    const raw = String(p.q || "").trim();
    if (!raw) return fail("اكتب اسم الطالب أو كوده");
    // لو الكود جاي من QR على شكل رابط، ناخد آخر جزء منه
    const cleaned = raw.includes("/") ? raw.split("/").filter(Boolean).pop() || raw : raw;
    const text = cleaned.split("?")[0].replace(/^code=/i, "");
    const code = normalizeCode(text);
    const found = rows(
      await db.entities.Student.filter(
        { $or: [{ full_name: { $regex: text } }, { code: { $regex: code } }] },
        { limit: 8 },
      ),
    );
    if (!found.length) return fail("لا يوجد طالب بالاسم أو الكود ده");
    return ok({ items: found.map(toOption) });
  }

  if (action === "chw.mark") {
    if (!p.homework_id || !p.student_id) return fail("اختار الواجب والطالب");
    const homework = await db.entities.CenterHomework.get(p.homework_id);
    if (!homework) return fail("الواجب غير موجود");
    const student = await db.entities.Student.get(p.student_id);
    if (!student) return fail("الطالب غير موجود");
    const existing = rows(
      await db.entities.CenterHomeworkRecord.filter({ homework_id: p.homework_id, student_id: p.student_id }, { limit: 1 }),
    );
    const data = {
      homework_id: p.homework_id,
      homework_title: homework.title,
      student_id: student.id,
      student_name: student.full_name || "",
      student_code: student.code || "",
      group: student.group || "",
      guardian_phone: normalizePhone(student.guardian_phone || student.contact_phone || ""),
      solved: p.solved !== false,
      note: p.note || "",
      recorded_by: account.full_name || account.email,
      recorded_at: new Date().toISOString(),
    };
    const record = existing.length
      ? await db.entities.CenterHomeworkRecord.update(existing[0].id, data)
      : await db.entities.CenterHomeworkRecord.create(data);
    await audit(
      db,
      actor,
      data.solved ? "center_homework_solved" : "center_homework_missing",
      "CenterHomeworkRecord",
      record.id,
      { student: data.student_name, homework: data.homework_title },
    );
    // تتسجل في سجل الطالب (يظهر لولي الأمر) + إشعار للطالب
    await audit(
      db,
      { type: "student", id: student.id, name: student.full_name || "" },
      data.solved ? "center_homework_solved" : "center_homework_missing",
      "CenterHomework",
      homework.id,
      { homework: data.homework_title, solved: data.solved },
    );
    await notify(
      db,
      student.id,
      data.solved ? "success" : "reminder",
      "واجب السنتر",
      `${data.homework_title} — ${data.solved ? "تم تسليمه ✅" : "لسه ما اتسلّمش ❌"}`,
      "/portal/homework",
    );
    return ok({ record });
  }

  if (action === "chw.unmark") {
    await db.entities.CenterHomeworkRecord.delete(p.id);
    return ok({ deleted: true });
  }

  return fail("إجراء غير معروف");
}