// حصص السنتر: إنشاء حصة لمجموعة، واختيارها بعد كده في الحضور والدفع وتصحيح الواجب
import { rows, ok, fail, audit, todayISO } from "./zad.ts";

const clean = (v: any, max = 300) => String(v || "").trim().slice(0, max);

export async function handleSessionsAdmin({ db, action, p, guard, actor, account }: any) {
  if (action === "sessions.list") {
    if (guard("attendance")) return guard("attendance");
    const query: any = {};
    if (p.group_id) query.group_id = p.group_id;
    if (p.session_date) query.session_date = p.session_date;
    if (p.center_id) query.center_id = p.center_id;
    return ok({ items: rows(await db.entities.CenterSession.filter(query, { sort: "-session_date", limit: 200 })) });
  }

  if (action === "sessions.options") {
    if (guard("attendance")) return guard("attendance");
    const items = rows(await db.entities.CenterSession.filter({}, { sort: "-session_date", limit: 150 }));
    return ok({
      items: items.map((s: any) => ({
        id: s.id,
        title: s.title || "حصة",
        group_id: s.group_id || "",
        group_name: s.group_name || "",
        grade: s.grade || "",
        session_date: s.session_date || "",
        start_time: s.start_time || "",
        price_piastres: Number(s.price_piastres || 0),
        supp_lesson_id: s.supp_lesson_id || "",
        status: s.status || "scheduled",
        label: `${s.group_name || "مجموعة"} — ${s.title || "حصة"} · ${s.session_date || ""}${s.start_time ? ` ${s.start_time}` : ""}`,
      })),
    });
  }

  if (action === "sessions.save") {
    if (guard("attendance")) return guard("attendance");
    if (!p.group_id) return fail("اختر مجموعة السنتر أولاً");
    const group = await db.entities.CenterGroup.get(p.group_id).catch(() => null);
    if (!group) return fail("المجموعة غير موجودة");
    const session_date = String(p.session_date || "").slice(0, 10) || todayISO();
    const data = {
      center_id: group.center_id || "",
      group_id: group.id,
      group_name: group.name || "",
      grade: group.grade || "",
      title: clean(p.title, 120) || "حصة",
      session_date,
      start_time: clean(p.start_time, 20),
      price_piastres: Math.max(0, Math.round(Number(p.price_piastres || 0))),
      supp_lesson_id: p.supp_lesson_id || "",
      note: clean(p.note, 800),
      status: p.status === "done" || p.status === "cancelled" ? p.status : "scheduled",
      created_by: account.full_name || account.email,
    };
    const saved = p.id
      ? await db.entities.CenterSession.update(p.id, data)
      : await db.entities.CenterSession.create(data);
    await audit(db, actor, p.id ? "center_session_updated" : "center_session_created", "CenterSession", saved.id, {
      group: data.group_name,
      date: data.session_date,
    });
    return ok({ session: saved });
  }

  if (action === "sessions.status") {
    if (guard("attendance")) return guard("attendance");
    const status = ["scheduled", "done", "cancelled"].includes(p.status) ? p.status : "scheduled";
    const session = await db.entities.CenterSession.update(p.id, { status });
    await audit(db, actor, "center_session_status", "CenterSession", p.id, { status });
    return ok({ session });
  }

  if (action === "sessions.delete") {
    if (guard("attendance")) return guard("attendance");
    await db.entities.CenterSession.delete(p.id);
    await audit(db, actor, "center_session_deleted", "CenterSession", p.id, {});
    return ok({ deleted: true });
  }

  /* -------------------- الحصص الثابتة لكل مجموعة -------------------- */
  if (action === "sessionTemplates.list") {
    if (guard("attendance")) return guard("attendance");
    const query: any = {};
    if (p.group_id) query.group_id = p.group_id;
    const items = rows(await db.entities.GroupSession.filter(query, { sort: "weekday", limit: 300 }));
    return ok({ items });
  }

  if (action === "sessionTemplates.save") {
    if (guard("attendance")) return guard("attendance");
    if (!p.group_id) return fail("اختر مجموعة السنتر أولاً");
    const group = await db.entities.CenterGroup.get(p.group_id).catch(() => null);
    if (!group) return fail("المجموعة غير موجودة");
    const data = {
      group_id: group.id,
      group_name: group.name || "",
      grade: group.grade || "",
      center_id: group.center_id || "",
      title: clean(p.title, 120) || "حصة",
      weekday: Math.min(6, Math.max(0, Number(p.weekday ?? 6))),
      start_time: clean(p.start_time, 20),
      price_piastres: Math.max(0, Math.round(Number(p.price_piastres || 0))),
      supp_lesson_id: p.supp_lesson_id || "",
      lesson_id: p.lesson_id || "",
      note: clean(p.note, 800),
      status: p.status === "inactive" ? "inactive" : "active",
    };
    const saved = p.id
      ? await db.entities.GroupSession.update(p.id, data)
      : await db.entities.GroupSession.create(data);
    await audit(db, actor, p.id ? "group_session_updated" : "group_session_created", "GroupSession", saved.id, {
      group: data.group_name,
      title: data.title,
    });
    return ok({ template: saved });
  }

  if (action === "sessionTemplates.delete") {
    if (guard("attendance")) return guard("attendance");
    await db.entities.GroupSession.delete(p.id);
    await audit(db, actor, "group_session_deleted", "GroupSession", p.id, {});
    return ok({ deleted: true });
  }

  // تثبيت الحصة: الحصة الثابتة بتتفتح على التاريخ المطلوب بدل إنشاء حصة جديدة كل مرة
  if (action === "sessions.ensure") {
    if (guard("attendance")) return guard("attendance");
    const template = await db.entities.GroupSession.get(p.template_id).catch(() => null);
    if (!template) return fail("الحصة الثابتة غير موجودة");
    const date = String(p.session_date || "").slice(0, 10) || todayISO();
    const existing = rows(await db.entities.CenterSession.filter({ template_id: template.id, session_date: date }, { limit: 1 }))[0];
    if (existing) return ok({ session: existing, created: false });
    const group = template.group_id ? await db.entities.CenterGroup.get(template.group_id).catch(() => null) : null;
    const session = await db.entities.CenterSession.create({
      template_id: template.id,
      center_id: template.center_id || group?.center_id || "",
      group_id: template.group_id || "",
      group_name: template.group_name || group?.name || "",
      grade: template.grade || group?.grade || "",
      title: template.title || "حصة",
      session_date: date,
      start_time: template.start_time || "",
      price_piastres: Number(template.price_piastres || 0),
      supp_lesson_id: template.supp_lesson_id || "",
      note: template.note || "",
      status: "scheduled",
      created_by: account?.full_name || account?.email || "",
    });
    await audit(db, actor, "center_session_ensured", "CenterSession", session.id, { template: template.title, date });
    return ok({ session, created: true });
  }

  return null;
}