import { MessageCircle } from "lucide-react";

export const SUPPORT_PHONE = "249129930045";
const LINK = `https://wa.me/249129930045?text=${encodeURIComponent("مرحبًا ZAD ACADEMY، أريد الاستفسار عن المنصة")}`;

export default function WhatsAppFab() {
  return (
    <a
      href={LINK}
      target="_blank"
      rel="noreferrer"
      aria-label="تواصل معنا على واتساب"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-3 text-xs font-bold text-white shadow-[0_18px_40px_-16px_rgba(16,185,129,0.9)] transition hover:brightness-110"
    >
      <MessageCircle className="h-4 w-4" />
      <span dir="ltr">+249 129 930 045</span>
    </a>
  );
}