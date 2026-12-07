import { useEffect, useState } from "react";
import { Loader2, CalendarDays, Clock, CheckCircle2, XCircle, AlertCircle, Users, Wallet } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { fmtDate } from "@/lib/format";

const ATTENDANCE = {
  present: { label: "حاضر", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/40", icon: CheckCircle2 },
  late: { label: "متأخر", cls: "bg-amber-500/15 text-amber-400 border-amber-500/40", icon: Clock },
  absent: { label: "غائب", cls: "bg-rose-500/15 text-rose-400 border-rose-500/40", icon: XCircle },
};

export default function PortalSessions() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "sessions.mine")
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (!data) {
    return (
      <div className="grid place-items-center py-24">
        {error ? <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-bold text-destructive">{error}</p> : <Loader2 className="h-8 w-8 animate-spin text-primary" />}
      </div>
    );
  }

  const items = data.items || [];
  const upcoming = items.filter((s) => s.upcoming).sort((a, b) => (a.session_date || "").localeCompare(b.session_date || ""));
  const past = items.filter((s) => !s.upcoming);

  return (
    <div>
      <PageHeader
        title="حصصي"
        description={data.group ? `مجموعة ${data.group} — الحصص جاية من الإدارة وبتتحدث تلقائيًا` : "الحصص اللي بترتبط بمجموعتك في السنتر"}
      />

      {items.length === 0 ? (
        <EmptyState
          title="مفيش حصص مسجلة لمجموعتك"
          description="أول ما الإدارة تضيف حصص لمجموعتك هتظهر هنا بمواعيدها وحالة حضورك."
        />
      ) : (
        <div className="space-y-5">
          <Section title="الحصص القادمة" icon={CalendarDays} items={upcoming} empty="مفيش حصص قادمة حاليًا" />
          <Section title="الحصص السابقة" icon={Clock} items={past} empty="مفيش حصص سابقة" past />
        </div>
      )}
    </div>
  );
}

function Section({ title, icon: Icon, items, empty, past }) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 font-heading text-sm font-bold">
        <Icon className="h-4 w-4 text-accent" /> {title}
        <span className="text-[10px] font-bold text-muted-foreground">({items.length})</span>
      </p>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-[11px] text-muted-foreground">{empty}</p>
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {items.map((session) => {
            const att = session.attendance ? ATTENDANCE[session.attendance.status] : null;
            const missed = past && !session.attendance && session.status !== "cancelled";
            return (
              <div key={session.id} className="rounded-2xl border border-border bg-card/60 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-bold">{session.title}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" /> {fmtDate(session.session_date)}</span>
                      {session.start_time && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {session.start_time}</span>}
                      {session.group_name && <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> {session.group_name}</span>}
                    </p>
                  </div>
                  {att ? (
                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold ${att.cls}`}>
                      <att.icon className="h-3 w-3" /> {att.label}
                    </span>
                  ) : session.status === "cancelled" ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-muted/40 px-2 py-1 text-[10px] font-bold text-muted-foreground">
                      <XCircle className="h-3 w-3" /> ملغية
                    </span>
                  ) : missed ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-muted/40 px-2 py-1 text-[10px] font-bold text-muted-foreground">
                      <AlertCircle className="h-3 w-3" /> لم يُسجل
                    </span>
                  ) : null}
                </div>

                {session.price_piastres > 0 && (
                  <p className="mt-2 inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Wallet className="h-3 w-3 text-accent" /> {Math.round(session.price_piastres / 100)} جنيه
                  </p>
                )}
                {session.note && <p className="mt-2 rounded-lg bg-muted/30 px-2 py-1.5 text-[10px] leading-relaxed text-muted-foreground">{session.note}</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}