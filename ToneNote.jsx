import ToneRibbon from "@/components/ToneRibbon";
import { useTone } from "@/lib/toneClient";

// شريط النصيحة الثابت في صفحات المنصة — بيتغيّر بس لما الطالب يدوس السهم
export default function ToneNote({ className, kinds = ["tip"] }) {
  const tone = useTone();
  return <ToneRibbon tone={tone} kind={kinds[0] || "tip"} className={className} />;
}