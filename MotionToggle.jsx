import { useEffect, useState } from "react";
import { Sparkles, ZapOff } from "lucide-react";
import { motionReduced, setMotion } from "@/lib/motion";

// خيار تقليل الحركة — للهواتف الضعيفة أو اللي مش بيحب الأنيميشن
export default function MotionToggle() {
  const [reduced, setReduced] = useState(motionReduced);

  useEffect(() => {
    const sync = () => setReduced(motionReduced());
    window.addEventListener("zad:motion", sync);
    return () => window.removeEventListener("zad:motion", sync);
  }, []);

  const choose = (mode) => {
    setMotion(mode);
    setReduced(mode === "reduced");
  };

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <p className="inline-flex items-center gap-2 text-sm font-bold"><Sparkles className="h-4 w-4 text-accent" /> حركة الواجهة</p>
      <p className="mt-1 text-[11px] leading-6 text-muted-foreground">
        لو الموبايل بطيء أو الحركة بتزعجك، اقفل الأنيميشن هنا. الاختيار بيتحفظ على جهازك.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          onClick={() => choose("full")}
          className={`press rounded-xl border py-2 text-xs font-bold transition ${reduced ? "border-border text-muted-foreground" : "border-primary/40 bg-primary/10 text-primary"}`}
        >
          حركة كاملة
        </button>
        <button
          onClick={() => choose("reduced")}
          className={`press inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition ${reduced ? "border-primary/40 bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
        >
          <ZapOff className="h-3.5 w-3.5" /> تقليل الحركة
        </button>
      </div>
    </div>
  );
}