import { useState } from "react";
import { ScanLine, Loader2, CheckCircle2, AlertTriangle, Package, User, GraduationCap, Keyboard } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QrScanner from "@/components/QrScanner";
import { api } from "@/lib/session";
import { celebrate } from "@/lib/motion";

export default function AdminGiftScanner() {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);

  // قراءة الطلب بدون تسليم — التحقق من قاعدة البيانات مش من الـ QR
  const scan = async (code) => {
    const value = String(code || "").trim();
    if (!value) return;
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const res = await api("zadStaff", "giftsAdmin.scan", { code: value });
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const deliver = async () => {
    setBusy(true);
    setError("");
    try {
      await api("zadStaff", "giftsAdmin.deliver", { code: order.qr_value || order.order_no });
      setInfo(`تم تسليم «${order.reward_title}» لـ ${order.student_name} ✅`);
      setOrder(null);
      celebrate({ particles: 60 });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader title="ZAD DELIVERY SCANNER" description="امسح QR الطلب أو أدخل رقم الطلب لتسليم الهدية" sticker={null} />

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <QrScanner title="تشغيل الكاميرا" actionLabel="مسح QR" onDetect={scan} />
        </div>

        <div className="space-y-3">
          <form
            onSubmit={(e) => { e.preventDefault(); scan(manual); }}
            className="rounded-2xl border border-border bg-card/60 p-4"
          >
            <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold"><Keyboard className="h-4 w-4 text-primary" /> إدخال يدوي</p>
            <div className="flex gap-2">
              <input
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder="G-20261204-XXXX"
                className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-sm outline-none focus:border-primary"
                dir="ltr"
              />
              <button type="submit" className="press shrink-0 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground">بحث</button>
            </div>
          </form>

          {busy && <div className="grid place-items-center rounded-2xl border border-border bg-card/40 py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}

          {error && (
            <div className="reveal rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-center">
              <AlertTriangle className="mx-auto mb-1.5 h-6 w-6 text-destructive" />
              <p className="text-xs font-bold text-destructive">{error}</p>
            </div>
          )}

          {info && (
            <div className="reveal rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-center">
              <CheckCircle2 className="mx-auto mb-1.5 h-6 w-6 text-emerald-400" />
              <p className="text-xs font-bold text-emerald-300">{info}</p>
            </div>
          )}

          {order && (
            <div className="reveal rounded-2xl border border-border bg-card/60 p-4">
              <div className="flex items-center gap-2">
                {order.reward_image ? <img src={order.reward_image} alt="" className="h-14 w-14 rounded-xl object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-xl bg-muted text-2xl">🎁</span>}
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold">{order.reward_title}</p>
                  <p className="text-[10px] text-muted-foreground" dir="ltr">{order.order_no}</p>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-[11px]">
                <p className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-primary" /> {order.student_name}</p>
                <p className="text-muted-foreground" dir="ltr">{order.student_code}</p>
                <p className="inline-flex items-center gap-1.5 text-muted-foreground"><GraduationCap className="h-3.5 w-3.5" /> {order.student_grade || "—"}</p>
                <p className="inline-flex items-center gap-1.5 text-muted-foreground"><Package className="h-3.5 w-3.5" /> الحالة: {order.status === "ready" ? "جاهز للاستلام" : order.status === "delivered" ? "تم التسليم" : order.status}</p>
              </div>
              <button
                onClick={deliver}
                disabled={busy || order.status !== "ready"}
                className="press mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-white disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" /> تأكيد التسليم
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="rounded-xl border border-border bg-card/40 px-3 py-2 text-[10px] leading-5 text-muted-foreground">
        <ScanLine className="mr-1 inline h-3 w-3" /> كل عمليات المسح بتتسجل — ومش ممكن تسليم نفس الطلب مرتين، ولا تسليم طلب ملغي أو غير جاهز.
      </p>
    </div>
  );
}