import { useState } from "react";
import { Star, Loader2 } from "lucide-react";
import { api } from "@/lib/session";
import notify from "@/lib/toast";

// تقييم بالنجوم لأي كورس أو درس
export default function StarsRating({ targetType = "course", targetId, targetTitle = "", initial = 0, avg = null, label = "قيّم من النجوم" }) {
  const [stars, setStars] = useState(Number(initial) || 0);
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);

  const save = async (value) => {
    setStars(value);
    setBusy(true);
    try {
      await api("zadPortal", "feedback_save", {
        kind: "rating",
        target_type: targetType,
        target_id: targetId,
        target_title: targetTitle,
        stars: value,
      });
      notify.success(`شكرًا لتقييمك ${value} ★`, "رأيك بيساعدنا نحسّن المحتوى.");
    } catch (err) {
      notify.error("مش قادر أسجل التقييم", err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-1.5">
      <span className="text-[10px] text-muted-foreground">{label}</span>
      <div className="flex items-center gap-1.5">
        {avg && avg.count > 0 && (
          <span className="text-[10px] font-bold text-amber-400" dir="ltr">
            {avg.avg} ★ ({avg.count})
          </span>
        )}
        {busy && <Loader2 className="h-3 w-3 animate-spin text-primary" />}
        <div className="flex items-center gap-0.5" dir="ltr">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              onClick={() => save(value)}
              onMouseEnter={() => setHover(value)}
              onMouseLeave={() => setHover(0)}
              aria-label={`${value} نجوم`}
              className="p-0.5"
            >
              <Star
                className={`h-3.5 w-3.5 transition ${
                  value <= (hover || stars) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/50"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}