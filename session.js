import { base44 } from "@/api/base44Client";
import { isRateLimitError, reportRateLimit } from "@/lib/rateLimit";

const KEY = "zad_session_v1";
const STAFF_KEY = "zad_staff_session_v1";

const isStaff = (session) => ["admin", "assistant", "support"].includes(session?.role);

export function getSession() {
  try {
    const staff = sessionStorage.getItem(STAFF_KEY);
    if (staff) return JSON.parse(staff);
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    // جلسة الإدارة لا تُحفظ بين الزيارات — لازم تسجيل دخول من جديد
    if (isStaff(saved)) {
      localStorage.removeItem(KEY);
      return null;
    }
    return saved;
  } catch {
    return null;
  }
}

export function setSession(session) {
  if (isStaff(session)) {
    sessionStorage.setItem(STAFF_KEY, JSON.stringify(session));
    localStorage.removeItem(KEY);
    return;
  }
  localStorage.setItem(KEY, JSON.stringify(session));
  sessionStorage.removeItem(STAFF_KEY);
}

export function clearSession() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(STAFF_KEY);
}

// تحديث بيانات الجلسة (زي صورة الحساب) عشان تظهر فورًا في الهيدر
export function updateProfile(patch) {
  const session = getSession();
  if (!session) return;
  setSession({ ...session, profile: { ...(session.profile || {}), ...patch } });
  window.dispatchEvent(new Event("zad:profile"));
}

export async function api(fn, action, payload = {}) {
  const session = getSession();
  let res;
  try {
    res = await base44.functions.invoke(fn, {
      token: session?.token || "",
      action,
      payload,
    });
  } catch (error) {
    // حد القراءة: نعرض رسالة المنصة الودية بدل الخطأ الخام
    if (isRateLimitError(error)) {
      reportRateLimit();
      // رسالة ودّية بدل نص الخطأ الخام اللي كان بيظهر للطالب
      const friendly = new Error("المنصة مشغولة شوية دلوقتي — استنى ثواني صغيرة وجرّب تاني.");
      friendly.rateLimited = true;
      throw friendly;
    }
    throw error;
  }
  const body = res?.data;
  if (!body || body.ok !== true) {
    const error = new Error(body?.error || "تعذر تنفيذ العملية");
    error.code = body?.error;
    throw error;
  }
  return body.data;
}

export async function login(payload) {
  let res;
  try {
    res = await base44.functions.invoke("zadAuth", { action: "login", ...payload });
  } catch (error) {
    if (isRateLimitError(error)) reportRateLimit();
    throw error;
  }
  const body = res?.data;
  if (!body || body.ok !== true) throw new Error(body?.error || "بيانات الدخول غير صحيحة");
  const session = { token: body.data.token, role: body.data.role, profile: body.data.profile };
  setSession(session);
  return session;
}

export async function logout() {
  const session = getSession();
  try {
    if (session?.token) {
      await base44.functions.invoke("zadAuth", { action: "logout", token: session.token });
    }
  } catch {
    // ignore network errors on logout
  }
  clearSession();
}

export function homeForRole(role) {
  if (role === "support") return "/support-desk";
  if (role === "admin" || role === "assistant") return "/admin";
  if (role === "parent") return "/parent";
  return "/portal";
}