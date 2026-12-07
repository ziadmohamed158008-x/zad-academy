import { useEffect, useState } from "react";
import { Loader2, MessageCircle } from "lucide-react";
import { api } from "@/lib/session";
import { openWhatsApp } from "@/lib/whatsapp";

// إبلاغ أولياء أمور الطلاب على واتساب برسالة جاهزة لكل طالب
export default function NotifyWhatsApp({ message, grade = "", group = "" }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api("zadStaff", "notify.recipients", { grade, group })
      .then((res) => setItems(res.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [grade, group]);

  const withPhone = items.filter((s) => s.phone);

  return (
    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4">
      <p className="inline-flex items-center gap-2 text-xs font-extrabold text-emerald-400">
        <MessageCircle className="h-4 w-4" /> إبلاغ أولياء الأمور على واتساب
      </p>
      {loading ? (
        <div className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> جارٍ تحميل الأرقام…
        </div>
      ) : withPhone.length === 0 ? (
        <p className="mt-2 text-[11px] text-muted-foreground">لا توجد أرقام أولياء أمور مسجلة لهذه المجموعة.</p>
      ) : (
        <>
          <p className="mt-1 text-[11px] text-muted-foreground">{withPhone.length} طالب متاح للإبلاغ — دوس واتساب جنب اسم الطالب.</p>
          <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto">
            {withPhone.map((s) => (
              <button
                key={s.id}
                onClick={() => openWhatsApp(s.phone, message)}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-[11px] font-bold transition hover:border-emerald-500/50"
              >
                <span className="truncate">{s.full_name}</span>
                <span className="inline-flex shrink-0 items-center gap-1 text-emerald-400">
                  <MessageCircle className="h-3.5 w-3.5" /> واتساب
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}