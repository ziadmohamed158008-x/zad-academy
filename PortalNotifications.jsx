import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, CheckCheck, Bell, Flame, Sparkles, Trophy, AlertTriangle, Info, Clock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { api } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";
import { useShared } from "@/lib/useShared";
import { invalidate } from "@/lib/dataStore";
import { NOTIFICATIONS_KEY } from "@/components/NotificationsBell";
import PushPermissionCard from "@/components/portal/PushPermissionCard";

const KIND_STYLE = {
  welcome: "border-primary/40 bg-primary/10 text-primary",
  reminder: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  daily: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  error: "border-rose-500/40 bg-rose-500/10 text-rose-400",
  info: "border-border bg-background/50 text-muted-foreground",
};

const KIND_LABEL = {
  welcome: "ترحيب",
  reminder: "تذكير",
  daily: "استذكار",
  success: "إنجاز",
  error: "تنبيه",
  info: "معلومة",
};

const KIND_ICON = {
  welcome: Sparkles,
  reminder: Clock,
  daily: Flame,
  success: Trophy,
  error: AlertTriangle,
  info: Info,
};

const KIND_CARD = {
  welcome: "border-primary/40 bg-gradient-to-l from-primary/15 via-card to-card",
  reminder: "border-amber-500/40 bg-gradient-to-l from-amber-500/15 via-card to-card",
  daily: "border-amber-500/40 bg-gradient-to-l from-amber-500/15 via-card to-card",
  success: "border-emerald-500/40 bg-gradient-to-l from-emerald-500/15 via-card to-card",
  error: "border-rose-500/40 bg-gradient-to-l from-rose-500/15 via-card to-card",
  info: "border-border bg-gradient-to-l from-muted/60 via-card to-card",
};

const TAG_FILTERS = [
  { key: "", label: "الكل" },
  { key: "exam", label: "امتحانات" },
  { key: "homework", label: "واجبات" },
  { key: "lesson", label: "دروس" },
];

export default function PortalNotifications({
  studentId = "",
  title = "الإشعارات",
  description = "رسائل الترحيب والتذكير ونتائجك أولًا بأول",
}) {
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [tag, setTag] = useState("");

  // نفس الكاش المشترك مع جرس الإشعارات — مفيش طلب مكرر لنفس البيانات
  const key = studentId ? `${NOTIFICATIONS_KEY}|${studentId}` : NOTIFICATIONS_KEY;
  const payload = studentId ? { student_id: studentId } : {};
  const { data, error, refresh } = useShared(key, 45000, () => api("zadPortal", "notifications", payload));

  const markAll = async () => {
    setBusy(true);
    setActionError("");
    try {
      await api("zadPortal", "notifications_read", payload);
      invalidate(key);
      await refresh();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!data && !error) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!data) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;

  const items = tag ? data.items.filter((n) => n.tag === tag) : data.items;

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        description={description}
        action={
          data.unread > 0 ? (
            <button onClick={markAll} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-xs font-bold disabled:opacity-60">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />} تعليم الكل كمقروء
            </button>
          ) : null
        }
      />

      <PushPermissionCard />

      {(error || actionError) && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error || actionError}</p>}

      <div className="flex flex-wrap gap-1.5">
        {TAG_FILTERS.map((filter) => (
          <button
            key={filter.key || "all"}
            type="button"
            onClick={() => setTag(filter.key)}
            className={`press rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
              tag === filter.key ? "border-primary/60 bg-primary/10 text-primary" : "border-border text-muted-foreground"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
          <Bell className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="font-heading text-base font-bold">لا إشعارات بعد</p>
          <p className="mt-1 text-xs text-muted-foreground">ستظهر هنا رسائل الترحيب والتذكير ونتائج الامتحانات.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((n, index) => {
            const Icon = KIND_ICON[n.kind] || Info;
            return (
            <div
              key={n.id}
              className={`card-hover rounded-2xl border p-4 ${KIND_CARD[n.kind] || KIND_CARD.info} ${n.read ? "opacity-70" : "shadow-[0_18px_40px_-30px_hsl(var(--primary))]"}`}
              style={{ animation: `fade-up 0.4s ease ${Math.min(index, 6) * 0.05}s both` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 gap-2.5">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-current/30 ${KIND_STYLE[n.kind] || KIND_STYLE.info}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                  <p className="text-xs font-extrabold">{n.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed opacity-90">{n.body}</p>
                  {n.link && (
                    <Link to={n.link} className="mt-2 inline-block text-[11px] font-bold underline">فتح</Link>
                  )}
                </div>
                <div className="shrink-0 text-left">
                  <span className="rounded-full border border-current px-2 py-0.5 text-[10px] font-bold">{KIND_LABEL[n.kind] || "إشعار"}</span>
                  <p className="mt-1.5 text-[10px] text-muted-foreground">{fmtDateTime(n.created_date)}</p>
                  {!n.read && (
                    <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-primary">
                      <Flame className="h-3 w-3 animate-pulse" /> جديد
                    </p>
                  )}
                </div>
              </div>
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}