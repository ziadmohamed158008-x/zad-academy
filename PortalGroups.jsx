import { useEffect, useState } from "react";
import { Loader2, Users, ExternalLink, Sparkles } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";

export default function PortalGroups() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "groups.my")
      .then((res) => setItems(res.items || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <PageHeader title="جروبي" description="جروبات الواتساب وصفحات المستر الخاصة بصفك" />
      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {items.length === 0 ? (
        <EmptyState title="مفيش جروبات متاحة لصفك حاليًا" description="الإدارة بتضيف الجروبات هنا، تابع الإعلانات." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((g) => (
            <a
              key={g.id}
              href={g.url}
              target="_blank"
              rel="noreferrer"
              className="group flex items-start justify-between gap-3 rounded-2xl border border-border bg-card/60 p-4 transition hover:border-primary/40"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{g.title}</p>
                {g.note && <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">{g.note}</p>}
                <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-primary">
                  {g.grade || "كل الصفوف"} · اضغط للانضمام
                </p>
              </div>
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
                {g.grade ? <ExternalLink className="h-4 w-4" /> : <Users className="h-4 w-4" />}
              </span>
            </a>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold"><Sparkles className="h-3.5 w-3.5 text-primary" /> احترام قواعد الجروب</p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">الجروبات للحصص والأسئلة الدراسية بس — أي إساءة أو إعلانات تؤدي لاستبعادك.</p>
      </div>
    </div>
  );
}