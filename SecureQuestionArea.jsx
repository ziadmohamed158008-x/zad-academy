import { useEffect, useRef, useState } from "react";
import { Lock, ShieldAlert } from "lucide-react";
import { getSession } from "@/lib/session";

function sessionLabel() {
  const profile = getSession()?.profile || {};
  return String(profile.full_name || profile.code || "ZAD ACADEMY");
}

const COPY_KEYS = ["c", "x"];
const SAVE_KEYS = ["p", "s", "u"];

function clearClipboard() {
  try {
    navigator.clipboard?.writeText?.(" ")?.catch(() => {});
  } catch {
    // المتصفح ممكن يرفض — بنكمل من غير مشاكل
  }
}

/**
 * غلاف بيحمي نص السؤال أثناء الحل:
 * - بيقفل النسخ والقائمة اليمين والاختصارات (Ctrl+C / Ctrl+P / Ctrl+S / PrintScreen)
 * - بيخفي السؤال لو الشاشة فقدت التركيز أو اتغير التاب (يعني حد بياخد لقطة أو بيسأل AI)
 * - بيحط علامة مائية باسم الطالب عشان أي تسريب يبان مصدره
 */
export default function SecureQuestionArea({ label, children, onSignal }) {
  const [shielded, setShielded] = useState(false);
  const [watermark] = useState(() => label || sessionLabel());
  const signalRef = useRef(onSignal || null);
  signalRef.current = onSignal || null;

  useEffect(() => {
    const signal = (code, detail) => {
      try {
        signalRef.current?.(code, detail);
      } catch {
        // الإبلاغ اختياري
      }
    };
    const blockEvent = (e) => {
      e.preventDefault();
      signal("copy_attempt", e.type);
    };

    const onKeyDown = (e) => {
      const key = String(e.key || "").toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (e.key === "PrintScreen" || key === "printscreen") {
        e.preventDefault();
        clearClipboard();
        setShielded(true);
        signal("print_attempt", "printscreen");
        return;
      }
      if (e.key === "F12" || (mod && e.shiftKey && ["s", "i", "j", "c"].includes(key))) {
        e.preventDefault();
        signal("devtools_suspect", e.key);
        return;
      }
      if (mod && (COPY_KEYS.includes(key) || SAVE_KEYS.includes(key))) {
        e.preventDefault();
        signal(SAVE_KEYS.includes(key) ? "print_attempt" : "copy_attempt", key);
      }
    };

    const onKeyUp = (e) => {
      if (String(e.key || "").toLowerCase() === "printscreen") {
        clearClipboard();
        setShielded(true);
        signal("print_attempt", "printscreen");
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        setShielded(true);
        signal("tab_hidden", "visibilitychange");
      }
    };
    // في وضع المعاينة التطبيق جوه iframe — بنفعّل حماية فقدان التركيز في التطبيق المنشور بس
    const embedded = window.self !== window.top;
    const onBlur = () => {
      setShielded(true);
      signal("window_blur", "blur");
    };

    document.addEventListener("copy", blockEvent, true);
    document.addEventListener("cut", blockEvent, true);
    document.addEventListener("contextmenu", blockEvent, true);
    document.addEventListener("dragstart", blockEvent, true);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("keyup", onKeyUp, true);
    document.addEventListener("visibilitychange", onVisibility);
    if (!embedded) window.addEventListener("blur", onBlur);

    return () => {
      document.removeEventListener("copy", blockEvent, true);
      document.removeEventListener("cut", blockEvent, true);
      document.removeEventListener("contextmenu", blockEvent, true);
      document.removeEventListener("dragstart", blockEvent, true);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("keyup", onKeyUp, true);
      document.removeEventListener("visibilitychange", onVisibility);
      if (!embedded) window.removeEventListener("blur", onBlur);
    };
  }, []);

  const marks = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="relative select-none" onPaste={(e) => e.preventDefault()} style={{ WebkitTouchCallout: "none" }}>
      <div className={shielded ? "pointer-events-none blur-md" : ""} aria-hidden={shielded}>
        {children}
      </div>

      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px] opacity-[0.06]">
        <div className="absolute inset-[-30%] grid rotate-[-20deg] grid-cols-3 gap-8 text-center text-[11px] font-bold">
          {marks.map((i) => <span key={i} className="whitespace-nowrap">{watermark}</span>)}
        </div>
      </div>

      {shielded && (
        <div className="absolute inset-0 z-20 grid place-items-center rounded-[24px] border border-amber-500/40 bg-background/95 p-5 text-center backdrop-blur-xl">
          <div className="mx-auto max-w-xs">
            <ShieldAlert className="mx-auto h-9 w-9 text-amber-400" />
            <p className="mt-2 font-heading text-base font-extrabold">السؤال اتقفل مؤقتًا</p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              تصوير أو نسخ السؤال ممنوع. لو خرجت من الشاشة أو فتحت تطبيق تاني، السؤال بيتخفي تلقائيًا — كمّل من هنا.
            </p>
            <button
              type="button"
              onClick={() => setShielded(false)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-extrabold text-primary-foreground"
            >
              <Lock className="h-3.5 w-3.5" /> رجعت — كمّل الحل
            </button>
          </div>
        </div>
      )}
    </div>
  );
}