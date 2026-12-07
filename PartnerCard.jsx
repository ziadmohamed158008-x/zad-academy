import { useState } from "react";
import { Flame, Trophy, CheckCircle2, XCircle, Target, RefreshCw, UserPlus, Bell } from "lucide-react";
import { Image } from "@/components/ui/image";

const weekClass = (day) =>
  day.met
    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
    : day.today
      ? "border-primary/50 bg-primary/10 text-primary"
      : "border-border bg-background/50 text-muted-foreground";

export default function PartnerCard({ partner, invites = [], busy, onGoal, onConfirm, onInviteRespond, onSync }) {
  const [goal, setGoal] = useState("");

  if (!partner) {
    return (
      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="inline-flex items-center gap-2 font-heading text-base font-extrabold"><Target className="h-4 w-4 text-primary" /> ابدأ استريك مذاكرة</p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          اختار صاحبك من قائمة أصدقائك وابعتله دعوة — أول ما يوافق تبدأوا استريك مشترك بهدف يومي متفق عليه.
        </p>

        {invites.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-400"><Bell className="h-3.5 w-3.5" /> دعوات مستنياك</p>
            {invites.map((invite) => (
              <div key={invite.id} className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                {invite.other_photo ? (
                  <Image src={invite.other_photo} alt={invite.other_name} className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/15 text-xs font-extrabold text-primary">{String(invite.other_name || "").slice(0, 2)}</div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold">{invite.other_name}</p>
                  <p className="text-[10px] text-muted-foreground">هدف يومي {invite.daily_goal} نشاط</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => onInviteRespond(invite.id, true)} disabled={busy} className="rounded-lg bg-emerald-500 px-3 py-1.5 text-[10px] font-bold text-white disabled:opacity-60">موافق</button>
                  <button onClick={() => onInviteRespond(invite.id, false)} disabled={busy} className="rounded-lg border border-border px-3 py-1.5 text-[10px] font-bold text-muted-foreground disabled:opacity-60">رفض</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/15 via-card to-accent/10 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-white">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <p className="font-heading text-sm font-extrabold">الاستريك المشترك</p>
            <p className="text-[10px] text-muted-foreground">{partner.met_today ? "هدف النهاردة خلص ✅" : "لسه محتاجين تخلصوا هدف النهاردة"}</p>
          </div>
        </div>
        <div className="text-center">
          <p className="font-heading text-3xl font-extrabold text-primary" dir="ltr">{partner.streak_days}</p>
          <p className="text-[10px] font-bold text-muted-foreground">يوم ورا بعض</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {[partner.me, partner.partner].map((person) => (
          <div key={person.id} className="rounded-xl border border-border bg-background/50 p-3">
            <div className="flex items-center gap-2">
              {person.photo ? (
                <Image src={person.photo} alt={person.name} className="h-9 w-9 rounded-full object-cover" />
              ) : (
                <div className="grid h-9 w-9 place-items-center rounded-full bg-primary/15 text-[10px] font-extrabold text-primary">{String(person.name || "").slice(0, 2)}</div>
              )}
              <p className="min-w-0 flex-1 truncate text-[11px] font-bold">{person.name}</p>
              {person.met ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" /> : <XCircle className="h-4 w-4 shrink-0 text-muted-foreground" />}
            </div>
            <p className="mt-2 text-[10px] font-bold text-muted-foreground">النهاردة: <span className="text-primary" dir="ltr">{person.progress}/{partner.daily_goal}</span></p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-border">
              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, Math.round((person.progress / Math.max(1, partner.daily_goal)) * 100))}%` }} />
            </div>
            <p className="mt-1.5 text-[9px] text-muted-foreground" dir="ltr">
              {Object.entries(person.kinds || {}).map(([k, v]) => `${k}:${v}`).join("  ") || "—"}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1">
        {partner.week.map((day) => (
          <div key={day.date} className={`rounded-lg border py-1.5 text-center ${weekClass(day)}`}>
            <p className="text-[8px] font-bold">{day.name.slice(0, 3)}</p>
            <p className="text-[10px] font-extrabold">{day.met ? "✓" : day.today ? "•" : "–"}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] font-bold text-muted-foreground">
        <span className="inline-flex items-center gap-1"><Trophy className="h-3 w-3 text-amber-400" /> أفضل استريك: {partner.best_streak} يوم</span>
        <span>• أيام محسوبة: {partner.counted_days}</span>
        <button onClick={onSync} disabled={busy} className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 disabled:opacity-60">
          <RefreshCw className={`h-3 w-3 ${busy ? "animate-spin" : ""}`} /> تحديث
        </button>
      </div>

      {partner.pending_goal > 0 && !partner.goal_proposed_by_me ? (
        <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
          <p className="text-[11px] font-bold text-amber-400">صاحبك بيقترح هدف يومي {partner.pending_goal} نشاط</p>
          <div className="mt-2 flex gap-2">
            <button onClick={() => onConfirm(true)} disabled={busy} className="rounded-lg bg-emerald-500 px-3 py-1.5 text-[10px] font-bold text-white disabled:opacity-60">موافق</button>
            <button onClick={() => onConfirm(false)} disabled={busy} className="rounded-lg border border-border px-3 py-1.5 text-[10px] font-bold text-muted-foreground disabled:opacity-60">رفض</button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-2">
          <input
            value={goal}
            onChange={(e) => setGoal(e.target.value.replace(/\D/g, ""))}
            placeholder={`هدف جديد (${partner.daily_goal})`}
            className="w-28 rounded-lg border border-border bg-background/70 px-2.5 py-1.5 text-[11px]"
            inputMode="numeric"
          />
          <button
            onClick={() => { onGoal(Number(goal || partner.daily_goal)); setGoal(""); }}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-[10px] font-bold text-primary disabled:opacity-60"
          >
            <UserPlus className="h-3 w-3" /> اقترح الهدف
          </button>
          {partner.pending_goal > 0 && <span className="text-[9px] font-bold text-amber-400">مستني موافقة صاحبك ({partner.pending_goal})</span>}
        </div>
      )}
    </div>
  );
}