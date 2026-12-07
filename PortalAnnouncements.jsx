import { useEffect, useState } from "react";
import { Loader2, Megaphone } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";

export default function PortalAnnouncements() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "announcements")
      .then((res) => setItems(res.items))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!items) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div>
      <PageHeader title="الإعلانات" description="آخر أخبار الأكاديمية والمواعيد" />
      {items.length === 0 ? (
        <EmptyState title="لا إعلانات" description="ستظهر إعلانات الإدارة هنا." />
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <div key={a.id} className="rounded-2xl border border-border bg-card/60 p-5">
              <p className="inline-flex items-center gap-2 font-heading text-base font-bold"><Megaphone className="h-4 w-4 text-accent" /> {a.title}</p>
              <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">{a.body}</p>
              <p className="mt-2 text-[10px] text-muted-foreground">{fmtDateTime(a.published_at || a.created_date)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}