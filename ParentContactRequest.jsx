import { useState } from "react";
import { Loader2, MessageSquarePlus } from "lucide-react";
import Modal from "@/components/Modal";
import { api } from "@/lib/session";

export default function ParentContactRequest({ studentId, onError }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");

  const send = async () => {
    setBusy(true);
    setDone("");
    try {
      await api("zadPortal", "parent_contact", { student_id: studentId, message });
      setDone("تم إرسال طلبك للمستر — هيتواصل معاك في أقرب وقت");
      setMessage("");
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-4 py-2.5 text-xs font-bold text-primary"
      >
        <MessageSquarePlus className="h-4 w-4" /> طلب التواصل مع المدرس
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="طلب التواصل مع المدرس"
        description="اكتب استفسارك والمستر هيتواصل معاك على رقمك المسجل"
        footer={
          <>
            <button onClick={() => setOpen(false)} className="rounded-xl border border-border px-4 py-2 text-xs font-bold text-muted-foreground">إغلاق</button>
            <button
              onClick={send}
              disabled={busy || message.trim().length < 5}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60"
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} إرسال الطلب
            </button>
          </>
        }
      >
        <textarea
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="مثال: عايز أعرف مستوى ابني في الجرامر وازاي أتابعه في البيت"
          className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-xs leading-relaxed"
        />
        {done && <p className="mt-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] font-bold text-emerald-400">{done}</p>}
      </Modal>
    </>
  );
}