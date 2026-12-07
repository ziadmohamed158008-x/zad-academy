import { useEffect, useState } from "react";
import { Loader2, ScrollText } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";

export default function AdminAudit() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadStaff", "audit.list", {})
      .then((res) => setItems(res.items))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div>
      <PageHeader title="سجل التدقيق" description="كل عملية إدارية حساسة مسجلة بالفاعل والتوقيت" />
      {error ? (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>
      ) : items.length === 0 ? (
        <EmptyState title="لا توجد عمليات مسجلة" />
      ) : (
        <div className="space-y-2">
          {items.map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card/50 px-4 py-3 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold">
                <ScrollText className="h-3.5 w-3.5 text-primary" />
                {log.action}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {log.actor_name || log.actor_type} • {log.target_type || "—"} • {fmtDateTime(log.created_date)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}