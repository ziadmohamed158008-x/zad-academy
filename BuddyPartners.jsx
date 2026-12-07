import { useState } from "react";
import { Flame, Loader2, Search, Trash2, UserPlus, XCircle, Users } from "lucide-react";
import { Image } from "@/components/ui/image";

const STATUS_LABEL = { accepted: "أصدقاء", pending: "طلب معلّق", rejected: "مرفوض", blocked: "محظور", active: "شراكة شغالة", ended: "منتهية" };

export default function BuddyPartners({ overview, friendships, busy, onCancel, onRemoveFriend, onLink, onFindStudents, searchResults }) {
  const [reason, setReason] = useState({});
  const [pick, setPick] = useState({ a: null, b: null });
  const [q, setQ] = useState("");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold"><UserPlus className="h-4 w-4 text-primary" /> ربط صداقة من الإدارة</p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">اختار طالبين واربطهم كأصدقاء — الطالبين بعدها يقدروا يبدأوا استريك.</p>
        <div className="mt-2 flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="اسم الطالب أو كود ZAD"
            className="flex-1 rounded-xl border border-border bg-background/70 px-3 py-2 text-xs"
          />
          <button onClick={() => onFindStudents(q)} className="inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-[11px] font-bold text-primary">
            <Search className="h-3.5 w-3.5" /> بحث
          </button>
        </div>
        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {(searchResults || []).map((student) => (
            <div key={student.id} className="flex items-center gap-2 rounded-xl border border-border bg-background/50 p-2">
              <p className="min-w-0 flex-1 truncate text-[11px] font-bold">{student.name} <span className="text-[9px] font-normal text-muted-foreground" dir="ltr">{student.code}</span></p>
              <button onClick={() => setPick((p) => ({ ...p, a: student }))} className={`rounded-lg px-2 py-1 text-[9px] font-bold ${pick.a?.id === student.id ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground"}`}>أ</button>
              <button onClick={() => setPick((p) => ({ ...p, b: student }))} className={`rounded-lg px-2 py-1 text-[9px] font-bold ${pick.b?.id === student.id ? "bg-accent text-accent-foreground" : "border border-border text-muted-foreground"}`}>ب</button>
            </div>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold text-muted-foreground">المختار: {pick.a?.name || "—"} + {pick.b?.name || "—"}</span>
          <button
            onClick={() => { onLink(pick.a, pick.b); setPick({ a: null, b: null }); }}
            disabled={!pick.a || !pick.b || busy}
            className="rounded-xl bg-primary px-3 py-1.5 text-[10px] font-bold text-primary-foreground disabled:opacity-50"
          >
            ربط الصداقة
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold"><Flame className="h-4 w-4 text-amber-400" /> الشراكات الشغالة ({overview.partners?.length || 0})</p>
        {overview.partners?.length === 0 ? (
          <p className="mt-1 text-[11px] text-muted-foreground">مفيش شراكات نشطة دلوقتي.</p>
        ) : (
          <div className="mt-2 space-y-1.5">
            {overview.partners.map((partner) => (
              <div key={partner.id} className="rounded-xl border border-border bg-background/50 p-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    {partner.a.photo ? <Image src={partner.a.photo} alt={partner.a.name} className="h-7 w-7 rounded-full object-cover" /> : <div className="grid h-7 w-7 place-items-center rounded-full bg-primary/15 text-[9px] font-extrabold text-primary">{partner.a.name?.slice(0, 2)}</div>}
                    <p className="text-[11px] font-bold">{partner.a.name}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground">+</span>
                  <div className="flex items-center gap-1.5">
                    {partner.b.photo ? <Image src={partner.b.photo} alt={partner.b.name} className="h-7 w-7 rounded-full object-cover" /> : <div className="grid h-7 w-7 place-items-center rounded-full bg-accent/15 text-[9px] font-extrabold text-accent">{partner.b.name?.slice(0, 2)}</div>}
                    <p className="text-[11px] font-bold">{partner.b.name}</p>
                  </div>
                  <span className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[9px] font-bold text-amber-400" dir="ltr">{partner.streak_days} 🔥</span>
                  <span className="text-[9px] text-muted-foreground">{partner.grade} • هدف {partner.daily_goal} • آخر احتساب {partner.last_counted_date || "—"}</span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <input
                    value={reason[partner.id] || ""}
                    onChange={(e) => setReason((r) => ({ ...r, [partner.id]: e.target.value }))}
                    placeholder="سبب الإلغاء (اختياري)"
                    className="min-w-0 flex-1 rounded-lg border border-border bg-background/70 px-2 py-1 text-[10px]"
                  />
                  <button onClick={() => onCancel(partner, reason[partner.id] || "")} disabled={busy} className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 px-2 py-1 text-[10px] font-bold text-rose-400 disabled:opacity-60">
                    <XCircle className="h-3 w-3" /> إلغاء الاستريك
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {overview.pending?.length > 0 && (
          <>
            <p className="mt-3 text-[10px] font-bold text-muted-foreground">دعوات استريك معلّقة: {overview.pending.map((p) => `${p.a} + ${p.b}`).join(" • ")}</p>
          </>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold"><Users className="h-4 w-4 text-primary" /> الصداقات ({friendships?.length || 0})</p>
        <div className="mt-2 max-h-72 space-y-1.5 overflow-y-auto">
          {(friendships || []).map((rel) => (
            <div key={rel.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background/50 p-2">
              <p className="min-w-0 flex-1 text-[11px] font-bold">{rel.requester.name} <span className="font-normal text-muted-foreground">مع</span> {rel.addressee.name}</p>
              <span className="rounded-lg border border-border px-2 py-0.5 text-[9px] font-bold text-muted-foreground">{STATUS_LABEL[rel.status] || rel.status}</span>
              <button onClick={() => onRemoveFriend(rel)} disabled={busy} className="grid h-7 w-7 place-items-center rounded-lg border border-rose-500/40 text-rose-400 disabled:opacity-60"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
          {(friendships || []).length === 0 && <p className="text-[11px] text-muted-foreground">مفيش صداقات مسجلة.</p>}
        </div>
      </div>

      {busy && <p className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> جاري التنفيذ…</p>}
    </div>
  );
}