import {
  Home, UserRound, MonitorSmartphone, Award, BookOpen, GraduationCap, PlayCircle,
  BookOpenCheck, Video, Library, NotebookPen, Presentation, Film, Trophy, BarChart3,
  ClipboardList, ShieldAlert, QrCode, CalendarCheck, Users, Building2, UserPlus, Wallet,
  Ticket, Store, Star, Gift, Gamepad2, Layers, Medal, Sparkles, Flame, ShoppingBag,
  Bell, Megaphone, LifeBuoy, MessageCircleQuestion, Images, Languages, Link2,
  CalendarDays, Radio, BellRing, UserCog, ScrollText, SlidersHorizontal, Palette,
  ShieldCheck, Trash2,
} from "lucide-react";

const ICONS = {
  Home, UserRound, MonitorSmartphone, Award, BookOpen, GraduationCap, PlayCircle,
  BookOpenCheck, Video, Library, NotebookPen, Presentation, Film, Trophy, BarChart3,
  ClipboardList, ShieldAlert, QrCode, CalendarCheck, Users, Building2, UserPlus, Wallet,
  Ticket, Store, Star, Gift, Gamepad2, Layers, Medal, Sparkles, Flame, ShoppingBag,
  Bell, Megaphone, LifeBuoy, MessageCircleQuestion, Images, Languages, Link2,
  CalendarDays, Radio, BellRing, UserCog, ScrollText, SlidersHorizontal, Palette,
  ShieldCheck, Trash2,
};

export function featureIcon(name) {
  return ICONS[name] || Sparkles;
}