import { useEffect, useState } from "react";
import { Loader2, Radio, CalendarClock, Video } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import LiveGate from "@/components/live/LiveGate";
import { api } from "@/lib/session";

const when = (value) => String(value || "").replace("T", " • ");

export default function PortalLive() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "live_sessions")
      .then((res) => setItems(res.items || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const unlock = (id, join_url) =>
    setItems((prev) => prev.map((s) => (s.id === id ? { ...s, unlocked: true, join_url } : s)));

  return (
    <div>
      <PageHeader title="ZAD LIVE" description="حصص المستر المباشرة على Zoom — كود الدخول بيوصلك من المستر" />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="مفيش حصص مباشرة دلوقتي" description="أول ما المستر ينزل حصة جديدة هتلاقيها هنا ومعاها الكود." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((session) => (
            <div key={session.id} className="overflow-hidden rounded-2xl border border-border bg-card/60">
              <div className="flex items-center justify-between gap-2 border-b border-border bg-rose-500/10 px-4 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-rose-400">
                  <Radio className="h-3.5 w-3.5 animate-pulse" /> ZAD LIVE
                </span>
                {session.session_at && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                    <CalendarClock className="h-3 w-3" /> {when(session.session_at)}
                  </span>
                )}
              </div>
              <div className="p-4">
                <p className="font-heading text-sm font-extrabold">{session.title}</p>
                {session.grade && <p className="mt-0.5 text-[10px] font-semibold text-primary">{session.grade}</p>}
                {session.description && (
                  <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-muted-foreground">{session.description}</p>
                )}
                {!session.has_link && (
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] text-muted-foreground">
                    <Video className="h-3.5 w-3.5" /> المستر لسه بيحدد لينك الحصة
                  </p>
                )}
                <LiveGate session={session} onUnlocked={unlock} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}