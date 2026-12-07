import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useTone } from "@/lib/toneClient";

// إنذار المراقبة: بيطلع أول ما الطالب يبدأ لعبة أو امتحان أو درس
const TEXTS = {
  play: {
    standard: "يتم تسجيل كل إجابة في هذه المرحلة. اللعب النظيف فقط.",
    masry: "احنا بنراقبك 👀 — كل إجابة وكل ثانية بتتسجل، العب بضمير وأنا معاك",
    eskandrany: "إحنا واقفين على الحيطة بنتابع يا بطل 👀، العب نضيف وهتكسب",
  },
  exam: {
    standard: "الخروج من الشاشة أو النسخ يُسجَّل ضدك.",
    masry: "الامتحان بدأ — احنا بنراقبك 👀، بلاش تخرج من الشاشة ولا تنسخ، ركّز وبس",
    eskandrany: "يلا بينا يا معلم، إحنا متابعينك 👀 — قعد في مكانك وركّز",
  },
  lesson: {
    standard: "محتوى الدروس مسجل ولا يجوز نسخه أو تصويره.",
    masry: "الدرس ده محمي 👀 — بلاش تصوير أو نسخ، ذاكر واستمتع",
    eskandrany: "الدرس بتاعنا محمي يا بطل 👀، ذاكر براحتك ومفيش لقطات",
  },
};

export default function ToneWatch({ active, mode = "play" }) {
  const tone = useTone();
  const fired = useRef(false);

  useEffect(() => {
    if (!active || fired.current) return;
    fired.current = true;
    const dialect = tone?.dialect || "masry";
    const pack = TEXTS[mode] || TEXTS.play;
    toast.warning("خد بالك", {
      description: pack[dialect] || pack.masry,
      icon: "👀",
      duration: 8000,
    });
  }, [active, tone, mode]);

  return null;
}