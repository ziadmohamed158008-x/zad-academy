// ZAD AVATAR — شخصية الطالب الافتراضية: ملابس وإكسسوارات وألقاب بتتفتح بالنقاط + المستويات والترتيب وأبطال الأسبوع
import { rows, ok, fail, audit, notify } from "./zad.ts";
import { levelList, levelFor, buildLeaderboard, achievementProgress } from "./pointsControl.ts";

const clean = (v: any, max = 120) => String(v || "").trim().slice(0, max);
const COLORS = ["blue", "emerald", "amber", "violet", "rose"];

export const AVATAR_CATEGORIES = [
  { value: "outfit", label: "ملابس" },
  { value: "hat", label: "طاقية" },
  { value: "accessory", label: "إكسسوار" },
  { value: "pet", label: "حيوان أليف" },
  { value: "frame", label: "إطار" },
  { value: "title", label: "لقب" },
];

export const AVATAR_SLOTS = ["outfit", "hat", "accessory", "pet", "frame"];

export const LOOK_GENDERS = [
  { value: "all", label: "كل الطلاب" },
  { value: "male", label: "طلبة" },
  { value: "female", label: "طالبات" },
];

// صور الأفاتار الجاهزة اللي الإدارة بترفعها والطالب بيختار منها شكله
async function looksList(db: any) {
  return rows(await db.entities.AvatarLook.filter({ status: "available" }, { sort: "order", limit: 300 }));
}

async function itemsList(db: any) {
  return rows(await db.entities.AvatarItem.filter({ status: "available" }, { sort: "order", limit: 200 }));
}

function readAvatar(student: any) {
  let parsed: any = {};
  try {
    parsed = JSON.parse(student?.avatar_json || "{}") || {};
  } catch {
    parsed = {};
  }
  const equipped: any = {};
  AVATAR_SLOTS.forEach((slot) => {
    if (parsed?.equipped?.[slot]) equipped[slot] = String(parsed.equipped[slot]);
  });
  return { equipped, owned: Array.isArray(parsed?.owned) ? parsed.owned.filter(Boolean) : [] };
}

function writeAvatar(state: any) {
  return JSON.stringify({ equipped: state.equipped || {}, owned: state.owned || [] });
}

function buildState(student: any, items: any[], levels: any[]) {
  const avatar = readAvatar(student);
  const xp = Number(student?.xp ?? student?.points ?? 0);
  const level: any = levelFor(levels, xp);
  const sorted = [...levels].sort((a: any, b: any) => Number(a.min_xp || 0) - Number(b.min_xp || 0));
  const next: any = sorted.find((l: any) => Number(l.min_xp || 0) > xp) || null;
  const floor = Number(level?.min_xp || 0);
  const ceiling = next ? Number(next.min_xp || 0) : xp + 1;
  const percent = next ? Math.max(0, Math.min(100, Math.round(((xp - floor) / Math.max(1, ceiling - floor)) * 100))) : 100;
  const owned = new Set(avatar.owned);
  return {
    xp,
    points: Number(student?.points || 0),
    gender: student?.gender === "female" ? "female" : "male",
    coins: Number(student?.coins || 0),
    streak_days: Number(student?.streak_days || 0),
    title: student?.title || "",
    photo_url: student?.photo_url || "",
    look_id: student?.avatar_look_id || "",
    look_url: student?.avatar_look_url || "",
    look_name: student?.avatar_look_name || "",
    level: { name: level?.name || "مبتدئ", icon: level?.icon || "⭐", color: COLORS.includes(level?.color) ? level.color : "blue" },
    next_level: next ? { name: next.name, icon: next.icon || "⭐", min_xp: Number(next.min_xp || 0) } : null,
    percent,
    remaining: next ? Math.max(0, Number(next.min_xp || 0) - xp) : 0,
    equipped: avatar.equipped,
    owned: [...owned],
    items: items.map((item: any) => ({
      id: item.id,
      name: item.name || "",
      category: item.category || "accessory",
      emoji: item.emoji || "🎁",
      color: COLORS.includes(item.color) ? item.color : "blue",
      cost_points: Number(item.cost_points || 0),
      level_required: Number(item.level_required || 0),
      owned: owned.has(item.id),
      equipped: Object.values(avatar.equipped).includes(item.id),
    })),
    categories: AVATAR_CATEGORIES,
  };
}

export async function handleAvatarStudent({ db, action, p, student, isParent }: any) {
  const name = String(action || "");
  if (!name.startsWith("avatar_")) return null;

  if (name === "avatar_look") {
    if (isParent) return fail("الشخصية متاحة من حساب الطالب");
    const updated = await setLook(db, student, String(p.look_id || ""));
    if (!updated) return fail("الأفاتار غير متاح");
    await audit(db, { type: "student", id: student.id, name: student.full_name }, "avatar_look_picked", "AvatarLook", updated.avatar_look_id || "", {
      look: updated.avatar_look_name || "",
    });
    return ok(buildState(updated, await itemsList(db), await levelList(db)));
  }

  if (name === "avatar_get") {
    const [items, levels, weekly, allTime, achievements, progress, attempts, looks] = await Promise.all([
      itemsList(db),
      levelList(db),
      buildLeaderboard(db, { period: "week", grade: student.grade || "", studentId: student.id, limit: 5 }),
      buildLeaderboard(db, { period: "all", grade: student.grade || "", studentId: student.id, limit: 10 }),
      db.entities.Achievement.filter({ status: "active" }, { limit: 50 }),
      db.entities.LessonProgress.filter({ student_id: student.id, completed: true }, { limit: 300 }),
      db.entities.ExamAttempt.filter({ student_id: student.id }, { limit: 200 }),
      looksList(db),
    ]);
    const badges = achievementProgress(rows(achievements), {
      xp: Number(student.xp ?? student.points ?? 0),
      lessons: rows(progress).length,
      full_marks: rows(attempts).filter((a: any) => Number(a.max_score || 0) > 0 && Number(a.score || 0) >= Number(a.max_score)).length,
      streak: Number(student.streak_days || 0),
    }).map((b: any) => ({
      id: b.id,
      name: b.name || "شارة",
      icon: b.icon || "🏅",
      progress: Number(b.progress || 0),
      threshold: Number(b.threshold || 0),
      earned: !!b.earned,
    }));
    return ok({
      ...buildState(student, items, levels),
      name: student.full_name || "",
      code: student.code || "",
      grade: student.grade || "",
      group: student.group || "",
      weekly_champions: weekly.rows || [],
      grade_top: allTime.rows || [],
      badges,
      looks: looks.map((look: any) => ({
        id: look.id,
        name: look.name || "أفاتار",
        image_url: look.image_url || "",
        gender: look.gender || "all",
      })),
      read_only: !!isParent,
    });
  }

  if (name === "avatar_gender") {
    if (isParent) return fail("الشخصية متاحة من حساب الطالب");
    const gender = p.gender === "female" ? "female" : "male";
    const updated = await db.entities.Student.update(student.id, { gender });
    return ok(buildState(updated, await itemsList(db), await levelList(db)));
  }

  if (name === "avatar_buy") {
    if (isParent) return fail("الشخصية والشراء متاحين من حساب الطالب");
    const item = rows(await db.entities.AvatarItem.filter({ id: p.item_id, status: "available" }, { limit: 1 }))[0];
    if (!item) return fail("العنصر غير متاح");
    const state = readAvatar(student);
    if (state.owned.includes(item.id)) return fail("العنصر عندك بالفعل");
    const levels = await levelList(db);
    const xp = Number(student.xp ?? student.points ?? 0);
    const balance = Number(student.points || 0);
    const required = Number(item.level_required || 0);
    if (required > 0 && Number(levelFor(levels, xp)?.min_xp || 0) < required) {
      return fail(`العنصر ده بيفتح عند ${required} نقطة خبرة`);
    }
    const cost = Math.max(0, Number(item.cost_points || 0));
    if (balance < cost) return fail("نقاطك مش كفاية للعنصر ده");
    if (cost > 0) {
      await db.entities.Student.update(student.id, { points: balance - cost });
      await db.entities.PointEntry.create({
        student_id: student.id,
        student_name: student.full_name || "",
        amount: -cost,
        kind: "avatar",
        reason: `شخصية ZAD — ${item.name}`,
        ref_type: "avatar_item",
        ref_id: item.id,
        actor: student.full_name || "student",
      });
    }
    const owned = [...state.owned, item.id];
    const equipped = { ...state.equipped };
    if (AVATAR_SLOTS.includes(item.category)) equipped[item.category] = item.id;
    const patch: any = { avatar_json: writeAvatar({ owned, equipped }) };
    if (item.category === "title") patch.title = item.name;
    const updated = await db.entities.Student.update(student.id, patch);
    await audit(db, { type: "student", id: student.id, name: student.full_name }, "avatar_item_bought", "AvatarItem", item.id, {
      name: item.name,
      cost,
    });
    return ok({ ...buildState(updated, await itemsList(db), levels), bought: item.name });
  }

  if (name === "avatar_equip") {
    if (isParent) return fail("الشخصية متاحة من حساب الطالب");
    const state = readAvatar(student);
    const slot = String(p.category || "");
    const itemId = String(p.item_id || "");
    const equipped = { ...state.equipped };
    let title = student.title || "";
    if (!itemId) {
      if (slot === "title") title = "";
      else if (AVATAR_SLOTS.includes(slot)) delete equipped[slot];
      else return fail("نوع غير صحيح");
    } else {
      const item = rows(await db.entities.AvatarItem.filter({ id: itemId }, { limit: 1 }))[0];
      if (!item) return fail("العنصر غير موجود");
      if (!state.owned.includes(item.id)) return fail("لازم تشتري العنصر الأول");
      if (item.category === "title") title = item.name || "";
      else if (AVATAR_SLOTS.includes(item.category)) equipped[item.category] = item.id;
      else return fail("نوع غير صحيح");
    }
    const updated = await db.entities.Student.update(student.id, {
      avatar_json: writeAvatar({ owned: state.owned, equipped }),
      title,
    });
    return ok(buildState(updated, await itemsList(db), await levelList(db)));
  }

  return fail("إجراء غير معروف");
}

// اختيار الأفاتار الجاهز أو إلغاء الاختيار
async function setLook(db: any, student: any, lookId: string) {
  if (!lookId) {
    const cleared = await db.entities.Student.update(student.id, {
      avatar_look_id: "",
      avatar_look_url: "",
      avatar_look_name: "",
    });
    return cleared;
  }
  const look = rows(await db.entities.AvatarLook.filter({ id: lookId, status: "available" }, { limit: 1 }))[0];
  if (!look) return null;
  return db.entities.Student.update(student.id, {
    avatar_look_id: look.id,
    avatar_look_url: look.image_url || "",
    avatar_look_name: look.name || "",
  });
}

export async function handleAvatarAdmin({ db, action, p, isAdmin, actor, guard }: any) {
  const name = String(action || "");
  if (!name.startsWith("avatarItems.") && !name.startsWith("avatarLooks.") && name !== "avatar.grant") return null;

  if (name === "avatarLooks.list") {
    if (guard("students.view")) return guard("students.view");
    return ok({ items: rows(await db.entities.AvatarLook.filter({}, { sort: "order", limit: 300 })), genders: LOOK_GENDERS });
  }

  if (name === "avatarLooks.save") {
    if (!isAdmin) return fail("إدارة صور الأفاتار متاحة للمدير فقط");
    if (!p.name) return fail("اسم الأفاتار مطلوب");
    if (!p.image_url) return fail("ارفع صورة الأفاتار الأول");
    const data = {
      name: clean(p.name),
      image_url: clean(p.image_url, 500),
      gender: LOOK_GENDERS.some((g) => g.value === p.gender) ? p.gender : "all",
      order: Number(p.order || 0),
      note: clean(p.note, 300),
      status: p.status === "hidden" ? "hidden" : "available",
    };
    const saved = p.id ? await db.entities.AvatarLook.update(p.id, data) : await db.entities.AvatarLook.create(data);
    await audit(db, actor, p.id ? "avatar_look_updated" : "avatar_look_created", "AvatarLook", saved.id, { name: data.name });
    return ok({ look: saved });
  }

  if (name === "avatarLooks.delete") {
    if (!isAdmin) return fail("إدارة صور الأفاتار متاحة للمدير فقط");
    await db.entities.AvatarLook.delete(p.id);
    await audit(db, actor, "avatar_look_deleted", "AvatarLook", p.id, {});
    return ok({ deleted: true });
  }

  if (name === "avatarItems.list") {
    if (guard("students.view")) return guard("students.view");
    return ok({ items: rows(await db.entities.AvatarItem.filter({}, { sort: "order", limit: 300 })), categories: AVATAR_CATEGORIES });
  }

  if (name === "avatarItems.save") {
    if (!isAdmin) return fail("إدارة عناصر الشخصية متاحة للمدير فقط");
    if (!p.name) return fail("اسم العنصر مطلوب");
    const data = {
      name: clean(p.name),
      category: AVATAR_CATEGORIES.some((c) => c.value === p.category) ? p.category : "accessory",
      emoji: clean(p.emoji, 8) || "🎁",
      color: COLORS.includes(p.color) ? p.color : "blue",
      cost_points: Math.max(0, Math.round(Number(p.cost_points || 0))),
      level_required: Math.max(0, Math.round(Number(p.level_required || 0))),
      order: Number(p.order || 0),
      note: clean(p.note, 300),
      status: p.status === "hidden" ? "hidden" : "available",
    };
    const saved = p.id ? await db.entities.AvatarItem.update(p.id, data) : await db.entities.AvatarItem.create(data);
    await audit(db, actor, p.id ? "avatar_item_updated" : "avatar_item_created", "AvatarItem", saved.id, { name: data.name });
    return ok({ item: saved });
  }

  if (name === "avatarItems.delete") {
    if (!isAdmin) return fail("إدارة عناصر الشخصية متاحة للمدير فقط");
    await db.entities.AvatarItem.delete(p.id);
    await audit(db, actor, "avatar_item_deleted", "AvatarItem", p.id, {});
    return ok({ deleted: true });
  }

  if (name === "avatar.grant") {
    if (!isAdmin) return fail("متاح للمدير فقط");
    const target = await db.entities.Student.get(p.student_id).catch(() => null);
    if (!target) return fail("الطالب غير موجود");
    const coins = Math.round(Number(p.coins || 0));
    const xp = Math.round(Number(p.points || 0));
    const patch: any = {};
    if (coins) patch.coins = Math.max(0, Number(target.coins || 0) + coins);
    if (xp) patch.points = Math.max(0, Number(target.points || 0) + xp);
    if (p.title !== undefined) patch.title = clean(p.title, 60);
    if (!Object.keys(patch).length) return fail("حدد عملات أو نقاط أو لقب");
    const updated = await db.entities.Student.update(target.id, patch);
    if (xp) {
      await db.entities.PointEntry.create({
        student_id: target.id,
        student_name: target.full_name || "",
        amount: xp,
        kind: "admin",
        reason: clean(p.note, 200) || "نقاط من الإدارة",
        actor: actor?.name || "admin",
      });
    }
    const parts = [];
    if (coins) parts.push(`${coins} عملة ZAD`);
    if (xp) parts.push(`${xp} نقطة`);
    if (patch.title !== undefined) parts.push(`لقب «${patch.title}»`);
    await notify(db, target.id, "success", "تحديث في شخصيتك 🎮", parts.join(" • "), "/portal/avatar");
    await audit(db, actor, "avatar_granted", "Student", target.id, { coins, xp });
    return ok({ student: { id: updated.id, coins: Number(updated.coins || 0), points: Number(updated.points || 0), title: updated.title || "" } });
  }

  return null;
}