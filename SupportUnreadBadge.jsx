import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { refreshSupportUnread, subscribeSupportUnread } from "@/lib/supportUnread";
import { getSession } from "@/lib/session";

// عدّاد رسائل الدعم في الشريط العلوي — بيشارك نفس الطلب مع تنبيه الرسائل
export default function SupportUnreadBadge({ className = "" }) {
  const [count, setCount] = useState(0);
  const session = getSession();

  useEffect(() => {
    if (!session?.token) return undefined;
    const unsubscribe = subscribeSupportUnread((res) => setCount(Number(res.count || 0)));
    const sync = () => refreshSupportUnread();
    window.addEventListener("zad:chat-read", sync);
    return () => {
      unsubscribe();
      window.removeEventListener("zad:chat-read", sync);
    };
  }, [session?.token]);

  const open = () => {
    setCount(0);
    window.dispatchEvent(new Event("zad:open-chat"));
  };

  return (
    <button
      onClick={open}
      aria-label={count > 0 ? `${count} رسالة جديدة من الدعم` : "خدمة العملاء"}
      title="خدمة العملاء"
      className={`relative grid h-10 w-10 place-items-center rounded-xl border border-border text-muted-foreground transition hover:text-foreground ${className}`}
    >
      <MessageCircle className="h-4.5 w-4.5 icon-soft" style={{ width: 18, height: 18 }} />
      {count > 0 && (
        <span className="badge-pulse absolute -right-1 -top-1 grid min-w-[18px] place-items-center rounded-full bg-destructive px-1 text-[10px] font-extrabold leading-[18px] text-destructive-foreground" dir="ltr">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}