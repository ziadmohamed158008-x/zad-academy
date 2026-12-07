// إشعارات التلفون: سماح من الجهاز + إشعار حقيقي زي الواتساب
let registration = null;

export function pushSupported() {
  return typeof window !== "undefined" && "Notification" in window;
}

export function pushState() {
  if (!pushSupported()) return "unsupported";
  return Notification.permission;
}

async function ensureRegistration() {
  if (!("serviceWorker" in navigator)) return null;
  if (registration) return registration;
  try {
    registration = await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;
    return registration;
  } catch {
    registration = null;
    return null;
  }
}

/** طلب السماح من التلفون — لازم يتنادى بعد ضغطة من المستخدم */
export async function askPushPermission() {
  if (!pushSupported()) return "unsupported";
  let result = Notification.permission;
  if (result !== "granted") result = await Notification.requestPermission();
  if (result === "granted") await ensureRegistration();
  return result;
}

/** إظهار إشعار على التلفون/الكمبيوتر */
export async function showPush(title, body, url = "/portal/notifications") {
  if (pushState() !== "granted") return false;
  const options = {
    body: String(body || "").slice(0, 220),
    dir: "rtl",
    lang: "ar",
    tag: "zad-notification",
    renotify: true,
    data: { url },
  };
  const reg = await ensureRegistration();
  if (reg) {
    try {
      await reg.showNotification(title || "ZAD ACADEMY", options);
      return true;
    } catch {
      // نجرب الطريقة المباشرة تحت
    }
  }
  try {
    new Notification(title || "ZAD ACADEMY", options);
    return true;
  } catch {
    return false;
  }
}