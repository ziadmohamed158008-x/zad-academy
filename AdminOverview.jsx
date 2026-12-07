import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, BookOpen, Wallet, QrCode, Loader2, Trophy, ScrollText, ArrowLeft } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import { api, getSession } from "@/lib/session";
import { money, fmtDateTime } from "@/lib/format";

const actionLabels = {
  student_created: "إضافة طالب",
  student_updated: "تعديل طالب",
  student_disabled: "إيقاف طالب",
  student_active: "تنشيط طالب",
  course_purchased: "شراء كورس",
  code_redeemed: "شحن بكود",
  codes_generated: "توليد أكواد",
  wallet_adjusted: "تعديل محفظة",
  attendance_marked: "تسجيل حضور",
  exam_submitted: "تسليم امتحان",
  attempt_graded: "رصد درجة",
  settings_updated: "تعديل الإعدادات",
};

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const session = getSession();

  useEffect(() => {
    api("zadStaff", "overview")
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div>
      <PageHeader
        title={`أهلاً ${session?.profile?.full_name || ""}`}
        description="ملخص مباشر من بيانات الأكاديمية"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="إجمالي الطلاب" value={data.totalStudents} hint={`${data.activeStudents} نشط • ${data.disabledStudents} موقوف`} />
        <StatCard icon={BookOpen} label="كورسات منشورة" value={data.publishedCourses} hint={`${data.enrollments} اشتراك`} tone="accent" />
        <StatCard icon={QrCode} label="حضور اليوم" value={data.attendanceToday} hint="سجلات السنتر" tone="success" />
        <StatCard icon={Wallet} label="إجمالي أرصدة المحافظ" value={money(data.totalBalance)} hint="مجموع أرصدة الطلاب" tone="warning" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="inline-flex items-center gap-2 font-heading text-base font-bold"><Trophy className="h-4 w-4 text-accent" /> آخر تسليمات الامتحانات</p>
            <Link to="/admin/exams" className="inline-flex items-center gap-1 text-[11px] font-bold text-primary">الكل <ArrowLeft className="h-3 w-3" /></Link>
          </div>
          {data.recentAttempts.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">لا توجد تسليمات بعد.</p>
          ) : (
            <div className="space-y-2">
              {data.recentAttempts.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold">{a.exam_title || "امتحان"}</span>
                  <span className="text-muted-foreground">{a.score}/{a.max_score} • {fmtDateTime(a.submitted_at || a.created_date)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="inline-flex items-center gap-2 font-heading text-base font-bold"><ScrollText className="h-4 w-4 text-primary" /> آخر العمليات الإدارية</p>
            <Link to="/admin/audit" className="inline-flex items-center gap-1 text-[11px] font-bold text-primary">الكل <ArrowLeft className="h-3 w-3" /></Link>
          </div>
          {data.recentLogs.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">لا توجد عمليات مسجلة.</p>
          ) : (
            <div className="space-y-2">
              {data.recentLogs.map((l) => (
                <div key={l.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold">{actionLabels[l.action] || l.action}</span>
                  <span className="truncate text-[10px] text-muted-foreground">{l.actor_name} • {fmtDateTime(l.created_date)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}