import { fmtDate } from "@/lib/format";

const money0 = (piastres) => `${Math.round(Number(piastres || 0) / 100)} جنيه`;

function row(label, current, previous) {
  return `<tr><td>${label}</td><td class="num">${current}</td><td class="num muted">${previous}</td></tr>`;
}

export function buildWeeklyReportHtml(report) {
  const student = report.student || {};
  const current = report.weekly_compare?.current || {};
  const previous = report.weekly_compare?.previous || {};
  const attendance = (report.attendance || []).slice(0, 10);
  const homework = (report.homework || []).slice(0, 10);
  const exams = (report.exams || []).slice(0, 10);
  const payments = (report.wallet?.transactions || []).slice(0, 10);

  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8" />
<title>تقرير أسبوعي — ${student.full_name || ""}</title>
<style>
  *{box-sizing:border-box}
  body{font-family:'Tajawal','Segoe UI',Tahoma,sans-serif;margin:0;padding:28px;color:#0f172a;background:#fff}
  h1{font-size:22px;margin:0 0 4px}
  h2{font-size:15px;margin:22px 0 8px;padding-bottom:6px;border-bottom:2px solid #1d4ed8;color:#1d4ed8}
  .head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:3px solid #1d4ed8;padding-bottom:14px}
  .brand{font-weight:800;font-size:18px;color:#1d4ed8}
  .muted{color:#64748b}
  .meta{font-size:12px;line-height:1.9}
  table{width:100%;border-collapse:collapse;font-size:12px}
  th,td{padding:7px 8px;border-bottom:1px solid #e2e8f0;text-align:right}
  th{background:#f1f5f9;font-weight:700}
  td.num{font-weight:700;font-variant-numeric:tabular-nums}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:8px}
  .kpi{border:1px solid #e2e8f0;border-radius:10px;padding:10px;text-align:center}
  .kpi b{display:block;font-size:18px;color:#1d4ed8}
  .kpi span{font-size:11px;color:#64748b}
  .foot{margin-top:26px;border-top:1px solid #e2e8f0;padding-top:10px;font-size:11px;color:#64748b;display:flex;justify-content:space-between}
  @media print{body{padding:12px} h2{page-break-after:avoid}}
</style></head><body>
  <div class="head">
    <div>
      <div class="brand">ZAD ACADEMY</div>
      <h1>التقرير الأسبوعي للطالب</h1>
      <div class="meta">
        <div>الاسم: <b>${student.full_name || ""}</b> — كود: <b dir="ltr">${student.code || ""}</b></div>
        <div>الصف: ${student.grade || "—"} • المجموعة: ${student.group || "—"}</div>
        <div>تاريخ التقرير: ${fmtDate(new Date().toISOString())}</div>
      </div>
    </div>
    <div class="meta" style="text-align:left">
      <div>التقدم الكلي: <b>${report.summary?.percent || 0}%</b></div>
      <div>دروس مكتملة: <b>${report.summary?.completedLessons || 0} / ${report.summary?.totalLessons || 0}</b></div>
      <div>رصيد المحفظة: <b>${money0(report.summary?.balance_piastres)}</b></div>
    </div>
  </div>

  <h2>ملخص الأسبوع الحالي مقارنة بالأسبوع السابق</h2>
  <div class="grid">
    <div class="kpi"><b>${current.lessonsDone || 0}</b><span>دروس مكتملة</span></div>
    <div class="kpi"><b>${current.avgExam === null || current.avgExam === undefined ? "—" : `${current.avgExam}%`}</b><span>متوسط الامتحانات</span></div>
    <div class="kpi"><b>${current.present || 0} / ${(current.present || 0) + (current.absent || 0)}</b><span>الحضور</span></div>
    <div class="kpi"><b>${current.tasks || 0}</b><span>واجبات مسلّمة</span></div>
  </div>
  <table>
    <thead><tr><th>البند</th><th>هذا الأسبوع</th><th>الأسبوع السابق</th></tr></thead>
    <tbody>
      ${row("دروس مكتملة", current.lessonsDone || 0, previous.lessonsDone || 0)}
      ${row("متوسط الامتحانات", current.avgExam ?? "—", previous.avgExam ?? "—")}
      ${row("حصص حضرها", current.present || 0, previous.present || 0)}
      ${row("حصص غاب عنها", current.absent || 0, previous.absent || 0)}
      ${row("واجبات مسلّمة", current.tasks || 0, previous.tasks || 0)}
      ${row("دقائق مشاهدة", current.watchMinutes || 0, previous.watchMinutes || 0)}
      ${row("نقاط مكتسبة", current.xp || 0, previous.xp || 0)}
    </tbody>
  </table>

  <h2>الحضور (السنتر والأونلاين)</h2>
  <table><thead><tr><th>التاريخ</th><th>الحصة</th><th>الحالة</th></tr></thead><tbody>
    ${
      attendance.length
        ? attendance.map((a) => `<tr><td>${fmtDate(a.session_date)}</td><td>${a.session_label || a.session_title || "حصة"}</td><td>${a.status === "present" ? "حاضر" : a.status === "late" ? "متأخر" : "غائب"}</td></tr>`).join("")
        : '<tr><td colspan="3" class="muted">لا يوجد سجل حضور</td></tr>'
    }
  </tbody></table>

  <h2>الواجبات</h2>
  <table><thead><tr><th>الواجب</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>
    ${
      homework.length
        ? homework.map((h) => `<tr><td>${h.lesson_title}</td><td>${h.status === "reviewed" ? "تمت المراجعة" : "بانتظار التصحيح"}${h.score ? ` — ${h.score}` : ""}</td><td>${fmtDate(h.date)}</td></tr>`).join("")
        : '<tr><td colspan="3" class="muted">لا واجبات مسلّمة</td></tr>'
    }
  </tbody></table>

  <h2>نتائج الامتحانات</h2>
  <table><thead><tr><th>الامتحان</th><th>الدرجة</th><th>المصدر</th><th>التاريخ</th></tr></thead><tbody>
    ${
      exams.length
        ? exams.map((e) => `<tr><td>${e.exam_title}</td><td class="num">${e.score} / ${e.max_score}</td><td>${e.source === "center" ? "سنتر" : "أونلاين"}</td><td>${fmtDate(e.date)}</td></tr>`).join("")
        : '<tr><td colspan="4" class="muted">لا نتائج بعد</td></tr>'
    }
  </tbody></table>

  <h2>المدفوعات</h2>
  <table><thead><tr><th>البيان</th><th>المبلغ</th><th>التاريخ</th></tr></thead><tbody>
    ${
      payments.length
        ? payments.map((t) => `<tr><td>${t.reason || "حركة محفظة"}</td><td class="num">${t.direction === "credit" ? "+" : "-"}${money0(t.amount_piastres)}</td><td>${fmtDate(t.created_date)}</td></tr>`).join("")
        : '<tr><td colspan="3" class="muted">لا حركات مالية</td></tr>'
    }
  </tbody></table>

  <div class="foot"><span>ZAD ACADEMY — تقرير آلي لولي الأمر</span><span>للتواصل: +249 129 930 045</span></div>
</body></html>`;
}

export function openWeeklyReport(report) {
  const win = window.open("", "_blank");
  if (!win) return false;
  win.document.write(buildWeeklyReportHtml(report));
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 600);
  return true;
}