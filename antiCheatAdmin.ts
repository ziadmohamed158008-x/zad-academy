// لوحة مكافحة الغش — استعلامات ومراجعة (للإدارة فقط، عبر zadPlay)
import { rows, ok, fail, audit, notify, awardPoints } from "./zad.ts";

export async function integrityList(db: any, p: any) {
  const clauses: any[] = [];
  if (p.status) clauses.push({ status: String(p.status) });
  if (p.source) clauses.push({ source: String(p.source) });
  if (p.severity) clauses.push({ severity: String(p.severity) });
  const query = clauses.length === 0 ? {} : clauses.length === 1 ? clauses[0] : { $and: clauses };
  const page = await db.entities.IntegrityFlag.filter(query, { sort: "-created_date", limit: Math.min(200, Number(p.limit || 60)) });
  const needle = String(p.search || "").trim().toLowerCase();
  const items = rows(page).filter((f: any) => !needle || [f.student_name, f.student_code, f.stage_title, f.stage_id, f.evidence]
    .some((v) => String(v || "").toLowerCase().includes(needle)));
  const [pending, reviewing, confirmed, cleared, frozen] = await Promise.all([
    db.entities.IntegrityFlag.count({ status: "pending" }),
    db.entities.IntegrityFlag.count({ status: "reviewing" }),
    db.entities.IntegrityFlag.count({ status: "confirmed" }),
    db.entities.IntegrityFlag.count({ status: "cleared" }),
    db.entities.GamePlayer.count({ rewards_frozen: true }),
  ]);
  return ok({ items, stats: { pending, reviewing, confirmed, cleared, frozen } });
}

export async function integrityEvents(db: any, p: any) {
  const query: any = p.attempt_id
    ? { attempt_id: String(p.attempt_id) }
    : p.exam_id
      ? { exam_id: String(p.exam_id) }
      : p.student_id
        ? { student_id: String(p.student_id) }
        : null;
  if (!query) return ok({ items: [] });
  const items = rows(await db.entities.IntegrityEvent.filter(query, { sort: "-created_date", limit: Math.min(200, Number(p.limit || 80)) }));
  return ok({ items });
}

async function playerFor(db: any, studentId: string, helpers: any) {
  const student = await db.entities.Student.get(studentId).catch(() => null);
  if (!student) return null;
  const season = await helpers.activeSeason(db);
  const player = await helpers.ensurePlayer(db, student, season);
  return { student, player, season };
}

export async function integrityReview(db: any, p: any, actor: any, helpers: any) {
  const flag = await db.entities.IntegrityFlag.get(String(p.flag_id || "")).catch(() => null);
  if (!flag) return fail("المراجعة غير موجودة");
  const decision = String(p.decision || "");
  if (!["reviewing", "cleared", "confirmed"].includes(decision)) return fail("قرار غير معروف");
  const note = String(p.note || "").slice(0, 400);

  let restored = 0;
  // "تم الفحص" مع صلاحية استرجاع: بنحوّل الـ XP المحجوز للطالب (استرجاع واحد فقط)
  if (decision === "cleared" && p.restore !== false && Number(flag.pending_xp || 0) > 0 && flag.attempt_id) {
    const attempt = await db.entities.GameAttempt.get(String(flag.attempt_id)).catch(() => null);
    if (attempt && attempt.status === "completed" && attempt.reward_status === "frozen") {
      const target = await playerFor(db, flag.student_id, helpers);
      if (target) {
        const amount = Math.max(0, Math.round(Number(flag.pending_xp || 0)));
        const field = `${attempt.subject || "mixed"}_xp`;
        await db.entities.GamePlayer.update(target.player.id, {
          total_xp: Number(target.player.total_xp || 0) + amount,
          season_xp: Number(target.player.season_xp || 0) + amount,
          [field]: Number(target.player[field] || 0) + amount,
          last_played: new Date().toISOString(),
        });
        await db.entities.GameAttempt.update(attempt.id, {
          reward_status: "awarded",
          points_awarded: Number(attempt.points_awarded || 0) + amount,
          flagged: false,
        });
        await awardPoints(db, flag.student_id, amount, "play", `مراجعة الحماية — ${attempt.stage_title}`, { ref_type: "play_attempt", ref_id: attempt.id }, actor.name);
        restored = amount;
      }
    }
  }

  const updated = await db.entities.IntegrityFlag.update(flag.id, {
    status: decision,
    review_note: note,
    reviewed_by: actor.name,
    reviewed_at: new Date().toISOString(),
    reward_frozen: decision === "confirmed" ? p.freeze !== false : decision === "reviewing" ? !!flag.reward_frozen : false,
  });

  if (decision === "confirmed" && p.freeze !== false) {
    const target = await playerFor(db, flag.student_id, helpers);
    if (target) {
      await db.entities.GamePlayer.update(target.player.id, {
        rewards_frozen: true,
        frozen_reason: note || "مراجعة الحماية",
      });
    }
  }
  if (decision === "cleared" && restored > 0) {
    await notify(db, flag.student_id, "success", "راجعينالك بالمكافأة", `تم فحص محاولتك والمكافأة (${restored} XP) رجعت لحسابك.`, "/portal/play");
  }

  await audit(db, actor, `integrity_${decision}`, "IntegrityFlag", flag.id, {
    student: flag.student_name, risk: flag.risk_score, restored, note,
  });
  return ok({ flag: updated, restored });
}

export async function rewardsFreeze(db: any, p: any, actor: any, helpers: any) {
  const studentId = String(p.student_id || "");
  const target = await playerFor(db, studentId, helpers);
  if (!target) return fail("الطالب غير موجود");
  const frozen = p.frozen !== false;
  const reason = String(p.reason || "").slice(0, 200);
  await db.entities.GamePlayer.update(target.player.id, {
    rewards_frozen: frozen,
    frozen_reason: frozen ? reason || "مراجعة الحماية" : "",
  });
  await notify(
    db, studentId, frozen ? "warning" : "success",
    frozen ? "مكافآت ZAD PLAY متوقفة مؤقتًا" : "مكافآت ZAD PLAY رجعت",
    frozen ? "بنراجع نشاطك في اللعبة — المكافآت هتتحول بعد المراجعة." : "تم إنهاء المراجعة ومكافآتك رجعت زي الأول.",
    "/portal/play",
  );
  await audit(db, actor, frozen ? "play_rewards_frozen" : "play_rewards_unfrozen", "Student", studentId, {
    name: target.student.full_name, reason,
  });
  return ok({ frozen });
}