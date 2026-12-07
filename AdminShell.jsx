import AppShell from "@/components/AppShell";
import { getSession } from "@/lib/session";
import { STAFF_PAGES } from "@/lib/staffPages";
import {
  LayoutDashboard, Users, BookOpen, Trophy, Ticket, QrCode, Wallet,
  Megaphone, UserCog, Settings, ScrollText, Star, History, Building2, ClipboardList, MessageCircleQuestion,
  Presentation, Sparkles, Video, Link2, CalendarDays, MonitorPlay, CalendarClock, ClipboardCheck, Trash2, Library, Store, Film, UserPlus, LifeBuoy,
  BookOpenCheck, Radio, GraduationCap, Gamepad2, ShieldAlert, Images, Languages, Flame, BellRing,
  SlidersHorizontal, Palette, ShieldCheck, Headphones, Gift, ScanLine, FileSearch, Share2, LayoutTemplate, KeyRound, Eye,
  AlarmClock,
} from "lucide-react";

const nav = [
  { to: "/admin", label: "نظرة عامة", icon: LayoutDashboard, end: true },
  { to: "/admin/students", label: "الطلاب", icon: Users },
  { to: "/admin/directory", label: "الدليل الشامل", icon: FileSearch },
  { to: "/admin/grades", label: "الصفوف الدراسية", icon: GraduationCap },
  { to: "/admin/applications", label: "طلبات التسجيل", icon: UserPlus },
  { to: "/admin/support", label: "صفحة الدعم الفني", icon: LifeBuoy },
  { to: "/admin/support-desk", label: "الدعم الفني المباشر", icon: Headphones },
  { to: "/admin/curriculum", label: "المنهج", icon: BookOpenCheck },
  { to: "/admin/live", label: "ZAD LIVE", icon: Radio },
  { to: "/admin/courses", label: "الكورسات والدروس", icon: BookOpen },
  { to: "/admin/exams", label: "الامتحانات والواجبات", icon: Trophy },
  { to: "/admin/homework", label: "واجبات الفيديو", icon: ClipboardList },
  { to: "/admin/center-homework", label: "واجب السنتر", icon: ClipboardCheck },
  { to: "/admin/questions", label: "أسئلة الطلاب", icon: MessageCircleQuestion },
  { to: "/admin/boards", label: "سبورات الحصص", icon: Presentation },
  { to: "/admin/sessions", label: "الحصص", icon: CalendarClock },
  { to: "/admin/schedules", label: "مواعيدنا", icon: CalendarDays },
  { to: "/admin/online", label: "دروس أونلاين مسجلة", icon: MonitorPlay },
  { to: "/admin/online-codes", label: "دروس أونلاين بكود", icon: KeyRound },
  { to: "/admin/supp", label: "الدروس التكميلية", icon: Video },
  { to: "/admin/watch", label: "الاستعلام عن المشاهدة", icon: Eye },
  { to: "/admin/pages", label: "صفحاتنا وجروبي", icon: Link2 },
  { to: "/admin/catalog", label: "كتالوج المنصة", icon: Film },
  { to: "/admin/library", label: "مكتبة ZAD", icon: Library },
  { to: "/admin/store", label: "ZAD STORE", icon: Store },
  { to: "/admin/centers", label: "السناتر والمجموعات", icon: Building2 },
  { to: "/admin/groups", label: "طلاب المجموعات", icon: Users },
  { to: "/admin/center-grades", label: "درجات امتحانات السنتر", icon: Star },
  { to: "/admin/codes", label: "أكواد الشحن", icon: Ticket },
  { to: "/admin/attendance", label: "الحضور و QR", icon: QrCode },
  { to: "/admin/recharge", label: "شحن موحد", icon: Wallet },
  { to: "/admin/points", label: "النقاط والمكافآت", icon: Star },
  { to: "/admin/gifts", label: "ZAD GIFT MANAGEMENT", icon: Gift },
  { to: "/admin/gift-scanner", label: "تسليم الهدايا (QR)", icon: ScanLine },
  { to: "/admin/play", label: "ZAD PLAY", icon: Gamepad2 },
  { to: "/admin/buddy", label: "Study Buddy", icon: Flame },
  { to: "/admin/notify", label: "لوحة الإشعارات", icon: BellRing },
  { to: "/admin/reminders", label: "التذكيرات التلقائية", icon: AlarmClock },
  { to: "/admin/avatar", label: "شخصية ZAD", icon: Sparkles },
  { to: "/admin/feedback", label: "التقييمات والمقترحات", icon: Star },
  { to: "/admin/activity", label: "السجلات", icon: History },
  { to: "/admin/captures", label: "التصوير والتسجيل", icon: ShieldAlert },
  { to: "/admin/gallery", label: "معرض الصور", icon: Images },
  { to: "/admin/tone", label: "لغة المنصة", icon: Languages },
  { to: "/admin/announcements", label: "الإعلانات", icon: Megaphone },
  { to: "/admin/assistants", label: "المساعدون", icon: UserCog },
  { to: "/admin/features", label: "مركز المميزات", icon: SlidersHorizontal },
  { to: "/admin/theme", label: "استوديو الثيمات", icon: Palette },
  { to: "/admin/home-design", label: "شكل الصفحة الرئيسية", icon: LayoutTemplate },
  { to: "/admin/system", label: "التحكم في النظام", icon: ShieldCheck },
  { to: "/admin/social", label: "السوشيال ميديا", icon: Share2 },
  { to: "/admin/settings", label: "الإعدادات", icon: Settings },
  { to: "/admin/audit", label: "سجل التدقيق", icon: ScrollText },
  { to: "/admin/data-reset", label: "مسح البيانات", icon: Trash2 },
];

export default function AdminShell() {
  const session = getSession();
  // المساعد بيشوف بس الصفحات اللي المدير حددها له
  const allowedPages = session?.profile?.allowed_pages || [];
  const allowed = session?.role === "assistant" && allowedPages.length > 0 ? allowedPages : null;
  const visible = allowed
    ? nav.filter((item) => item.to === "/admin" || allowed.some((key) => STAFF_PAGES.find((page) => page.key === key)?.path === item.to))
    : nav;
  return <AppShell nav={visible} subtitle="لوحة الإدارة" />;
}