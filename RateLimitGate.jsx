import { useEffect, useState } from "react";
import { Clock, RefreshCw, TimerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePlatform } from "@/lib/platform";

/**
 * رسالة الحد الأقصى للقراءة: بتظهر بشكل ودّي مع عدّاد وزرار تحديث الصفحة.
 * النص والثواني وفتح/قفل الرسالة كلهم من مركز التحكم في النظام.
 */
export default function RateLimitGate() {
  const { config } = usePlatform();
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState(30);

  useEffect(() => {
    const handler = () => {
      if (config?.rate_limit_enabled === false) return;
      setLeft(Math.max(5, Number(config?.rate_limit_seconds || 30)));
      setOpen(true);
    };
    window.addEventListener("zad:rate-limit", handler);
    return () => window.removeEventListener("zad:rate-limit", handler);
  }, [config]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = setInterval(() => setLeft((value) => (value > 0 ? value - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [open]);

  if (!open) return null;

  const title = config?.rate_limit_title || "استنى ٣٠ ثانية يا بطل";
  const message = config?.rate_limit_message
    || "المنصة مشغولة شوية من كتر الاستخدام. استنى ثواني بسيطة واضغط زرار التحديث وهترجع تكمل عادي.";

  return (
    <div dir="rtl" className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 text-center shadow-2xl page-enter">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-500/15 text-amber-400">
          <TimerOff className="h-8 w-8" />
        </div>
        <h2 className="mt-4 font-heading text-xl font-extrabold">{title}</h2>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">{message}</p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-4 py-2">
          <Clock className="h-4 w-4 text-primary" />
          <span className="text-sm font-bold">
            {left > 0 ? `فاضل ${left} ثانية` : "تقدر تحدّث دلوقتي"}
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button className="flex-1" onClick={() => window.location.reload()}>
            <RefreshCw className="ml-2 h-4 w-4" />
            تحديث الصفحة
          </Button>
          <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>
            هستنى شوية
          </Button>
        </div>
      </div>
    </div>
  );
}