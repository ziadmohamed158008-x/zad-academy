// أوقات اليوم بتوقيت القاهرة: كل وقت له ألوانه وتحياته
export const DAYPARTS = [
  { key: "dawn", from: 4, to: 7, label: "الفجر", greeting: "صباح الخير", icon: "🌅" },
  { key: "morning", from: 7, to: 12, label: "الصبح", greeting: "صباح الخير", icon: "☀️" },
  { key: "noon", from: 12, to: 16, label: "الضهر", greeting: "نهارك سعيد", icon: "🌤️" },
  { key: "sunset", from: 16, to: 19, label: "المغرب", greeting: "مساء الخير", icon: "🌇" },
  { key: "evening", from: 19, to: 22, label: "بالليل", greeting: "مساء الخير", icon: "🌙" },
  { key: "night", from: 22, to: 4, label: "السهرة", greeting: "مساء الخير", icon: "✨" },
];

/** الساعة الحالية بتوقيت القاهرة (0-23) */
export function cairoHour(date = new Date()) {
  try {
    const text = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(date);
    return Number(text) || 0;
  } catch {
    return date.getHours();
  }
}

/** الساعة والدقيقة بتوقيت القاهرة جاهزة للعرض */
export function cairoClock(date = new Date()) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  }
}

/** الوقت الحالي من اليوم: dawn / morning / noon / sunset / evening / night */
export function dayPartFor(date = new Date()) {
  const hour = cairoHour(date);
  const found = DAYPARTS.find((part) =>
    part.from < part.to ? hour >= part.from && hour < part.to : hour >= part.from || hour < part.to,
  );
  return found || DAYPARTS[1];
}

/** تحية الوقت الحالي + اسم الطالب */
export function greetingFor(name = "", date = new Date()) {
  const part = dayPartFor(date);
  const first = String(name || "").trim().split(" ")[0];
  return first ? `${part.greeting} يا ${first}` : part.greeting;
}