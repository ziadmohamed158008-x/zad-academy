import { useState } from "react";
import { Loader2, Search, CheckCircle2, QrCode } from "lucide-react";
import QrScanner from "@/components/QrScanner";
import { api } from "@/lib/session";
import { money } from "@/lib/format";

const STATUS_LABEL = {
  awaiting_code: "لسه ما دفعش",
  confirmed: "مدفوع — جاهز للتسليم",
  ready: "جاهز للتسليم",
  delivered: "اتسلّم بالفعل",
  cancelled: "ملغي",
};

export default function StoreDelivery({ onError, reload }) {
  const [code, setCode] = useState("");
  const [student, setStudent] = useState("");
  const [orders, setOrders] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [looked, setLooked] = useState(false);

  const lookup = async (value) => {
    const target = String(value || code).trim().toUpperCase();
    if (!target) return;
    setBusy(true);
    setMessage("");
    try {
      const res = await api("zadStaff", "store.orders", { student_code: target });
      setOrders(res.items);
      setStudent(res.items[0]?.student_name || "");
      setLooked(true);
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBusy(false);
    }
  };

  const deliver = async (order) => {
    setBusy(true);
    try {
      await api("zadStaff", "store.deliver", { id: order.id, student_code: code });
      setMessage(`تم تسليم «${order.book_title}» لـ ${order.student_name}`);
      await lookup(code);
      await reload?.();
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <QrScanner
          title="تسليم الكتاب بالـ QR"
          primary
          actionLabel="تسليم بالـ QR"
          onDetect={(value) => { setCode(value); lookup(value); }}
        />
        <div className="flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ZAD-39474"
            dir="ltr"
            className="flex-1 rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-left font-mono text-sm"
          />
          <button onClick={() => lookup()} disabled={busy || !code} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} بحث
          </button>
        </div>
        {message && <p className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">{message}</p>}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        {!looked ? (
          <p className="inline-flex items-center gap-2 py-6 text-center text-[11px] text-muted-foreground"><QrCode className="h-4 w-4" /> امسح كارت الطالب أو اكتب كوده لعرض طلباته.</p>
        ) : orders.length === 0 ? (
          <p className="py-6 text-center text-[11px] text-muted-foreground">مفيش طلبات للطالب ده.</p>
        ) : (
          <div className="space-y-2">
            {student && <p className="text-[11px] font-bold">{student}</p>}
            {orders.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold">{o.book_title}</p>
                  <p className="text-[10px] text-muted-foreground">{STATUS_LABEL[o.status] || o.status} • {money(o.price_piastres)}</p>
                </div>
                {o.status === "delivered" ? (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">اتسلّم</span>
                ) : (
                  <button
                    onClick={() => deliver(o)}
                    disabled={busy || o.status === "awaiting_code" || o.status === "cancelled"}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-[10px] font-bold text-white disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-3 w-3" /> تم التسليم
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}