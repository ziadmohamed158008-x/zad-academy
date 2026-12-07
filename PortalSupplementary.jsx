import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Play, ShieldCheck, Sparkles, Lock, CheckCircle2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";

export default function PortalSupplementary() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "supp.my")
      .then((res) => setItems(res.items || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="دروسي التكميلية"
        description="دروس بتتفتح لك تلقائيًا أول ما تسجّل حضورك في السنتر — تفتح زي أي درس عادي وتاخد عليها نقاط"
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {items.length === 0 ? (
        <EmptyState
          title="مفيش دروس تكميلية مفتوحة ليك دلوقتي"
          description="بعد ما تحضر حصة في السنتر، الدرس التكميلي المرتبط بيها يظهر هنا فورًا."
          action={<Link to="/portal/my-courses" className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">كورساتي</Link>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <Link
              key={item.id}
              to={`/portal/supp/${item.id}`}
              className="group flex items-start gap-3 rounded-2xl border border-border bg-card/60 p-4 text-right transition hover:border-primary/40"
            >
              <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
                <Play className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{item.title}</span>
                {item.description && <span className="mt-1 block line-clamp-2 text-[11px] text-muted-foreground">{item.description}</span>}
                {item.completed ? (
                  <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" /> مكتمل — تقدر تراجعه
                  </span>
                ) : (
                  <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                    <ShieldCheck className="h-3 w-3" /> مفتوح لك
                  </span>
                )}
              </span>
            </Link>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-border bg-card/40 p-4">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold"><Sparkles className="h-3.5 w-3.5 text-primary" /> الدروس بتتفتح إزاي؟</p>
        <p className="mt-1.5 inline-flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
          <Lock className="mt-0.5 h-3 w-3 shrink-0" />
          سجّل حضورك بالـ QR في السنتر، أو كلّم المستر — والدرس يفتح على حسابك على طول.
        </p>
      </div>
    </div>
  );
}