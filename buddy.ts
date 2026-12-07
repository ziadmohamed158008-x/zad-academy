// STUDY STREAK BUDDY: أصدقاء + شراكة مذاكرة + احتساب الاستريك من قاعدة البيانات
// كل الحسابات على توقيت القاهرة، والنشاط بيتحسب مرة واحدة بس لكل عنصر حقيقي
import { rows, ok, fail, audit, notify, awardPoints, platformSettings } from "./zad.ts";

export const STAGES = [3, 7, 15, 30, 60, 100];
const CAIRO = "Africa/Cairo";
const DAY_NAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export const DEFAULT_BUDDY_CONFIG = {
  key: "buddy",
  enabled: true,
  activities: ["play", "exam", "homework"],
  min_daily: 3,
  max_partners: 1,
  reward_3: 30,
  reward_7: 70,
  reward_15: 150,
  reward_30: 300,
  reward_60: 600,
  reward_100: 1000,
  note: "",
};

export function cairoDay(date: any = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: CAIRO, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date instanceof Date ? date : new Date(date));
}

function cairoHour(date: any = new Date()) {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: CAIRO, hour: "2-digit", hour12: false }).format(date));
}

function dayShift(iso: string, delta: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export function dayName(iso: string) {
  const d = new Date(`${String(iso || "").slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : DAY_NAMES[d.getUTCDay()];
}

export async function buddyConfig(db: any) {
  const found = rows(await db.entities.StudyConfig.filter({ key: "buddy" }, { limit: 1 }))[0];
  if (!found) return { ...DEFAULT_BUDDY_CONFIG, rewards: rewardMap(DEFAULT_BUDDY_CONFIG) };
  const merged = { ...DEFAULT_BUDDY_CONFIG, ...found };
  merged.activities = Array.isArray(found.activities) && found.activities.length ? found.activities : DEFAULT_BUDDY_CONFIG.activities;
  merged.rewards = rewardMap(merged);
  return merged;
}

function rewardMap(cfg: any) {
  const out: any = {};
  for (const stage of STAGES) out[stage] = Number(cfg[`reward_${stage}`] || 0);
  return out;
}

const onDay = (value: any, day: string) => !!value && cairoDay(new Date(value)) === day;

// الأنشطة المؤهلة: ZAD PLAY + الامتحانات + الواجبات — مشاهدة الفيديو أو الدخول مش كفاية
async function qualifiedRefs(db: any, studentId: string, day: string, activities: string[]) {
  const out: any[] = [];
  if (activities.includes("play")) {
    const games = rows(await db.entities.GameAttempt.filter({ student_id: studentId }, { sort: "-created_date", limit: 60 }));
    games
      .filter((g: any) => g.status === "completed" && (onDay(g.finished_at, day) || onDay(g.created_date, day)))
      .forEach((g: any) => out.push({ kind: "play", ref_id: `play:${g.id}` }));
  }
  if (activities.includes("exam")) {
    const exams = rows(await db.entities.ExamAttempt.filter({ student_id: studentId }, { sort: "-created_date", limit: 60 }));
    exams
      .filter((e: any) => e.status !== "in_progress" && (onDay(e.submitted_at, day) || onDay(e.created_date, day)))
      .forEach((e: any) => out.push({ kind: "exam", ref_id: `exam:${e.id}` }));
  }
  if (activities.includes("homework")) {
    const hw = rows(await db.entities.HomeworkSubmission.filter({ student_id: studentId }, { sort: "-created_date", limit: 60 }));
    hw.filter((h: any) => onDay(h.created_date, day)).forEach((h: any) => out.push({ kind: "homework", ref_id: `hw:${h.id}` }));
  }
  return out;
}

async function recordActivity(db: any, partnerId: string, studentId: string, day: string, activities: string[], scan: boolean) {
  const existing = rows(await db.entities.StudyActivity.filter({ partner_id: partnerId, student_id: studentId, date: day }, { limit: 300 }));
  const known = new Set(existing.map((x: any) => x.ref_id));
  let fresh: any[] = [];
  if (scan) {
    const refs = await qualifiedRefs(db, studentId, day, activities);
    fresh = refs.filter((r) => !known.has(r.ref_id)).map((r) => ({
      partner_id: partnerId, student_id: studentId, date: day, kind: r.kind, ref_id: r.ref_id, amount: 1,
    }));
    if (fresh.length) await db.entities.StudyActivity.bulkCreate(fresh);
  }
  const kinds: any = {};
  existing.forEach((a: any) => { kinds[a.kind] = Number(kinds[a.kind] || 0) + 1; });
  fresh.forEach((a) => { kinds[a.kind] = Number(kinds[a.kind] || 0) + 1; });
  return { count: existing.length + fresh.length, kinds };
}

async function awardStages(db: any, partner: any, cfg: any) {
  const streak = Number(partner.streak_days || 0);
  for (const stage of STAGES) {
    if (streak < stage) continue;
    for (const studentId of [partner.student_a_id, partner.student_b_id]) {
      const dup = rows(await db.entities.StudyReward.filter({ student_id: studentId, partner_id: partner.id, stage }, { limit: 1 }));
      if (dup.length) continue;
      const points = Number(cfg.rewards?.[stage] || 0);
      const created = await db.entities.StudyReward.create({
        student_id: studentId, partner_id: partner.id, stage, points, at: new Date().toISOString(),
      });
      if (points > 0) {
        await awardPoints(db, studentId, points, "buddy", `مكافأة استريك ${stage} يوم`, { ref_type: "StudyReward", ref_id: created.id }, "study_buddy");
      }
      await notify(
        db, studentId, "success", `استريك ${stage} يوم 🔥`,
        `وصلتوا لـ ${stage} يوم ورا بعض — خدت ${points} نقطة وشارة جديدة 🏅`, "/portal/study-buddy",
      );
    }
  }
}

async function lateNudge(db: any, studentId: string, missing: number, partner: any) {
  if (cairoHour() < 20) return;
  const today = cairoDay();
  const existing = rows(await db.entities.Notification.filter({ student_id: studentId, kind: "buddy_late" }, { sort: "-created_date", limit: 5 }));
  if (existing.some((n: any) => onDay(n.created_date, today))) return;
  await notify(
    db, studentId, "buddy_late", "الاستريك في خطر ⏰",
    `ناقصك ${missing} نشاط النهاردة وانت وصاحبك على استريك ${partner.streak_days || 0} يوم — الحق اليوم`,
    "/portal/study-buddy",
  );
}

async function partnerDoneNudge(db: any, studentId: string, partnerName: string) {
  const today = cairoDay();
  const existing = rows(await db.entities.Notification.filter({ student_id: studentId, kind: "buddy_partner_done" }, { sort: "-created_date", limit: 5 }));
  if (existing.some((n: any) => onDay(n.created_date, today))) return;
  await notify(
    db, studentId, "buddy_partner_done", "صاحبك خلّص هدفه ✅",
    `${partnerName} كمّل نشاطه النهاردة — ناقصك انت بس علشان الاستريك يزيد`, "/portal/study-buddy",
  );
}

async function syncPartnership(db: any, partner: any, cfg: any) {
  if (!partner || partner.status !== "active") return null;
  const today = cairoDay();
  const goal = Math.max(1, Number(partner.daily_goal || cfg.min_daily || 3));
  // لو الاستريك محسوب النهاردة خلاص، بنعرض الأرقام المخزنة بدون مسح تاني لتوفير القراءات
  const scan = partner.last_counted_date !== today;
  const [a, b] = await Promise.all([
    recordActivity(db, partner.id, partner.student_a_id, today, cfg.activities, scan),
    recordActivity(db, partner.id, partner.student_b_id, today, cfg.activities, scan),
  ]);

  let current = partner;
  const metA = a.count >= goal;
  const metB = b.count >= goal;

  if (metA && metB && current.last_counted_date !== today) {
    const yesterday = dayShift(today, -1);
    const streak = current.last_counted_date === yesterday ? Number(current.streak_days || 0) + 1 : 1;
    const best = Math.max(Number(current.best_streak || 0), streak);
    const daysMet = Array.from(new Set([...(current.days_met || []), today])).slice(-90);
    const updated = await db.entities.StudyPartner.update(current.id, {
      streak_days: streak,
      best_streak: best,
      last_counted_date: today,
      counted_days: Number(current.counted_days || 0) + 1,
      days_met: daysMet,
    });
    current = { ...current, ...updated, streak_days: streak, best_streak: best, last_counted_date: today, days_met: daysMet };
    await awardStages(db, current, cfg);
    await notify(db, current.student_a_id, "success", "الاستريك زاد 🔥", `انت وصاحبك خلّصتوا هدف النهاردة — الاستريك بقى ${streak} يوم`, "/portal/study-buddy");
    await notify(db, current.student_b_id, "success", "الاستريك زاد 🔥", `انت وصاحبك خلّصتوا هدف النهاردة — الاستريك بقى ${streak} يوم`, "/portal/study-buddy");
    if (streak > 1 && streak === best) {
      const title = `رقم قياسي جديد: ${streak} يوم 🏆`;
      await notify(db, current.student_a_id, "buddy_record", title, "أطول استريك ليكم لحد دلوقتي — كمّلوا كده", "/portal/study-buddy");
      await notify(db, current.student_b_id, "buddy_record", title, "أطول استريك ليكم لحد دلوقتي — كمّلوا كده", "/portal/study-buddy");
    }
  } else if (!metA || !metB) {
    if (metA) await partnerDoneNudge(db, current.student_b_id, current.student_a_name);
    if (metB) await partnerDoneNudge(db, current.student_a_id, current.student_b_name);
    if (!metA) await lateNudge(db, current.student_a_id, goal - a.count, current);
    if (!metB) await lateNudge(db, current.student_b_id, goal - b.count, current);
  }

  return { partner: current, goal, today, a, b, metA, metB };
}

/* ------------------------------ أدوات مشتركة ------------------------------ */
async function myFriendships(db: any, studentId: string) {
  const [asRequester, asAddressee] = await Promise.all([
    db.entities.StudyFriend.filter({ requester_id: studentId }, { sort: "-created_date", limit: 200 }),
    db.entities.StudyFriend.filter({ addressee_id: studentId }, { sort: "-created_date", limit: 200 }),
  ]);
  return [...rows(asRequester), ...rows(asAddressee)];
}

function friendshipView(rel: any, me: string) {
  const mine = rel.requester_id === me;
  return {
    id: rel.id,
    friend_id: mine ? rel.addressee_id : rel.requester_id,
    friend_name: mine ? rel.addressee_name : rel.requester_name,
    friend_grade: mine ? rel.addressee_grade : rel.requester_grade,
    friend_photo: mine ? rel.addressee_photo : rel.requester_photo,
    status: rel.status,
    direction: rel.status === "pending" ? (mine ? "outgoing" : "incoming") : "friend",
    blocked_by: rel.blocked_by || "",
  };
}

async function myPartnership(db: any, studentId: string) {
  const [asA, asB] = await Promise.all([
    db.entities.StudyPartner.filter({ student_a_id: studentId, status: "active" }, { limit: 5 }),
    db.entities.StudyPartner.filter({ student_b_id: studentId, status: "active" }, { limit: 5 }),
  ]);
  return rows(asA)[0] || rows(asB)[0] || null;
}

async function myPendingInvites(db: any, studentId: string) {
  const [asA, asB] = await Promise.all([
    db.entities.StudyPartner.filter({ student_a_id: studentId, status: "pending" }, { limit: 10 }),
    db.entities.StudyPartner.filter({ student_b_id: studentId, status: "pending" }, { limit: 10 }),
  ]);
  return [...rows(asA), ...rows(asB)];
}

async function endPartnership(db: any, partner: any, reason: string, by: string) {
  await db.entities.StudyPartner.update(partner.id, {
    status: "ended", ended_at: new Date().toISOString(), ended_by: by, ended_reason: reason,
  });
  for (const id of [partner.student_a_id, partner.student_b_id]) {
    await notify(db, id, "info", "الشراكة خلصت", reason || "تم إنهاء شراكة المذاكرة", "/portal/study-buddy");
  }
}

function partnerView(partner: any, me: string, synced: any) {
  const iAmA = partner.student_a_id === me;
  const mine = iAmA ? synced.a : synced.b;
  const theirs = iAmA ? synced.b : synced.a;
  const today = cairoDay();
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = dayShift(today, i - 6);
    return { date: day, name: dayName(day), met: (partner.days_met || []).includes(day), today: day === today };
  });
  return {
    id: partner.id,
    status: partner.status,
    streak_days: Number(partner.streak_days || 0),
    best_streak: Number(partner.best_streak || 0),
    counted_days: Number(partner.counted_days || 0),
    daily_goal: synced.goal,
    met_today: synced.metA && synced.metB,
    last_counted_date: partner.last_counted_date || "",
    pending_goal: partner.pending_goal || 0,
    goal_proposed_by_me: partner.goal_proposed_by === me,
    started_at: partner.started_at || "",
    me: { id: me, name: iAmA ? partner.student_a_name : partner.student_b_name, photo: iAmA ? partner.student_a_photo : partner.student_b_photo, progress: mine.count, kinds: mine.kinds, met: iAmA ? synced.metA : synced.metB },
    partner: { id: iAmA ? partner.student_b_id : partner.student_a_id, name: iAmA ? partner.student_b_name : partner.student_a_name, photo: iAmA ? partner.student_b_photo : partner.student_a_photo, progress: theirs.count, kinds: theirs.kinds, met: iAmA ? synced.metB : synced.metA },
    week,
  };
}

/* --------------------------------- الطالب --------------------------------- */
export async function handleBuddyStudent({ db, action, p, student }: any) {
  if (!String(action || "").startsWith("buddy.")) return null;
  const cfg = await buddyConfig(db);

  if (action === "buddy.dashboard") {
    const relations = await myFriendships(db, student.id);
    const friends = relations.map((r: any) => friendshipView(r, student.id));
    let active = await myPartnership(db, student.id);
    let synced = active ? await syncPartnership(db, active, cfg) : null;
    if (synced) active = synced.partner;
    const invites = (await myPendingInvites(db, student.id)).map((x: any) => ({
      id: x.id,
      invited_by_me: x.invited_by === student.id,
      other_id: x.student_a_id === student.id ? x.student_b_id : x.student_a_id,
      other_name: x.student_a_id === student.id ? x.student_b_name : x.student_a_name,
      other_photo: x.student_a_id === student.id ? x.student_b_photo : x.student_a_photo,
      daily_goal: Number(x.daily_goal || 0),
      created_date: x.created_date,
    }));
    const rewards = rows(await db.entities.StudyReward.filter({ student_id: student.id }, { sort: "-stage", limit: 50 }))
      .map((r: any) => ({ stage: r.stage, points: r.points, at: r.at }));
    return ok({
      enabled: !!cfg.enabled,
      config: { min_daily: Number(cfg.min_daily || 3), max_partners: Number(cfg.max_partners || 1), activities: cfg.activities, rewards: cfg.rewards },
      me: { id: student.id, name: student.full_name, photo: student.photo_url || "", code: student.code, grade: student.grade },
      friends: friends.filter((f: any) => f.status === "accepted"),
      incoming: friends.filter((f: any) => f.status === "pending" && f.direction === "incoming"),
      outgoing: friends.filter((f: any) => f.status === "pending" && f.direction === "outgoing"),
      blocked: friends.filter((f: any) => f.status === "blocked"),
      invites: invites.filter((i: any) => !i.invited_by_me),
      sent_invites: invites.filter((i: any) => i.invited_by_me),
      partner: active && synced ? partnerView(active, student.id, synced) : null,
      rewards,
      stages: STAGES,
    });
  }

  if (!cfg.enabled) return fail("ميزة Study Buddy متوقفة حاليًا من الإدارة");

  if (action === "buddy.search") {
    const q = String(p.q || "").trim();
    const query: any = { status: "active" };
    if (student.grade) query.grade = student.grade;
    const peers = rows(await db.entities.Student.filter(query, { limit: 200 }));
    const relations = await myFriendships(db, student.id);
    const map = new Map();
    relations.forEach((r: any) => {
      const otherId = r.requester_id === student.id ? r.addressee_id : r.requester_id;
      map.set(otherId, r.status);
    });
    const term = q.toUpperCase();
    const items = peers
      .filter((s: any) => s.id !== student.id)
      .filter((s: any) => !term || String(s.full_name || "").includes(q) || String(s.code || "").toUpperCase().includes(term))
      .slice(0, 40)
      .map((s: any) => ({
        id: s.id, name: s.full_name, grade: s.grade, photo: s.photo_url || "",
        relation: map.get(s.id) || "",
      }));
    return ok({ items, sameGrade: !!student.grade });
  }

  if (action === "buddy.request") {
    const target = await db.entities.Student.get(p.student_id).catch(() => null);
    if (!target || target.status !== "active") return fail("الطالب غير موجود");
    if (target.id === student.id) return fail("مش ممكن تبعت لنفسك");
    const relations = await myFriendships(db, student.id);
    const existing = relations.find((r: any) =>
      (r.requester_id === target.id && r.addressee_id === student.id) || (r.requester_id === student.id && r.addressee_id === target.id));
    if (existing?.status === "blocked") return fail("مش ممكن تبعت طلب للطالب ده");
    if (existing?.status === "accepted") return fail("انتوا أصحاب بالفعل");
    if (existing?.status === "pending") {
      if (existing.requester_id === target.id) return fail("عندك طلب منه — اقبله من طلبات الصداقة");
      return fail("الطلب مبعوت بالفعل ومستني موافقته");
    }
    const payload = {
      requester_id: student.id, requester_name: student.full_name, requester_code: student.code,
      requester_grade: student.grade, requester_photo: student.photo_url || "",
      addressee_id: target.id, addressee_name: target.full_name, addressee_code: target.code,
      addressee_grade: target.grade, addressee_photo: target.photo_url || "",
      status: "pending",
    };
    const saved = existing
      ? await db.entities.StudyFriend.update(existing.id, payload)
      : await db.entities.StudyFriend.create(payload);
    await notify(db, target.id, "info", "طلب صداقة جديد 🤝", `${student.full_name} عايز يكون Study Buddy معاك`, "/portal/study-buddy");
    await audit(db, { type: "student", id: student.id, name: student.full_name }, "study_friend_request", "StudyFriend", saved.id, { to: target.full_name });
    return ok({ id: saved.id });
  }

  if (action === "buddy.respond") {
    const rel = await db.entities.StudyFriend.get(p.id).catch(() => null);
    if (!rel || rel.addressee_id !== student.id) return fail("الطلب غير متاح");
    if (rel.status !== "pending") return fail("الطلب اتحدد قبل كده");
    const accept = !!p.accept;
    await db.entities.StudyFriend.update(rel.id, { status: accept ? "accepted" : "rejected" });
    await notify(
      db, rel.requester_id, accept ? "success" : "info",
      accept ? "صديقك الجديد قبلك 🤝" : "طلب الصداقة اترفض",
      accept ? `${student.full_name} بقى صاحبك — ابعتله دعوة استريك` : `${student.full_name} مش متاح دلوقتي`,
      "/portal/study-buddy",
    );
    return ok({ status: accept ? "accepted" : "rejected" });
  }

  if (action === "buddy.remove_friend") {
    const rel = await db.entities.StudyFriend.get(p.id).catch(() => null);
    if (!rel || (rel.requester_id !== student.id && rel.addressee_id !== student.id)) return fail("الصداقة غير موجودة");
    const otherId = rel.requester_id === student.id ? rel.addressee_id : rel.requester_id;
    const partner = await myPartnership(db, student.id);
    if (partner && (partner.student_a_id === otherId || partner.student_b_id === otherId)) {
      await endPartnership(db, partner, "الصداقة اتحذفت", "student");
    }
    await db.entities.StudyFriend.delete(rel.id);
    await audit(db, { type: "student", id: student.id, name: student.full_name }, "study_friend_removed", "StudyFriend", rel.id, {});
    return ok({ deleted: true });
  }

  if (action === "buddy.block") {
    const rel = await db.entities.StudyFriend.get(p.id).catch(() => null);
    if (!rel || (rel.requester_id !== student.id && rel.addressee_id !== student.id)) return fail("الصداقة غير موجودة");
    const otherId = rel.requester_id === student.id ? rel.addressee_id : rel.requester_id;
    const partner = await myPartnership(db, student.id);
    if (partner && (partner.student_a_id === otherId || partner.student_b_id === otherId)) {
      await endPartnership(db, partner, "تم حظر الصديق", "student");
    }
    await db.entities.StudyFriend.update(rel.id, { status: "blocked", blocked_by: student.id });
    return ok({ blocked: true });
  }

  if (action === "buddy.invite") {
    const friend = await db.entities.StudyFriend.get(p.friend_id).catch(() => null);
    if (!friend || (friend.requester_id !== student.id && friend.addressee_id !== student.id)) return fail("لازم تكونوا أصحاب الأول");
    if (friend.status !== "accepted") return fail("الاستريك بيبدأ بعد قبول الصداقة فقط");
    if (await myPartnership(db, student.id)) return fail("عندك شراكة مذاكرة شغالة بالفعل");
    const goal = Math.max(Number(cfg.min_daily || 1), Math.round(Number(p.daily_goal || cfg.min_daily || 3)));
    const otherId = friend.requester_id === student.id ? friend.addressee_id : friend.requester_id;
    const other = await db.entities.Student.get(otherId).catch(() => null);
    if (!other || other.status !== "active") return fail("صاحبك حسابه غير متاح");
    const pending = (await myPendingInvites(db, student.id)).find((x: any) => x.student_a_id === otherId || x.student_b_id === otherId);
    if (pending) return fail("فيه دعوة استريك مفتوحة بينكم بالفعل");
    const saved = await db.entities.StudyPartner.create({
      grade: student.grade || "",
      invited_by: student.id,
      student_a_id: student.id,
      student_a_name: student.full_name,
      student_a_photo: student.photo_url || "",
      student_b_id: other.id,
      student_b_name: other.full_name,
      student_b_photo: other.photo_url || "",
      daily_goal: goal,
      streak_days: 0,
      best_streak: 0,
      counted_days: 0,
      days_met: [],
      status: "pending",
    });
    await notify(db, other.id, "info", "دعوة Study Buddy 🎯", `${student.full_name} عايز يبدأ معاك استريك بهدف ${goal} نشاط يوميًا`, "/portal/study-buddy");
    return ok({ id: saved.id });
  }

  if (action === "buddy.respond_invite") {
    const invite = await db.entities.StudyPartner.get(p.id).catch(() => null);
    if (!invite || (invite.student_a_id !== student.id && invite.student_b_id !== student.id)) return fail("الدعوة غير متاحة");
    if (invite.status !== "pending") return fail("الدعوة اتحددت قبل كده");
    if (invite.invited_by === student.id) return fail("الدعوة دي انت اللي بعتها");
    const accept = !!p.accept;
    if (accept && (await myPartnership(db, student.id))) return fail("عندك شراكة شغالة بالفعل");
    await db.entities.StudyPartner.update(invite.id, accept
      ? { status: "active", started_at: new Date().toISOString() }
      : { status: "ended", ended_at: new Date().toISOString(), ended_by: "student", ended_reason: "الدعوة اترفضت" });
    await notify(
      db, invite.invited_by, accept ? "success" : "info",
      accept ? "شراكة المذاكرة بدأت 🎯" : "دعوة الاستريك اترفضت",
      accept ? `${student.full_name} وافق — هدفكم ${invite.daily_goal} نشاط كل يوم` : `${student.full_name} مش متاح دلوقتي`,
      "/portal/study-buddy",
    );
    return ok({ status: accept ? "active" : "ended" });
  }

  if (action === "buddy.goal") {
    const partner = await myPartnership(db, student.id);
    if (!partner) return fail("مفيش شراكة شغالة");
    if (p.confirm !== undefined) {
      if (partner.goal_proposed_by === student.id) return fail("الاقتراح محتاج موافقة صاحبك");
      if (!p.confirm) {
        await db.entities.StudyPartner.update(partner.id, { pending_goal: 0, goal_proposed_by: "" });
        return ok({ cancelled: true });
      }
      const goal = Math.max(Number(cfg.min_daily || 1), Number(partner.pending_goal || partner.daily_goal || 1));
      await db.entities.StudyPartner.update(partner.id, { daily_goal: goal, pending_goal: 0, goal_proposed_by: "" });
      const otherId = partner.student_a_id === student.id ? partner.student_b_id : partner.student_a_id;
      await notify(db, otherId, "success", "الهدف اليومي اتحدد 🎯", `هدفكم بقى ${goal} نشاط كل يوم`, "/portal/study-buddy");
      return ok({ daily_goal: goal });
    }
    const goal = Math.max(Number(cfg.min_daily || 1), Math.round(Number(p.daily_goal || 0)));
    await db.entities.StudyPartner.update(partner.id, { pending_goal: goal, goal_proposed_by: student.id });
    const otherId = partner.student_a_id === student.id ? partner.student_b_id : partner.student_a_id;
    await notify(db, otherId, "info", "اقتراح هدف يومي جديد 🎯", `${student.full_name} بيقترح ${goal} نشاط كل يوم — وافق أو ارفض`, "/portal/study-buddy");
    return ok({ pending_goal: goal });
  }

  if (action === "buddy.sync") {
    const partner = await myPartnership(db, student.id);
    if (!partner) return ok({ partner: null });
    const synced = await syncPartnership(db, partner, cfg);
    if (!synced) return ok({ partner: null });
    return ok({ partner: partnerView(synced.partner, student.id, synced) });
  }

  return null;
}

/* ------------------------------- لوحة الإدارة ------------------------------- */
export async function handleBuddyStaff({ db, action, p, guard, actor, isAdmin }: any) {
  if (!String(action || "").startsWith("buddy.")) return null;
  const readGuard = guard("students.view");
  if (readGuard) return readGuard;

  const cfg = await buddyConfig(db);

  if (action === "buddy.overview") {
    const [activePartners, pendingPartners, allPartners, rewards, flags] = await Promise.all([
      db.entities.StudyPartner.filter({ status: "active" }, { sort: "-streak_days", limit: 100 }),
      db.entities.StudyPartner.filter({ status: "pending" }, { limit: 50 }),
      db.entities.StudyPartner.filter({}, { sort: "-created_date", limit: 200 }),
      db.entities.StudyReward.filter({}, { sort: "-created_date", limit: 200 }),
      db.entities.IntegrityFlag.filter({ source: "play" }, { sort: "-created_date", limit: 25 }),
    ]);
    const activeRows = rows(activePartners);
    const today = cairoDay();
    const countedToday = activeRows.filter((x: any) => x.last_counted_date === today).length;
    const friendships = await db.entities.StudyFriend.filter({ status: "accepted" }, { limit: 200 });
    return ok({
      config: { ...cfg },
      stages: STAGES,
      stats: {
        active: activeRows.length,
        pending: rows(pendingPartners).length,
        ended: rows(allPartners).filter((x: any) => x.status === "ended").length,
        counted_today: countedToday,
        friendships: rows(friendships).length,
        best_streak: activeRows.reduce((m: number, x: any) => Math.max(m, Number(x.streak_days || 0)), 0),
        rewards_paid: rows(rewards).reduce((s: number, r: any) => s + Number(r.points || 0), 0),
      },
      partners: activeRows.map((x: any) => ({
        id: x.id, grade: x.grade, status: x.status,
        a: { id: x.student_a_id, name: x.student_a_name, photo: x.student_a_photo },
        b: { id: x.student_b_id, name: x.student_b_name, photo: x.student_b_photo },
        daily_goal: x.daily_goal, streak_days: x.streak_days || 0, best_streak: x.best_streak || 0,
        last_counted_date: x.last_counted_date || "", started_at: x.started_at || "",
      })),
      pending: rows(pendingPartners).map((x: any) => ({
        id: x.id, grade: x.grade, invited_by: x.invited_by,
        a: x.student_a_name, b: x.student_b_name, daily_goal: x.daily_goal, created_date: x.created_date,
      })),
      flagged: rows(flags).map((f: any) => ({
        id: f.id, student_id: f.student_id, student_name: f.student_name, student_code: f.student_code,
        grade: f.grade, risk_score: f.risk_score, severity: f.severity, status: f.status,
        percent: f.percent, created_date: f.created_date,
      })),
      rewards: rows(rewards).slice(0, 30).map((r: any) => ({ id: r.id, student_id: r.student_id, stage: r.stage, points: r.points, at: r.at })),
    });
  }

  if (action === "buddy.settings.save") {
    if (!isAdmin) return fail("إعدادات Study Buddy للمدير فقط");
    const activities = Array.isArray(p.activities) ? p.activities.filter((a: string) => ["play", "exam", "homework"].includes(a)) : cfg.activities;
    if (!activities.length) return fail("اختار نشاط واحد على الأقل");
    const payload: any = {
      key: "buddy",
      enabled: !!p.enabled,
      activities,
      min_daily: Math.max(1, Math.round(Number(p.min_daily || 1))),
      max_partners: Math.max(1, Math.min(3, Math.round(Number(p.max_partners || 1)))),
      note: p.note || "",
    };
    for (const stage of STAGES) payload[`reward_${stage}`] = Math.max(0, Math.round(Number(p[`reward_${stage}`] || 0)));
    const saved = cfg.id
      ? await db.entities.StudyConfig.update(cfg.id, payload)
      : await db.entities.StudyConfig.create(payload);
    await audit(db, actor, "buddy_settings_saved", "StudyConfig", saved.id, { enabled: payload.enabled });
    return ok({ config: { ...payload, id: saved.id } });
  }

  if (action === "buddy.students") {
    const q = String(p.q || "").trim();
    const term = q.toUpperCase();
    const items = rows(await db.entities.Student.filter({ status: "active" }, { sort: "-created_date", limit: 300 }))
      .filter((s: any) => !term || String(s.full_name || "").includes(q) || String(s.code || "").toUpperCase().includes(term))
      .slice(0, 30)
      .map((s: any) => ({ id: s.id, name: s.full_name, code: s.code, grade: s.grade, photo: s.photo_url || "" }));
    return ok({ items });
  }

  if (action === "buddy.link") {
    if (!isAdmin) return fail("ربط الصداقات متاح للمدير فقط");
    const a = await db.entities.Student.get(p.a_id).catch(() => null);
    const b = await db.entities.Student.get(p.b_id).catch(() => null);
    if (!a || !b || a.id === b.id) return fail("اختار طالبين مختلفين");
    const exists = [...rows(await db.entities.StudyFriend.filter({ requester_id: a.id }, { limit: 100 })),
      ...rows(await db.entities.StudyFriend.filter({ addressee_id: a.id }, { limit: 100 }))]
      .find((r: any) => (r.requester_id === b.id && r.addressee_id === a.id) || (r.requester_id === a.id && r.addressee_id === b.id));
    if (exists) return fail("فيه علاقة بالفعل بين الطالبين");
    const saved = await db.entities.StudyFriend.create({
      requester_id: a.id, requester_name: a.full_name, requester_code: a.code, requester_grade: a.grade, requester_photo: a.photo_url || "",
      addressee_id: b.id, addressee_name: b.full_name, addressee_code: b.code, addressee_grade: b.grade, addressee_photo: b.photo_url || "",
      status: "accepted", note: "ربط من الإدارة",
    });
    await notify(db, a.id, "info", "صداقة جديدة من الإدارة 🤝", `${b.full_name} بقى صاحبك في Study Buddy`, "/portal/study-buddy");
    await notify(db, b.id, "info", "صداقة جديدة من الإدارة 🤝", `${a.full_name} بقى صاحبك في Study Buddy`, "/portal/study-buddy");
    await audit(db, actor, "buddy_friend_linked", "StudyFriend", saved.id, { a: a.full_name, b: b.full_name });
    return ok({ id: saved.id });
  }

  if (action === "buddy.cancel") {
    const partner = await db.entities.StudyPartner.get(p.id).catch(() => null);
    if (!partner) return fail("الشراكة غير موجودة");
    if (partner.status === "ended") return fail("الشراكة منهية بالفعل");
    await db.entities.StudyPartner.update(partner.id, {
      status: "ended", ended_at: new Date().toISOString(),
      ended_by: actor?.name || "admin", ended_reason: p.reason || "إلغاء من الإدارة",
    });
    for (const id of [partner.student_a_id, partner.student_b_id]) {
      await notify(db, id, "warning", "تم إلغاء شراكة المذاكرة", p.reason || "الإدارة أنهت الشراكة", "/portal/study-buddy");
    }
    await audit(db, actor, "buddy_partner_cancelled", "StudyPartner", partner.id, { reason: p.reason || "" });
    return ok({ cancelled: true });
  }

  if (action === "buddy.friend_remove") {
    const rel = await db.entities.StudyFriend.get(p.id).catch(() => null);
    if (!rel) return fail("الصداقة غير موجودة");
    await db.entities.StudyFriend.delete(rel.id);
    await audit(db, actor, "buddy_friend_removed", "StudyFriend", rel.id, {});
    return ok({ deleted: true });
  }

  if (action === "buddy.friendships") {
    const items = rows(await db.entities.StudyFriend.filter({}, { sort: "-created_date", limit: 200 }));
    return ok({
      items: items.map((r: any) => ({
        id: r.id, status: r.status,
        requester: { id: r.requester_id, name: r.requester_name, grade: r.requester_grade },
        addressee: { id: r.addressee_id, name: r.addressee_name, grade: r.addressee_grade },
        created_date: r.created_date,
      })),
    });
  }

  return null;
}