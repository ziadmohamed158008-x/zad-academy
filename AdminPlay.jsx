import { useState } from "react";
import { Gamepad2, HelpCircle, Layers, CalendarDays, Settings, BarChart3, Award, Zap, ShieldAlert } from "lucide-react";
import PlayIntegrity from "@/components/admin/play/PlayIntegrity";
import PageHeader from "@/components/PageHeader";
import PlayDashboard from "@/components/admin/play/PlayDashboard";
import PlayQuestions from "@/components/admin/play/PlayQuestions";
import PlayStages from "@/components/admin/play/PlayStages";
import PlaySeasons from "@/components/admin/play/PlaySeasons";
import PlaySettings from "@/components/admin/play/PlaySettings";
import PlayReports from "@/components/admin/play/PlayReports";
import PlayAchievements from "@/components/admin/play/PlayAchievements";
import PlayXp from "@/components/admin/play/PlayXp";

const TABS = [
  { key: "dashboard", label: "Dashboard", ar: "لوحة اللعبة", icon: Gamepad2 },
  { key: "questions", label: "Questions", ar: "الأسئلة", icon: HelpCircle },
  { key: "stages", label: "Levels & Stages", ar: "المستويات والمراحل", icon: Layers },
  { key: "seasons", label: "Seasons", ar: "المواسم", icon: CalendarDays },
  { key: "xp", label: "XP", ar: "نقاط XP", icon: Zap },
  { key: "achievements", label: "Rewards", ar: "الإنجازات والجوائز", icon: Award },
  { key: "reports", label: "Reports", ar: "التقارير والترتيب", icon: BarChart3 },
  { key: "integrity", label: "Anti-Cheat", ar: "الحماية ومكافحة الغش", icon: ShieldAlert },
  { key: "settings", label: "Settings", ar: "الإعدادات", icon: Settings },
];

export default function AdminPlay() {
  const [tab, setTab] = useState("dashboard");

  return (
    <div>
      <PageHeader
        sticker={null}
        title="ZAD PLAY ADMIN"
        description="Challenge • Learn • Compete • Win — إدارة كاملة للألعاب والتحديات والمواسم"
      />

      <div className="mb-4 flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold transition ${tab === t.key ? "bg-primary text-primary-foreground" : "border border-border bg-card/70 text-muted-foreground hover:text-foreground"}`}
          >
            <t.icon className="h-3.5 w-3.5" /> {t.ar}
          </button>
        ))}
      </div>

      {tab === "dashboard" && <PlayDashboard />}
      {tab === "questions" && <PlayQuestions />}
      {tab === "stages" && <PlayStages />}
      {tab === "seasons" && <PlaySeasons />}
      {tab === "xp" && <PlayXp />}
      {tab === "achievements" && <PlayAchievements />}
      {tab === "reports" && <PlayReports />}
      {tab === "integrity" && <PlayIntegrity />}
      {tab === "settings" && <PlaySettings />}
    </div>
  );
}