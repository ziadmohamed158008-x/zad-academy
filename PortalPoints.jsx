import { useEffect, useState } from "react";
import { Loader2, Star, Flame, Gift, Trophy, AlertCircle } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import AchievementModal from "@/components/motion/AchievementModal";
import { celebrate } from "@/lib/motion";
import Sticker from "@/components/Sticker";
import { STICKERS } from "@/lib/stickers";
import { api } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";
import notify from "@/lib/toast";
import { playSuccessSound } from "@/lib/sound";

const KIND_LABEL = {
  lesson: "إكمال درس",
  exam_pass: "نجاح في امتحان",
  full_marks: "درجة نهائية",
  redeem: "استبدال مكافأة",
  admin: "تعديل إداري",
  bonus: "نقاط إضافية",
};

export default function PortalPoints() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [won, setWon] = useState(null);
  const [busy, setBusy] = useState("");

  const load = () => api("zadPortal", "points").then(setData).catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const redeem = async (reward) => {
    setBusy(reward.id);
    setError("");
    setDone("");
    try {
      await api("zadPortal", "points_redeem", { reward_id: reward.id });
      setDone(`تم استبدال «${reward.title}» — بانتظار تنفيذ الإدارة.`);
      setWon({ title: reward.title, cost: reward.cost_points });
      playSuccessSound();
      celebrate({ particles: 70 });
      await load();
    } catch (err) {
      setError(err.message);
      notify.error("الرصيد غير كافي", err.message);
    } finally {
      setBusy("");
    }
  };

  if (!data && !error) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!data) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="نقاطي"
        description="اجمع النقاط من الدروس والامتحانات واستبدلها بمكافآت"
        action={<Sticker src={STICKERS.dreamBig} size="h-14 w-14" rotate={6} float={false} />}
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}
      {done && <p className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">{done}</p>}

      <AchievementModal
        open={!!won}
        title="تم استبدال مكافأتك 🎁"
        subtitle={won ? `«${won.title}» — طلبك وصل للإدارة وتقدر تتابعه من متجر الهدايا` : ""}
        xp={0}
        icon={Gift}
        onClose={() => setWon(null)}
        actionLabel="تمام"
      />

      {!data.enabled ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="font-heading text-base font-bold">نظام النقاط غير مفعّل حاليًا</p>
          <p className="mt-1 text-xs text-muted-foreground">سيظهر رصيد نقاطك ومكافآتك بمجرد تفعيله من الإدارة.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-primary/30 bg-primary/10 p-5">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Star className="h-3.5 w-3.5 text-primary" /> رصيد النقاط (للصرف)</p>
              <p className="mt-1.5 font-heading text-3xl font-extrabold text-primary" dir="ltr">{data.points}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">بتتخصم عند استبدال المكافآت</p>
            </div>
            <div className="rounded-2xl border border-border bg-card/60 p-5">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Trophy className="h-3.5 w-3.5 text-accent" /> نقاط الخبرة (XP)</p>
              <p className="mt-1.5 font-heading text-3xl font-extrabold" dir="ltr">{data.xp ?? 0}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">للمستويات والترتيب — مش بتتخصم</p>
            </div>
            <div className="rounded-2xl border border-border bg-card/60 p-5">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Flame className="h-3.5 w-3.5 text-amber-400" /> سلسلة الأيام (استريك)</p>
              <p className="mt-1.5 font-heading text-3xl font-extrabold" dir="ltr">{data.streak_days}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">يوم متتالٍ من النشاط</p>
            </div>
            <div className="rounded-2xl border border-border bg-card/60 p-5">
              <p className="text-[11px] text-muted-foreground">كيف تكسب النقاط؟</p>
              <ul className="mt-2 space-y-1 text-[11px] font-semibold">
                <li className="flex items-center justify-between"><span>إكمال درس</span><span dir="ltr" className="text-primary">+{data.rules.lesson}</span></li>
                <li className="flex items-center justify-between"><span>النجاح في امتحان</span><span dir="ltr" className="text-primary">+{data.rules.exam_pass}</span></li>
                <li className="flex items-center justify-between"><span>الدرجة النهائية</span><span dir="ltr" className="text-primary">+{data.rules.full_marks}</span></li>
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card/60 p-5">
            <p className="mb-3 inline-flex items-center gap-2 font-heading text-base font-bold"><Gift className="h-4 w-4 text-accent" /> استبدل نقاطك</p>
            {data.rewards.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">{data.store_enabled === false ? "متجر المكافآت متوقف حاليًا — نقاطك محفوظة وهيرجع المتجر قريبًا." : "لم تحدد الإدارة مكافآت بعد."}</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {data.rewards.map((r) => (
                  <div key={r.id} className="rounded-xl border border-border bg-background/50 p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold">{r.title}</p>
                        {r.description && <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{r.description}</p>}
                      </div>
                      <span className="shrink-0 rounded-full bg-accent/15 px-2 py-1 text-[10px] font-bold text-accent" dir="ltr">{r.cost_points}</span>
                    </div>
                    <button
                      onClick={() => redeem(r)}
                      disabled={!data.can_redeem || data.points < r.cost_points || busy === r.id}
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-50"
                    >
                      {busy === r.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Star className="h-3.5 w-3.5" />}
                      {data.points < r.cost_points ? "نقاطك غير كافية" : "استبدال"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {data.redemptions.length > 0 && (
            <div className="rounded-2xl border border-border bg-card/60 p-5">
              <p className="mb-3 text-sm font-bold">طلبات الاستبدال</p>
              <div className="space-y-2">
                {data.redemptions.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-3 py-2 text-[11px]">
                    <span>{r.reward_title}</span>
                    <span className={`font-bold ${r.status === "fulfilled" ? "text-emerald-400" : r.status === "rejected" ? "text-rose-400" : "text-amber-400"}`}>
                      {r.status === "fulfilled" ? "تم التنفيذ" : r.status === "rejected" ? "مرفوض" : "قيد المراجعة"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-card/60 p-5">
            <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><Trophy className="h-4 w-4 text-accent" /> سجل النقاط</p>
            {data.entries.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">لا حركات نقاط بعد — ابدأ بإكمال درس.</p>
            ) : (
              <div className="space-y-2">
                {data.entries.map((e) => (
                  <div key={e.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-bold">{e.reason || KIND_LABEL[e.kind] || "نقاط"}</p>
                      <p className="text-[10px] text-muted-foreground">{fmtDateTime(e.created_date)}</p>
                    </div>
                    <span className={`shrink-0 font-bold ${e.amount >= 0 ? "text-emerald-400" : "text-rose-400"}`} dir="ltr">
                      {e.amount >= 0 ? `+${e.amount}` : e.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}