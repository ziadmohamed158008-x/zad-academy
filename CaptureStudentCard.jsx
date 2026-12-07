import { useState } from "react";
import { Camera, Video, ChevronDown, ChevronUp, Trash2, Clock, MonitorSmartphone, ShieldAlert } from "lucide-react";
import { fmtDateTime } from "@/lib/format";

const PAGE_LABELS = {
  "/portal": "الرئيسية",
  "/portal/exams": "الامتحانات",
  "/portal/homework": "الواجبات",
  "/portal/courses": "الكورسات",
  "/portal/my-courses": "كورساتي",
  "/portal/play": "ZAD PLAY",
  "/portal/questions": "أسئلة المستر",
  "/portal/notes": "مذكرتي",
  "/portal/wallet": "المحفظة",
  "/portal/library": "مكتبة ZAD",
  "/portal/results": "درجاتي",
};

const pageLabel = (path) => {
  if (!path) return "—";
  const clean = String(path).split("?")[0];
  if (PAGE_LABELS[clean]) return PAGE_LABELS[clean];
  if (clean.startsWith("/portal/exam")) return "شاشة امتحان";
  if (clean.startsWith("/portal/play")) return "ZAD PLAY";
  if (clean.startsWith("/portal/lesson")) return "درس";
  return clean.replace("/portal/", "").replace("/admin/", "") || "المنصة";
};

export default function CaptureStudentCard({ student, canClear, onClear }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-heading text-sm font-extrabold">{student.full_name}</p>
          <p className="text-[10px] text-muted-foreground">
            {student.code || "بدون كود"} • {student.grade || "—"}{student.group ? ` • ${student.group}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {student.today > 0 && (
            <span className="rounded-full border border-destructive/40 bg-destructive/15 px-2 py-0.5 text-[10px] font-extrabold text-destructive">
              النهاردة {student.today}
            </span>
          )}
          <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-extrabold text-amber-400">
            {student.count} محاولة
          </span>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {(student.kind_list || []).map((kind) => (
          <span key={kind.code} className="inline-flex items-center gap-1 rounded-lg bg-muted/50 px-2 py-1 text-[10px] font-bold text-muted-foreground">
            {kind.code === "display_capture" || kind.code === "screen_record" ? <Video className="h-3 w-3" /> : <Camera className="h-3 w-3" />}
            {kind.label} ×{kind.count}
          </span>
        ))}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground">
        <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> آخر محاولة: {fmtDateTime(student.last_at)}</span>
        <span className="inline-flex items-center gap-1"><ShieldAlert className="h-3 w-3" /> كان بيصوّر: {student.last_context || pageLabel(student.last_page)}</span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-bold text-muted-foreground hover:text-foreground"
        >
          {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />} كل التفاصيل
        </button>
        {canClear && (
          <button
            type="button"
            onClick={() => onClear?.(student)}
            className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 px-2.5 py-1.5 text-[10px] font-bold text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-3 w-3" /> مسح سجله
          </button>
        )}
      </div>

      {open && (
        <div className="mt-2.5 space-y-2 rounded-xl border border-border bg-background/60 p-2.5">
          {(student.events || []).map((event) => (
            <div key={event.id} className="border-b border-border/60 pb-2 last:border-0 last:pb-0">
              <p className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                <span className="text-primary">{event.label}</span>
                <span className="text-[10px] font-normal text-muted-foreground">{fmtDateTime(event.at)}</span>
              </p>
              <p className="mt-0.5 text-[10px] font-bold text-foreground/80">
                كان بيصوّر: {event.context || pageLabel(event.page)}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">الصفحة: {pageLabel(event.page)}</p>
              {event.detail && (
                <p className="mt-0.5 flex items-start gap-1 break-all text-[10px] text-muted-foreground" dir="ltr">
                  <MonitorSmartphone className="mt-0.5 h-3 w-3 shrink-0" /> {event.detail}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}