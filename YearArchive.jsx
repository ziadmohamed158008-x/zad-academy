import { useEffect, useState } from "react";
import { Loader2, Download, Trash2, Archive, AlertTriangle } from "lucide-react";
import { api } from "@/lib/session";
import { downloadFromFunction } from "@/lib/download";

const labels = {
  attendance: "حضور السنتر",
  wallet_transactions: "حركات المحفظة",
  lesson_progress: "تقدّم الدروس",
  exam_attempts: "محاولات الامتحانات",
  homework_submissions: "تسليم الواجبات",
  point_entries: "حركات النقاط",
  reward_redemptions: "استبدال المكافآت",
  student_questions: "أسئلة الطلاب",
  lesson_access: "دروس مفتوحة",
  center_exam_results: "درجات السنتر",
  notifications: "الإشعارات",
  ai_messages: "محادثات المساعد",
  grants: "منح إضافية",
  recharge_codes: "أكواد الشحن",
  audit_logs: "سجل التدقيق",
};

export default function YearArchive({ isAdmin, academicYear }) {
  const currentYear = String(new Date().getFullYear());
  const [year, setYear] = useState(academicYear || currentYear);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api("zadStaff", "year.stats", { year })
      .then((res) => setStats(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [year]);

  const total = stats ? Object.values(stats.counts || {}).reduce((sum, n) => sum + Number(n || 0), 0) : 0;

  const exportYear = async () => {
    setExporting(true);
    setError("");
    setMessage("");
    try {
      await downloadFromFunction("zadStaff", "year.export", { year }, `ZAD-backup-${year}.zip`);
      setMessage("تم تجهيز ملف الأرشيف وتنزيله على جهازك ✅");
    } catch (err) {
      setError(err.message);
    } finally {
      setExporting(false);
    }
  };

  const resetYear = async () => {
    if (confirmText !== year) {
      setError("اكتب السنة في خانة التأكيد الأول");
      return;
    }
    if (!window.confirm(`سيتم حذف كل بيانات نشاط سنة ${year} نهائيًا وبدء سنة ${Number(year) + 1}. متأكد؟`)) return;
    setResetting(true);
    setError("");
    setMessage("");
    try {
      const res = await api("zadStaff", "year.reset", { year, confirm: confirmText });
      const removed = Object.values(res.deleted || {}).reduce((sum, n) => sum + Number(n || 0), 0);
      setMessage(`تم حذف ${removed} سجل من سنة ${year} وبدء سنة ${res.academic_year} ✅`);
      setConfirmText("");
      const fresh = await api("zadStaff", "year.stats", { year: res.academic_year });
      setStats(fresh);
      setYear(res.academic_year);
    } catch (err) {
      setError(err.message);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="mt-4 rounded-2xl border border-border bg-card/60 p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold"><Archive className="h-4 w-4 text-primary" /> أرشيف السنة الدراسية</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            نزّل نسخة كاملة من بيانات السنة (ملفات CSV + نسخة JSON في ملف ZIP)، أو اقفل السنة وابدأ سنة جديدة.
          </p>
        </div>
        <label className="block">
          <span className="mb-1 block text-[11px] font-bold">السنة</span>
          <select value={year} onChange={(e) => setYear(e.target.value)} className="rounded-xl border border-border bg-background/70 px-3 py-2 text-xs">
            {[0, 1, 2, -1].map((offset) => {
              const value = String(Number(currentYear) + offset);
              return <option key={value} value={value}>{value}</option>;
            })}
          </select>
        </label>
      </div>

      {!isAdmin && <p className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] font-semibold text-amber-400">الأرشيف والتصدير من صلاحيات المدير فقط.</p>}
      {error && <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] font-semibold text-destructive">{error}</p>}
      {message && <p className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] font-semibold text-emerald-400">{message}</p>}

      <div className="mt-3 rounded-xl border border-border bg-background/50 p-3">
        {loading ? (
          <div className="grid place-items-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : (
          <>
            <p className="text-[11px] font-bold">إجمالي سجلات نشاط سنة {year}: {total.toLocaleString("ar-EG")}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.entries(stats?.counts || {}).filter(([, n]) => Number(n) > 0).map(([key, n]) => (
                <span key={key} className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                  {labels[key] || key}: {Number(n).toLocaleString("ar-EG")}
                </span>
              ))}
              {total === 0 && <span className="text-[10px] text-muted-foreground">لا توجد بيانات مسجلة في هذه السنة بعد.</span>}
            </div>
          </>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button onClick={exportYear} disabled={!isAdmin || exporting} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60">
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          تصدير بيانات {year}
        </button>
      </div>

      {isAdmin && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-rose-400"><AlertTriangle className="h-3.5 w-3.5" /> حذف بيانات السنة وبدء سنة جديدة</p>
          <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
            هيتم حذف نشاط سنة {year} فقط (حضور، محاولات، تقدّم، محفظة، نقاط، إشعارات، سجلات). الطلاب والكورسات والدرجات الأساسية بتفضل زي ما هي، وتبدأ السنة الجديدة ببيانات فاضية. نزّل نسخة احتياطية الأول.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value.trim())}
              placeholder={`اكتب ${year} للتأكيد`}
              dir="ltr"
              className="w-32 rounded-xl border border-border bg-background/70 px-3 py-2 text-center text-xs"
            />
            <button onClick={resetYear} disabled={resetting || confirmText !== year} className="inline-flex items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-400 disabled:opacity-50">
              {resetting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              حذف وبدء سنة {Number(year) + 1}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}