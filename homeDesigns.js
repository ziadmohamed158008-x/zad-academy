// التصاميم الجاهزة للصفحة الرئيسية — نفس القائمة موجودة على السيرفر
export const HOME_DESIGNS = [
  {
    key: "classic", name: "ZAD الأساسي", desc: "الشكل الحالي: أزرق سماوي مع توهجات ناعمة",
    accent: "#3B82F6", accent2: "#22D3EE", hero: "split", pattern: "aurora", cards: "glass", radius: 24,
  },
  {
    key: "midnight", name: "منتصف الليل", desc: "بنفسجي هادئ وتوهج ليلي",
    accent: "#6366F1", accent2: "#8B5CF6", hero: "split", pattern: "aurora", cards: "glass", radius: 24,
  },
  {
    key: "ocean", name: "المحيط", desc: "أزرق مخضر وشبكة هندسية",
    accent: "#0EA5E9", accent2: "#14B8A6", hero: "split", pattern: "grid", cards: "glass", radius: 20,
  },
  {
    key: "sunset", name: "الغروب", desc: "برتقالي ووردي بعرض في النص",
    accent: "#F97316", accent2: "#EC4899", hero: "center", pattern: "aurora", cards: "glass", radius: 28,
  },
  {
    key: "royal", name: "الملكي", desc: "بنفسجي فخم وعنوان عريض",
    accent: "#A855F7", accent2: "#6366F1", hero: "bold", pattern: "aurora", cards: "solid", radius: 22,
  },
  {
    key: "minimal", name: "الهادئ", desc: "رمادي بسيط بدون مؤثرات",
    accent: "#64748B", accent2: "#94A3B8", hero: "center", pattern: "none", cards: "outline", radius: 16,
  },
  {
    key: "neon", name: "نيون", desc: "أخضر فسفوري وشبكة قوية",
    accent: "#22C55E", accent2: "#A3E635", hero: "bold", pattern: "grid", cards: "solid", radius: 18,
  },
  {
    key: "sand", name: "الرملي", desc: "ذهبي دافئ وحواف كبيرة",
    accent: "#D97706", accent2: "#F59E0B", hero: "split", pattern: "none", cards: "outline", radius: 26,
  },
  {
    key: "forest", name: "الغابة", desc: "أخضر زمردي هادئ",
    accent: "#10B981", accent2: "#059669", hero: "center", pattern: "aurora", cards: "glass", radius: 22,
  },
  {
    key: "candy", name: "الكاندي", desc: "وردي مرح وحواف دائرية",
    accent: "#EC4899", accent2: "#F472B6", hero: "bold", pattern: "aurora", cards: "solid", radius: 30,
  },
  {
    key: "masry", name: "شكل مصري", desc: "أحمر ونحاسي، عنوان في النص وطابع مصري",
    accent: "#C2410C", accent2: "#F59E0B", hero: "center", pattern: "grid", cards: "solid", radius: 18,
  },
  {
    key: "eskandrany", name: "شكل إسكندراني", desc: "أزرق البحر والموج، صورة المدرس جنب الكلام",
    accent: "#0284C7", accent2: "#38BDF8", hero: "split", pattern: "aurora", cards: "glass", radius: 26,
  },
];

export const resolveDesign = (key) => HOME_DESIGNS.find((item) => item.key === key) || HOME_DESIGNS[0];

// تحويل لون HEX لنظام HSL اللي الثيم شغال بيه
export function hexToHsl(hex) {
  const value = String(hex || "").replace("#", "");
  if (value.length !== 6) return "217 91% 60%";
  const r = parseInt(value.slice(0, 2), 16) / 255;
  const g = parseInt(value.slice(2, 4), 16) / 255;
  const b = parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export const designStyle = (design) => ({
  "--primary": hexToHsl(design.accent),
  "--accent": hexToHsl(design.accent2),
  "--radius": `${(0.6 + design.radius / 40).toFixed(2)}rem`,
});