import { useState } from "react";
import { Loader2, Lightbulb, Send } from "lucide-react";
import { api } from "@/lib/session";
import notify from "@/lib/toast";

// كتاب المقترحات: الطالب يكتب اقتراحه للإدارة
export default function SuggestionBook({ targetType = "platform", targetId = "", targetTitle = "" }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    if (!text.trim()) {
      notify.warning("اكتب اقتراحك الأول", "لو سمحت اكتب فكرة أو ملاحظة.");
      return;
    }
    setBusy(true);
    try {
      await api("zadPortal", "feedback_save", {
        kind: "suggestion",
        target_type: targetType,
        target_id: targetId,
        target_title: targetTitle,
        comment: text,
      });
      setText("");
      setSent(true);
      notify.success("وصل اقتراحك للإدارة 💡", "شكرًا — بنقرا كل الاقتراحات.");
    } catch (err) {
      notify.error("مش قادر أبعت الاقتراح", err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <p className="inline-flex items-center gap-2 font-heading text-sm font-extrabold">
        <Lightbulb className="h-4 w-4 text-amber-400" /> كتاب المقترحات
      </p>
      <p className="mt-1 text-[11px] text-muted-foreground">في حاجة نفسك فيها أو فكرة تطور بيها المنصة؟ اكتبها هنا.</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="اقتراحي…"
        className="mt-2.5 w-full resize-none rounded-xl border border-border bg-background/70 px-3 py-2.5 text-xs"
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[10px] text-muted-foreground">{sent ? "تم الإرسال ✅ تقدر تبعت غيره" : "اقتراحك يوصل للإدارة مباشرة"}</span>
        <button
          onClick={submit}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} إرسال
        </button>
      </div>
    </div>
  );
}