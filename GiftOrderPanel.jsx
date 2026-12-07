import { useEffect, useState } from "react";
import { Loader2, X, QrCode as QrIcon, CheckCircle2, Package, Truck, Ban, Phone, GraduationCap, User } from "lucide-react";
import QrCode from "@/components/QrCode";
import GiftTimeline from "@/components/gifts/GiftTimeline";
import { GIFT_STATUS_LABEL, GIFT_STATUS_STYLE } from "@/lib/gifts";
import { api } from "@/lib/session";
import { celebrate } from "@/lib/motion";

const NEXT = {
  pending: { status: "approved", label: "الموافقة على الطلب", icon: CheckCircle2 },
  approved: { status: "preparing", label: "بدء التجهيز", icon: Package },
  preparing: { status: "ready", label: "جاهز للاستلام", icon: Truck },
};

export default function GiftOrderPanel({ id, onClose, onChanged }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = async () => {
    try {
      const res = await api("zadStaff", "giftsAdmin.order", { id });
      setOrder(res.order);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const act = async (action, payload, success) => {
    setBusy(action);
    setError("");
    try {
      await api("zadStaff", action, { id, ...payload });
      if (success === "celebrate") celebrate({ particles: 70 });
      await load();
      await onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const cancel = () => {
    const reason = window.prompt("سبب إلغاء الطلب؟ (هيتسجل ويتعرض للطالب)");
    if (reason === null) return;
    act("giftsAdmin.status", { status: "cancelled", reason });
  };

  const next = order ? NEXT[order.status] : null;

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="reveal mx-auto mt-6 w-full max-w-2xl rounded-3xl border border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-heading text-lg font-extrabold">تفاصيل طلب الهدية</h3>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><X className="h-4 w-4" /></button>
        </div>

        {error && <p className="mb-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] font-bold text-destructive">{error}</p>}
        {!order ? (
          <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${GIFT_STATUS_STYLE[order.status]}`}>{GIFT_STATUS_LABEL[order.status]}</span>
              <span className="rounded-full border border-border px-2.5 py-1 text-[10px] font-bold" dir="ltr">{order.order_no}</span>
              {order.delivered_by && <span className="text-[10px] text-muted-foreground">سلّمها: {order.delivered_by}</span>}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-background/50 p-3.5">
                <p className="mb-2 text-[11px] font-bold text-muted-foreground">بيانات الطالب</p>
                <p className="inline-flex items-center gap-1.5 text-sm font-bold"><User className="h-3.5 w-3.5 text-primary" /> {order.student_name}</p>
                <p className="mt-1 text-[11px] text-muted-foreground" dir="ltr">{order.student_code}</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><GraduationCap className="h-3.5 w-3.5" /> {order.student_grade || "—"}</p>
                {order.student_phone && <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground" dir="ltr"><Phone className="h-3.5 w-3.5" /> {order.student_phone}</p>}
              </div>

              <div className="rounded-2xl border border-border bg-background/50 p-3.5">
                <p className="mb-2 text-[11px] font-bold text-muted-foreground">الهدية</p>
                <div className="flex items-center gap-2">
                  {order.reward_image ? <img src={order.reward_image} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-lg bg-muted text-xl">🎁</span>}
                  <div>
                    <p className="text-sm font-bold">{order.reward_title}</p>
                    <p className="text-[11px] text-accent" dir="ltr">{order.cost_points} pts</p>
                  </div>
                </div>
                <p className="mt-2 text-[10px] text-muted-foreground">الاستلام من: {order.pickup_location || "—"}</p>
              </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-background/50 p-3.5">
                <p className="mb-3 text-[11px] font-bold text-muted-foreground">مراحل الطلب</p>
                <GiftTimeline stages={order.stages || []} />
              </div>
              <div className="rounded-2xl border border-border bg-background/50 p-3.5 text-center">
                <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground"><QrIcon className="h-3.5 w-3.5" /> QR الاستلام</p>
                {order.qr_value ? <QrCode value={order.qr_value} size={150} className="mx-auto" /> : <p className="py-8 text-[11px] text-muted-foreground">الرمز غير متاح</p>}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {next && (
                <button
                  onClick={() => act("giftsAdmin.status", { status: next.status })}
                  disabled={!!busy}
                  className="press inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <next.icon className="h-4 w-4" />} {next.label}
                </button>
              )}
              {order.status === "ready" && (
                <button
                  onClick={() => act("giftsAdmin.deliver", { code: order.qr_value || order.order_no }, "celebrate")}
                  disabled={!!busy}
                  className="press inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-white disabled:opacity-60"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} تأكيد التسليم
                </button>
              )}
              {order.status !== "delivered" && order.status !== "cancelled" && (
                <button onClick={cancel} disabled={!!busy} className="press inline-flex items-center justify-center gap-1.5 rounded-xl border border-destructive/40 px-3 py-2.5 text-xs font-bold text-destructive">
                  <Ban className="h-4 w-4" /> إلغاء الطلب
                </button>
              )}
            </div>
            {order.status === "delivered" && (
              <p className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-center text-[11px] font-bold text-emerald-300">
                ✅ تم تسليم الطلب بواسطة {order.delivered_by || "—"} في {order.delivered_at ? new Date(order.delivered_at).toLocaleString("ar-EG") : "—"}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}