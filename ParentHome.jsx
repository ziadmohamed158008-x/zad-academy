import { useEffect, useState } from "react";
import { Loader2, MessageCircle, Users } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ParentSummary from "@/components/parent/ParentSummary";
import ParentAlerts from "@/components/parent/ParentAlerts";
import ParentReportCards from "@/components/parent/ParentReportCards";
import ParentHomeworkList from "@/components/parent/ParentHomeworkList";
import ParentExamList from "@/components/parent/ParentExamList";
import ParentAttendance from "@/components/parent/ParentAttendance";
import ParentWallet from "@/components/parent/ParentWallet";
import ParentActivity from "@/components/parent/ParentActivity";
import ParentDailyReport from "@/components/parent/ParentDailyReport";
import ParentContactRequest from "@/components/parent/ParentContactRequest";
import { SUPPORT_PHONE } from "@/components/WhatsAppFab";
import { api } from "@/lib/session";
import { waLink } from "@/lib/whatsapp";

const TABS = [
  { value: "overview", label: "نظرة عامة" },
  { value: "daily", label: "تقرير يومي وأسبوعي" },
  { value: "reports", label: "التقارير" },
  { value: "grades", label: "الدرجات" },
  { value: "homework", label: "الواجبات" },
  { value: "attendance", label: "الحضور" },
  { value: "wallet", label: "المدفوعات" },
];

export default function ParentHome() {
  const [data, setData] = useState(null);
  const [report, setReport] = useState(null);
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState("overview");
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "parent_overview")
      .then((res) => {
        setData(res);
        if (res.children.length) setSelected(res.children[0].id);
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setReport(null);
    api("zadPortal", "parent_report", { student_id: selected })
      .then(setReport)
      .catch((err) => setError(err.message));
  }, [selected]);

  if (error && !data) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const child = data.children.find((c) => c.id === selected);

  return (
    <div className="space-y-4">
      <PageHeader
        title={`أهلاً ${data.parent.full_name || "ولي الأمر"}`}
        description="متابعة درجات ابنك، مشاهدته، واجباته، حضوره، ومدفوعاته — عرض فقط بدون تعديل"
        action={
          <a
            href={waLink(SUPPORT_PHONE, "مرحبًا ZAD ACADEMY، ولي أمر بيسأل عن متابعة ابنه")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-400"
          >
            <MessageCircle className="h-4 w-4" /> تواصل مع الإدارة
          </a>
        }
      />

      {data.children.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
          <Users className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="font-heading text-base font-bold">لا يوجد طلاب مرتبطون بهذا الرقم</p>
          <p className="mt-1 text-xs text-muted-foreground">تواصل مع الإدارة للتأكد من تسجيل رقم هاتفك مع كود الطالب.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {data.children.map((c) => (
              <button
                key={c.id}
                onClick={() => { setSelected(c.id); setTab("overview"); }}
                className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${selected === c.id ? "border-primary bg-primary/10 text-primary" : "border-border bg-card/50"}`}
              >
                {c.full_name}
              </button>
            ))}
          </div>

          {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

          {report && <ParentAlerts alerts={report.alerts} />}

          <div className="flex flex-wrap gap-2">
            <ParentContactRequest studentId={selected} onError={setError} />
          </div>

          <div className="flex flex-wrap gap-2">
            {TABS.map((item) => (
              <button
                key={item.value}
                onClick={() => setTab(item.value)}
                className={`rounded-xl border px-3.5 py-2 text-[11px] font-bold ${tab === item.value ? "border-accent/50 bg-accent/10 text-accent" : "border-border bg-card/50 text-muted-foreground"}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {!report ? (
            <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
          ) : (
            <>
              {tab === "overview" && (
                <div className="grid gap-4 lg:grid-cols-2">
                  <ParentSummary report={report} />
                  {child && <ParentActivity log={child.log} />}
                </div>
              )}
              {tab === "daily" && <ParentDailyReport report={report} />}
              {tab === "reports" && <ParentReportCards report={report} />}
              {tab === "grades" && <ParentExamList items={report.exams} />}
              {tab === "homework" && <ParentHomeworkList items={report.homework} centerItems={report.center_homework} />}
              {tab === "attendance" && <ParentAttendance items={report.attendance} stats={report.attendance_stats} />}
              {tab === "wallet" && <ParentWallet wallet={report.wallet} />}
            </>
          )}
        </>
      )}

      {data.announcements.length > 0 && (
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="mb-3 text-sm font-bold">إعلانات الأكاديمية</p>
          <div className="space-y-2">
            {data.announcements.slice(0, 4).map((a) => (
              <div key={a.id} className="rounded-xl border border-border bg-background/50 p-3">
                <p className="text-xs font-bold">{a.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}