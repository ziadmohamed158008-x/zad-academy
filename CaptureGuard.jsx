import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { api, getSession } from "@/lib/session";
import notify from "@/lib/toast";

// صفحات الأسئلة والمحتوى المدفوع — أي خروج منها بيتسجل كمحاولة تصوير محتملة
const PROTECTED = [/\/portal\/exam\//, /\/portal\/play\/game\//, /\/portal\/lesson\//, /\/portal\/supp\//, /\/portal\/homework\//];

const COOLDOWN = { default: 4000, focus: 25000 };
const lastSent = {};

// تحذير المستخدم إن التصوير ممنوع (بتهدئة عشان ميتكررش مع كل ضغطة)
let lastWarn = 0;
function warnShot() {
  const now = Date.now();
  if (now - lastWarn < 4000) return;
  lastWarn = now;
  notify.warning("مينفعش تصوّر يا خلبوص 😂", "المحتوى ده لمشاهدتك بس على منصة ZAD ACADEMY");
}

function isEditable(target) {
  try {
    return !!target?.closest?.("input, textarea, select, [contenteditable='true']");
  } catch {
    return false;
  }
}

// اختصارات التصوير والتسجيل على ويندوز وماك وأندرويد/آيفون (كيبورد خارجي)
function captureKey(e) {
  const key = String(e.key || "").toLowerCase();
  const editable = isEditable(e.target);

  if (e.key === "PrintScreen" || key === "printscreen") return "screenshot_print";
  if (e.metaKey && e.shiftKey && ["3", "4", "5"].includes(e.key)) return "mac_screenshot";
  // Win+Shift+S (أداة القصاصة) — ويندوز بيبعتها Shift+S من غير Ctrl
  if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && key === "s" && !editable) return "snipping_tool";
  if (e.ctrlKey && e.shiftKey && key === "s") return "snipping_tool";
  if ((e.metaKey || e.ctrlKey) && e.shiftKey && ["4", "5", "9"].includes(e.key)) return "screenshot_shortcut";
  if (e.metaKey && e.altKey && key === "r") return "screen_record";
  if ((e.metaKey || e.ctrlKey) && e.shiftKey && key === "r") return "screen_record";
  if (e.ctrlKey && key === "p") return "print_page";
  if (e.key === "F12" || ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].includes(key))) return "devtools_open";
  return "";
}

function deviceLabel() {
  const size = typeof window !== "undefined" ? `${window.screen?.width || 0}x${window.screen?.height || 0}` : "";
  return `${size} • ${String(navigator.userAgent || "").slice(0, 160)}`;
}

// «كان بيصوّر إيه» — عنوان الصفحة/الدرس/الامتحان اللي قدامه
export function captureContext() {
  const heading = document.querySelector("h1, h2")?.textContent || "";
  const title = heading.replace(/\s+/g, " ").trim();
  if (title) return title.slice(0, 160);
  const docTitle = String(document.title || "").replace("ZAD ACADEMY", "").replace(/[-|•]/g, " ").trim();
  if (docTitle) return docTitle.slice(0, 160);
  return String(window.location.pathname).replace("/portal/", "").replace("/admin/", "") || "المنصة";
}

/**
 * بيرصد أي محاولة تصوير أو تسجيل شاشة (اسكرين شوت / اسكرين ريكورد)
 * وبيسجل على الخادم: الطالب + هو كان بيصوّر إيه + الصفحة + الجهاز.
 */
export default function CaptureGuard() {
  const location = useLocation();

  useEffect(() => {
    const role = getSession()?.role;
    if (role !== "student" && role !== "parent") return undefined;

    const report = (code, detail = "") => {
      const now = Date.now();
      const gap = code === "screenshot_focus" ? COOLDOWN.focus : COOLDOWN.default;
      if (now - (lastSent[code] || 0) < gap) return;
      lastSent[code] = now;
      // تحذير واضح قدام المستخدم أول ما يحاول يصوّر
      if (code !== "screenshot_focus") warnShot();
      if (role !== "student") return;
      api("zadPortal", "capture_report", {
        code,
        detail,
        context: captureContext(),
        page: `${window.location.pathname}${window.location.search}`.slice(0, 120),
        device: deviceLabel(),
      }).catch(() => null);
    };

    const onKey = (e) => {
      const code = captureKey(e);
      if (!code) return;
      report(code, e.key);
    };

    // محاولة فتح تسجيل الشاشة من المتصفح
    const media = navigator.mediaDevices;
    const original = media?.getDisplayMedia?.bind(media);
    if (media && original) {
      try {
        media.getDisplayMedia = () => {
          report("display_capture", "getDisplayMedia");
          return Promise.reject(new DOMException("Screen capture is blocked", "NotAllowedError"));
        };
      } catch {
        // بعض المتصفحات بتمنع التعديل — بنكمل بالمراقبة العادية
      }
    }

    // التصوير على الموبايل/أدوات القص بيفصل التركيز عن الصفحة — بنسجله لو إحنا في سؤال أو درس
    const guarded = PROTECTED.some((re) => re.test(location.pathname));
    let leftAt = 0;
    const focusOut = (reason) => {
      if (!guarded) return;
      if (leftAt) return;
      leftAt = Date.now();
      report("screenshot_focus", reason);
    };
    const focusIn = () => {
      if (!guarded || !leftAt) return;
      leftAt = 0;
    };
    const onVisibility = () => (document.hidden ? focusOut("visibilitychange") : focusIn());

    document.addEventListener("keydown", onKey, true);
    document.addEventListener("keyup", onKey, true);
    const onBlur = () => focusOut("blur");

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", focusIn);

    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("keyup", onKey, true);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", focusIn);
      if (media && original) {
        try {
          media.getDisplayMedia = original;
        } catch {
          // تجاهل
        }
      }
    };
  }, [location.pathname]);

  return null;
}