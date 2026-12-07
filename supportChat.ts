// الدعم الفني المباشر: شات بين أي حد في المنصة وفريق الدعم
import { rows, ok, fail, randomToken, hashPassword, audit, notify, stripSecret, cachedList } from "./zad.ts";

// البيانات اللي المدير يسمح لفريق الدعم يشوفها عن اللي بيكلمه
export const SUPPORT_VIEW_FIELDS = [
  { key: "phone", label: "رقم التواصل" },
  { key: "guardian_phone", label: "رقم ولي الأمر" },
  { key: "grade", label: "الصف" },
  { key: "group", label: "المجموعة" },
  { key: "code", label: "كود الطالب" },
  { key: "wallet", label: "رصيد المحفظة" },
  { key: "attendance", label: "آخر حضور" },
  { key: "results", label: "آخر درجة" },
];

// البيانات اللي يقدر يعدلها من حساب اللي بيكلمه
export const SUPPORT_EDIT_FIELDS = [
  { key: "contact_phone", label: "رقم التواصل" },
  { key: "guardian_phone", label: "رقم ولي الأمر" },
  { key: "notes", label: "ملاحظات الطالب" },
];

const clean = (value: any, max = 500) => String(value ?? "").trim().slice(0, max);
const now = () => new Date().toISOString();

async function messagesOf(db: any, threadId: string) {
  const items = rows(await db.entities.SupportMessage.filter({ thread_id: threadId }, { sort: "created_date", limit: 300 }));
  return items.map((m: any) => ({
    id: m.id,
    sender: m.sender,
    sender_name: m.sender_name || "",
    body: m.body,
    attachment_url: m.attachment_url || "",
    seen: !!m.seen,
    at: m.at || m.created_date || "",
  }));
}

const publicThread = (thread: any) => ({
  id: thread.id,
  access_key: thread.access_key,
  status: thread.status,
  agent_name: thread.agent_name || "",
  name: thread.name,
  category: thread.category || "general",
  rating: Number(thread.rating || 0),
  unread_user: Number(thread.unread_user || 0),
  last_message: thread.last_message || "",
  last_sender: thread.last_sender || "user",
  last_message_at: thread.last_message_at || thread.created_date || "",
});

function canUser(thread: any, session: any, me: any, accessKey: string) {
  if (accessKey && thread.access_key && accessKey === thread.access_key) return true;
  if (!session || !me) return false;
  if (session.subject_type !== thread.subject_type) return false;
  if (session.subject_type === "staff") return session.subject_id === thread.subject_id;
  return me.profile?.id === thread.subject_id;
}

async function identityOf(db: any, session: any, me: any, p: any) {
  if (session && me) {
    if (session.subject_type === "staff") {
      const account = me.profile;
      return {
        subject_type: "staff",
        subject_id: account.id,
        name: account.full_name || "فريق المنصة",
        role_label: me.role === "admin" ? "إدارة" : me.role === "support" ? "دعم فني" : "مساعد",
        phone: account.phone || "",
        email: account.email || "",
        grade: "",
        group: "",
        code: "",
      };
    }
    if (session.subject_type === "student") {
      const student = me.profile;
      return {
        subject_type: "student",
        subject_id: student.id,
        name: student.full_name || "طالب",
        role_label: "طالب",
        phone: student.contact_phone || student.guardian_phone || "",
        email: student.contact_email || "",
        grade: student.grade || "",
        group: student.group || "",
        code: student.code || "",
      };
    }
    if (session.subject_type === "parent") {
      const parent = me.profile;
      return {
        subject_type: "parent",
        subject_id: parent.id,
        name: parent.full_name || "ولي أمر",
        role_label: "ولي أمر",
        phone: parent.phone || "",
        email: "",
        grade: "",
        group: "",
        code: "",
      };
    }
  }
  return {
    subject_type: "visitor",
    subject_id: clean(p.visitor_id, 60) || `v-${randomToken()}`,
    name: clean(p.name, 80) || "زائر",
    role_label: "زائر",
    phone: clean(p.phone, 30),
    email: "",
    grade: "",
    group: "",
    code: "",
  };
}

async function pushUser(db: any, thread: any, body: string, attachment = "") {
  await db.entities.SupportMessage.create({
    thread_id: thread.id,
    sender: "user",
    sender_id: thread.subject_id || "",
    sender_name: thread.name || "",
    body,
    attachment_url: attachment || "",
    at: now(),
  });
  await db.entities.SupportThread.update(thread.id, {
    last_message: (body || "📎 صورة").slice(0, 160),
    last_sender: "user",
    last_message_at: now(),
    status: "open",
    unread_agent: Number(thread.unread_agent || 0) + 1,
  });
}

/* ------------------------- جانب المستخدم (أي حد) ------------------------- */
export async function handleChatPublic({ db, action, p, session, me }: any) {
  if (action === "chat.start") {
    const who = await identityOf(db, session, me, p);
    const existing = rows(
      await db.entities.SupportThread.filter(
        { subject_type: who.subject_type, subject_id: who.subject_id, status: { $ne: "closed" } },
        { sort: "-created_date", limit: 1 },
      ),
    )[0];
    let thread = existing;
    if (!thread) {
      const CATEGORIES = ["general", "registration", "account", "video", "payment", "points", "exams", "homework", "attendance", "technical", "complaint"];
      thread = await db.entities.SupportThread.create({
        ...who,
        access_key: randomToken(),
        status: "open",
        category: CATEGORIES.includes(String(p.category)) ? String(p.category) : "general",
        priority: p.category === "complaint" ? "high" : "normal",
        last_sender: "user",
        last_message: "",
        last_message_at: now(),
        unread_agent: 0,
        unread_user: 0,
      });
    }
    const body = clean(p.message, 2000);
    if (body || p.attachment_url) await pushUser(db, thread, body, String(p.attachment_url || ""));
    const fresh = await db.entities.SupportThread.get(thread.id);
    return ok({
      thread: publicThread(fresh),
      messages: await messagesOf(db, thread.id),
      visitor_id: who.subject_type === "visitor" ? who.subject_id : "",
    });
  }

  if (action === "chat.thread" || action === "chat.send") {
    const thread = await db.entities.SupportThread.get(clean(p.thread_id, 60)).catch(() => null);
    if (!thread) return fail("المحادثة غير موجودة");
    if (!canUser(thread, session, me, clean(p.access_key, 120))) return fail("المحادثة غير متاحة لك");

    if (action === "chat.send") {
      if (thread.status === "closed") return fail("المحادثة اتقفلت — ابدأ محادثة جديدة");
      const body = clean(p.message, 2000);
      if (!body && !p.attachment_url) return fail("اكتب رسالتك الأول");
      await pushUser(db, thread, body, String(p.attachment_url || ""));
      return ok({ sent: true });
    }

    if (Number(thread.unread_user || 0) > 0) {
      await db.entities.SupportThread.update(thread.id, { unread_user: 0 });
      thread.unread_user = 0;
    }
    // رسائل الفريق تتعلّم كمقروءة أول ما المستخدم يفتح المحادثة — بس لو فيه جديد
    // (كان بيحصل تحديث لكل رسالة مع كل تحديث دوري للمحادثة)
    const messages = await messagesOf(db, thread.id);
    const unseen = messages.some((m: any) => m.sender === "agent" && m.seen === false);
    if (unseen) {
      await db.entities.SupportMessage.updateMany(
        { thread_id: thread.id, sender: "agent", seen: false },
        { $set: { seen: true } },
      );
    }
    return ok({
      thread: publicThread(thread),
      messages: unseen ? messages.map((m: any) => (m.sender === "agent" ? { ...m, seen: true } : m)) : messages,
    });
  }

  // عدّاد الرسائل الجديدة في الشريط العلوي
  if (action === "chat.unread") {
    // كاش دقيقة: العدّاد بيتقرأ كتير، وقائمة فريق الدعم مش بتتغير كل ثانية
    const agents = await cachedList(db, "StaffAccount", { role: { $in: ["support", "admin"] }, status: "active" }, { limit: 50 }, 60000);
    const available = agents.some((a: any) => a.support_available !== false);
    if (!session || !me) return ok({ count: 0, available });
    const threads = rows(await db.entities.SupportThread.filter({ subject_type: session.subject_type, subject_id: session.subject_id }, { limit: 30 }));
    const count = threads.reduce((sum: number, t: any) => sum + Number(t.unread_user || 0), 0);
    const open = threads.filter((t: any) => t.status !== "closed").sort((a: any, b: any) => String(b.last_message_at || "").localeCompare(String(a.last_message_at || "")))[0];
    return ok({ count, available, thread_id: open?.id || "", agent_name: open?.agent_name || "", last: open?.last_message || "" });
  }

  if (action === "chat.history") {
    if (!session || !me) return ok({ items: [] });
    const items = rows(await db.entities.SupportThread.filter({ subject_type: session.subject_type, subject_id: session.subject_id }, { sort: "-last_message_at", limit: 30 }));
    return ok({ items: items.map(publicThread) });
  }

  if (action === "chat.rate") {
    const thread = await db.entities.SupportThread.get(clean(p.thread_id, 60)).catch(() => null);
    if (!thread) return fail("المحادثة غير موجودة");
    if (!canUser(thread, session, me, clean(p.access_key, 120))) return fail("المحادثة غير متاحة لك");
    const rating = Math.min(5, Math.max(1, Math.round(Number(p.rating || 0))));
    if (!rating) return fail("اختر تقييم من ١ لـ ٥");
    await db.entities.SupportThread.update(thread.id, { rating, rating_note: clean(p.note, 300) });
    await audit(db, { type: session?.subject_type || "visitor", id: session?.subject_id || "", name: thread.name }, "support_rated", "SupportThread", thread.id, { rating });
    return ok({ rating });
  }

  return null;
}

/* ------------------------- جانب فريق الدعم ------------------------- */
async function requesterCard(db: any, thread: any, account: any, isAdmin: boolean) {
  const view: string[] = isAdmin ? SUPPORT_VIEW_FIELDS.map((f) => f.key) : account?.support_view || [];
  const edit: string[] = isAdmin ? SUPPORT_EDIT_FIELDS.map((f) => f.key) : account?.support_edit || [];

  const values: any = {
    phone: thread.phone || "",
    guardian_phone: "",
    grade: thread.grade || "",
    group: thread.group || "",
    code: thread.code || "",
    wallet: "",
    attendance: "",
    results: "",
  };

  let student: any = null;
  if (thread.subject_type === "student") {
    student = await db.entities.Student.get(thread.subject_id).catch(() => null);
  }
  if (student) {
    values.phone = student.contact_phone || student.guardian_phone || thread.phone || "";
    values.guardian_phone = student.guardian_phone || "";
    values.grade = student.grade || "";
    values.group = student.group || "";
    values.code = student.code || "";
    const wallet = rows(await db.entities.Wallet.filter({ student_id: student.id }, { limit: 1 }))[0];
    values.wallet = wallet ? `${Math.round(Number(wallet.balance_piastres || 0) / 100)} جنيه` : "0 جنيه";
    const attendance = rows(await db.entities.Attendance.filter({ student_id: student.id }, { sort: "-session_date", limit: 1 }))[0];
    values.attendance = attendance
      ? `${attendance.session_label || "حصة"} — ${attendance.status === "present" ? "حاضر" : attendance.status === "absent" ? "غائب" : "متأخر"}`
      : "لا يوجد";
    const attempt = rows(await db.entities.ExamAttempt.filter({ student_id: student.id }, { sort: "-created_date", limit: 1 }))[0];
    values.results = attempt ? `${attempt.exam_title || "امتحان"}: ${attempt.score ?? 0}/${attempt.max_score ?? 0}` : "لا يوجد";
  }

  return {
    name: thread.name,
    role_label: thread.role_label || thread.subject_type,
    type: thread.subject_type,
    fields: SUPPORT_VIEW_FIELDS.filter((f) => view.includes(f.key) && values[f.key]).map((f) => ({ ...f, value: values[f.key] })),
    editable: student
      ? SUPPORT_EDIT_FIELDS.filter((f) => edit.includes(f.key)).map((f) => ({ ...f, value: student[f.key] || "" }))
      : [],
    student_id: student?.id || "",
  };
}

function quickReplies(account: any) {
  const first = String(account?.full_name || "").trim().split(" ")[0] || "فريق الدعم";
  const custom = Array.isArray(account?.support_quick_replies) ? account.support_quick_replies.filter(Boolean) : [];
  return [`مرحبا أنا ${first} من فريق الدعم — منصة ZAD ACADEMY 👋`, ...custom];
}

// تصنيفات مكتبة الردود السريعة المشتركة بين الفريق كله
export const QUICK_CATEGORIES = [
  { key: "greeting", label: "ترحيب" },
  { key: "account", label: "الحساب والدخول" },
  { key: "video", label: "الفيديوهات والدروس" },
  { key: "payment", label: "المدفوعات" },
  { key: "points", label: "النقاط والهدايا" },
  { key: "exams", label: "الامتحانات" },
  { key: "homework", label: "الواجبات" },
  { key: "attendance", label: "الحضور" },
  { key: "technical", label: "مشكلة تقنية" },
  { key: "complaint", label: "شكوى" },
  { key: "closing", label: "ختام المحادثة" },
];

// الردود الظاهرة لفريق الدعم مجمّعة بالتصنيف
async function quickLibrary(db: any) {
  const items = rows(await db.entities.SupportQuickReply.filter({ status: "active" }, { sort: "order", limit: 200 }));
  return QUICK_CATEGORIES
    .map((category) => ({
      ...category,
      items: items.filter((item: any) => (item.category || "greeting") === category.key).map((item: any) => ({ id: item.id, text: item.text })),
    }))
    .filter((group) => group.items.length);
}

export async function handleSupportDesk({ db, action, p, actor, account, isAdmin, role }: any) {
  if (!String(action).startsWith("chatDesk.") && !String(action).startsWith("supportAgents.")) return null;

  /* ------------------------- إدارة فريق الدعم (المدير) ------------------------- */
  if (String(action).startsWith("supportAgents.")) {
    if (!isAdmin) return fail("إدارة فريق الدعم متاحة للمدير فقط");

    if (action === "supportAgents.list") {
      const items = rows(await db.entities.StaffAccount.filter({ role: "support" }, { sort: "-created_date", limit: 100 }));
      return ok({
        items: items.map(stripSecret),
        view_fields: SUPPORT_VIEW_FIELDS,
        edit_fields: SUPPORT_EDIT_FIELDS,
      });
    }

    if (action === "supportAgents.save") {
      const email = clean(p.email, 120).toLowerCase();
      if (!p.full_name || !email) return fail("الاسم والبريد مطلوبان");
      const data: any = {
        full_name: clean(p.full_name, 80),
        email,
        role: "support",
        status: p.status === "disabled" ? "disabled" : "active",
        phone: clean(p.phone, 30),
        permissions: [],
        allowed_pages: [],
        support_view: Array.isArray(p.support_view) ? p.support_view.filter((k: string) => SUPPORT_VIEW_FIELDS.some((f) => f.key === k)) : [],
        support_edit: Array.isArray(p.support_edit) ? p.support_edit.filter((k: string) => SUPPORT_EDIT_FIELDS.some((f) => f.key === k)) : [],
        support_quick_replies: Array.isArray(p.support_quick_replies)
          ? p.support_quick_replies.map((q: string) => clean(q, 300)).filter(Boolean).slice(0, 20)
          : [],
      };
      if (p.password) {
        if (String(p.password).length < 6) return fail("كلمة المرور قصيرة جدًا");
        data.password_hash = await hashPassword(p.password);
      }
      if (p.id) {
        const updated = await db.entities.StaffAccount.update(p.id, data);
        await audit(db, actor, "support_agent_updated", "StaffAccount", p.id, { email });
        return ok({ agent: stripSecret(updated) });
      }
      if (!p.password) return fail("كلمة مرور حساب الدعم مطلوبة");
      const dup = rows(await db.entities.StaffAccount.filter({ email }, { limit: 1 }));
      if (dup.length) return fail("هذا البريد مستخدم بالفعل");
      const created = await db.entities.StaffAccount.create(data);
      await audit(db, actor, "support_agent_created", "StaffAccount", created.id, { email });
      return ok({ agent: stripSecret(created) });
    }

    if (action === "supportAgents.status") {
      const status = p.status === "disabled" ? "disabled" : "active";
      await db.entities.StaffAccount.update(p.id, { status });
      if (status !== "active") {
        await db.entities.PortalSession.updateMany({ subject_type: "staff", subject_id: p.id, revoked: false }, { $set: { revoked: true } });
      }
      await audit(db, actor, "support_agent_status", "StaffAccount", p.id, { status });
      return ok({ status });
    }

    if (action === "supportAgents.delete") {
      await db.entities.PortalSession.updateMany({ subject_type: "staff", subject_id: p.id }, { $set: { revoked: true } });
      await db.entities.StaffAccount.delete(p.id);
      await audit(db, actor, "support_agent_deleted", "StaffAccount", p.id, {});
      return ok({ deleted: true });
    }
  }

  /* ------------------------- محادثات الدعم ------------------------- */
  if (role !== "admin" && role !== "support") return fail("لوحة الدعم الفني متاحة لفريق الدعم فقط");

  if (action === "chatDesk.stats") {
    const threads = rows(await db.entities.SupportThread.filter({}, { sort: "-last_message_at", limit: 500 }));
    const open = threads.filter((t: any) => t.status !== "closed");
    const rated = threads.filter((t: any) => Number(t.rating || 0) > 0);
    const agents = rows(await db.entities.StaffAccount.filter({ role: { $in: ["support", "admin"] } }, { limit: 100 }));
    return ok({
      total: threads.length,
      new: threads.filter((t: any) => Number(t.unread_agent || 0) > 0).length,
      open: open.length,
      unanswered: open.filter((t: any) => t.last_sender === "user").length,
      closed: threads.filter((t: any) => t.status === "closed").length,
      unread: threads.reduce((sum: number, t: any) => sum + Number(t.unread_agent || 0), 0),
      avg_rating: rated.length ? Math.round((rated.reduce((s: number, t: any) => s + Number(t.rating || 0), 0) / rated.length) * 10) / 10 : 0,
      ratings_count: rated.length,
      agents: agents.filter((a: any) => a.status === "active").map((a: any) => ({
        id: a.id,
        name: a.full_name || a.email,
        role: a.role,
        available: a.support_available !== false,
      })),
    });
  }

  if (action === "chatDesk.threads") {
    const query: any = {};
    if (p.status === "closed") query.status = "closed";
    if (p.status === "open") query.status = { $ne: "closed" };
    if (p.status === "unanswered") query.status = { $ne: "closed" };
    if (p.priority) query.priority = p.priority;
    if (p.grade) query.grade = p.grade;
    if (p.agent_id) query.agent_id = p.agent_id;
    const items = rows(await db.entities.SupportThread.filter(query, { sort: "-last_message_at", limit: 200 }));
    const q = clean(p.search, 80).toLowerCase();
    const searched = q
      ? items.filter((t: any) => String(t.name || "").toLowerCase().includes(q) || String(t.code || "").toLowerCase().includes(q) || String(t.phone || "").includes(q))
      : items;
    const filtered = p.status === "unanswered" ? searched.filter((t: any) => t.last_sender === "user") : searched;
    const weight = (t: any) => ({ urgent: 0, high: 1, normal: 2, low: 3 }[t.priority] ?? 2);
    const sorted = filtered.sort((a: any, b: any) => weight(a) - weight(b) || String(b.last_message_at || "").localeCompare(String(a.last_message_at || "")));
    return ok({
      items: sorted.map((t: any) => ({
        id: t.id,
        name: t.name,
        role_label: t.role_label || t.subject_type,
        subject_type: t.subject_type,
        status: t.status,
        last_message: t.last_message || "",
        last_message_at: t.last_message_at || t.created_date || "",
        unread_agent: Number(t.unread_agent || 0),
        agent_name: t.agent_name || "",
        priority: t.priority || "normal",
        category: t.category || "general",
        rating: Number(t.rating || 0),
        grade: t.grade || "",
        group: t.group || "",
      })),
      unread: items.reduce((sum: number, t: any) => sum + Number(t.unread_agent || 0), 0),
    });
  }

  if (action === "chatDesk.assign") {
    const thread = await db.entities.SupportThread.get(clean(p.id, 60)).catch(() => null);
    if (!thread) return fail("المحادثة غير موجودة");
    let agent: any = null;
    if (p.agent_id) {
      agent = rows(await db.entities.StaffAccount.filter({ id: clean(p.agent_id, 60) }, { limit: 1 }))[0] || null;
      if (!agent) return fail("الموظف غير موجود");
    }
    const agentName = agent ? agent.full_name || agent.email : "";
    await db.entities.SupportThread.update(thread.id, {
      agent_id: agent ? agent.id : "",
      agent_name: agentName,
      assigned_at: now(),
    });
    if (agent && thread.subject_type === "student") {
      await notify(db, thread.subject_id, "info", "تم تحويل طلبك لموظف مختص", `${agentName} هيتابع طلبك من دلوقتي`, "/support");
    }
    await audit(db, actor, "support_assigned", "SupportThread", thread.id, { agent: agentName || "غير معيّن" });
    return ok({ agent_name: agentName, agent_id: agent?.id || "" });
  }

  if (action === "chatDesk.priority") {
    const thread = await db.entities.SupportThread.get(clean(p.id, 60)).catch(() => null);
    if (!thread) return fail("المحادثة غير موجودة");
    const priority = ["low", "normal", "high", "urgent"].includes(String(p.priority)) ? String(p.priority) : "normal";
    await db.entities.SupportThread.update(thread.id, { priority });
    await audit(db, actor, "support_priority", "SupportThread", thread.id, { priority });
    return ok({ priority });
  }

  if (action === "chatDesk.note") {
    const thread = await db.entities.SupportThread.get(clean(p.id, 60)).catch(() => null);
    if (!thread) return fail("المحادثة غير موجودة");
    const note = clean(p.note, 500);
    await db.entities.SupportThread.update(thread.id, { note });
    return ok({ note });
  }

  if (action === "chatDesk.agentStatus") {
    const available = p.available !== false;
    await db.entities.StaffAccount.update(account.id, { support_available: available });
    return ok({ available });
  }

  if (action === "chatDesk.thread") {
    const thread = await db.entities.SupportThread.get(clean(p.id, 60)).catch(() => null);
    if (!thread) return fail("المحادثة غير موجودة");
    const patch: any = {};
    if (Number(thread.unread_agent || 0) > 0) patch.unread_agent = 0;
    if (!thread.agent_id) {
      patch.agent_id = account.id;
      patch.agent_name = account.full_name || account.email;
    }
    if (Object.keys(patch).length) await db.entities.SupportThread.update(thread.id, patch);
    // قراءة تانية بس لو اتغيّر حاجة فعلاً — التحديث الدوري للمحادثة مش محتاج قراءة زيادة
    const fresh = Object.keys(patch).length ? await db.entities.SupportThread.get(thread.id) : thread;
    return ok({
      thread: {
        id: fresh.id,
        name: fresh.name,
        role_label: fresh.role_label || fresh.subject_type,
        subject_type: fresh.subject_type,
        status: fresh.status,
        agent_name: fresh.agent_name || "",
        agent_id: fresh.agent_id || "",
        priority: fresh.priority || "normal",
        category: fresh.category || "general",
        rating: Number(fresh.rating || 0),
        rating_note: fresh.rating_note || "",
        note: fresh.note || "",
        phone: fresh.phone || "",
        code: fresh.code || "",
        grade: fresh.grade || "",
        created_date: fresh.created_date || "",
      },
      messages: await messagesOf(db, fresh.id),
      requester: await requesterCard(db, fresh, account, isAdmin),
      quick_replies: quickReplies(account),
      quick_library: await quickLibrary(db),
    });
  }

  /* ------------------------- مكتبة الردود السريعة ------------------------- */
  if (action === "chatDesk.quick_list") {
    const items = rows(await db.entities.SupportQuickReply.filter({}, { sort: "order", limit: 200 }));
    return ok({ items, categories: QUICK_CATEGORIES });
  }

  if (action === "chatDesk.quick_save") {
    if (!isAdmin) return fail("تعديل مكتبة الردود متاح للمدير فقط");
    const text = clean(p.text, 400);
    if (!text) return fail("نص الرد مطلوب");
    const data = {
      category: QUICK_CATEGORIES.some((c) => c.key === p.category) ? p.category : "greeting",
      text,
      order: Number(p.order || 0),
      status: p.status === "hidden" ? "hidden" : "active",
      created_by: account?.full_name || account?.email || "",
    };
    const saved = p.id
      ? await db.entities.SupportQuickReply.update(clean(p.id, 60), data)
      : await db.entities.SupportQuickReply.create(data);
    return ok({ item: saved });
  }

  if (action === "chatDesk.quick_delete") {
    if (!isAdmin) return fail("حذف الردود متاح للمدير فقط");
    await db.entities.SupportQuickReply.delete(clean(p.id, 60));
    return ok({ deleted: true });
  }

  if (action === "chatDesk.reply") {
    const thread = await db.entities.SupportThread.get(clean(p.id, 60)).catch(() => null);
    if (!thread) return fail("المحادثة غير موجودة");
    const body = clean(p.message, 2000);
    if (!body && !p.attachment_url) return fail("اكتب الرد الأول");
    await db.entities.SupportMessage.create({
      thread_id: thread.id,
      sender: "agent",
      sender_id: account.id,
      sender_name: account.full_name || account.email,
      body,
      attachment_url: String(p.attachment_url || ""),
      at: now(),
    });
    await db.entities.SupportMessage.updateMany(
      { thread_id: thread.id, sender: "user", seen: false },
      { $set: { seen: true } },
    );
    await db.entities.SupportThread.update(thread.id, {
      last_message: (body || "📎 صورة").slice(0, 160),
      last_sender: "agent",
      last_message_at: now(),
      status: "answered",
      agent_id: account.id,
      agent_name: account.full_name || account.email,
      unread_user: Number(thread.unread_user || 0) + 1,
    });
    if (thread.subject_type === "student") {
      await notify(db, thread.subject_id, "info", "رد جديد من الدعم الفني", body.slice(0, 120), "/support");
    }
    await audit(db, actor, "support_replied", "SupportThread", thread.id, { to: thread.name });
    return ok({ sent: true });
  }

  if (action === "chatDesk.status") {
    const thread = await db.entities.SupportThread.get(clean(p.id, 60)).catch(() => null);
    if (!thread) return fail("المحادثة غير موجودة");
    const status = p.status === "closed" ? "closed" : "open";
    await db.entities.SupportThread.update(thread.id, { status });
    await audit(db, actor, `support_thread_${status}`, "SupportThread", thread.id, {});
    return ok({ status });
  }

  if (action === "chatDesk.update") {
    const thread = await db.entities.SupportThread.get(clean(p.id, 60)).catch(() => null);
    if (!thread) return fail("المحادثة غير موجودة");
    if (thread.subject_type !== "student") return fail("مفيش بيانات طالب في المحادثة دي");
    const field = clean(p.field, 40);
    const allowed: string[] = isAdmin ? SUPPORT_EDIT_FIELDS.map((f) => f.key) : account.support_edit || [];
    if (!SUPPORT_EDIT_FIELDS.some((f) => f.key === field) || !allowed.includes(field)) {
      return fail("غير مسموح لك بتعديل هذا الحقل");
    }
    const value = clean(p.value, 300);
    await db.entities.Student.update(thread.subject_id, { [field]: value });
    await audit(db, actor, "support_requester_updated", "Student", thread.subject_id, { field });
    return ok({ field, value });
  }

  return null;
}