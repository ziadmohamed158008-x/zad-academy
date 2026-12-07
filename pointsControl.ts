// ZAD POINTS CONTROL — المستويات، الإنجازات، التعديل اليدوي، والترتيب الدوري
import { rows, ok, fail, audit, platformSettings } from "./zad.ts";

export const DEFAULT_LEVELS = [
  { id: "lvl-1", name: "مبتدئ", min_xp: 0, icon: "🌱", color: "blue", status: "active" },
  { id: "lvl-2", name: "متقدّم", min_xp: 100, icon: "⚡", color: "emerald", status: "active" },
  { id: "lvl-3", name: "محترف", min_xp: 300, icon: "🔥", color: "amber", status: "active" },
  { id: "lvl-4", name: "أسطورة", min_xp: 600, icon: "👑", color: "violet", status: "active" },
];

export const ACHIEVEMENT_METRICS = [
  { value: "xp", label: "نقاط الخبرة (XP)" },
  { value: "lessons", label: "عدد الدروس المكتملة" },
  { value: "full_marks", label: "عدد الدرجات النهائية" },
  { value: "streak", label: "أيام متتالية (استريك)" },
];

export const PERIODS = [
  { value: "day", label: "يومي" },
  { value: "week", label: "أسبوعي" },
  { value: "month", label: "شهري" },
  { value: "all", label: "عام" },
];

const PERIOD_DAYS = { day: 1, week: 7, month: 30 };

export async function levelList(db, onlyActive = true) {
  const query = onlyActive ? { status: "active" } : {};
  const items = rows(await db.entities.PointLevel.filter(query, { sort: "min_xp", limit: 100 }));
  if (!items.length && onlyActive) return DEFAULT_LEVELS;
  return items;
}

export function levelFor(levels, xp) {
  const sorted = [...levels].sort((a, b) => Number(a.min_xp || 0) - Number(b.min_xp || 0));
  let found = sorted[0] || DEFAULT_LEVELS[0];
  for (const level of sorted) {
    if (Number(xp || 0) >= Number(level.min_xp || 0)) found = level;
  }
  return found;
}

export function achievementProgress(items, stats) {
  return items.map((a) => {
    const value = Number(stats[a.metric] || 0);
    return { ...a, progress: value, earned: value >= Number(a.threshold || 0) };
  });
}

export async function buildLeaderboard(db, { period = "week", grade = "", group = "", studentId = "", limit = 20 } = {}) {
  const settings = await platformSettings(db);
  const resetAt = settings?.leaderboard_reset_at ? new Date(settings.leaderboard_reset_at).getTime() : 0;
  const days = PERIOD_DAYS[period] || 0;
  const periodFloor = days ? Date.now() - days * 86400000 : 0;
  const start = new Date(Math.max(periodFloor, resetAt || 0)).toISOString();
  const entries = rows(
    await db.entities.PointEntry.filter({ created_date: { $gte: start } }, { sort: "-created_date", limit: 1000 }),
  ).filter((e) => e.kind !== "redeem" && Number(e.amount || 0) > 0);
  const sums = new Map();
  for (const entry of entries) {
    sums.set(entry.student_id, (sums.get(entry.student_id) || 0) + Number(entry.amount || 0));
  }
  const query = { status: "active" };
  if (grade) query.grade = grade;
  if (group) query.group_id = group;
  const students = rows(await db.entities.Student.filter(query, { limit: 500 }));
  const levels = await levelList(db);
  const ranked = students
    .map((s) => ({
      id: s.id,
      display_name: String(s.full_name || "").trim().split(/\s+/)[0] || "طالب",
      initial: String(s.full_name || "ط").trim().charAt(0) || "ط",
      photo_url: s.photo_url || "",
      grade: s.grade || "",
      group: s.group || "",
      xp: sums.get(s.id) || 0,
      total_xp: Number(s.xp ?? s.points ?? 0),
      points: Number(s.points || 0),
      is_me: s.id === studentId,
    }))
    .filter((s) => s.xp > 0)
    .sort((a, b) => b.xp - a.xp || b.total_xp - a.total_xp)
    .map((s, index) => ({ ...s, rank: index + 1, level: levelFor(levels, s.total_xp) }));
  return {
    period,
    grade,
    group,
    reset_at: settings?.leaderboard_reset_at || "",
    rows: ranked.slice(0, limit),
    total: ranked.length,
    me: ranked.find((s) => s.id === studentId) || null,
    levels,
  };
}

export async function handlePointsControl({ db, action, p, isAdmin, account }) {
  const name = String(action || "");
  if (!(name.startsWith("points.") || name.startsWith("levels.") || name.startsWith("achievements."))) return null;
  if (name === "points.overview") return null;
  if (!isAdmin) return fail("إدارة النقاط متاحة للمدير فقط");

  const settings = await platformSettings(db);
  const saveSettings = async (patch) => {
    if (settings) return db.entities.Settings.update(settings.id, patch);
    return db.entities.Settings.create({ key: "platform", ...patch });
  };
  const actorName = account?.full_name || account?.email || "admin";

  if (name === "points.control") {
    const [entries, levels, achievements, rewards, redemptions, top] = await Promise.all([
      db.entities.PointEntry.filter({}, { sort: "-created_date", limit: 60 }),
      levelList(db, false),
      db.entities.Achievement.filter({}, { sort: "created_date", limit: 100 }),
      db.entities.Reward.filter({}, { sort: "cost_points", limit: 100 }),
      db.entities.RewardRedemption.filter({}, { sort: "-created_date", limit: 50 }),
      db.entities.Student.filter({}, { sort: "-points", limit: 20 }),
    ]);
    return ok({
      settings: settings || {},
      rules: {
        lesson: Number(settings?.points_per_lesson ?? 10),
        exam_pass: Number(settings?.points_per_exam_pass ?? 20),
        full_marks: Number(settings?.points_per_full_marks ?? 30),
        attendance: Number(settings?.points_per_attendance ?? 5),
        homework: Number(settings?.points_per_homework ?? 10),
        center_exam: Number(settings?.points_per_center_exam ?? 15),
      },
      levels: rows(levels),
      achievements: rows(achievements),
      entries: rows(entries),
      rewards: rows(rewards),
      redemptions: rows(redemptions),
      top: rows(top).map((s) => ({
        id: s.id,
        full_name: s.full_name,
        code: s.code,
        grade: s.grade,
        points: Number(s.points || 0),
        xp: Number(s.xp ?? s.points ?? 0),
        streak_days: Number(s.streak_days || 0),
      })),
    });
  }

  if (name === "points.toggle") {
    await saveSettings({ points_enabled: !!p.enabled });
    await audit(db, { type: "staff", id: account?.id, name: actorName }, p.enabled ? "points_enabled" : "points_disabled", "Settings", settings?.id || "", {});
    return ok({ enabled: !!p.enabled });
  }

  if (name === "points.store_toggle") {
    await saveSettings({ rewards_store_enabled: !!p.enabled });
    await audit(db, { type: "staff", id: account?.id, name: actorName }, "rewards_store_toggled", "Settings", settings?.id || "", { enabled: !!p.enabled });
    return ok({ enabled: !!p.enabled });
  }

  if (name === "points.rules") {
    const lesson = Math.max(0, Math.round(Number(p.lesson || 0)));
    const examPass = Math.max(0, Math.round(Number(p.exam_pass || 0)));
    const fullMarks = Math.max(0, Math.round(Number(p.full_marks || 0)));
    const attendance = Math.max(0, Math.round(Number(p.attendance || 0)));
    const homework = Math.max(0, Math.round(Number(p.homework || 0)));
    const centerExam = Math.max(0, Math.round(Number(p.center_exam || 0)));
    await saveSettings({
      points_per_lesson: lesson,
      points_per_exam_pass: examPass,
      points_per_full_marks: fullMarks,
      points_per_attendance: attendance,
      points_per_homework: homework,
      points_per_center_exam: centerExam,
    });
    await audit(db, { type: "staff", id: account?.id, name: actorName }, "points_rules_updated", "Settings", settings?.id || "", { lesson, examPass, fullMarks, attendance, homework, centerExam });
    return ok({ rules: { lesson, exam_pass: examPass, full_marks: fullMarks, attendance, homework, center_exam: centerExam } });
  }

  if (name === "points.reset_leaderboard") {
    const reset_at = new Date().toISOString();
    await saveSettings({ leaderboard_reset_at: reset_at });
    await audit(db, { type: "staff", id: account?.id, name: actorName }, "leaderboard_reset", "Settings", settings?.id || "", { reset_at });
    return ok({ reset_at });
  }

  if (name === "points.adjust") {
    const amount = Math.round(Number(p.amount || 0));
    const reason = String(p.reason || "").trim();
    if (!amount) return fail("أدخل عدد نقاط صحيح");
    if (!reason) return fail("لازم تكتب سبب التعديل");
    const code = String(p.student_code || "").trim().toUpperCase();
    const found = code
      ? rows(await db.entities.Student.filter({ code }, { limit: 1 }))
      : p.student_id
        ? rows(await db.entities.Student.filter({ id: p.student_id }, { limit: 1 }))
        : [];
    const student = found[0];
    if (!student) return fail("مفيش طالب بالكود ده");
    const recent = rows(
      await db.entities.PointEntry.filter({ student_id: student.id, kind: "admin", amount, reason }, { sort: "-created_date", limit: 1 }),
    )[0];
    if (recent && Date.now() - new Date(recent.created_date).getTime() < 60000) {
      return fail("التعديل ده اتسجل قبل كده من دقيقة — راجع سجل النقاط الأول");
    }
    const total = Number(student.points || 0) + amount;
    if (total < 0) return fail("النقاط المتاحة للطالب أقل من الخصم المطلوب");
    await db.entities.Student.update(student.id, { points: total });
    await db.entities.PointEntry.create({
      student_id: student.id,
      student_name: student.full_name,
      amount,
      kind: "admin",
      reason,
      ref_type: "manual",
      actor: actorName,
    });
    await audit(db, { type: "staff", id: account?.id, name: actorName }, "points_adjusted", "Student", student.id, { amount, reason, total });
    return ok({ total, student: { id: student.id, full_name: student.full_name, code: student.code } });
  }

  if (name === "levels.save") {
    if (!p.name) return fail("اسم المستوى مطلوب");
    const data = {
      name: p.name,
      min_xp: Math.max(0, Math.round(Number(p.min_xp || 0))),
      icon: p.icon || "⭐",
      color: ["blue", "emerald", "amber", "violet", "rose"].includes(p.color) ? p.color : "blue",
      status: p.status === "inactive" ? "inactive" : "active",
    };
    const saved = p.id
      ? await db.entities.PointLevel.update(p.id, data)
      : await db.entities.PointLevel.create(data);
    await audit(db, { type: "staff", id: account?.id, name: actorName }, p.id ? "level_updated" : "level_created", "PointLevel", saved.id, { name: data.name });
    return ok({ level: saved });
  }

  if (name === "levels.delete") {
    await db.entities.PointLevel.delete(p.id);
    await audit(db, { type: "staff", id: account?.id, name: actorName }, "level_deleted", "PointLevel", p.id, {});
    return ok({ deleted: true });
  }

  if (name === "achievements.save") {
    if (!p.title) return fail("اسم الإنجاز مطلوب");
    const metric = ["xp", "lessons", "full_marks", "streak"].includes(p.metric) ? p.metric : "xp";
    const data = {
      title: p.title,
      description: p.description || "",
      icon: p.icon || "🏅",
      metric,
      threshold: Math.max(1, Math.round(Number(p.threshold || 1))),
      status: p.status === "inactive" ? "inactive" : "active",
    };
    const saved = p.id
      ? await db.entities.Achievement.update(p.id, data)
      : await db.entities.Achievement.create(data);
    await audit(db, { type: "staff", id: account?.id, name: actorName }, p.id ? "achievement_updated" : "achievement_created", "Achievement", saved.id, { title: data.title });
    return ok({ achievement: saved });
  }

  if (name === "achievements.delete") {
    await db.entities.Achievement.delete(p.id);
    await audit(db, { type: "staff", id: account?.id, name: actorName }, "achievement_deleted", "Achievement", p.id, {});
    return ok({ deleted: true });
  }

  return null;
}