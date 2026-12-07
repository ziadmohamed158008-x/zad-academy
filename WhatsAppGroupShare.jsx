import { useEffect, useState } from "react";
import { Copy, ExternalLink, Loader2, MessageCircle, X } from "lucide-react";
import { api } from "@/lib/session";
import notify from "@/lib/toast";
import { buildAttendanceGroupMessage } from "@/lib/groupMessage";

/**
 * إرسال كشف الحضور والغياب في جروب واتساب المجموعة:
 * يختار المجموعة، يجهّز الرسالة، وينسخها ويفتح جروب الواتساب.
 */
export default function WhatsAppGroupShare({ groups = [], sessionDate, sessionLabel, defaultGroupId = "" }) {
  const [open, setOpen] = useState(false);
  const [groupId, setGroupId] = useState("");
  const [students, setStudents] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) setGroupId(defaultGroupId || groups[0]?.id || "");
  }, [open]);

  useEffect(() => {
    if (!open || !groupId) {
      setStudents(null);
      return;
    }
    setLoading(true);
    setError("");
    api("zadStaff", "attendance.group_students", { group_id: groupId, session_date: sessionDate, session_label: sessionLabel })
      .then((res) => setStudents(res.items || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [open, groupId, sessionDate, sessionLabel]);

  const group = groups.find((g) => g.id === groupId);
  const message = buildAttendanceGroupMessage({
    groupName: group?.name || "مجموعة",
    grade: group?.grade || "",
    date: sessionDate,
    sessionLabel,
    students: students || [],
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      notify.success("تم نسخ الكشف", "الصقه في جروب الواتساب");
      return true;
    } catch {
      notify.warning("النسخ التلقائي مش متاح", "حدّد النص من الصندوق وانسخه يدويًا");
      return false;
    }
  };

  const openGroup = async () => {
    await copy();
    const link = group?.whatsapp_link || `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(link, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] font-bold text-emerald-400"
      >
        <MessageCircle className="h-3.5 w-3.5" /> إرسال لمجموعة واتساب
      </button>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-3" dir="rtl">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="inline-flex items-center gap-2 font-heading text-sm font-bold">
                <MessageCircle className="h-4 w-4 text-emerald-400" /> إرسال الكشف لجروب واتساب
              </p>
              <button onClick={() => setOpen(false)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-muted-foreground">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-3 p-4">
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold">المجموعة</span>
                <select
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs"
                >
                  <option value="">اختار المجموعة</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}{g.grade ? ` — ${g.grade}` : ""}</option>
                  ))}
                </select>
              </label>

              {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] text-destructive">{error}</p>}
              {!group?.whatsapp_link && group && (
                <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[10px] font-semibold text-amber-400">
                  ضيف لينك جروب الواتساب للمجموعة من صفحة السنترات — الزرار هيفتح الجروب على طول.
                </p>
              )}

              <div className="rounded-xl border border-border bg-background/60 p-3">
                {loading ? (
                  <p className="grid place-items-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></p>
                ) : (
                  <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap text-[11px] leading-relaxed text-foreground" dir="rtl">{message}</pre>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button onClick={copy} disabled={!students} className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] font-bold disabled:opacity-50">
                  <Copy className="h-3.5 w-3.5" /> نسخ الرسالة
                </button>
                <button onClick={openGroup} disabled={!groupId} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-[11px] font-bold text-emerald-950 disabled:opacity-50">
                  <ExternalLink className="h-3.5 w-3.5" /> افتح الجروب وابعت
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}