import { useEffect, useState } from "react";
import { Volume2, X } from "lucide-react";
import { audioReady, soundEnabled, subscribeAudio, unlockAudio, playSuccessSound } from "@/lib/sound";

// شريط صغير بيطلب إذن تشغيل الأصوات من الموبايل (المتصفحات بتمنع الصوت لحد أول لمسة)
export default function SoundPermission() {
  const [ready, setReady] = useState(audioReady);
  const [hidden, setHidden] = useState(() => localStorage.getItem("zad_sound_prompt") === "done");

  useEffect(() => subscribeAudio(setReady), []);
  useEffect(() => {
    if (ready) setHidden(true);
  }, [ready]);

  if (ready || hidden || !soundEnabled()) return null;

  const enable = async () => {
    unlockAudio();
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "default") {
        await Notification.requestPermission();
      }
    } catch {
      /* بعض المتصفحات مش بتسمح بالإشعارات — الصوت شغال عادي */
    }
    localStorage.setItem("zad_sound_prompt", "done");
    setHidden(true);
    playSuccessSound();
  };

  const dismiss = () => {
    localStorage.setItem("zad_sound_prompt", "done");
    setHidden(true);
  };

  return (
    <div className="fixed bottom-4 left-4 z-[80] max-w-[85vw]">
      <div className="reveal flex items-center gap-2 rounded-2xl border border-primary/40 bg-card/95 p-2 pl-2.5 shadow-[0_20px_50px_-20px_hsl(var(--primary)/0.6)] backdrop-blur-xl">
        <button
          type="button"
          onClick={enable}
          className="press inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground"
        >
          <Volume2 className="h-4 w-4" />
          شغّل أصوات المنصة
        </button>
        <button type="button" onClick={dismiss} aria-label="إغلاق" className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground hover:bg-muted">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}