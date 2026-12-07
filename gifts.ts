// متجر الهدايا: استبدال النقاط، تتبع الطلب، والتسليم بالـ QR
import { rows, ok, fail, randomToken, audit, notify, todayISO } from "./zad.ts";

const now = () => new Date().toISOString();
const clean = (value: any, max = 500) => String(value ?? "").trim().slice(0, max);

export const GIFT_STATUS = ["pending", "approved", "preparing", "ready", "delivered", "cancelled"];

export const GIFT_STAGES = [
  { key: "pending", label: "تم استبدال النقاط", desc: "طلبك وصل للإدارة وبانتظار المراجعة" },
  { key: "approved", label: "تم تأكيد الطلب", desc: "الطلب اتأكد وبانتظار التجهيز" },
  { key: "preparing", label: "جاري تجهيز الهدية", desc: "فريق الأكاديمية بيجهّز هديتك" },
  { key: "ready", label: "الهدية جاهزة للاستلام", desc: "تقدر تستلمها من مكان الاستلام" },
  { key: "delivered", label: "تم تسليم الهدية", desc: "استلمت هديتك بنجاح" },
];

const STAGE_TIME_KEY = {
  pending: "created_date",
  approved: "approved_at",
  preparing: "preparing_at",
  ready: "ready_at",
  delivered: "delivered_at",
};

function orderNumber() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `G-${stamp}-${randomToken().replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase()}`;
}

const qrValue = (order: any) => `ZAD-GIFT:${order.qr_token}`;

function timelineOf(order: any) {
  const index = GIFT_STAGES.findIndex((s) => s.key === order.status);
  return GIFT_STAGES.map((stage, i) => ({
    ...stage,
    at: order[STAGE_TIME_KEY[stage.key]] || "",
    state: order.status === "cancelled" ? (i === 0 ? "done" : "cancelled") : i < index ? "done" : i === index ? "current" : "next",
  }));
}

const studentOrder = (order: any) => ({
  id: order.id,
  order_no: order.order_no || "",
  reward_id: order.reward_id,
  reward_title: order.reward_title,
  reward_image: order.reward_image || "",
  cost_points: Number(order.cost_points || 0),
  status: order.status,
  pickup_location: order.pickup_location || "",
  qr_value: order.status === "delivered" || order.status === "cancelled" ? "" : qrValue(order),
  created_date: order.created_date,
  delivered_at: order.delivered_at || "",
  cancel_reason: order.cancel_reason || "",
  stages: timelineOf(order),
});

/* ------------------------------ الطالب ------------------------------ */
export async function handleGiftsStudent({ db, action, p, student, isParent, settings }: any) {
  if (!String(action).startsWith("gifts.")) return null;
  const enabled = !!settings?.points_enabled;
  const storeEnabled = settings?.rewards_store_enabled !== false;

  if (action === "gifts.store") {
    if (!enabled) return ok({ enabled: false, store_enabled: storeEnabled, points: Number(student.points || 0), rewards: [], orders: [], earned: 0, spent: 0 });
    const rewards = rows(await db.entities.Reward.filter({ status: "active" }, { sort: "cost_points", limit: 100 })).filter((r: any) => !r.hidden);
    const entries = rows(await db.entities.PointEntry.filter({ student_id: student.id }, { limit: 1000 }));
    const orders = rows(await db.entities.RewardRedemption.filter({ student_id: student.id }, { sort: "-created_date", limit: 100 }));
    const earned = entries.filter((e: any) => Number(e.amount || 0) > 0).reduce((s: number, e: any) => s + Number(e.amount || 0), 0);
    const spent = entries.filter((e: any) => Number(e.amount || 0) < 0).reduce((s: number, e: any) => s + Math.abs(Number(e.amount || 0)), 0);
    const mine = orders.filter((o: any) => o.status !== "cancelled");
    const countFor = (id: string) => mine.filter((o: any) => o.reward_id === id).length;
    return ok({
      enabled: true,
      store_enabled: storeEnabled,
      can_redeem: storeEnabled && !isParent,
      points: Number(student.points || 0),
      earned,
      spent,
      rewards: rewards.map((r: any) => {
        const stock = r.stock === undefined || r.stock === null ? null : Number(r.stock);
        const taken = countFor(r.id);
        const max = Number(r.max_per_student || 0);
        return {
          id: r.id,
          title: r.title,
          description: r.description || "",
          image_url: r.image_url || "",
          category: r.category || "custom",
          cost_points: Number(r.cost_points || 0),
          stock,
          sold_out: stock !== null && stock <= 0,
          max_per_student: max,
          taken,
          limit_reached: max > 0 && taken >= max,
          redeem_paused: !!r.redeem_paused,
          pickup_location: r.pickup_location || "",
        };
      }),
      orders: orders.map(studentOrder),
    });
  }

  if (action === "gifts.redeem") {
    if (isParent) return fail("الاستبدال متاح للطالب من حسابه");
    if (!enabled) return fail("نظام النقاط غير مفعّل حاليًا");
    if (!storeEnabled) return fail("متجر الهدايا متوقف حاليًا");
    const reward = rows(await db.entities.Reward.filter({ id: clean(p.reward_id, 60) }, { limit: 1 }))[0];
    if (!reward || reward.status !== "active" || reward.hidden) return fail("هذه الهدية غير متاحة");
    if (reward.redeem_paused) return fail("الاستبدال متوقف على الهدية دي حاليًا");
    const cost = Math.max(0, Number(reward.cost_points || 0));
    const max = Number(reward.max_per_student || 0);
    const previous = rows(await db.entities.RewardRedemption.filter({ student_id: student.id, reward_id: reward.id }, { limit: 100 }));
    const taken = previous.filter((o: any) => o.status !== "cancelled").length;
    if (max > 0 && taken >= max) return fail("وصلت للحد الأقصى المسموح لك من الهدية دي");

    // لازم الطالب يكون معاه النقاط المطلوبة كاملة قبل أي خصم
    const currentPoints = Number(student.points || 0);
    if (currentPoints < cost) {
      return fail(`نقاطك غير كافية — ناقصك ${cost - currentPoints} نقطة لاستبدال «${reward.title}»`);
    }

    // خصم المخزون بشكل ذري — العملية بتفشل لو الكمية خلصت في نفس اللحظة
    const hasStock = reward.stock !== undefined && reward.stock !== null;
    if (hasStock) {
      const res = await db.entities.Reward.updateMany({ id: reward.id, stock: { $gt: 0 } }, { $inc: { stock: -1 } });
      const changed = Number(res?.updated_count ?? res?.modified_count ?? res?.count ?? NaN);
      if (!Number.isNaN(changed) && changed === 0) return fail("الهدية دي خلصت من المخزن");
      if (Number.isNaN(changed)) {
        const after = await db.entities.Reward.get(reward.id);
        if (Number(after?.stock || 0) < 0) return fail("الهدية دي خلصت من المخزن");
      }
    }

    // خصم النقاط بشكل ذري — بيخصم بس لو الرصيد كافي
    const deduct = await db.entities.Student.updateMany({ id: student.id, points: { $gte: cost } }, { $inc: { points: -cost } });
    const deducted = Number(deduct?.updated_count ?? deduct?.modified_count ?? deduct?.count ?? NaN);
    const fresh = await db.entities.Student.get(student.id);
    if ((!Number.isNaN(deducted) && deducted === 0) || Number(fresh?.points || 0) < 0) {
      if (hasStock) await db.entities.Reward.updateMany({ id: reward.id }, { $inc: { stock: 1 } });
      const left = Number(fresh?.points || 0);
      return fail(`نقاطك غير كافية — ناقصك ${Math.max(0, cost - left)} نقطة لاستبدال «${reward.title}»`);
    }

    await db.entities.PointEntry.create({
      student_id: student.id,
      student_name: student.full_name,
      amount: -cost,
      kind: "redeem",
      reason: `استبدال هدية: ${reward.title}`,
      ref_type: "reward",
      ref_id: reward.id,
      actor: student.full_name,
    });

    const order = await db.entities.RewardRedemption.create({
      order_no: orderNumber(),
      student_id: student.id,
      student_name: student.full_name,
      student_code: student.code,
      student_grade: student.grade || "",
      student_phone: student.contact_phone || student.guardian_phone || "",
      reward_id: reward.id,
      reward_title: reward.title,
      reward_image: reward.image_url || "",
      cost_points: cost,
      status: "pending",
      pickup_location: reward.pickup_location || settings?.gifts_pickup_location || "سنتر ZAD ACADEMY",
      qr_token: randomToken(),
      note: "",
    });

    await notify(
      db, student.id, "success", "تم استبدال نقاطك بنجاح 🎁",
      `${reward.title} — طلبك رقم ${order.order_no}. تقدر تتابعه من «تتبع طلباتي».`,
      `/portal/gifts/order/${order.id}`,
    );
    await audit(db, { type: "student", id: student.id, name: student.full_name }, "gift_redeemed", "RewardRedemption", order.id, {
      reward: reward.title, cost, order_no: order.order_no,
    });
    return ok({ order: studentOrder(order), points: Number(fresh?.points || 0) });
  }

  if (action === "gifts.orders") {
    const items = rows(await db.entities.RewardRedemption.filter({ student_id: student.id }, { sort: "-created_date", limit: 100 }));
    return ok({ items: items.map(studentOrder) });
  }

  if (action === "gifts.order") {
    const order = await db.entities.RewardRedemption.get(clean(p.id, 60)).catch(() => null);
    if (!order || order.student_id !== student.id) return fail("الطلب غير موجود");
    return ok({ order: studentOrder(order) });
  }

  return null;
}

/* ------------------------------ الإدارة ------------------------------ */
export async function handleGiftsStaff({ db, action, p, actor, isAdmin, can }: any) {
  if (!String(action).startsWith("giftsAdmin.")) return null;
  const canRead = isAdmin || can("students.view") || can("attendance");
  const canWrite = isAdmin || can("students.edit") || can("attendance");
  if (!canRead) return fail("لا تملك صلاحية إدارة الهدايا");
  if (!String(action).startsWith("giftsAdmin.stats") && !String(action).startsWith("giftsAdmin.list") && !canWrite) {
    return fail("لا تملك صلاحية تعديل طلبات الهدايا");
  }

  if (action === "giftsAdmin.stats") {
    const orders = rows(await db.entities.RewardRedemption.filter({}, { sort: "-created_date", limit: 1000 }));
    const count = (status: string) => orders.filter((o: any) => o.status === status).length;
    return ok({
      total: orders.length,
      pending: count("pending"),
      approved: count("approved"),
      preparing: count("preparing"),
      ready: count("ready"),
      delivered: count("delivered"),
      cancelled: count("cancelled"),
      points_spent: orders.filter((o: any) => o.status !== "cancelled").reduce((s: number, o: any) => s + Number(o.cost_points || 0), 0),
    });
  }

  if (action === "giftsAdmin.list") {
    const rewards = rows(await db.entities.Reward.filter({}, { sort: "cost_points", limit: 200 }));
    return ok({ items: rewards });
  }

  if (action === "giftsAdmin.save") {
    if (!p.title) return fail("اسم الهدية مطلوب");
    const data: any = {
      title: clean(p.title, 120),
      description: clean(p.description, 600),
      image_url: String(p.image_url || ""),
      category: p.category || "custom",
      cost_points: Math.max(1, Math.round(Number(p.cost_points || 0))),
      stock: p.stock === "" || p.stock === undefined || p.stock === null ? null : Math.max(0, Math.round(Number(p.stock))),
      max_per_student: Math.max(0, Math.round(Number(p.max_per_student || 0))),
      pickup_location: clean(p.pickup_location, 160),
      status: p.status === "inactive" ? "inactive" : "active",
      hidden: !!p.hidden,
      redeem_paused: !!p.redeem_paused,
      order: Number(p.order || 0),
      note: clean(p.note, 300),
      created_by: actor.name,
    };
    const saved = p.id ? await db.entities.Reward.update(p.id, data) : await db.entities.Reward.create(data);
    await audit(db, actor, p.id ? "gift_updated" : "gift_created", "Reward", saved.id, { title: data.title });
    return ok({ reward: saved });
  }

  if (action === "giftsAdmin.delete") {
    if (!isAdmin) return fail("حذف الهدايا متاح للمدير فقط");
    await db.entities.Reward.delete(p.id);
    await audit(db, actor, "gift_deleted", "Reward", p.id, {});
    return ok({ deleted: true });
  }

  if (action === "giftsAdmin.orders") {
    const query: any = {};
    if (p.status) query.status = p.status;
    if (p.grade) query.student_grade = p.grade;
    const items = rows(await db.entities.RewardRedemption.filter(query, { sort: "-created_date", limit: 300 }));
    const q = clean(p.search, 80).toLowerCase();
    const filtered = q
      ? items.filter((o: any) =>
        String(o.student_name || "").toLowerCase().includes(q) ||
        String(o.student_code || "").toLowerCase().includes(q) ||
        String(o.order_no || "").toLowerCase().includes(q))
      : items;
    return ok({ items: filtered });
  }

  if (action === "giftsAdmin.order") {
    const order = await db.entities.RewardRedemption.get(clean(p.id, 60)).catch(() => null);
    if (!order) return fail("الطلب غير موجود");
    return ok({
      order: {
        ...order,
        qr_value: order.status === "delivered" || order.status === "cancelled" ? "" : qrValue(order),
        stages: timelineOf(order),
      },
    });
  }

  if (action === "giftsAdmin.status") {
    const order = await db.entities.RewardRedemption.get(clean(p.id, 60)).catch(() => null);
    if (!order) return fail("الطلب غير موجود");
    const status = String(p.status || "");
    if (!GIFT_STATUS.includes(status)) return fail("حالة غير صحيحة");
    if (order.status === "delivered") return fail("الطلب اتسلّم بالفعل — مش ممكن تعديله");
    if (order.status === "cancelled") return fail("الطلب ملغي");
    if (status === "cancelled") {
      if (!isAdmin && !can("students.edit")) return fail("إلغاء الطلب متاح للمدير");
      await db.entities.Student.updateMany({ id: order.student_id }, { $inc: { points: Number(order.cost_points || 0) } });
      await db.entities.PointEntry.create({
        student_id: order.student_id,
        student_name: order.student_name,
        amount: Number(order.cost_points || 0),
        kind: "admin",
        reason: `إرجاع نقاط — إلغاء طلب هدية ${order.order_no || ""}`,
        ref_type: "redemption",
        ref_id: order.id,
        actor: actor.name,
      });
      if (order.reward_id) await db.entities.Reward.updateMany({ id: order.reward_id }, { $inc: { stock: 1 } });
    }
    const patch: any = { status, processed_by: actor.name, processed_at: now() };
    if (status === "approved") patch.approved_at = now();
    if (status === "preparing") patch.preparing_at = now();
    if (status === "ready") patch.ready_at = now();
    if (status === "cancelled") {
      patch.cancelled_at = now();
      patch.cancel_reason = clean(p.reason, 300);
    }
    if (p.note !== undefined) patch.note = clean(p.note, 300);
    const updated = await db.entities.RewardRedemption.update(order.id, patch);

    const messages: any = {
      approved: ["success", "تمت الموافقة على طلبك ✅", `${order.reward_title} — طلب ${order.order_no || ""} اتأكد`],
      preparing: ["info", "جاري تجهيز هديتك 📦", `${order.reward_title} — بنجهز هديتك دلوقتي`],
      ready: ["success", "💙 هديتك جاهزة للاستلام!", `${order.reward_title} — استلمها من ${order.pickup_location || "السنتر"} واعرض QR الطلب`],
      cancelled: ["error", "تم إلغاء طلب الهدية", `${order.reward_title} — ${clean(p.reason, 200) || "تواصل مع الدعم للتفاصيل"}`],
    };
    if (messages[status]) {
      const [kind, title, body] = messages[status];
      await notify(db, order.student_id, kind, title, body, `/portal/gifts/order/${order.id}`);
    }
    await audit(db, actor, `gift_${status}`, "RewardRedemption", order.id, { order_no: order.order_no, reward: order.reward_title });
    return ok({ order: updated });
  }

  if (action === "giftsAdmin.scan") {
    const raw = clean(p.code, 200);
    const token = raw.startsWith("ZAD-GIFT:") ? raw.slice(9) : raw;
    const byToken = rows(await db.entities.RewardRedemption.filter({ qr_token: token }, { limit: 1 }))[0];
    const order = byToken || rows(await db.entities.RewardRedemption.filter({ order_no: raw }, { limit: 1 }))[0];
    if (!order) {
      await audit(db, actor, "gift_scan_failed", "RewardRedemption", "", { code: raw.slice(0, 60) });
      return fail("مفيش طلب بالكود ده — تأكد من الـ QR أو رقم الطلب");
    }
    if (order.status === "delivered") return fail(`الطلب ده اتسلّم قبل كده${order.delivered_by ? ` — بواسطة ${order.delivered_by}` : ""}`);
    if (order.status === "cancelled") return fail("الطلب ملغي — مش ممكن تسليمه");
    if (order.status !== "ready") return fail("الطلب لسه مش جاهز للاستلام — كمّل مراحل التجهيز الأول");
    await audit(db, actor, "gift_scanned", "RewardRedemption", order.id, { order_no: order.order_no });
    return ok({ order: { ...order, qr_value: qrValue(order), stages: timelineOf(order) } });
  }

  if (action === "giftsAdmin.deliver") {
    const raw = clean(p.code, 200);
    const token = raw.startsWith("ZAD-GIFT:") ? raw.slice(9) : raw;
    const byToken = rows(await db.entities.RewardRedemption.filter({ qr_token: token }, { limit: 1 }))[0];
    const order = byToken || rows(await db.entities.RewardRedemption.filter({ order_no: raw }, { limit: 1 }))[0];
    if (!order) {
      await audit(db, actor, "gift_scan_failed", "RewardRedemption", "", { code: raw.slice(0, 60) });
      return fail("مفيش طلب بالكود ده — تأكد من الـ QR أو رقم الطلب");
    }
    if (order.status === "delivered") {
      await audit(db, actor, "gift_scan_failed", "RewardRedemption", order.id, { reason: "already_delivered" });
      return fail(`الطلب ده اتسلّم قبل كده${order.delivered_at ? ` بتاريخ ${order.delivered_at.slice(0, 10)}` : ""}`);
    }
    if (order.status === "cancelled") return fail("الطلب ملغي — مش ممكن تسليمه");
    if (order.status !== "ready") return fail("الطلب لسه مش جاهز للاستلام — كمّل مراحل التجهيز الأول");
    const updated = await db.entities.RewardRedemption.update(order.id, {
      status: "delivered",
      delivered_at: now(),
      delivered_by: actor.name,
      processed_by: actor.name,
      processed_at: now(),
    });
    await notify(
      db, order.student_id, "success", "🎉 تم استلام هديتك بنجاح",
      `${order.reward_title} — نتمنى لك الاستمتاع بها 💙`,
      `/portal/gifts/order/${order.id}`,
    );
    await audit(db, actor, "gift_delivered", "RewardRedemption", order.id, { order_no: order.order_no, reward: order.reward_title, by: actor.name });
    return ok({ order: updated });
  }

  if (action === "giftsAdmin.log") {
    const logs = rows(await db.entities.AuditLog.filter({ action: { $regex: "^gift_" } }, { sort: "-created_date", limit: 100 }));
    return ok({ items: logs });
  }

  return null;
}