import { PackageCheck, Truck } from "lucide-react";

const FLOW = [
  { key: "awaiting_code", label: "بانتظار كود الشراء" },
  { key: "confirmed", label: "تم تأكيد الدفع" },
  { key: "ready", label: "جاهز للاستلام" },
  { key: "delivered", label: "تم التسليم" },
];

export default function OrderTracker({ order }) {
  if (!order) return null;
  if (order.status === "cancelled") {
    return (
      <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[11px] font-bold text-rose-400">
        الطلب ملغي — تواصل مع الإدارة لو محتاج مساعدة
      </div>
    );
  }
  const index = Math.max(0, FLOW.findIndex((step) => step.key === order.status));
  const percent = Math.round(((index + 1) / FLOW.length) * 100);

  return (
    <div className="rounded-2xl border border-border bg-background/50 p-4">
      <div className="mb-2 flex items-center justify-between text-[11px] font-bold">
        <span className="inline-flex items-center gap-1.5">
          {index === FLOW.length - 1 ? <PackageCheck className="h-4 w-4 text-emerald-400" /> : <Truck className="h-4 w-4 text-primary" />}
          {FLOW[index].label}
        </span>
        <span className="text-accent" dir="ltr">{percent}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-gradient-to-l from-primary via-accent to-emerald-400 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
        {FLOW.map((step, i) => (
          <span key={step.key} className={i <= index ? "font-bold text-foreground" : ""}>{step.label}</span>
        ))}
      </div>
    </div>
  );
}