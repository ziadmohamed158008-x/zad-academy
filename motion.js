import confetti from "canvas-confetti";

// إعدادات الحركة: "full" أو "reduced" — والافتراضي بيحترم إعداد الجهاز
export const MOTION_KEY = "zad_motion";

export function motionReduced() {
  if (typeof window === "undefined") return false;
  const pref = localStorage.getItem(MOTION_KEY);
  if (pref === "reduced") return true;
  if (pref === "full") return false;
  return !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
}

export function applyMotion() {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("reduce-motion", motionReduced());
}

export function setMotion(mode) {
  localStorage.setItem(MOTION_KEY, mode === "reduced" ? "reduced" : "full");
  applyMotion();
  window.dispatchEvent(new Event("zad:motion"));
}

// احتفال خفيف — بيتوقف تمامًا لو الطالب مفعّل تقليل الحركة
export function celebrate({ particles = 70, spread = 70, origin = { y: 0.7 } } = {}) {
  if (motionReduced()) return;
  const colors = ["#3b82f6", "#22d3ee", "#a855f7", "#fbbf24"];
  confetti({ particleCount: Math.round(particles / 2), spread, origin, colors, ticks: 120, scalar: 0.9 });
  setTimeout(() => {
    confetti({ particleCount: Math.round(particles / 2), angle: 120, spread, origin: { x: 1, y: origin.y }, colors, ticks: 120, scalar: 0.9 });
  }, 140);
}