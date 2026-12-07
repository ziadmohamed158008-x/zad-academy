import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { DAYPARTS, dayPartFor } from "@/lib/daypart";

const CLASSES = DAYPARTS.map((part) => `time-${part.key}`);

/**
 * ألوان المنصة بتتغير مع الوقت (فجر / صبح / ضهر / مغرب / بالليل / سهرة).
 * بيتحدث كل دقيقة، فلو الوقت اتغير والطالب فاتح المنصة الألوان بتتقلب لوحدها.
 * صفحة «شكل المنصة» في الإدارة مستثناة عشان الأدمن يشوف ألوانه الحقيقية.
 */
export default function TimeTheme() {
  const { pathname } = useLocation();

  useEffect(() => {
    const skip = pathname.startsWith("/admin/theme");

    const apply = () => {
      const root = document.documentElement;
      if (skip) {
        CLASSES.forEach((name) => root.classList.remove(name));
        delete root.dataset.daypart;
        return;
      }
      const part = dayPartFor();
      CLASSES.forEach((name) => root.classList.toggle(name, name === `time-${part.key}`));
      root.dataset.daypart = part.key;
    };

    apply();
    const timer = setInterval(apply, 60000);
    return () => clearInterval(timer);
  }, [pathname]);

  return null;
}