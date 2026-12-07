// هوية الجهاز المحلي: بنحفظ معرّف ثابت لكل جهاز عشان نحدد ٣ أجهزة للطالب
const KEY = "zad_device_id";

export function deviceId() {
  let id = "";
  try {
    id = localStorage.getItem(KEY) || "";
    if (!id) {
      id = (crypto?.randomUUID?.() || `dev-${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/-/g, "");
      localStorage.setItem(KEY, id);
    }
  } catch {
    id = `tmp-${Date.now()}`;
  }
  return id;
}

export function deviceLabel() {
  const ua = navigator.userAgent || "";
  const os = /iPhone/i.test(ua) ? "آيفون"
    : /iPad/i.test(ua) ? "آيباد"
    : /Android/i.test(ua) ? "أندرويد"
    : /Windows/i.test(ua) ? "ويندوز"
    : /Macintosh|Mac OS/i.test(ua) ? "ماك"
    : /Linux/i.test(ua) ? "لينكس"
    : "جهاز";
  const browser = /Edg/i.test(ua) ? "إيدج"
    : /OPR|Opera/i.test(ua) ? "أوبرا"
    : /Chrome/i.test(ua) ? "كروم"
    : /Firefox/i.test(ua) ? "فايرفوكس"
    : /Safari/i.test(ua) ? "سفاري"
    : "متصفح";
  return `${browser} على ${os}`;
}

export function deviceInfo() {
  return {
    device_id: deviceId(),
    device_label: deviceLabel(),
    user_agent: (navigator.userAgent || "").slice(0, 280),
  };
}