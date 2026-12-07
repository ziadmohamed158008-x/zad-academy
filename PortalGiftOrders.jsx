import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, Package } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { GIFT_STATUS_LABEL, GIFT_STATUS_STYLE } from "@/lib/gifts";
import { SkeletonCard } from "@/components/motion/Skeleton";
import { api } from "@/lib/session";

export default function PortalGiftOrders() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "gifts.orders")
      .then((res) => setItems(res.items))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-4">
      <PageHeader title="طلباتي وهداياي" description="تابع كل هدية استبدلتها بنقاطك" sticker={null} />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {!items ? (
        <div className="space-y-2"><SkeletonCard lines={2} /><SkeletonCard lines={2} /></div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <div className="empty-float mx-auto mb-2 text-4xl">🎁</div>
          <p className="text-sm font-bold">مفيش طلبات هدايا بعد</p>
          <p className="mt-1 text-[11px] text-muted-foreground">افتح متجر الهدايا واستبدل نقاطك بأول هدية.</p>
          <Link to="/portal/gifts" className="press mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
            <Package className="h-3.5 w-3.5" /> متجر الهدايا
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((o) => (
            <Link key={o.id} to={`/portal/gifts/order/${o.id}`} className="lift flex items-center gap-3 rounded-2xl border border-border bg-card/60 p-3">
              {o.reward_image ? (
                <img src={o.reward_image} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-muted text-2xl">🎁</span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{o.reward_title}</p>
                <p className="text-[10px] text-muted-foreground" dir="ltr">{o.order_no} · {o.cost_points} pts</p>
                <span className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${GIFT_STATUS_STYLE[o.status]}`}>
                  {GIFT_STATUS_LABEL[o.status]}
                </span>
              </div>
              <ChevronLeft className="h-4 w-4 shrink-0 text-muted-foreground" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}