import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import notify from "@/lib/toast";
import { getSession } from "@/lib/session";

// الأدوار المسموح لها تنسخ: الإدارة والمساعدين والدعم
const BLOCKED = ["student", "parent"];

let lastWarn = 0;

function warnOnce() {
  const now = Date.now();
  if (now - lastWarn < 2500) return;
  lastWarn = now;
  notify.warning("مينفعش تنسخ حاجه يا خلبوص 😂", "المحتوى ده لمشاهدتك بس على منصة ZAD ACADEMY");
}

function isEditable(target) {
  try {
    return !!target?.closest?.("input, textarea, select, [contenteditable='true']");
  } catch {
    return false;
  }
}

/**
 * منع النسخ للطالب وولي الأمر + تحذير لطيف.
 * الإدارة والمساعدين بيكملوا عادي وبيقدروا يحددوا وينسخوا أي نص.
 */
export default function CopyGuard() {
  const location = useLocation();

  useEffect(() => {
    const blocked = BLOCKED.includes(getSession()?.role);
    document.documentElement.classList.toggle("copy-locked", blocked);
    if (!blocked) return undefined;

    const onCopy = (e) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      try {
        window.getSelection()?.removeAllRanges();
      } catch {
        // تجاهل
      }
      warnOnce();
    };

    const onKey = (e) => {
      const key = String(e.key || "").toLowerCase();
      if (!(e.ctrlKey || e.metaKey) || key !== "c") return;
      if (isEditable(e.target)) return;
      e.preventDefault();
      warnOnce();
    };

    document.addEventListener("copy", onCopy, true);
    document.addEventListener("cut", onCopy, true);
    document.addEventListener("keydown", onKey, true);

    return () => {
      document.removeEventListener("copy", onCopy, true);
      document.removeEventListener("cut", onCopy, true);
      document.removeEventListener("keydown", onKey, true);
      document.documentElement.classList.remove("copy-locked");
    };
  }, [location.pathname]);

  return null;
}