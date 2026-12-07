import { useEffect } from "react";
import { applyMotion } from "@/lib/motion";

// بيطبّق إعداد الحركة على مستوى المستند كله (ومعاه مفتاح تقليل الحركة)
export default function MotionProvider() {
  useEffect(() => {
    applyMotion();
    const sync = () => applyMotion();
    window.addEventListener("zad:motion", sync);
    return () => window.removeEventListener("zad:motion", sync);
  }, []);
  return null;
}