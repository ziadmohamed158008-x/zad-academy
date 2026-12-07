import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import { api, getSession } from "@/lib/session";
import { useShared } from "@/lib/useShared";
import { invalidate } from "@/lib/dataStore";

export const NOTIFICATIONS_KEY = "portal:notifications";

// جرس الإشعارات — الشكل بس. التنبيه بصوت ورسالة بيتعمل مرة واحدة من NotificationsWatcher
export default function NotificationsBell() {
  const session = getSession();
  const isStudent = session?.role === "student";

  const { data } = useShared(
    NOTIFICATIONS_KEY,
    isStudent ? 45000 : 0,
    () => api("zadPortal", "notifications"),
    { poll: 90000, enabled: isStudent },
  );

  const unread = Number(data?.unread || 0);

  if (!isStudent) return null;

  return (
    <Link
      to="/portal/notifications"
      onClick={() => invalidate(NOTIFICATIONS_KEY)}
      className="relative grid h-10 w-10 place-items-center rounded-xl border border-border text-muted-foreground transition hover:text-foreground"
      aria-label="الإشعارات"
    >
      <Bell className="h-[18px] w-[18px]" />
      {unread > 0 && (
        <span className="absolute -left-1.5 -top-1.5 grid h-5 min-w-5 animate-pulse place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground" dir="ltr">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}