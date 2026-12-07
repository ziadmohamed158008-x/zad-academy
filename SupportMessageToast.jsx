import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { subscribeSupportUnread } from "@/lib/supportUnread";
import { getSession } from "@/lib/session";
import { playNotificationSound } from "@/lib/sound";

// نغمة إشعار الآيفون عند وصول رسالة (بتتقفل من إعداد صوت الشات)
function playBeep() {
  if (localStorage.getItem("zad_chat_sound") === "off") return;
  playNotificationSound();
}

// إشعار وصول رسالة من الدعم — نفس طلب العدّاد، من غير طلبات إضافية
export default function SupportMessageToast() {
  const last = useRef(null);
  const session = getSession();

  useEffect(() => {
    if (!session?.token) return undefined;
    const unsubscribe = subscribeSupportUnread((res) => {
      const count = Number(res.count || 0);
      if (last.current !== null && count > last.current) {
        playBeep();
        toast.message(res.agent_name || "الدعم الفني", {
          description: String(res.last || "وصلتك رسالة جديدة").slice(0, 90),
          action: {
            label: "افتح المحادثة",
            onClick: () => window.dispatchEvent(new Event("zad:open-chat")),
          },
          duration: 8000,
        });
      }
      last.current = count;
    });
    return unsubscribe;
  }, [session?.token]);

  return null;
}