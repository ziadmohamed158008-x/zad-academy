import { useState } from "react";
import { Copy, Check, MessageCircle } from "lucide-react";
import notify from "@/lib/toast";

export const GROUP_TEMPLATES = [
  {
    key: "exam",
    label: "تذكير امتحان",
    text: "السلام عليكم ورحمة الله 🌟\nمن ZAD ACADEMY — أكاديمية مستر خالد أبو العنين 📚\n\nتذكير: امتحان «اسم الامتحان» متاح على المنصة النهاردة.\nادخلوا من: منصة ZAD ← الامتحانات\n\nبالتوفيق للجميع 🎯",
  },
  {
    key: "homework",
    label: "تذكير واجب",
    text: "السلام عليكم ورحمة الله 🌟\nمن ZAD ACADEMY — أكاديمية مستر خالد أبو العنين 📚\n\nتذكير: واجب «اسم الواجب» لسه مستني تسليمكم.\nادخلوا من: منصة ZAD ← الواجبات\n\nاللي سلّم خلاص ✅ واللي لسه، مستنيينه 🙏",
  },
  {
    key: "lesson",
    label: "تذكير درس",
    text: "السلام عليكم ورحمة الله 🌟\nمن ZAD ACADEMY — أكاديمية مستر خالد أبو العنين 📚\n\nدرس جديد نزل على المنصة: «اسم الدرس».\nالمشاهدة بعلامة مائية باسم الطالب، ونسبة المشاهدة بتتحسب تلقائي 📊\n\nيلا بينا نبدأ 💙",
  },
  {
    key: "absent",
    label: "غياب وحضور",
    text: "السلام عليكم ورحمة الله 🌟\nمن ZAD ACADEMY — أكاديمية مستر خالد أبو العنين 📚\n\nكشف حضور حصة «اسم الحصة» بتاريخ «التاريخ»:\n✅ الحاضرون: ...\n❌ الغائبون: ...\n\nبرجاء متابعة الغياب، ونتمنى نشوفكم كل الحصص 🙏",
  },
];

export default function GroupMessageTemplates() {
  const [copied, setCopied] = useState("");

  const copy = async (template) => {
    try {
      await navigator.clipboard.writeText(template.text);
      setCopied(template.key);
      notify.success("تم نسخ الرسالة", "الصقها في جروب الواتساب");
      setTimeout(() => setCopied(""), 2000);
    } catch (err) {
      notify.error("تعذر النسخ", err.message);
    }
  };

  const openWhatsApp = (template) => {
    window.open(`https://wa.me/?text=${encodeURIComponent(template.text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="rounded-2xl border border-border bg-card/40 p-4">
      <p className="mb-1 font-heading text-sm font-extrabold">رسائل جروب جاهزة</p>
      <p className="mb-3 text-[11px] text-muted-foreground">
        انسخ الرسالة أو افتحها على واتساب واختار الجروب — عدّل الأسماء والتواريخ قبل الإرسال.
      </p>
      <div className="grid gap-2.5 md:grid-cols-2">
        {GROUP_TEMPLATES.map((template) => (
          <div key={template.key} className="rounded-xl border border-border bg-background/50 p-3">
            <p className="text-[11px] font-extrabold">{template.label}</p>
            <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-[10px] leading-5 text-muted-foreground">{template.text}</p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={() => copy(template)}
                className="press inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-bold"
              >
                {copied === template.key ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                نسخ
              </button>
              <button
                type="button"
                onClick={() => openWhatsApp(template)}
                className="press inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[10px] font-bold text-white"
              >
                <MessageCircle className="h-3 w-3" />
                واتساب
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}