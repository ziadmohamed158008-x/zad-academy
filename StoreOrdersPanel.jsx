import { useState } from "react";
import { Loader2, CheckCircle2, PackageCheck, XCircle, MessageCircle } from "lucide-react";
import { api } from "@/lib/session";
import { money, fmtDateTime } from "@/lib/format";
import { openWhatsApp } from "@/lib/whatsapp";

const STATUS = {
  awaiting_code: { label: "بانتظار الكود", tone: "bg-amber-500/15 text-amber-400" },
  confirmed: { label: "مدفوع", tone: "bg-primary/15 text-primary" },
  ready: { label: "جاهز للاستلام", tone: "bg-violet-500/15 text-violet-400" },
  delivered: { label: "تم التسليم", tone: "bg-emerald-500/15 text-emerald-400" },
  cancelled: { label: "ملغي", tone: "bg-rose-500/15 text-rose-400" },
};

export default function StoreOrdersPanel({ orders, reload, onError }) {
  const [busyId, setBusyId] = useState("");

  const setStatus = async (order, status) => {
    setBusyId(order.id);
    try {
      await api("zadStaff", "store.order_status", { id: order.id, status });
      await reload();
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBusyId("");
    }
  };

  if (!orders.length) {
    return <p className="rounded-2xl border border-dashed border-border px-3 py-10 text-center text-xs text-muted-foreground">لا طلبات بعد.</p>;
  }

  return (
    <div className="space-y-2">
      {orders.map((o) => (
        <div key={o.id} className="rounded-2xl border border-border bg-card/60 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-heading text-sm font-bold">{o.book_title}</p>
              <p className="text-[11px] text-muted-foreground">{o.full_name || o.student_name} • <span className="font-mono" dir="ltr">{o.student_code}</span></p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">{fmtDateTime(o.created_date)} • {o.type === "reserve" ? "حجز" : "شراء"} • {money(o.price_piastres)}</p>
              {o.code && <p className="mt-1 font-mono text-[10px] text-accent" dir="ltr">{o.code}</p>}
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS[o.status]?.tone || "bg-muted text-muted-foreground"}`}>
              {STATUS[o.status]?.label || o.status}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {o.status === "confirmed" && (
              <button onClick={() => setStatus(o, "ready")} disabled={busyId === o.id} className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/10 px-2.5 py-1.5 text-[10px] font-bold text-violet-400">
                {busyId === o.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <PackageCheck className="h-3 w-3" />} جاهز للاستلام
              </button>
            )}
            {o.status !== "delivered" && o.status !== "cancelled" && o.status !== "awaiting_code" && (
              <button onClick={() => setStatus(o, "delivered")} disabled={busyId === o.id} className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-[10px] font-bold text-emerald-400">
                <CheckCircle2 className="h-3 w-3" /> تم التسليم
              </button>
            )}
            {o.status === "awaiting_code" && (
              <button onClick={() => setStatus(o, "cancelled")} disabled={busyId === o.id} className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[10px] font-bold text-rose-400">
                <XCircle className="h-3 w-3" /> إلغاء
              </button>
            )}
            <button
              onClick={() =>
                openWhatsApp(
                  o.guardian_phone || o.phone,
                  `مرحبًا، بخصوص طلب «${o.book_title}» من ZAD STORE للطالب ${o.student_name} (${o.student_code}) — الحالة: ${STATUS[o.status]?.label}`,
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-bold text-muted-foreground"
            >
              <MessageCircle className="h-3 w-3" /> واتساب
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}