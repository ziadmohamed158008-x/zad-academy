import { useEffect } from "react";
import AppShell from "@/components/AppShell";
import { api, getSession, updateProfile } from "@/lib/session";
import { celebratePoints } from "@/lib/pointsFx";
import { isUnderPressure } from "@/lib/dataStore";
import {
  Home, BookOpen, GraduationCap, Trophy, ClipboardList,
  Wallet, Megaphone, BarChart3, QrCode, Star, Bell, MessageCircleQuestion, Presentation, Sparkles,
  Video, Users, MonitorSmartphone, CalendarDays, Library, Medal, NotebookPen, Store, Film, CalendarCheck, LifeBuoy,
  BookOpenCheck, Radio, Award, Gamepad2, Images, Flame, Gift, Package, KeyRound,
} from "lucide-react";

const studentNav = [
  { to: "/portal", label: "الرئيسية", icon: Home, end: true },
  { to: "/portal/courses", label: "كل الكورسات", icon: BookOpen },
  { to: "/portal/my-courses", label: "كورساتي", icon: GraduationCap },
  { to: "/portal/curriculum", label: "منهجي", icon: BookOpenCheck },
  { to: "/portal/play", label: "ZAD PLAY", icon: Gamepad2 },
  { to: "/portal/live", label: "ZAD LIVE", icon: Radio },
  { to: "/portal/study-buddy", label: "Study Buddy", icon: Flame },
  { to: "/portal/exams", label: "الامتحانات", icon: Trophy },
  { to: "/portal/homework", label: "الواجبات", icon: ClipboardList },
  { to: "/portal/questions", label: "اسأل المستر", icon: MessageCircleQuestion },
  { to: "/portal/boards", label: "سبورتي", icon: Presentation },
  { to: "/portal/notes", label: "مذكرتي", icon: NotebookPen },
  { to: "/portal/online", label: "دروسي أونلاين", icon: Video },
  { to: "/portal/lesson-code", label: "دروس أونلاين بكود", icon: KeyRound },
  { to: "/portal/supplementary", label: "دروسي التكميلية", icon: Video },
  { to: "/portal/sessions", label: "حصصي", icon: CalendarCheck },
  { to: "/portal/groups", label: "جروبي", icon: Users },
  { to: "/support", label: "الدعم الفني", icon: LifeBuoy },
  { to: "/portal/devices", label: "أجهزتي", icon: MonitorSmartphone },
  { to: "/schedules", label: "مواعيدنا", icon: CalendarDays },
  { to: "/portal/results", label: "درجاتي", icon: BarChart3 },
  { to: "/portal/wallet", label: "المحفظة", icon: Wallet },
  { to: "/portal/points", label: "نقاطي والمكافآت", icon: Star },
  { to: "/portal/gifts", label: "متجر الهدايا", icon: Gift },
  { to: "/portal/gifts/orders", label: "تتبع طلباتي", icon: Package },
  { to: "/portal/avatar", label: "شخصيتي ZAD", icon: Sparkles },
  { to: "/portal/leaderboard", label: "الترتيب والإنجازات", icon: Medal },
  { to: "/portal/certificates", label: "شهاداتي", icon: Award },
  { to: "/portal/catalog", label: "كتالوج المنصة", icon: Film },
  { to: "/portal/library", label: "مكتبة ZAD", icon: Library },
  { to: "/portal/store", label: "ZAD STORE", icon: Store },
  { to: "/portal/notifications", label: "الإشعارات", icon: Bell },
  { to: "/portal/account", label: "حسابي و QR", icon: QrCode },
  { to: "/portal/announcements", label: "الإعلانات", icon: Megaphone },
  { to: "/portal/gallery", label: "معرض الصور", icon: Images },
];

const parentNav = [
  { to: "/parent", label: "متابعة الأبناء", icon: Home, end: true },
  { to: "/parent/notifications", label: "الإشعارات", icon: Bell },
  { to: "/parent/gallery", label: "معرض الصور", icon: Images },
];

export default function PortalShell() {
  const session = getSession();
  const isParent = session?.role === "parent";

  // بنسجل وقت الطالب على المنصة كل دقيقة — ولي الأمر بيشوفه في التقرير
  // وكمان بنتابع النقاط: أي نقاط بتتضاف (حضور، لعبة، مكافأة) بيطلع لها احتفال فورًا
  useEffect(() => {
    if (isParent) return;
    let known = null;
    const ping = () =>
      api("zadPortal", "activity_ping", { seconds: 60 })
        .then((res) => {
          const points = Number(res?.points || 0);
          if (known === null) {
            if (points !== Number(session?.profile?.points || 0)) updateProfile({ points });
          } else if (points > known) {
            celebratePoints(points - known, "نقطة جديدة");
            updateProfile({ points });
          }
          known = points;
        })
        .catch(() => {});
    ping();
    // وقت الطالب بيتسجل كل ٣ دقايق بدل كل دقيقة — نفس الدقة تقريبًا وطلبات أقل
    const timer = setInterval(() => {
      if (document.hidden) return;
      if (isUnderPressure()) return;
      ping();
    }, 180000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isParent]);
  return <AppShell nav={isParent ? parentNav : studentNav} subtitle={isParent ? "بوابة ولي الأمر" : "منصة الطالب"} />;
}