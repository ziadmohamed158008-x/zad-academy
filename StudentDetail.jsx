import { useEffect, useState } from "react";
import { Loader2, Wallet, CheckCircle2, XCircle, Printer, MonitorSmartphone, ShieldCheck } from "lucide-react";
import { api, getSession } from "@/lib/session";
import { money, fmtDateTime, fmtDate } from "@/lib/format";
import { statusLabel, modeLabel, trackLabel } from "@/lib/constants";
import { printStudentCard } from "./StudentCard";

export default function StudentDetail({ studentId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState("credit");
  const [reason, setReason] = useState("شحن رصيد");
  const [busy, setBusy] = useState(false);
  const [devices, setDevices] = useState([]);
  const isAdmin = getSession()?.role === "admin";

  const loadDevices = () =>
    api("zadStaff", "devices.list", { student_id: studentId })
      .then((res) => setDevices(res.items || []))
      .catch(() => setDevices([]));

  const activateStudent = async () => {
    if (!window.confirm("تفعيل الحساب ومسح كل الأجهزة المسجلة؟")) return;
    setBusy(true);
    setError("");
    try {
      await api("zadStaff", "devices.reset", { student_id: studentId });
      await Promise.all([loadDevices(), load()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const load = async () => {
    try {
      const res = await api("zadStaff", "students.detail", { id: studentId });
      setData(res);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => { load(); loadDevices(); }, [studentId]);

  const adjust = async () => {
    setBusy(true);
    setError("");
    try {
      await api("zadStaff", "wallet.adjust", {
        student_id: studentId,
        direction,
        amount_piastres: Math.round(Number(amount || 0) * 100),
        reason,
      });
      setAmount("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (error && !data) return <p className="text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  const { student, wallet, enrollments, attempts, attendance, progress } = data;
  const completed = progress.filter((p) => p.completed).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background/60 p-4">
        <div>
          <p className="font-heading text-base font-extrabold">{student.full_name}</p>
          <p className="mt-0.5 font-mono text-xs text-primary" dir="ltr">{student.code}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {student.grade} • {trackLabel(student.track)} • {modeLabel(student.study_mode)} • {student.group || "—"} • {statusLabel(student.status)}
          </p>
        </div>
        <button onClick={() => printStudentCard(student)} className="inline-flex items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-bold">
          <Printer className="h-4 w-4" /> طباعة الكارت
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card/60 p-4">
          <p className="text-[11px] text-muted-foreground">رصيد المحفظة</p>
          <p className="mt-1 font-heading text-xl font-extrabold text-accent">{money(wallet.balance_piastres)}</p>
        </div>
        <div className="rounded-xl border border-border bg-card/60 p-4">
          <p className="text-[11px] text-muted-foreground">دروس مكتملة</p>
          <p className="mt-1 font-heading text-xl font-extrabold">{completed}</p>
        </div>
        <div className="rounded-xl border border-border bg-card/60 p-4">
          <p className="text-[11px] text-muted-foreground">كورسات مشترك بها</p>
          <p className="mt-1 font-heading text-xl font-extrabold">{enrollments.length}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold">حالة الدروس — فتح وأكمل</p>
          <p className="text-[11px] text-muted-foreground">
            فتح {progress.length - completed} • أكمل {completed}
          </p>
        </div>
        {progress.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-[11px] text-muted-foreground">
            الطالب لسه مفتحش أي درس.
          </p>
        ) : (
          <div className="space-y-1.5">
            {progress
              .slice()
              .sort((a, b) => new Date(b.last_seen || b.updated_date || 0) - new Date(a.last_seen || a.updated_date || 0))
              .slice(0, 20)
              .map((row) => (
                <div key={row.id || row.lesson_id} className="rounded-xl border border-border bg-background/50 px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold">{row.lesson_title || "درس"}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        row.completed ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"
                      }`}
                    >
                      {row.completed ? "أكمله ✅" : "فتحه فقط 👀"}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${row.completed ? "bg-emerald-500" : "bg-amber-500"}`}
                      style={{ width: `${row.percent || 0}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {row.percent || 0}% مشاهدة
                    {row.last_seen ? ` • آخر مشاهدة ${String(row.last_seen).slice(0, 16).replace("T", " ")}` : ""}
                  </p>
                </div>
              ))}
          </div>
        )}
      </div>

      {isAdmin && (
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><Wallet className="h-4 w-4 text-accent" /> تعديل المحفظة</p>
          <div className="grid gap-2 sm:grid-cols-4">
            <select value={direction} onChange={(e) => setDirection(e.target.value)} className="rounded-xl border border-border bg-background/70 px-3 py-2 text-xs">
              <option value="credit">إضافة رصيد</option>
              <option value="debit">خصم رصيد</option>
            </select>
            <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min="1" placeholder="المبلغ بالجنيه" className="rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="السبب" className="rounded-xl border border-border bg-background/70 px-3 py-2 text-xs" />
            <button onClick={adjust} disabled={busy || !amount} className="rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground disabled:opacity-50">
              {busy ? "جارٍ التنفيذ" : "تنفيذ"}
            </button>
          </div>
        </div>
      )}

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-sm font-bold">
            <MonitorSmartphone className="h-4 w-4 text-primary" />
            أجهزة الدخول ({devices.filter((d) => d.status === "active").length}/3)
          </p>
          {isAdmin && (
            <button onClick={activateStudent} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3 py-1.5 text-[11px] font-bold text-primary disabled:opacity-50">
              <ShieldCheck className="h-3.5 w-3.5" /> تفعيل الحساب ومسح الأجهزة
            </button>
          )}
        </div>
        {devices.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">لم يسجل الدخول من أي جهاز بعد.</p>
        ) : (
          <div className="space-y-2">
            {devices.map((d) => (
              <div key={d.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs">
                <span className="font-semibold">{d.label || "جهاز"}</span>
                <span className="flex items-center gap-2 text-muted-foreground">
                  {d.last_seen ? fmtDateTime(d.last_seen) : "—"}
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${d.status === "active" ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"}`}>
                    {d.status === "active" ? "مفعّل" : "جهاز رابع — محاولة"}
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="mb-2 text-sm font-bold">الكورسات</p>
        {enrollments.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">لا يوجد اشتراك في كورسات.</p>
        ) : (
          <div className="space-y-2">
            {enrollments.map((e) => (
              <div key={e.id} className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs">
                <span className="font-semibold">{e.course_title}</span>
                <span className="text-muted-foreground">{money(e.price_piastres)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="mb-2 text-sm font-bold">آخر نتائج الامتحانات</p>
        {attempts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">لم يقدّم أي امتحان بعد.</p>
        ) : (
          <div className="space-y-2">
            {attempts.slice(0, 6).map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs">
                <span className="font-semibold">{a.exam_title || "امتحان"}</span>
                <span className="flex items-center gap-2">
                  <span className="text-muted-foreground" dir="ltr">{a.score} / {a.max_score}</span>
                  {a.needs_grading ? <XCircle className="h-3.5 w-3.5 text-amber-400" /> : <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="mb-2 text-sm font-bold">الحضور</p>
        {attendance.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">لا يوجد سجل حضور.</p>
        ) : (
          <div className="space-y-2">
            {attendance.slice(0, 6).map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs">
                <span>{fmtDate(a.session_date)} — {a.session_label}</span>
                <span className="text-muted-foreground">{a.status === "present" ? "حاضر" : a.status === "late" ? "متأخر" : "غائب"} • {money(a.amount_piastres)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
      <p className="text-[10px] text-muted-foreground">آخر دخول: {student.last_login ? fmtDateTime(student.last_login) : "لم يسجل الدخول بعد"}</p>
    </div>
  );
}