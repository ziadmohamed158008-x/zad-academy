import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Flame, Loader2, Users, Sparkles, Trophy } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Sticker from "@/components/Sticker";
import { STICKERS } from "@/lib/stickers";
import PartnerCard from "@/components/buddy/PartnerCard";
import FriendsPanel from "@/components/buddy/FriendsPanel";
import BadgesPanel from "@/components/buddy/BadgesPanel";
import { api } from "@/lib/session";
import { toast } from "sonner";

export default function PortalStudyBuddy() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");

  const load = async () => {
    try {
      setData(await api("zadPortal", "buddy.dashboard"));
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
      await api("zadPortal", action, payload);
      await load();
      if (message) toast.success(message);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const search = async () => {
    setSearching(true);
    try {
      const res = await api("zadPortal", "buddy.search", { q: query });
      setResults(res.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (!data) return;
    search();
  }, [data?.me?.id]);

  if (!data) {
    return error ? (
      <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>
    ) : (
      <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
    );
  }

  return (
    <div>
      <PageHeader
        title="STUDY STREAK BUDDY"
        description="صاحبك في المذاكرة: استريك مشترك، هدف يومي، ومكافآت على كل مرحلة"
        sticker={STICKERS.keepGoing}
        action={
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-[11px] font-bold text-primary">
            <Flame className="h-4 w-4" /> {data.partner?.streak_days || 0} يوم
          </span>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { icon: Users, label: "أصدقاؤك", value: data.friends?.length || 0, tone: "text-primary" },
          { icon: Flame, label: "استريك الشراكة", value: data.partner?.streak_days || 0, tone: "text-amber-400" },
          { icon: Trophy, label: "أطول استريك", value: data.partner?.best_streak || 0, tone: "text-emerald-400" },
          { icon: Sparkles, label: "نقاط المكافآت", value: (data.rewards || []).reduce((s, r) => s + Number(r.points || 0), 0), tone: "text-accent" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border bg-card/60 p-3">
            <p className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <stat.icon className={`h-3.5 w-3.5 ${stat.tone}`} /> {stat.label}
            </p>
            <p className={`mt-1 font-heading text-xl font-extrabold ${stat.tone}`} dir="ltr">{stat.value}</p>
          </div>
        ))}
      </div>

      {!data.enabled && (
        <div className="mb-4 flex items-center gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-400">
          <Sparkles className="h-4 w-4" /> ميزة Study Buddy متوقفة حاليًا من الإدارة — كل بياناتك محفوظة وهترجع زي ما هي.
        </div>
      )}

      {error && <p className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-4">
          <PartnerCard
            partner={data.partner}
            invites={data.invites}
            busy={busy}
            onGoal={(goal) => run("buddy.goal", { daily_goal: goal }, "تم إرسال اقتراح الهدف لصاحبك")}
            onConfirm={(accept) => run("buddy.goal", { confirm: accept }, accept ? "تم تحديث هدفكم اليومي" : "تم رفض الاقتراح")}
            onInviteRespond={(id, accept) => run("buddy.respond_invite", { id, accept }, accept ? "شراكة المذاكرة بدأت" : "تم رفض الدعوة")}
            onSync={() => run("buddy.sync", {}, "")}
          />
          <FriendsPanel
            data={data}
            query={query}
            setQuery={setQuery}
            results={results}
            searching={searching}
            busy={busy}
            onSearch={search}
            onRequest={(id) => run("buddy.request", { student_id: id }, "تم إرسال طلب الصداقة")}
            onRespond={(id, accept) => run("buddy.respond", { id, accept }, accept ? "تمت الصداقة" : "تم رفض الطلب")}
            onRemove={(id) => run("buddy.remove_friend", { id }, "تم حذف الصديق")}
            onBlock={(id) => run("buddy.block", { id }, "تم حظر الصديق")}
            onInvite={(friendId) => run("buddy.invite", { friend_id: friendId, daily_goal: data.config.min_daily }, "تم إرسال دعوة الاستريك")}
          />
        </div>
        <div className="space-y-4">
          <BadgesPanel rewards={data.rewards} stages={data.stages} config={data.config} partner={data.partner} />
          <div className="rounded-2xl border border-border bg-card/60 p-4">
            <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold"><Users className="h-4 w-4 text-primary" /> إزاي الاستريك بيتحسب؟</p>
            <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-muted-foreground">
              <li>• لازم انت وصاحبك تخلصوا الهدف اليومي قبل نص الليل بتوقيت القاهرة.</li>
              <li>• النشاط المؤهل: {data.config.activities.map((a) => ({ play: "ZAD PLAY", exam: "امتحان", homework: "واجب" }[a] || a)).join(" • ")}</li>
              <li>• مجرد الدخول للمنصة أو مشاهدة فيديو مش بيتحسب.</li>
              <li>• كل نشاط بيتحسب مرة واحدة بس ومفيش تعديل من حساب الطالب.</li>
            </ul>
            <Sticker src={STICKERS.bravo} size="h-16 w-16" rotate={8} className="mt-3" />
          </div>
          <Link to="/portal/notifications" className="block rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-center text-xs font-bold text-primary">
            إشعارات الاستريك والجوائز
          </Link>
        </div>
      </div>
    </div>
  );
}