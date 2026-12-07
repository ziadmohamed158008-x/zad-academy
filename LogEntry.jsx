import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { fmtDateTime } from "@/lib/format";
import { logLabel, parseMeta } from "@/lib/activityLabels";

const TARGETS = {
  Student: "طالب",
  StaffAccount: "حساب إدارة",
  Lesson: "درس",
  Course: "كورس",
  Exam: "امتحان",
  ExamAttempt: "محاولة امتحان",
  HomeworkSubmission: "واجب",
  Attendance: "حضور",
  Wallet: "محفظة",
  CenterExam: "امتحان سنتر",
  CenterExamResult: "درجة سنتر",
  LiveSession: "حصة ZAD LIVE",
  OnlineLesson: "درس أونلاين",
  CurriculumTopic: "منهج",
  Reward: "مكافأة",
  RewardRedemption: "طلب استبدال",
  AvatarItem: "عنصر شخصية",
  StoreOrder: "طلب متجر",
  RechargeCode: "كود شحن",
  Announcement: "إعلان",
  Settings: "إعدادات",
  CenterGroup: "مجموعة",
  User: "مستخدم",
};

export default function LogEntry({ entry, tone = "blue" }) {
  const [open, setOpen] = useState(false);
  const meta = parseMeta(entry);
  const imp = entry.action || "";

  const isNegative = /failed|rejected|deleted|suspended|disabled|undone/.test(imp);
  const isPositive = /unlocked|done|completed|approved|delivered|fulfilled|paid|earned|activated|login/.test(imp);

  const dotClass = isNegative
    ? "bg-rose-500"
    : isPositive
      ? "bg-emerald-500"
      : tone === "violet"
        ? "bg-violet-500"
        : "bg-primary";

  return (
    <div className="rounded-xl border border-border bg-card/60">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-start justify-between gap-3 px-3.5 py-2.5 text-right">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotClass}`} />
          <div className="min-w-0">
            <p className="text-xs font-bold">
              {entry.actor_name || "—"}
              <span className="mx-1 font-normal text-muted-foreground">/</span>
              <span className={isNegative ? "text-rose-400" : isPositive ? "text-emerald-400" : "text-primary"}>{logLabel(entry.action)}</span>
            </p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              {TARGETS[entry.target_type] || entry.target_type || "—"}
              {meta.length > 0 && !open ? ` · ${meta.slice(0, 2).map((m) => `${m.label}: ${m.value}`).join(" • ")}` : ""}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="text-[10px] text-muted-foreground" dir="ltr">{fmtDateTime(entry.created_date)}</span>
          {open ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
        </div>
      </button>

      {open && (
        <div className="border-t border-border px-3.5 py-2.5">
          <dl className="grid gap-1.5 sm:grid-cols-2">
            <div className="text-[11px]">
              <dt className="text-muted-foreground">الحدث</dt>
              <dd className="font-mono text-[10px]" dir="ltr">{entry.action || "—"}</dd>
            </div>
            <div className="text-[11px]">
              <dt className="text-muted-foreground">نوع الهدف</dt>
              <dd className="font-bold">{TARGETS[entry.target_type] || entry.target_type || "—"}</dd>
            </div>
            <div className="text-[11px]">
              <dt className="text-muted-foreground">معرّف الهدف</dt>
              <dd className="truncate font-mono text-[10px]" dir="ltr">{entry.target_id || "—"}</dd>
            </div>
            <div className="text-[11px]">
              <dt className="text-muted-foreground">الوقت بالتفصيل</dt>
              <dd className="font-mono text-[10px]" dir="ltr">{entry.created_date ? new Date(entry.created_date).toLocaleString("ar-EG") : "—"}</dd>
            </div>
            {meta.map((m) => (
              <div key={m.key} className="text-[11px]">
                <dt className="text-muted-foreground">{m.label}</dt>
                <dd className="font-semibold">{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}