import { api } from "@/lib/session";

export const PLAY_SUBJECTS = [
  { key: "grammar", label: "Grammar", ar: "قواعد اللغة", icon: "📘", tone: "border-blue-500/40 from-blue-500/20" },
  { key: "vocabulary", label: "Vocabulary", ar: "المفردات", icon: "🧠", tone: "border-cyan-500/40 from-cyan-500/20" },
  { key: "reading", label: "Reading", ar: "القراءة", icon: "📖", tone: "border-emerald-500/40 from-emerald-500/20" },
  { key: "listening", label: "Listening", ar: "الاستماع", icon: "🎧", tone: "border-amber-500/40 from-amber-500/20" },
  { key: "writing", label: "Writing", ar: "الكتابة", icon: "✍️", tone: "border-rose-500/40 from-rose-500/20" },
  { key: "mixed", label: "Mixed", ar: "متنوعة", icon: "🎯", tone: "border-violet-500/40 from-violet-500/20" },
];

export const PLAY_LEVELS = [
  { key: "beginner", label: "Beginner", ar: "مبتدئ", short: "L1" },
  { key: "easy", label: "Easy", ar: "سهل", short: "L2" },
  { key: "medium", label: "Medium", ar: "متوسط", short: "L3" },
  { key: "hard", label: "Hard", ar: "صعب", short: "L4" },
  { key: "expert", label: "Expert", ar: "خبير", short: "L5" },
];

export const subjectMeta = (key) => PLAY_SUBJECTS.find((s) => s.key === key) || PLAY_SUBJECTS[0];
export const levelMeta = (key) => PLAY_LEVELS.find((l) => l.key === key) || PLAY_LEVELS[0];

export const SECTION_LEVELS = 20000;
export const LEVEL_TOTAL = SECTION_LEVELS;
export const TOTAL_LEVELS = SECTION_LEVELS * 6;
export const QUESTIONS_PER_LEVEL = 10;
export const TOTAL_QUESTIONS = TOTAL_LEVELS * QUESTIONS_PER_LEVEL;
export const XP_PER_CORRECT = 1;

export const PLAY_LEVEL_RANGES = {
  beginner: "1 – 1,000",
  easy: "1,001 – 2,500",
  medium: "2,501 – 5,000",
  hard: "5,001 – 12,000",
  expert: "12,001 – 20,000",
};

export const PLAY_LEVEL_TONE = {
  beginner: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
  easy: "text-teal-400 border-teal-500/40 bg-teal-500/10",
  medium: "text-amber-400 border-amber-500/40 bg-amber-500/10",
  hard: "text-orange-400 border-orange-500/40 bg-orange-500/10",
  expert: "text-rose-400 border-rose-500/40 bg-rose-500/10",
};

export const playApi = (action, payload = {}) => api("zadPlay", action, payload);

export const PLAY_ASSETS = {
  mentor: "https://base44.app/api/apps/6adda6e62e91393b5358edf9/files/mp/public/6adda6e62e91393b5358edf9/bc167e0a0_zad-mentor.png",
  logo: "https://base44.app/api/apps/6adda6e62e91393b5358edf9/files/mp/public/6adda6e62e91393b5358edf9/8dec81adb_zad-logo.png",
};