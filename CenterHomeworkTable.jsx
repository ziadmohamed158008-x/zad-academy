import { useState } from "react";
import { Loader2, Trash2, CheckCircle2, XCircle, MessageCircle } from "lucide-react";
import { api } from "@/lib/session";
import { fmtDate } from "@/lib/format";
import { openWhatsApp, centerHomeworkMessage } from "@/lib/whatsapp";

export default function CenterHomeworkTable({ homework, records, onChanged }) {
  const [busy, setBusy] = useState("");

  const remove = async (record) => {
    if (!window.confirm(`حذف تسجيل ${record.student_name}؟`)) return;
    setBusy(record.id);
    try {
      await api("zadStaff", "chw.unmark", { id: record.id });
      onChanged?.();
    } finally {
      setBusy("");
    }
  };

  const send = (record) => {
    openWhatsApp(
      record.guardian_phone,
      centerHomeworkMessage({
        student: record.student_name,
        homework: homework.title,
        date: fmtDate(homework.session_date),
        solved: record.solved,
      }),
    );
  };

  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-heading text-sm font-bold">المسجلين في الواجب</p>
        <p className="text-[11px] font-bold text-muted-foreground">
          {records.length} طالب • {records.filter((r) => r.solved).length} حلوا • {records.filter((r) => !r.solved).length} لم يحلوا
        </p>
      </div>

      {records.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs text-muted-foreground">
          لسه محدش اتسجل في الواجب ده
        </p>
      ) : (
        <div className="space-y-2">
          {records.map((r) => (
            <div key={r.id} className="flex items-center gap-2 rounded-2xl border border-border bg-card/50 p-3">
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                  r.solved ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"
                }`}
              >
                {r.solved ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-sm font-bold">{r.student_name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {r.student_code}
                  {r.group ? ` • ${r.group}` : ""}
                  {r.guardian_phone ? ` • ${r.guardian_phone}` : " • لا يوجد رقم ولي أمر"}
                </p>
                {r.note && <p className="mt-0.5 text-[11px] text-muted-foreground">{r.note}</p>}
              </div>

              <button
                onClick={() => send(r)}
                disabled={!r.guardian_phone}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-2 text-[11px] font-bold text-emerald-400 disabled:opacity-40"
                title="إرسال رسالة واتساب لولي الأمر"
              >
                <MessageCircle className="h-3.5 w-3.5" /> واتساب
              </button>

              <button
                onClick={() => remove(r)}
                disabled={busy === r.id}
                className="shrink-0 rounded-xl border border-border p-2 text-destructive"
                title="حذف التسجيل"
              >
                {busy === r.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}