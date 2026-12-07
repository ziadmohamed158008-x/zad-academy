import { useEffect } from "react";
import { Sparkles, X, Star } from "lucide-react";
import { celebrate } from "@/lib/motion";

// نافذة إنجاز: اسم الإنجاز + نقاط XP + احتفال خفيف
export default function AchievementModal({ open, title, subtitle, xp = 0, icon: Icon = Sparkles, onClose, actionLabel = "تمام" }) {
  useEffect(() => {
    if (open && xp > 0) celebrate({ particles: 60 });
  }, [open, xp]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="reveal w-full max-w-sm overflow-hidden rounded-3xl border border-primary/30 bg-card text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aurora relative px-6 pb-5 pt-7">
          <button onClick={onClose} className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground" aria-label="إغلاق">
            <X className="h-4 w-4" />
          </button>
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-primary/15 text-primary pulse-ring">
            <Icon className="h-9 w-9" />
          </div>
          <p className="mt-3 text-[11px] font-bold tracking-widest text-accent">إنجاز جديد 🎉</p>
          <h3 className="mt-1 font-heading text-xl font-extrabold">{title}</h3>
          {subtitle && <p className="mt-1 text-xs leading-6 text-muted-foreground">{subtitle}</p>}
          {xp > 0 && (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1.5 text-sm font-extrabold text-amber-300" dir="ltr">
              <Star className="h-4 w-4" /> +{xp} XP
            </p>
          )}
        </div>
        <div className="p-4">
          <button onClick={onClose} className="press w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground">
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}