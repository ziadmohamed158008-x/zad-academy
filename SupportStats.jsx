import { useEffect, useState } from "react";
import { MessagesSquare, Inbox, CheckCircle2, MessageCircleOff, Star, BellRing } from "lucide-react";
import { api } from "@/lib/session";

// إحصائيات الدعم الفني — كلها من المحادثات الحقيقية
export default function SupportStats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api("zadStaff", "chatDesk.stats").then(setStats).catch(() => {});
  }, []);

  const cards = [
    { key: "total", label: "إجمالي المحادثات", icon: MessagesSquare, tone: "text-foreground" },
    { key: "new", label: "فيها رسائل جديدة", icon: BellRing, tone: "text-amber-300" },
    { key: "open", label: "مفتوحة", icon: Inbox, tone: "text-primary" },
    { key: "unanswered", label: "بانتظار الرد", icon: MessageCircleOff, tone: "text-rose-300" },
    { key: "closed", label: "مقفولة", icon: CheckCircle2, tone: "text-emerald-300" },
    { key: "unread", label: "رسائل غير مقروءة", icon: Inbox, tone: "text-accent" },
  ];

  return (
    <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
      {cards.map((c) => (
        <div key={c.key} className="rounded-2xl border border-border bg-card/60 p-3">
          <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><c.icon className="h-3 w-3" /> {c.label}</p>
          <p className={`mt-1 font-heading text-xl font-extrabold ${c.tone}`} dir="ltr">{stats ? stats[c.key] : "—"}</p>
        </div>
      ))}
      <div className="col-span-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 md:col-span-3 lg:col-span-6">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          متوسط تقييم خدمة العملاء: <span dir="ltr">{stats ? stats.avg_rating : "—"}/5</span>
          <span className="font-normal text-muted-foreground">({stats ? stats.ratings_count : 0} تقييم)</span>
        </p>
      </div>
    </div>
  );
}