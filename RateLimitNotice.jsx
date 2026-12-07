import { useEffect, useState } from "react";
import { Clock, RefreshCw, TimerOff } from "lucide-react";

/**
 * رسالة الحد الأقصى للقراءة بشكل ودّي: عدّاد ٣٠ ثانية + تحديث تلقائي للصفحة.
 * مفيش أي رسالة خطأ إنجليزي خام بتظهر للمستخدم.
 */
export default function RateLimitNotice({ seconds = 30 }) {
  const [left, setLeft] = useState(Math.max(5, Number(seconds) || 30));

  useEffect(() => {
    const timer = setInterval(() => setLeft((value) => (value > 0 ? value - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (left === 0) window.location.reload();
  }, [left]);

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-amber-500/40 bg-amber-500/5 p-6 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-500/15 text-amber-400">
        <TimerOff className="h-7 w-7" />
      </div>
      <p className="mt-3 font-heading text-lg font-extrabold">استنى ٣٠ ثانية يا بطل</p>
      <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
        المنصة مشغولة شوية من كتر الاستخدام. هنحدّث الصفحة لوحدها أول ما العدّاد يخلص.
      </p>

      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-4 py-2">
        <Clock className="h-4 w-4 text-primary" />
        <span className="text-sm font-bold">{left > 0 ? `فاضل ${left} ثانية` : "بنجهّز الصفحة…"}</span>
      </div>

      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground"
      >
        <RefreshCw className="h-4 w-4" />
        تحديث الصفحة دلوقتي
      </button>
    </div>
  );
}