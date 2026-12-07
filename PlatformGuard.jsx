import { useEffect } from "react";
import { toast } from "sonner";

const isEditable = (target) => {
  const el = target && target.nodeType === 3 ? target.parentElement : target;
  if (!el || !el.tagName) return false;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)) return true;
  if (el.isContentEditable) return true;
  return !!el.closest?.("input, textarea, select, [contenteditable='true'], .selectable");
};

let lastNotice = 0;
const notice = (message) => {
  const now = Date.now();
  if (now - lastNotice < 4000) return;
  lastNotice = now;
  toast.warning(message);
};

/**
 * حماية عامة على كل المنصة:
 * - منع تحديد/نسخ/قص أي محتوى (الكتابة جوه الخانات بس مسموحة)
 * - منع القائمة اليمين وسحب الصور
 * - منع اختصارات حفظ/طباعة/كود المصدر/أدوات المطوّر والتصوير
 */
export default function PlatformGuard() {
  useEffect(() => {
    const blockCopy = (e) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
      try {
        window.getSelection()?.removeAllRanges();
      } catch {
        // المتصفح ممكن يرفض — مفيش مشكلة
      }
      notice("النسخ ممنوع — محتوى ZAD ACADEMY محمي");
    };

    const onContextMenu = (e) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
      notice("القائمة اليمين متوقفة على المنصة");
    };

    const onDragStart = (e) => {
      if (!isEditable(e.target)) e.preventDefault();
    };

    const onKeyDown = (e) => {
      const key = String(e.key || "").toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      if (key === "printscreen") {
        e.preventDefault();
        notice("تصوير الشاشة ممنوع");
        return;
      }
      if (e.key === "F12" || (mod && e.shiftKey && ["i", "j", "c"].includes(key))) {
        e.preventDefault();
        notice("أدوات المطوّر مغلقة — المنصة محمية");
        return;
      }
      if (!mod) return;
      if (["s", "u", "p"].includes(key)) {
        e.preventDefault();
        notice("ممنوع حفظ أو طباعة أو كود الصفحة");
        return;
      }
      if (["c", "x"].includes(key) && !isEditable(e.target)) {
        e.preventDefault();
        notice("النسخ ممنوع — المحتوى محمي");
      }
    };

    document.addEventListener("copy", blockCopy, true);
    document.addEventListener("cut", blockCopy, true);
    document.addEventListener("contextmenu", onContextMenu, true);
    document.addEventListener("dragstart", onDragStart, true);
    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("copy", blockCopy, true);
      document.removeEventListener("cut", blockCopy, true);
      document.removeEventListener("contextmenu", onContextMenu, true);
      document.removeEventListener("dragstart", onDragStart, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  return null;
}