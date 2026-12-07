import {
  Facebook, Instagram, Youtube, Twitter, Linkedin, Send, MessageCircle, Globe, Music2, Ghost,
} from "lucide-react";

export const SOCIAL_PLATFORMS = [
  { key: "facebook", label: "فيسبوك", icon: Facebook, tone: "text-blue-500" },
  { key: "instagram", label: "إنستجرام", icon: Instagram, tone: "text-pink-500" },
  { key: "tiktok", label: "تيك توك", icon: Music2, tone: "text-foreground" },
  { key: "youtube", label: "يوتيوب", icon: Youtube, tone: "text-red-500" },
  { key: "x", label: "X (تويتر)", icon: Twitter, tone: "text-foreground" },
  { key: "whatsapp", label: "واتساب", icon: MessageCircle, tone: "text-emerald-500" },
  { key: "telegram", label: "تليجرام", icon: Send, tone: "text-sky-500" },
  { key: "linkedin", label: "لينكدإن", icon: Linkedin, tone: "text-blue-600" },
  { key: "snapchat", label: "سناب شات", icon: Ghost, tone: "text-yellow-500" },
  { key: "website", label: "موقع / رابط آخر", icon: Globe, tone: "text-muted-foreground" },
];

export const platformMeta = (key) =>
  SOCIAL_PLATFORMS.find((p) => p.key === key) || SOCIAL_PLATFORMS[SOCIAL_PLATFORMS.length - 1];