import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import BrandLoader from "@/components/BrandLoader";
import { base44 } from "@/api/base44Client";
import { getSession, clearSession } from "@/lib/session";

export default function RequireRole({ roles, children }) {
  const session = getSession();
  const staffArea = Array.isArray(roles) && (roles.includes("admin") || roles.includes("support"));
  const [checking, setChecking] = useState(staffArea && !!session?.token);
  const [invalid, setInvalid] = useState(false);

  // لوحة التحكم لا تُفتح بجلسة قديمة: يتم التحقق منها من السيرفر في كل دخول
  useEffect(() => {
    if (!staffArea || !session?.token) return;
    let alive = true;
    base44.functions
      .invoke("zadAuth", { action: "me", token: session.token })
      .then((res) => {
        if (!alive) return;
        if (res?.data?.ok !== true) {
          clearSession();
          setInvalid(true);
        }
        setChecking(false);
      })
      .catch(() => {
        if (!alive) return;
        clearSession();
        setInvalid(true);
        setChecking(false);
      });
    return () => {
      alive = false;
    };
  }, [staffArea, session?.token]);

  if (!session?.token || invalid) {
    return <Navigate to={staffArea ? "/login?staff=1" : "/login"} replace />;
  }

  if (checking) {
    return <BrandLoader label="بنتأكد من صلاحياتك…" />;
  }

  if (roles && !roles.includes(session.role)) {
    const target =
      session.role === "parent" ? "/parent"
        : session.role === "student" ? "/portal"
          : session.role === "support" ? "/support-desk"
            : "/admin";
    return <Navigate to={target} replace />;
  }
  return children;
}