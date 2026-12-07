import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Coins, Sparkles, Zap } from "lucide-react";
import { playCoinSound } from "@/lib/pointsFx";
import { celebrate } from "@/lib/motion";

const COINS = Array.from({ length: 16 }, (_, i) => i);
const RIBBONS = Array.from({ length: 6 }, (_, i) => i);

// احتفال النقاط: عملات طايرة + شريط +N + كونفيتي، بيظهر في أي صفحة في المنصة
export default function PointsBurst() {
  const [earned, setEarned] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    const onPoints = (event) => {
      const detail = event.detail || {};
      playCoinSound();
      celebrate({ particles: 90, spread: 85 });
      setEarned({ amount: Number(detail.amount || 0), label: detail.label || "نقطة", key: Date.now() });
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setEarned(null), 3400);
    };
    window.addEventListener("zad:points", onPoints);
    return () => {
      window.removeEventListener("zad:points", onPoints);
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <AnimatePresence>
      {earned && (
        <motion.div
          key={earned.key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-[90] grid place-items-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-background/40 backdrop-blur-[2px]" />

          {COINS.map((i) => {
            const angle = (i / COINS.length) * Math.PI * 2;
            const distance = 150 + (i % 5) * 42;
            return (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
                animate={{
                  x: Math.cos(angle) * distance,
                  y: Math.sin(angle) * distance - 90,
                  opacity: [0, 1, 1, 0],
                  scale: [0.4, 1.15, 1, 0.8],
                  rotate: 380,
                }}
                transition={{ duration: 1.5, delay: 0.05 + (i % 6) * 0.05, ease: "easeOut" }}
                className="absolute grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[11px] font-extrabold text-amber-900 shadow-lg shadow-amber-500/40"
              >
                ★
              </motion.span>
            );
          })}

          {/* شرايط +N طايرة لفوق */}
          {RIBBONS.map((i) => (
            <motion.span
              key={`ribbon-${i}`}
              initial={{ y: 40, opacity: 0, scale: 0.7 }}
              animate={{ y: -190 - i * 18, opacity: [0, 1, 1, 0], scale: [0.7, 1, 1, 0.9] }}
              transition={{ duration: 2.1, delay: 0.25 + i * 0.12, ease: "easeOut" }}
              className="absolute rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-1 text-[11px] font-extrabold text-amber-300"
              style={{ marginInlineStart: `${(i - 2.5) * 46}px` }}
              dir="ltr"
            >
              +{earned.amount}
            </motion.span>
          ))}

          <motion.div
            initial={{ scale: 0.6, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 16 }}
            className="relative z-10 rounded-3xl border border-amber-400/40 bg-gradient-to-br from-amber-500/20 via-card to-card px-8 py-6 text-center shadow-2xl shadow-amber-500/20"
          >
            <motion.div
              animate={{ rotate: [0, -12, 12, 0], scale: [1, 1.08, 1] }}
              transition={{ duration: 0.9, repeat: 1 }}
              className="mx-auto mb-2 grid h-14 w-14 place-items-center rounded-2xl bg-amber-400/20 text-amber-300"
            >
              <Coins className="h-7 w-7" />
            </motion.div>
            <motion.p
              initial={{ scale: 0.7 }}
              animate={{ scale: [0.7, 1.18, 1] }}
              transition={{ duration: 0.6 }}
              className="font-heading text-4xl font-extrabold text-amber-300"
              dir="ltr"
            >
              +{earned.amount}
            </motion.p>
            <p className="mt-0.5 text-xs font-bold text-muted-foreground">{earned.label}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" /> أحسنت! استمر في التقدم
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-300/90">
              <Zap className="h-3 w-3" /> نقاطك بتتحول لـ XP ومكافآت
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}