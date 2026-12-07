import { useEffect, useState } from "react";
import { Headphones, X } from "lucide-react";
import LiveChatWidget from "@/components/support/LiveChatWidget";

// زر عائم لشات الدعم المباشر — متاح لكل أدوار المنصة
export default function LiveChatFab({ offset = false }) {
  const [open, setOpen] = useState(false);

  // عدّاد الرسائل في الشريط العلوي بيفتح نفس المحادثة
  useEffect(() => {
    const openChat = () => setOpen(true);
    window.addEventListener("zad:open-chat", openChat);
    return () => window.removeEventListener("zad:open-chat", openChat);
  }, []);

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-start p-3 sm:p-5">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-full max-w-md">
            <div className="mb-2 flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                <Headphones className="h-3.5 w-3.5 text-primary" /> الدعم الفني
              </span>
              <button onClick={() => setOpen(false)} className="grid h-7 w-7 place-items-center rounded-lg border border-border" aria-label="إغلاق">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <LiveChatWidget heightClass="max-h-[46vh]" />
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen(true)}
        aria-label="كلّم الدعم الفني"
        className={`fixed ${offset ? "bottom-[142px]" : "bottom-[86px]"} left-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-[0_18px_40px_-16px_rgba(16,185,129,0.9)] transition hover:brightness-110`}
      >
        <Headphones className="h-5 w-5" />
      </button>
    </>
  );
}