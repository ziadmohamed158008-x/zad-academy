export const GIFT_CATEGORIES = [
  { key: "books", label: "كتب ومذكرات", emoji: "📚" },
  { key: "notes", label: "ملازم", emoji: "📝" },
  { key: "stationery", label: "أدوات مدرسية", emoji: "✏️" },
  { key: "academy", label: "هدايا الأكاديمية", emoji: "💙" },
  { key: "contest", label: "جوائز ومسابقات", emoji: "🏆" },
  { key: "custom", label: "هدايا خاصة", emoji: "🎁" },
];

export const categoryLabel = (key) => GIFT_CATEGORIES.find((c) => c.key === key)?.label || "هدية";
export const categoryEmoji = (key) => GIFT_CATEGORIES.find((c) => c.key === key)?.emoji || "🎁";

export const GIFT_STATUS_LABEL = {
  pending: "طلب جديد",
  approved: "تمت الموافقة",
  preparing: "جاري التجهيز",
  ready: "جاهز للاستلام",
  delivered: "تم التسليم",
  cancelled: "ملغي",
  fulfilled: "تم التنفيذ",
  rejected: "مرفوض",
};

export const GIFT_STATUS_STYLE = {
  pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  approved: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  preparing: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  ready: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  delivered: "bg-emerald-600/20 text-emerald-200 border-emerald-600/40",
  cancelled: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  fulfilled: "bg-emerald-600/20 text-emerald-200 border-emerald-600/40",
  rejected: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export const GIFT_PRIORITIES = ["low", "normal", "high", "urgent"];