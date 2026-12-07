// ZAD LIVE — الحصص المباشرة على Zoom بلينك محمي بكود
import { rows, ok, fail, audit, notify, studentAudience, notifyMany, randomChars } from "./zad.ts";

const clean = (v: any, max = 300) => String(v || "").trim().slice(0, max);
export const newLiveCode = () => randomChars(6).toUpperCase();

export async function handleLiveAdmin({ db, action, p, guard, actor }: any) {
  if (action === "live.list") {
    if (guard("courses")) return guard("courses");
    const query: any = {};
    if (p.grade) query.grade = p.grade;
    const items = rows(await db.entities.LiveSession.filter(query, { sort: "session_at", limit: 300 }));
    const unlocks = rows(await db.entities.LiveUnlock.filter({}, { limit: 1000 }));
    return ok({
      items: items.map((s) => ({
        ...s,
        unlocks_count: unlocks.filter((u) => u.session_id === s.id).length,
      })),
    });
  }

  if (action === "live.save") {
    if (guard("courses")) return guard("courses");
    if (!clean(p.title)) return fail("اكتب عنوان الحصة");
    const data: any = {
      title: clean(p.title, 160),
      grade: clean(p.grade, 80),
      description: clean(p.description, 800),
      session_at: clean(p.session_at, 40),
      join_url: clean(p.join_url, 500),
      code_required: p.code_required !== false,
      order: Number(p.order || 0),
      status: p.status === "draft" ? "draft" : "published",
    };
    let code = clean(p.access_code, 12).toUpperCase();
    if (data.join_url && data.code_required && !code) code = newLiveCode();
    data.access_code = data.join_url ? code : "";
    const previous = p.id ? await db.entities.LiveSession.get(p.id).catch(() => null) : null;
    const saved = p.id
      ? await db.entities.LiveSession.update(p.id, data)
      : await db.entities.LiveSession.create(data);
    await audit(db, actor, p.id ? "live_updated" : "live_created", "LiveSession", saved.id, {
      title: data.title,
      at: data.session_at,
    });
    let notified = 0;
    if (data.status === "published" && previous?.status !== "published") {
      const audience = await studentAudience(db, data.grade, "");
      notified = await notifyMany(
        db,
        audience,
        "info",
        "حصة ZAD LIVE جديدة 🔴",
        `${data.title}${data.session_at ? ` — ${String(data.session_at).replace("T", " ")}` : ""}. الكود من المستر.`,
        "/portal/live",
      );
    }
    return ok({ item: saved, access_code: data.access_code, notified });
  }

  if (action === "live.delete") {
    if (guard("courses")) return guard("courses");
    await db.entities.LiveUnlock.deleteMany({ session_id: p.id });
    await db.entities.LiveSession.delete(p.id);
    await audit(db, actor, "live_deleted", "LiveSession", p.id, {});
    return ok({ deleted: true });
  }

  if (action === "live.unlocks") {
    if (guard("courses")) return guard("courses");
    const items = rows(await db.entities.LiveUnlock.filter({ session_id: p.session_id }, { sort: "-unlocked_at", limit: 500 }));
    return ok({ items });
  }

  return null;
}

export async function handleLiveStudent({ db, action, p, student }: any) {
  if (action === "live_sessions") {
    const items = rows(await db.entities.LiveSession.filter({ status: "published" }, { sort: "session_at", limit: 200 }))
      .filter((s) => !s.grade || s.grade === student.grade);
    const unlocks = rows(await db.entities.LiveUnlock.filter({ student_id: student.id }, { limit: 300 }));
    const unlocked = new Set(unlocks.map((u) => u.session_id));
    return ok({
      items: items.map((s) => {
        const hasLink = !!s.join_url;
        const open = unlocked.has(s.id) || !hasLink || s.code_required === false;
        return {
          ...s,
          access_code: "",
          has_link: hasLink,
          unlocked: open,
          join_url: open ? s.join_url || "" : "",
        };
      }),
    });
  }

  if (action === "live_unlock") {
    if (!p.id) return fail("اختار الحصة الأول");
    const session = await db.entities.LiveSession.get(p.id).catch(() => null);
    if (!session || session.status !== "published") return fail("الحصة غير متاحة");
    if (session.grade && session.grade !== student.grade) return fail("الحصة دي مش لصفك");
    if (!session.join_url) return fail("لينك الحصة لسه مش متاح");
    const entered = clean(p.code, 20).toUpperCase();
    if (!entered) return fail("اكتب كود الحصة");
    if (session.code_required !== false && entered !== String(session.access_code || "").toUpperCase()) {
      await audit(db, { type: "student", id: student.id, name: student.full_name }, "live_unlock_failed", "LiveSession", session.id, {
        title: session.title,
      });
      return fail("الكود غلط — راجع الكود اللي المستر باعتهولك");
    }
    const already = rows(await db.entities.LiveUnlock.filter({ student_id: student.id, session_id: session.id }, { limit: 1 }));
    if (!already.length) {
      await db.entities.LiveUnlock.create({
        student_id: student.id,
        student_name: student.full_name || "",
        student_code: student.code || "",
        session_id: session.id,
        session_title: session.title || "",
        unlocked_at: new Date().toISOString(),
      });
    }
    await audit(db, { type: "student", id: student.id, name: student.full_name }, "live_unlocked", "LiveSession", session.id, {
      title: session.title,
    });
    await notify(db, student.id, "success", "اتفتحت حصة ZAD LIVE", session.title || "", "/portal/live");
    return ok({ join_url: session.join_url, unlocked: true });
  }

  return null;
}