import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api, clearSession, getSession, homeForRole } from "@/lib/session";

/**
 * الدخول التلقائي: لو الطالب (أو ولي الأمر) سجّل دخوله قبل كده، المنصة بتحوّله
 * على حسابه على طول من غير ما يسجّل دخول تاني.
 */
export default function AutoEnter() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const session = getSession();
    if (!session?.token) return;
    if (pathname !== "/" && pathname !== "/login") return;
    let alive = true;
    api("zadAuth", "me")
      .then(() => {
        if (alive) navigate(homeForRole(session.role), { replace: true });
      })
      .catch(() => clearSession());
    return () => {
      alive = false;
    };
  }, [pathname, navigate]);

  return null;
}