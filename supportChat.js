import { base44 } from "@/api/base44Client";
import { getSession } from "@/lib/session";

const THREAD_KEY = "zad_support_thread";
const VISITOR_KEY = "zad_support_visitor";

// هوية الزائر: بنحفظها في المتصفح عشان يرجعلو نفس المحادثة
export function visitorId() {
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = `v-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

export function savedThread() {
  try {
    return JSON.parse(localStorage.getItem(THREAD_KEY) || "null");
  } catch {
    return null;
  }
}

export function saveThread(thread) {
  if (!thread?.id) return;
  localStorage.setItem(THREAD_KEY, JSON.stringify({ id: thread.id, access_key: thread.access_key || "" }));
}

export function clearThread() {
  localStorage.removeItem(THREAD_KEY);
}

async function invoke(action, payload = {}) {
  const session = getSession();
  const res = await base44.functions.invoke("zadAuth", { token: session?.token || "", action, payload });
  const body = res?.data;
  if (!body || body.ok !== true) throw new Error(body?.error || "تعذر الاتصال بالدعم الفني");
  return body.data;
}

export const startChat = (payload) => invoke("chat.start", { ...payload, visitor_id: visitorId() });
export const loadChat = (thread) => invoke("chat.thread", { thread_id: thread.id, access_key: thread.access_key || "" });
export const sendChat = (thread, message, attachment_url = "") =>
  invoke("chat.send", { thread_id: thread.id, access_key: thread.access_key || "", message, attachment_url });
export const chatUnread = () => invoke("chat.unread");
export const chatHistory = () => invoke("chat.history");
export const rateChat = (thread, rating, note = "") =>
  invoke("chat.rate", { thread_id: thread.id, access_key: thread.access_key || "", rating, note });