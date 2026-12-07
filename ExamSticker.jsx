import Sticker from "@/components/Sticker";
import { STICKERS } from "@/lib/stickers";

// استيكر النتيجة بيتحدد من درجة الطالب
export function stickerForScore(percent, { fullMarks = false, passed = false } = {}) {
  if (fullMarks || percent >= 95) {
    return { src: STICKERS.bravo, title: "حلوة يا بطل!", note: "درجة كاملة تقريبًا — استمر على نفس المستوى.", tone: "text-emerald-400" };
  }
  if (percent >= 80) {
    return { src: STICKERS.tawfiq, title: "ممتاز!", note: "نتيجة قوية، فاضل شوية صغيرة للدرجة النهائية.", tone: "text-emerald-400" };
  }
  if (percent >= 60 || passed) {
    return { src: STICKERS.keepGoing, title: "كمّل كده", note: "عبرت الامتحان — راجع الأسئلة اللي غلطت فيها.", tone: "text-primary" };
  }
  if (percent >= 40) {
    return { src: STICKERS.practice, title: "محتاج مراجعة", note: "قربت — راجع الدرس وجرب مرة تانية.", tone: "text-amber-400" };
  }
  return { src: STICKERS.noImpossible, title: "مفيش مستحيل", note: "ابدأ من الأول بهدوء، وكل محاولة بتعلّمك حاجة.", tone: "text-accent" };
}

export default function ExamSticker({ percent, fullMarks, passed, size = "h-28 w-28" }) {
  const pick = stickerForScore(percent, { fullMarks, passed });
  return (
    <div className="mt-4 flex flex-col items-center gap-1.5">
      <Sticker src={pick.src} size={size} rotate={-4} />
      <p className={`font-heading text-lg font-extrabold ${pick.tone}`}>{pick.title}</p>
      <p className="max-w-[16rem] text-[11px] leading-relaxed text-muted-foreground">{pick.note}</p>
    </div>
  );
}