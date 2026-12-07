const enc = new TextEncoder();

export const PERMISSIONS = [
  "students.view", "students.edit", "attendance", "homework",
  "results", "announcements", "courses", "codes", "reports", "play",
];

// الصفحات اللي المدير بيسمح للمساعد يدخلها ويتحكم فيها
export const STAFF_PAGES = [
  { key: "overview", path: "/admin", label: "نظرة عامة" },
  { key: "students", path: "/admin/students", label: "الطلاب" },
  { key: "directory", path: "/admin/directory", label: "الدليل الشامل" },
  { key: "grades", path: "/admin/grades", label: "الصفوف الدراسية" },
  { key: "applications", path: "/admin/applications", label: "طلبات التسجيل" },
  { key: "attendance", path: "/admin/attendance", label: "الحضور و QR" },
  { key: "sessions", path: "/admin/sessions", label: "الحصص" },
  { key: "groups", path: "/admin/groups", label: "طلاب المجموعات" },
  { key: "centers", path: "/admin/centers", label: "السناتر والمجموعات" },
  { key: "curriculum", path: "/admin/curriculum", label: "المنهج" },
  { key: "live", path: "/admin/live", label: "ZAD LIVE" },
  { key: "courses", path: "/admin/courses", label: "الكورسات والدروس" },
  { key: "exams", path: "/admin/exams", label: "الامتحانات والواجبات" },
  { key: "homework", path: "/admin/homework", label: "واجبات الفيديو" },
  { key: "center_homework", path: "/admin/center-homework", label: "واجب السنتر" },
  { key: "center_grades", path: "/admin/center-grades", label: "درجات امتحانات السنتر" },
  { key: "questions", path: "/admin/questions", label: "أسئلة الطلاب" },
  { key: "support", path: "/admin/support", label: "صفحة الدعم الفني" },
  { key: "support_desk", path: "/admin/support-desk", label: "الدعم الفني المباشر" },
  { key: "wallet", path: "/admin/recharge", label: "شحن المحافظ" },
  { key: "codes", path: "/admin/codes", label: "أكواد الشحن" },
  { key: "points", path: "/admin/points", label: "النقاط والمكافآت" },
  { key: "gifts", path: "/admin/gifts", label: "ZAD GIFT MANAGEMENT" },
  { key: "gift_scanner", path: "/admin/gift-scanner", label: "تسليم الهدايا (QR)" },
  { key: "play", path: "/admin/play", label: "ZAD PLAY" },
  { key: "buddy", path: "/admin/buddy", label: "Study Buddy" },
  { key: "notify", path: "/admin/notify", label: "لوحة الإشعارات" },
  { key: "reminders", path: "/admin/reminders", label: "التذكيرات التلقائية" },
  { key: "avatar", path: "/admin/avatar", label: "شخصية ZAD" },
  { key: "announcements", path: "/admin/announcements", label: "الإعلانات" },
  { key: "library", path: "/admin/library", label: "مكتبة ZAD" },
  { key: "store", path: "/admin/store", label: "ZAD STORE" },
  { key: "watch", path: "/admin/watch", label: "الاستعلام عن المشاهدة" },
  { key: "feedback", path: "/admin/feedback", label: "تقييمات واقتراحات" },
  { key: "captures", path: "/admin/captures", label: "التصوير وتسجيل الشاشة" },
  { key: "gallery", path: "/admin/gallery", label: "معرض الصور" },
  { key: "tone", path: "/admin/tone", label: "لغة المنصة" },
  { key: "features", path: "/admin/features", label: "مركز المميزات" },
  { key: "theme", path: "/admin/theme", label: "استوديو الثيمات" },
  { key: "system", path: "/admin/system", label: "التحكم في النظام" },
  { key: "social", path: "/admin/social", label: "السوشيال ميديا" },
  { key: "settings", path: "/admin/settings", label: "الإعدادات" },
];

export function toHex(buf) {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

export async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return toHex(digest);
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(String(password)), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, key, 256);
  return `pbkdf2$100000$${toHex(salt.buffer)}$${toHex(bits)}`;
}

export async function verifyPassword(password, stored) {
  if (!password || !stored) return false;
  const parts = String(stored).split("$");
  if (parts.length !== 4) return false;
  const iterations = parseInt(parts[1], 10) || 120000;
  const salt = hexToBytes(parts[2]);
  const key = await crypto.subtle.importKey("raw", enc.encode(String(password)), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, key, 256);
  const candidate = toHex(bits);
  const expected = parts[3];
  if (candidate.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i++) diff |= candidate.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function randomChars(len) {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  let out = "";
  for (let i = 0; i < len; i++) out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return out;
}

export function randomDigits(len) {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  let out = "";
  for (let i = 0; i < len; i++) out += String(bytes[i] % 10);
  return out;
}

export function generateStudentCode() {
  return `ZAD-${randomDigits(5)}`;
}

export function generateRechargeCode() {
  return `${randomChars(4)}-${randomChars(4)}-${randomChars(4)}`;
}

export function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return toHex(bytes.buffer);
}

export function normalizePhone(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.startsWith("0020")) d = "0" + d.slice(4);
  else if (d.startsWith("20") && d.length >= 12) d = "0" + d.slice(2);
  return d;
}

export function normalizeCode(raw) {
  return String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
}

export function normalizeRecharge(raw) {
  return String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function rows(res) {
  if (Array.isArray(res)) return res;
  return res?.items || [];
}

const CACHE = new Map();

export async function cachedList(db, entity, query, options, ttlMs = 60000) {
  const key = `${entity}|${JSON.stringify(query)}|${JSON.stringify(options)}`;
  const hit = CACHE.get(key);
  if (hit && hit.exp > Date.now()) return hit.value;
  const items = rows(await db.entities[entity].filter(query, options));
  CACHE.set(key, { value: items, exp: Date.now() + ttlMs });
  if (CACHE.size > 200) CACHE.clear();
  return items;
}

export function stripSecret(record) {
  if (!record) return record;
  const copy = { ...record };
  delete copy.password_hash;
  delete copy.token;
  return copy;
}

export async function createSession(db, subject_type, subject_id, days = 30) {
  const token = randomToken();
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  await db.entities.PortalSession.create({ token, subject_type, subject_id, expires_at: expires, revoked: false });
  return token;
}

// كاش قصير للجلسة والحساب: يقلّل عدد قراءات قاعدة البيانات لكل طلب
// (نفس الطلب كان يقرأ الجلسة والحساب في كل مرة، وده كان بيوصل لحد الـ rate limit)
const SESSION_CACHE = new Map();
const PROFILE_CACHE = new Map();
const CACHE_TTL = 60000;

function cacheGet(map, key) {
  const hit = map.get(key);
  if (hit && hit.exp > Date.now()) return hit.value;
  if (hit) map.delete(key);
  return undefined;
}

function cacheSet(map, key, value) {
  map.set(key, { value, exp: Date.now() + CACHE_TTL });
  if (map.size > 500) map.clear();
}

export async function loadSession(db, token) {
  if (!token) return null;
  const key = String(token);
  const cached = cacheGet(SESSION_CACHE, key);
  if (cached !== undefined) return cached;
  const page = await db.entities.PortalSession.filter({ token: key }, { limit: 1 });
  const session = page.items?.[0];
  const valid = !session ? null
    : session.revoked ? null
      : session.expires_at && new Date(session.expires_at).getTime() < Date.now() ? null
        : session;
  if (valid) cacheSet(SESSION_CACHE, key, valid);
  return valid;
}

export async function revokeSession(db, token) {
  if (!token) return;
  SESSION_CACHE.delete(String(token));
  await db.entities.PortalSession.updateMany({ token: String(token) }, { $set: { revoked: true } });
}

export async function loadProfile(db, session) {
  const key = `${session.subject_type}:${session.subject_id}`;
  const cached = cacheGet(PROFILE_CACHE, key);
  if (cached !== undefined) return cached;

  const result = await (async () => {
    if (session.subject_type === "staff") {
      const rec = await db.entities.StaffAccount.get(session.subject_id);
      if (!rec || rec.status !== "active") return null;
      const role = rec.role === "admin" ? "admin" : rec.role === "support" ? "support" : "assistant";
      return { role, profile: stripSecret(rec) };
    }
    if (session.subject_type === "student") {
      const rec = await db.entities.Student.get(session.subject_id);
      if (!rec || rec.status !== "active") return null;
      return { role: "student", profile: stripSecret(rec) };
    }
    if (session.subject_type === "parent") {
      const rec = await db.entities.Parent.get(session.subject_id);
      if (!rec || rec.status === "disabled") return null;
      return { role: "parent", profile: rec };
    }
    return null;
  })();

  if (result) cacheSet(PROFILE_CACHE, key, result);
  return result;
}

export async function audit(db, actor, action, target_type, target_id, meta) {
  try {
    await db.entities.AuditLog.create({
      actor_type: actor?.type || "system",
      actor_id: actor?.id || "",
      actor_name: actor?.name || "",
      action,
      target_type: target_type || "",
      target_id: target_id || "",
      meta: meta ? JSON.stringify(meta).slice(0, 1500) : "",
    });
  } catch (e) {
    // audit failures must never break the main operation
  }
}

// كاش قصير للمحفظة: كل صفحة كانت بتقرأ المحفظة من جديد في كل طلب
const WALLET_CACHE = new Map();

export function invalidateCache(prefix = "") {
  [CACHE, WALLET_CACHE].forEach((map) => {
    [...map.keys()].forEach((key) => {
      if (!prefix || key === prefix || String(key).startsWith(prefix)) map.delete(key);
    });
  });
}

export async function ensureWallet(db, studentId, fresh = false) {
  if (!fresh) {
    const hit = WALLET_CACHE.get(studentId);
    if (hit && hit.exp > Date.now()) return hit.value;
  }
  const page = await db.entities.Wallet.filter({ student_id: studentId }, { limit: 1 });
  const existing = page.items?.[0];
  if (existing) {
    WALLET_CACHE.set(studentId, { value: existing, exp: Date.now() + 15000 });
    return existing;
  }
  const created = await db.entities.Wallet.create({ student_id: studentId, balance_piastres: 0 });
  WALLET_CACHE.set(studentId, { value: created, exp: Date.now() + 15000 });
  return created;
}

export async function moveWallet(db, studentId, deltaPiastres, info) {
  const wallet = await ensureWallet(db, studentId, true);
  const current = Number(wallet.balance_piastres || 0);
  const next = current + deltaPiastres;
  if (next < 0) {
    return { ok: false, error: "الرصيد غير كافٍ في المحفظة" };
  }
  await db.entities.Wallet.updateMany(
    { id: wallet.id, balance_piastres: current },
    { $set: { balance_piastres: next } }
  );
  const check = await db.entities.Wallet.get(wallet.id);
  if (Number(check.balance_piastres) !== next) {
    return { ok: false, error: "تعارض في تحديث الرصيد، أعد المحاولة" };
  }
  await db.entities.WalletTransaction.create({
    student_id: studentId,
    direction: deltaPiastres >= 0 ? "credit" : "debit",
    amount_piastres: Math.abs(deltaPiastres),
    balance_after: next,
    reason: info.reason || "",
    method: info.method || "admin",
    ref_type: info.ref_type || "",
    ref_id: info.ref_id || "",
    actor: info.actor || "",
    note: info.note || "",
  });
  WALLET_CACHE.set(studentId, { value: { ...wallet, balance_piastres: next }, exp: Date.now() + 15000 });
  return { ok: true, balance_piastres: next };
}

export const POINT_RULES = { lesson: 10, exam_pass: 20, full_marks: 30, attendance: 5, homework: 10, center_exam: 15 };

// إعدادات المنصة بتتقرأ في كل طلب تقريبًا — كاش دقيقة بيقلل قراءات قاعدة البيانات
export async function platformSettings(db) {
  const items = await cachedList(db, "Settings", { key: "platform" }, { limit: 1 }, 60000);
  return items[0] || null;
}

export async function awardPoints(db, studentId, amount, kind, reason, ref = {}, actor = "system") {
  const pts = Math.round(Number(amount || 0));
  if (pts <= 0) return { awarded: 0, total: null };
  if (ref.ref_id) {
    const dup = rows(await db.entities.PointEntry.filter({ student_id: studentId, kind, ref_id: ref.ref_id }, { limit: 1 }));
    if (dup.length) return { awarded: 0, total: null };
  }
  const student = await db.entities.Student.get(studentId);
  if (!student) return { awarded: 0, total: null };
  const total = Number(student.points || 0) + pts;
  // XP رصيد دائم للترتيب والمستويات — النقاط بتتخصم عند استبدال المكافآت، الـ XP لأ
  const xp = Number(student.xp || 0) + pts;
  await db.entities.Student.update(studentId, { points: total, xp });
  await db.entities.PointEntry.create({
    student_id: studentId,
    student_name: student.full_name || "",
    amount: pts,
    kind,
    reason: reason || "",
    ref_type: ref.ref_type || "",
    ref_id: ref.ref_id || "",
    actor,
  });
  // إشعار تلقائي بكل نقاط بتتحسب — الدرس له إشعاره الخاص فمش بنكرر
  if (kind !== "lesson") {
    await notify(
      db, studentId, "success", "كسبت نقاط جديدة ⭐",
      `+${pts} نقطة — ${reason || "من نشاطك على المنصة"}`,
      "/portal/points",
    );
  }
  return { awarded: pts, total };
}

export async function bumpStreak(db, studentId) {
  const student = await db.entities.Student.get(studentId);
  if (!student) return { streak_days: 0 };
  const today = todayISO();
  const last = String(student.last_activity_date || "").slice(0, 10);
  if (last === today) return { streak_days: Number(student.streak_days || 1) };
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const next = last === yesterday ? Number(student.streak_days || 0) + 1 : 1;
  await db.entities.Student.update(studentId, { streak_days: next, last_activity_date: today });
  return { streak_days: next };
}

export async function notify(db, studentId, kind, title, body, link = "") {
  try {
    await db.entities.Notification.create({ student_id: studentId, kind, title, body, link, read: false });
  } catch (e) {
    // notifications must never break the main operation
  }
}

// كل الطلاب النشطين (مع فلترة اختيارية بالصف/المجموعة) — للإشعارات الجماعية
export async function studentAudience(db, grade = "", group = "") {
  const query: any = { status: "active" };
  if (grade) query.grade = grade;
  if (group) query.group = group;
  return rows(await db.entities.Student.filter(query, { limit: 1000 }));
}

export async function notifyMany(db, students, kind, title, body, link = "") {
  if (!students.length) return 0;
  try {
    await db.entities.Notification.bulkCreate(
      students.map((s) => ({ student_id: s.id, kind, title, body, link, read: false })),
    );
  } catch (e) {
    return 0;
  }
  return students.length;
}

// فتح درس تكميلي لطالب (من الحضور أو من الإدارة) — بيشتغل زي الدرس العادي
export async function grantSuppAccess(db, student, suppId, extra = {}) {
  if (!suppId) return null;
  const lesson = await db.entities.SupplementaryLesson.get(suppId).catch(() => null);
  if (!lesson) return null;
  const existing = rows(await db.entities.SuppAccess.filter({ student_id: student.id, supp_id: suppId }, { limit: 1 }));
  if (existing.length) {
    if (existing[0].status !== "active") await db.entities.SuppAccess.update(existing[0].id, { status: "active" });
    return lesson;
  }
  await db.entities.SuppAccess.create({
    student_id: student.id,
    student_name: student.full_name || "",
    supp_id: suppId,
    supp_title: lesson.title || "",
    attendance_id: extra.attendance_id || "",
    source: extra.source || "attendance",
    status: "active",
    note: extra.note || "",
    views: 0,
    watched_seconds: 0,
    position_seconds: 0,
    required_seconds: 0,
    completed: false,
    completed_date: "",
    last_seen: "",
  });
  await notify(
    db, student.id, "success", "درس تكميلي جديد مفتوح لك",
    `${lesson.title} — شوفه الآن في «دروسي التكميلية»`,
    `/portal/supp/${suppId}`,
  );
  return lesson;
}

export async function maybeReminder(db, student, nextLesson) {
  if (!nextLesson) return;
  const today = todayISO();
  const existing = rows(await db.entities.Notification.filter({ student_id: student.id, kind: "reminder" }, { sort: "-created_date", limit: 1 }));
  if (existing[0] && String(existing[0].created_date || "").slice(0, 10) === today) return;
  const last = String(student.last_activity_date || student.last_login || "");
  const stale = !last || Date.now() - new Date(last).getTime() > 2 * 86400000;
  if (!stale) return;
  await notify(
    db, student.id, "reminder",
    "تذكير بالمذاكرة",
    `لم تكمل شرح درس «${nextLesson.title}» بعد — أكمل الدرس لتحافظ على سلسلة أيامك.`,
    `/portal/lesson/${nextLesson.id}`,
  );
}

// تذكير الاستذكار اليومي — إشعار واحد بالكتير كل يوم، وبيتحترم اختيار الطالب
const DAILY_MEMO = new Map();

export async function dailyStudyReminder(db, student, nextLesson) {
  if (student.reminder_enabled === false) return null;
  const today = todayISO();
  // تذكير اليوم بيتحسب مرة واحدة بس — مفيش استعلام مع كل فتحة للصفحة الرئيسية
  const stamp = `${student.id}|${today}`;
  if (DAILY_MEMO.has(stamp)) return DAILY_MEMO.get(stamp);
  const items = rows(await db.entities.Notification.filter({ student_id: student.id, kind: "daily" }, { sort: "-created_date", limit: 5 }));
  const existing = items.find((n) => String(n.created_date || "").slice(0, 10) === today);
  if (existing) {
    DAILY_MEMO.set(stamp, existing);
    return existing;
  }
  const time = student.reminder_time || "18:00";
  const title = `تذكير مذاكرة اليوم — ${time}`;
  const body = nextLesson
    ? `خطتك النهاردة: أكمل درس «${nextLesson.title}» وحل الأسئلة بعدها. ١٠ دقايق بتركيز أحسن من ساعة تشتيت.`
    : "ابدأ درس جديد النهاردة، ولو حتى راجعت درس قديم — المهم تحافظ على سلسلة أيامك.";
  await notify(db, student.id, "daily", title, body, nextLesson ? `/portal/lesson/${nextLesson.id}` : "/portal/my-courses");
  const fresh = rows(await db.entities.Notification.filter({ student_id: student.id, kind: "daily" }, { sort: "-created_date", limit: 1 }));
  DAILY_MEMO.set(stamp, fresh[0] || null);
  return fresh[0] || null;
}

// مجموع المنح الإضافية (مشاهدات دروس أو محاولات امتحانات) الممنوحة للطالب
export async function extraGrants(db, studentId, kind, field, value) {
  const query = { student_id: studentId, kind };
  query[field] = value;
  const items = rows(await db.entities.StudentGrant.filter(query, { limit: 100 }));
  return items.reduce((sum, grant) => sum + Number(grant.amount || 0), 0);
}

export function money(piastres) {
  return `${Math.round(Number(piastres || 0) / 100)} ج.م`;
}

export function ok(data) {
  return Response.json({ ok: true, data });
}

export function fail(error, status = 200) {
  return Response.json({ ok: false, error }, { status });
}