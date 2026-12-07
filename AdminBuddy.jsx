import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Flame, Loader2, Settings2, Users, ShieldAlert, Wallet } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import BuddySettings from "@/components/admin/buddy/BuddySettings";
import BuddyPartners from "@/components/admin/buddy/BuddyPartners";
import { api } from "@/lib/session";
import { toast } from "sonner";

const TABS = [
  { value: "partners", label: "الشراكات والصداقات", icon: Users },
  { value: "settings", label: "الإعدادات", icon: Settings2 },
];

export default function AdminBuddy() {
  const [tab, setTab] = useState("partners");
  const [overview, setOverview] = useState(null);
  const [friendships, setFriendships] = useState([]);
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [ov, fr] = await Promise.all([api("zadStaff", "buddy.overview"), api("zadStaff", "buddy.friendships")]);
      setOverview(ov);
      setFriendships(fr.items || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const run = async (action, payload, message) => {
    setBusy(true);
    setError("");
    try {
      await api("zadStaff", action, payload);
      await load();
      if (message) toast.success(message);
      return true;
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const findStudents = async (q) => {
    try {
      const res = await api("zadStaff", "buddy.students", { q });
      setResults(res.items || []);
    } catch (err) {
      setError(err.message);
    }
  };

  if (!overview) {
    return error ? (
      <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>
    ) : (
      <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
    );
  }

  return (
    <div>
      <PageHeader title="STUDY STREAK BUDDY" description="شراكات المذاكرة، الاستريكات، المكافآت، والأنشطة المشبوهة" />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="شراكات شغالة" value={overview.stats?.active || 0} icon={Flame} />
        <StatCard label="صداقات" value={overview.stats?.friendships || 0} icon={Users} />
        <StatCard label="احتسبوا النهاردة" value={overview.stats?.counted_today || 0} icon={ShieldAlert} />
        <StatCard label="نقاط مكافآت مصروفة" value={overview.stats?.rewards_paid || 0} icon={Wallet} />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.value}
            onClick={() => setTab(item.value)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-[11px] font-bold ${tab === item.value ? "border-primary bg-primary/10 text-primary" : "border-border bg-card/50 text-muted-foreground"}`}
          >
            <item.icon className="h-4 w-4" /> {item.label}
          </button>
        ))}
      </div>

      {tab === "settings" ? (
        <BuddySettings
          config={overview.config}
          busy={busy}
          onSave={(form) => run("buddy.settings.save", form, "تم حفظ إعدادات Study Buddy")}
        />
      ) : (
        <BuddyPartners
          overview={overview}
          friendships={friendships}
          results={results}
          busy={busy}
          searchResults={results}
          onFindStudents={findStudents}
          onCancel={(partner, reason) => run("buddy.cancel", { id: partner.id, reason }, "تم إلغاء الاستريك")}
          onRemoveFriend={(rel) => run("buddy.friend_remove", { id: rel.id }, "تم حذف الصداقة")}
          onLink={(a, b) => run("buddy.link", { a_id: a?.id, b_id: b?.id }, "تم ربط الصداقة")}
        />
      )}

      {overview.flagged?.length > 0 && (
        <div className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4">
          <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold text-rose-300"><ShieldAlert className="h-4 w-4" /> أنشطة مشبوهة بانتظار المراجعة ({overview.flagged.length})</p>
          <div className="mt-2 space-y-1">
            {overview.flagged.slice(0, 6).map((flag) => (
              <p key={flag.id} className="flex flex-wrap items-center gap-2 text-[11px] text-rose-200">
                <span className="font-bold">{flag.student_name}</span>
                <span className="text-[9px] opacity-80">{flag.grade} • {flag.severity} • خطر {flag.risk_score}</span>
              </p>
            ))}
          </div>
          <Link to="/admin/notify" className="mt-2 inline-flex rounded-xl bg-rose-500 px-3 py-1.5 text-[10px] font-bold text-white">
            تحذير / إيقاف الحساب من لوحة الإشعارات
          </Link>
        </div>
      )}
    </div>
  );
}