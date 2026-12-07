import { Image } from "@/components/ui/image";
import { money } from "@/lib/format";
import { statusLabel } from "@/lib/constants";

const STATS = [
  { key: "wallet_piastres", label: "رصيد المحفظة", money: true, tone: "text-emerald-400" },
  { key: "points", label: "النقاط", tone: "text-amber-400" },
  { key: "xp", label: "XP", tone: "text-sky-400" },
  { key: "streak_days", label: "أيام متواصلة", tone: "text-orange-400" },
  { key: "courses", label: "كورسات", tone: "text-primary" },
  { key: "lessons_done", label: "دروس مكتملة", tone: "text-emerald-400" },
  { key: "exams", label: "امتحانات", tone: "text-primary" },
  { key: "exam_avg", label: "متوسط الامتحانات", suffix: "%", tone: "text-amber-400" },
  { key: "attendance_present", label: "حضور", tone: "text-emerald-400" },
  { key: "attendance_absent", label: "غياب", tone: "text-destructive" },
  { key: "homework", label: "واجبات", tone: "text-primary" },
  { key: "rewards", label: "هدايا", tone: "text-pink-400" },
  { key: "orders", label: "طلبات", tone: "text-primary" },
  { key: "unread_notifications", label: "إشعارات غير مقروءة", tone: "text-amber-400" },
  { key: "integrity", label: "ملاحظات نزاهة", tone: "text-destructive" },
];

export default function StudentFileHeader({ student, summary }) {
  const info = [
    ["الكود", student.code],
    ["الصف", student.grade],
    ["المسار", student.track === "baccalaureate" ? `بكالوريا ${student.bac_track || ""}` : "عام"],
    ["المجموعة", student.group || "—"],
    ["نظام الدراسة", student.study_mode === "center" ? "سنتر" : "أونلاين"],
    ["الحالة", statusLabel(student.status)],
    ["ولي الأمر", student.parent_name || "—"],
    ["تليفون ولي الأمر", student.guardian_phone || "—"],
    ["تليفون الطالب", student.contact_phone || "—"],
    ["البريد", student.contact_email || "—"],
    ["الجنس", student.gender === "female" ? "بنت" : "ولد"],
    ["تاريخ التسجيل", student.enrollment_date || "—"],
    ["آخر دخول", student.last_login ? String(student.last_login).slice(0, 16).replace("T", " ") : "—"],
    ["وقت المشاهدة", `${Math.round(Number(student.time_spent_seconds || 0) / 60)} دقيقة`],
  ];

  return (
    <div className="rounded-3xl border border-border bg-card/60 p-5">
      <div className="flex flex-wrap items-center gap-4">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-border bg-muted">
          {student.photo_url ? (
            <Image src={student.photo_url} alt={student.full_name} className="h-full w-full object-cover" fittingType="fill" />
          ) : (
            <div className="grid h-full w-full place-items-center font-heading text-2xl font-extrabold text-muted-foreground">
              {(student.full_name || "?").slice(0, 1)}
            </div>
          )}
        </div>
        <div className="min-w-0">
          <h2 className="font-heading text-xl font-extrabold">{student.full_name}</h2>
          <p className="mt-0.5 font-mono text-xs text-primary" dir="ltr">{student.code}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {student.grade} • {student.group || "بدون مجموعة"} • {statusLabel(student.status)}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {STATS.map((s) => (
          <div key={s.key} className="rounded-xl border border-border bg-background/60 px-3 py-2">
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
            <p className={`mt-0.5 font-heading text-base font-extrabold ${s.tone}`}>
              {s.money ? money(summary?.[s.key] || 0) : `${summary?.[s.key] ?? 0}${s.suffix || ""}`}
            </p>
          </div>
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 rounded-2xl border border-border bg-background/40 p-3 text-[11px] sm:grid-cols-3 lg:grid-cols-4">
        {info.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-2 border-b border-border/40 pb-1">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="truncate font-semibold">{value || "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}