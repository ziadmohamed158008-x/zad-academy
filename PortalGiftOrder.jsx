import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronRight, Loader2, MapPin, Star, QrCode as QrIcon } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import GiftTimeline from "@/components/gifts/GiftTimeline";
import QrCode from "@/components/QrCode";
import { GIFT_STATUS_LABEL, GIFT_STATUS_STYLE } from "@/lib/gifts";
import { SkeletonCard } from "@/components/motion/Skeleton";
import { api } from "@/lib/session";

export default function PortalGiftOrder() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "gifts.order", { id })
      .then((res) => setOrder(res.order))
      .catch((err) => setError(err.message));
  }, [id]);

  if (!order && !error) {
    return (
      <div className="space-y-3">
        <PageHeader title="تتبع الطلب" />
        <SkeletonCard lines={4} />
        <SkeletonCard lines={3} />
      </div>
    );
  }
  if (!order) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="تتبع طلب الهدية"
        description={`طلب رقم ${order.order_no}`}
        action={<Link to="/portal/gifts" className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"><ChevronRight className="h-3.5 w-3.5" /> كل الطلبات</Link>}
        sticker={null}
      />

      {order.status === "ready" && (
        <div className="reveal rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-300">
          💙 هديتك جاهزة للاستلام! اعرض الـ QR ده في {order.pickup_location || "السنتر"}.
        </div>
      )}
      {order.status === "delivered" && (
        <div className="reveal rounded-2xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm font-bold text-primary">
          🎉 تم استلام هديتك بنجاح، نتمنى لك الاستمتاع بها!
        </div>
      )}
      {order.status === "cancelled" && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-bold text-rose-300">
          تم إلغاء الطلب — {order.cancel_reason || "تواصل مع الدعم للتفاصيل"}
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-heading text-base font-extrabold">{order.reward_title}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground"><Star className="h-3 w-3 text-accent" /> {order.cost_points} نقطة</p>
              {order.pickup_location && <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground"><MapPin className="h-3 w-3" /> {order.pickup_location}</p>}
            </div>
            <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${GIFT_STATUS_STYLE[order.status]}`}>
              {GIFT_STATUS_LABEL[order.status]}
            </span>
          </div>
          {order.reward_image && <img src={order.reward_image} alt={order.reward_title} className="mt-3 h-32 w-full rounded-xl object-cover" />}
          <div className="mt-3 flex items-center justify-between rounded-xl border border-border bg-background/60 px-3 py-2 text-[11px]">
            <span className="text-muted-foreground">رقم الطلب</span>
            <b dir="ltr">{order.order_no}</b>
          </div>
          <div className="mt-2 flex items-center justify-between rounded-xl border border-border bg-background/60 px-3 py-2 text-[11px]">
            <span className="text-muted-foreground">تاريخ الاستبدال</span>
            <b dir="ltr">{new Date(order.created_date).toLocaleDateString("ar-EG")}</b>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><QrIcon className="h-4 w-4 text-primary" /> QR الاستلام</p>
          {order.qr_value ? (
            <div className="flex flex-col items-center gap-2">
              <QrCode value={order.qr_value} size={190} />
              <p className="text-center text-[10px] leading-5 text-muted-foreground">الموظف بيمسح الرمز ده في صفحة التسليم — والرمز بيتلغي تلقائيًا بعد التسليم.</p>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-border px-3 py-8 text-center text-[11px] text-muted-foreground">
              {order.status === "delivered" ? "تم استخدام الرمز — الطلب اتسلّم ✅" : "الرمز غير متاح للطلب الملغي"}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="mb-4 text-sm font-bold">مراحل الطلب</p>
        <GiftTimeline stages={order.stages} />
      </div>
    </div>
  );
}