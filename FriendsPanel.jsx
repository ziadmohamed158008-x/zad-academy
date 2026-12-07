import { useState } from "react";
import { Search, UserPlus, Check, X, Trash2, Ban, Flame, Users, Loader2 } from "lucide-react";
import { Image } from "@/components/ui/image";

const COLORS = {
  green: "from-emerald-500/25 to-emerald-500/5 border-emerald-500/40 text-emerald-300",
  amber: "from-amber-500/25 to-amber-500/5 border-amber-500/40 text-amber-300",
  blue: "from-primary/25 to-primary/5 border-primary/40 text-primary",
};

function Avatar({ src, name }) {
  return src ? (
    <Image src={src} alt={name} className="h-10 w-10 rounded-full object-cover" />
  ) : (
    <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/15 text-[11px] font-extrabold text-primary">{String(name || "").slice(0, 2)}</div>
  );
}

export default function FriendsPanel({
  data, query, setQuery, results, searching, busy,
  onSearch, onRequest, onRespond, onRemove, onBlock, onInvite,
}) {
  const [tone, setTone] = useState("blue");
  const friendIds = new Set([...(data.friends || []).map((f) => f.friend_id), data.partner?.partner?.id].filter(Boolean));
  const hasPartner = !!data.partner;

  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border bg-gradient-to-br p-4 ${COLORS[tone]}`}>
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold text-foreground"><Users className="h-4 w-4 text-primary" /> ابحث عن صاحب مذاكرة</p>
          <select value={tone} onChange={(e) => setTone(e.target.value)} className="rounded-lg border border-border bg-background/70 px-2 py-1 text-[10px] font-bold">
            <option value="blue">أزرق</option>
            <option value="green">أخضر</option>
            <option value="amber">ذهبي</option>
          </select>
        </div>
        <p className="mt-1 text-[10px] text-muted-foreground">بنعرضلك طلاب صفك الدراسي نفسهم بالاسم والصور — الأكواد مخفية.</p>
        <div className="mt-2 flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") onSearch(); }}
            placeholder="اكتب اسم صاحبك…"
            className="flex-1 rounded-xl border border-border bg-background/70 px-3 py-2 text-xs"
          />
          <button onClick={onSearch} disabled={searching} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60">
            {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />} بحث
          </button>
        </div>

        <div className="mt-2 max-h-56 space-y-1.5 overflow-y-auto">
          {(results || []).filter((s) => !friendIds.has(s.id)).map((student) => (
            <div key={student.id} className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/50 p-2">
              <Avatar src={student.photo} name={student.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold">{student.name}</p>
                <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{student.grade}</p>
              </div>
              {student.relation === "pending" ? (
                <span className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[9px] font-bold text-amber-400">طلب معلّق</span>
              ) : (
                <button onClick={() => onRequest(student.id)} disabled={busy} className="inline-flex items-center gap-1 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1.5 text-[10px] font-bold text-primary disabled:opacity-60">
                  <UserPlus className="h-3 w-3" /> صداقة
                </button>
              )}
            </div>
          ))}
          {(results || []).length === 0 && <p className="py-2 text-center text-[10px] text-muted-foreground">مفيش طلاب مطابقين — جرّب اسم تاني.</p>}
        </div>
      </div>

      {data.incoming?.length > 0 && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4">
          <p className="text-[11px] font-bold text-amber-400">طلبات صداقة مستنياك ({data.incoming.length})</p>
          <div className="mt-2 space-y-1.5">
            {data.incoming.map((req) => (
              <div key={req.id} className="flex items-center gap-2 rounded-xl border border-border/70 bg-background/60 p-2">
                <Avatar src={req.friend_photo} name={req.friend_name} />
                <p className="min-w-0 flex-1 truncate text-[11px] font-bold">{req.friend_name}</p>
                <button onClick={() => onRespond(req.id, true)} disabled={busy} className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-500 text-white disabled:opacity-60"><Check className="h-3.5 w-3.5" /></button>
                <button onClick={() => onRespond(req.id, false)} disabled={busy} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-muted-foreground disabled:opacity-60"><X className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="font-heading text-sm font-extrabold">أصدقائي ({data.friends?.length || 0})</p>
        {data.friends?.length === 0 ? (
          <p className="mt-1 text-[11px] text-muted-foreground">لسه مفيش أصدقاء — ابحث فوق وابعت أول طلب صداقة.</p>
        ) : (
          <div className="mt-2 space-y-1.5">
            {data.friends.map((friend) => (
              <div key={friend.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background/50 p-2">
                <Avatar src={friend.friend_photo} name={friend.friend_name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-bold">{friend.friend_name}</p>
                  <p className="truncate text-[10px] text-muted-foreground">{friend.friend_grade}</p>
                </div>
                <button
                  onClick={() => onInvite(friend.id)}
                  disabled={busy || hasPartner}
                  className="inline-flex items-center gap-1 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1.5 text-[10px] font-bold text-primary disabled:opacity-40"
                >
                  <Flame className="h-3 w-3" /> {hasPartner ? "عندك شراكة" : "دعوة استريك"}
                </button>
                <button onClick={() => onRemove(friend.id)} disabled={busy} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-muted-foreground disabled:opacity-60" title="حذف الصديق"><Trash2 className="h-3.5 w-3.5" /></button>
                <button onClick={() => onBlock(friend.id)} disabled={busy} className="grid h-7 w-7 place-items-center rounded-lg border border-rose-500/40 text-rose-400 disabled:opacity-60" title="حظر"><Ban className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
        )}
        {data.outgoing?.length > 0 && (
          <p className="mt-3 text-[10px] text-muted-foreground">طلبات مبعوتة مستنية الرد: {data.outgoing.map((r) => r.friend_name).join(" • ")}</p>
        )}
        {data.blocked?.length > 0 && (
          <p className="mt-1 text-[10px] text-muted-foreground">محظورين: {data.blocked.map((r) => r.friend_name).join(" • ")}</p>
        )}
        {data.sent_invites?.length > 0 && (
          <p className="mt-1 text-[10px] text-amber-400">دعوات استريك مبعوتة: {data.sent_invites.map((i) => i.other_name).join(" • ")}</p>
        )}
      </div>
    </div>
  );
}