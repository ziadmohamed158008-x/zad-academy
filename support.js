import { base44 } from "@/api/base44Client";
import { getSession } from "@/lib/session";

const unwrap = (res) => {
  const body = res?.data;
  if (!body || body.ok !== true) throw new Error(body?.error || "تعذر تنفيذ الطلب");
  return body.data;
};

export async function supportInfo() {
  return unwrap(await base44.functions.invoke("zadAuth", { action: "support.info" }));
}

export async function supportChat(message, history = []) {
  const token = getSession()?.token || "";
  return unwrap(await base44.functions.invoke("zadAuth", {
    action: "support.chat",
    token,
    payload: {
      message,
      history: (history || []).slice(-10).map((m) => ({ role: m.role, content: m.content })),
    },
  }));
}