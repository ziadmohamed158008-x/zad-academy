import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api, getSession } from "@/lib/session";
import { playNotificationSound } from "@/lib/sound";
import { useShared } from "@/lib/useShared";
import { showPush } from "@/lib/push";
import { NOTIFICATIONS_KEY } from "@/components/NotificationsBell";

// مستمع واحد بس للإشعارات الجديدة: بيشتغل مرة واحدة مهما اتكرر جرس الإشعارات في الشاشة
export default function NotificationsWatcher() {
  const session = getSession();
  const navigate = useNavigate();
  const isStudent = session?.role === "student";
  const seen = useRef(null);

  const { data } = useShared(
    NOTIFICATIONS_KEY,
    isStudent ? 45000 : 0,
    () => api("zadPortal", "notifications"),
    { poll: 90000, enabled: isStudent },
  );

  const unread = Number(data?.unread || 0);

  useEffect(() => {
    if (!data || !isStudent) return;
    if (seen.current !== null && unread > seen.current) {
      playNotificationSound();
      const latest = (data.items || []).find((n) => !n.read);
      // إشعار حقيقي على تلفون الطالب (لو واخد سماح) زي الواتساب
      showPush(latest?.title || "عندك إشعار جديد", latest?.body || "افتح المنصة تشوف الجديد", latest?.link);
      toast(latest?.title || "عندك إشعار جديد 📬", {
        description: latest?.body || "افتح الإشعارات تشوف الدرس أو الدرجة الجديدة",
        duration: 7000,
        action: { label: "افتح", onClick: () => navigate(latest?.link || "/portal/notifications") },
      });
    }
    seen.current = unread;
  }, [data, unread, isStudent, navigate]);

  return null;
}