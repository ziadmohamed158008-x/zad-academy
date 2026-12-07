import { Receipt, MessageCircle } from "lucide-react";
import { SUPPORT_PHONE } from "@/components/WhatsAppFab";
import { openWhatsApp } from "@/lib/whatsapp";
import { money, fmtDateTime } from "@/lib/format";

const STATUS_LABEL = {
  awaiting_code: "بانتظار كود الشراء",
  confirmed: "تم تأكيد الدفع",
  ready: "جاهز للاستلام",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

const METHOD_LABEL = { cash: "نقدي بالسنتر", wallet: "محفظة الطالب", transfer: "تحويل / فودافون كاش" };

export function invoiceText(order) {
  return [
    "🧾 فاتورة ZAD STORE",
    `رقم الطلب: #${String(order.id || "").slice(-6).toUpperCase()}`,
    `الكتاب: ${order.book_title}`,
    `النوع: ${order.type === "reserve" ? "حجز" : "شراء"}`,
    `الاسم: ${order.full_name || order.student_name}`,
    `كود الطالب: ${order.student_code}`,
    `المبلغ: ${Number(order.price_piastres || 0) / 100} جنيه`,
    `طريقة الدفع: ${METHOD_LABEL[order.payment_method] || order.payment_method}`,
    `كود الشراء: ${order.code || "—"}`,
    `الحالة: ${STATUS_LABEL[order.status] || order.status}`,
  ].join("\n");
}

export default function StoreInvoice({ order }) {
  if (!order) return null;
  return (
    <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-accent/10 p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="inline-flex items-center gap-2 font-heading text-base font-bold">
          <Receipt className="h-4 w-4 text-primary" /> فاتورة الطلب
        </p>
        <span className="rounded-full bg-primary/15 px-2.5 py-1 font-mono text-[10px] font-bold text-primary" dir="ltr">
          #{String(order.id || "").slice(-6).toUpperCase()}
        </span>
      </div>

      <div className="space-y-1.5 text-[11px]">
        <Row label="الكتاب" value={order.book_title} />
        <Row label="النوع" value={order.type === "reserve" ? "حجز" : "شراء"} />
        <Row label="الاسم" value={order.full_name || order.student_name} />
        <Row label="كود الطالب" value={order.student_code} mono />
        <Row label="كود الشراء" value={order.code || "—"} mono />
        <Row label="طريقة الدفع" value={METHOD_LABEL[order.payment_method] || order.payment_method} />
        <Row label="الحالة" value={STATUS_LABEL[order.status] || order.status} />
        <Row label="التاريخ" value={fmtDateTime(order.confirmed_at || order.created_date)} />
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
        <span className="text-[11px] font-bold text-muted-foreground">الإجمالي</span>
        <span className="font-heading text-lg font-extrabold text-accent">{money(order.price_piastres)}</span>
      </div>

      <button
        onClick={() => openWhatsApp(SUPPORT_PHONE, invoiceText(order))}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-2.5 text-[11px] font-bold text-emerald-400"
      >
        <MessageCircle className="h-4 w-4" /> إرسال الفاتورة على واتساب المنصة
      </button>
    </div>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-bold ${mono ? "font-mono" : ""}`} dir={mono ? "ltr" : undefined}>{value}</span>
    </div>
  );
}