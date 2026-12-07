import { useEffect, useState } from "react";
import { Loader2, Search, CheckCircle2, Download, UserX, Users, MessageCircle } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QrScanner from "@/components/QrScanner";
import { WEEKDAYS } from "@/components/admin/SessionTemplates";
import WhatsAppGroupShare from "@/components/attendance/WhatsAppGroupShare";
import { api } from "@/lib/session";
import { downloadFromFunction } from "@/lib/download";
import { money, fmtDate } from "@/lib/format";
import { statusLabel } from "@/lib/constants";
import { openWhatsApp, attendanceMessage } from "@/lib/whatsapp";

const today = () => new Date().toISOString().slice(0, 10);

export default function AdminAttendance() {
  const [code, setCode] = useState("");
  const [student, setStudent] = useState(null);
  const [matches, setMatches] = useState([]);
  const [status, setStatus] = useState("present");
  const [method, setMethod] = useState("cash");
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("حصة");
  const [sessionDate, setSessionDate] = useState(today());
  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState("");
  const [sessionInfo, setSessionInfo] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [templateId, setTemplateId] = useState("");
  const [records, setRecords] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [lessonId, setLessonId] = useState("");
  const [suppOptions, setSuppOptions] = useState([]);
  const [suppId, setSuppId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [groupId, setGroupId] = useState("");
  const [groups, setGroups] = useState([]);
  const [centers, setCenters] = useState([]);
  const [roster, setRoster] = useState([]);
  const [rosterBusy, setRosterBusy] = useState(false);

  const loadRoster = async (gid = groupId) => {
    if (!gid) {
      setRoster([]);
      return;
    }
    try {
      const res = await api("zadStaff", "attendance.group_students", {
        group_id: gid,
        session_date: sessionDate,
        session_label: label,
      });
      setRoster(res.items || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadRecords = async () => {
    try {
      const res = await api("zadStaff", "attendance.list", { session_date: sessionDate });
      setRecords(res.items);
    } catch (err) {
      setError(err.message);
    }
  };

  // اختيار الحصة: يحدد الاسم والتاريخ وسعر الحصة تلقائيًا
  const applySession = (id, session) => {
    setSessionId(id || "");
    setSessionInfo(session || null);
    if (session) {
      setLabel(session.title || "حصة");
      if (session.session_date) setSessionDate(session.session_date);
      setAmount(Number(session.price_piastres || 0) > 0 ? String(Number(session.price_piastres) / 100) : "");
      if (session.supp_lesson_id) setSuppId(session.supp_lesson_id);
    }
  };

  // حصة ثابتة مختارة + تاريخ = الحصة بتتفتح لوحدها (من غير ما نعمل حصة جديدة كل مرة)
  const ensureTemplate = async (id, date) => {
    const template = templates.find((t) => t.id === id);
    if (!template) {
      setSessionId("");
      setSessionInfo(null);
      return;
    }
    try {
      const res = await api("zadStaff", "sessions.ensure", { template_id: id, session_date: date });
      const session = res.session;
      setSessionId(session.id);
      setSessionInfo({
        ...session,
        title: session.title || template.title,
        group_name: session.group_name || template.group_name,
        price_piastres: session.price_piastres ?? template.price_piastres,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const nextDateFor = (weekday) => {
    const now = new Date();
    const diff = (Number(weekday) - now.getDay() + 7) % 7;
    return new Date(now.getTime() + diff * 86400000).toISOString().slice(0, 10);
  };

  const applyTemplate = (id, date = sessionDate) => {
    setTemplateId(id);
    const template = templates.find((t) => t.id === id);
    if (!template) {
      setSessionId("");
      setSessionInfo(null);
      return;
    }
    const target = date || nextDateFor(template.weekday);
    setSessionDate(target);
    setLabel(template.title || "حصة");
    setAmount(Number(template.price_piastres || 0) > 0 ? String(Number(template.price_piastres) / 100) : "");
    if (template.group_id) setGroupId(template.group_id);
    if (template.supp_lesson_id) setSuppId(template.supp_lesson_id);
    ensureTemplate(id, target);
  };

  const changeDate = (value) => {
    setSessionDate(value);
    if (templateId) ensureTemplate(templateId, value);
  };

  useEffect(() => {
    api("zadStaff", "sessionTemplates.list", {})
      .then((res) => setTemplates(res.items || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("session") || "";
    api("zadStaff", "sessions.options", {})
      .then((res) => {
        const list = res.items || [];
        setSessions(list);
        const found = param ? list.find((s) => s.id === param) : null;
        if (found) applySession(found.id, found);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    api("zadStaff", "groups.list", {})
      .then((res) => setGroups(res.items || []))
      .catch(() => {});
    api("zadStaff", "centers.list", {})
      .then((res) => setCenters(res.items || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadRoster(groupId);
  }, [groupId, sessionDate, label]);

  useEffect(() => {
    loadRecords();
    api("zadStaff", "lessons.options", {})
      .then((res) => setLessons(res.items || []))
      .catch(() => {});
    api("zadStaff", "supp.options", {})
      .then((res) => setSuppOptions(res.items || []))
      .catch(() => {});
    api("zadStaff", "settings.get", {})
      .then((res) => {
        if (res.settings?.center_session_price_piastres) {
          setAmount(String(res.settings.center_session_price_piastres / 100));
        }
      })
      .catch(() => {});
  }, [sessionDate]);

  // البحث بالاسم أو الكود أو رقم التليفون — لو أكتر من طالب بيظهر اختيار
  const lookup = async (value) => {
    const q = String(value ?? code).trim();
    if (!q) return;
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await api("zadStaff", "attendance.lookup", { q });
      const items = res.items || (res.student ? [res.student] : []);
      setMatches(items.length > 1 ? items : []);
      setStudent(items[0] || null);
    } catch (err) {
      setError(err.message);
      setStudent(null);
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const mark = async () => {
    if (!student) return;
    setLoading(true);
    setError("");
    try {
      const res = await api("zadStaff", "attendance.mark", {
        student_id: student.id,
        status,
        payment_method: method,
        amount_piastres: Math.round(Number(amount || 0) * 100),
        session_label: label,
        session_date: sessionDate,
        session_id: sessionId || "",
        source: "qr",
        lesson_id: lessonId || "",
        supp_lesson_id: suppId || "",
      });
      setMessage(`تم تسجيل ${res.attendance.status === "present" ? "حضور" : res.attendance.status === "late" ? "تأخر" : "غياب"} ${res.student.full_name}${res.attendance.amount_piastres ? ` — ${money(res.attendance.amount_piastres)}` : ""}${res.lesson ? ` • تم فتح درس: ${res.lesson.title}` : ""}${res.supp ? ` • درس تكميلي: ${res.supp.title}` : ""}${res.points ? ` • +${res.points} نقطة` : ""}`);
      setStudent(null);
      setCode("");
      setMatches([]);
      await loadRecords();
      loadRoster();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const pendingCount = roster.filter((s) => !s.attendance).length;

  const markAbsentRest = async () => {
    setRosterBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await api("zadStaff", "attendance.absent_rest", {
        group_id: groupId,
        session_date: sessionDate,
        session_label: label,
        session_id: sessionId || "",
        session_title: sessionInfo?.title || "",
      });
      setMessage(res.marked ? `تم تسجيل غياب ${res.marked} طالب: ${res.names.join("، ")}` : "كل طلاب المجموعة مسجلين بالفعل");
      await loadRecords();
      await loadRoster();
    } catch (err) {
      setError(err.message);
    } finally {
      setRosterBusy(false);
    }
  };

  const centerName = (id) => centers.find((c) => c.id === id)?.name || "";

  const [sheetBusy, setSheetBusy] = useState(false);
  const [allBusy, setAllBusy] = useState(false);

  const downloadAllSheet = async () => {
    setError("");
    setAllBusy(true);
    try {
      await downloadFromFunction(
        "zadStaff",
        "attendance.sheet_all",
        { session_id: sessionId || "", session_label: label, session_date: sessionDate, group_id: groupId || "" },
        `attendance-absence-${sessionDate}.csv`,
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setAllBusy(false);
    }
  };

  const notifyParent = (record) => {
    setError("");
    setMessage("");
    const sent = openWhatsApp(
      record.guardian_phone,
      attendanceMessage({
        student: record.student_name,
        status: record.status,
        label: record.session_label,
        date: record.session_date,
        amount: record.amount_piastres,
      }),
    );
    if (!sent) setError(`مفيش رقم ولي أمر مسجل للطالب ${record.student_name}`);
    else setMessage(`تم تجهيز رسالة واتساب لولي أمر ${record.student_name}`);
  };

  const downloadSheet = async () => {
    setError("");
    setSheetBusy(true);
    try {
      await downloadFromFunction(
        "zadStaff",
        "attendance.sheet",
        { session_id: sessionId || "", session_label: label, session_date: sessionDate },
        `attendance-${sessionDate}.csv`,
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSheetBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="الحضور و QR" description="اختار الحصة، امسح كارت الطالب أو أدخل الكود يدويًا، وسجّل الحضور والدفع" />

      <div className="mb-4 rounded-2xl border border-border bg-card/60 p-4">
        <span className="mb-1.5 block text-xs font-bold">الحصة الثابتة</span>
        <select
          value={templateId}
          onChange={(e) => applyTemplate(e.target.value)}
          className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
        >
          <option value="">بدون حصة محددة — سجّل بتاريخ واسم حر</option>
          {templates
            .filter((t) => t.status !== "inactive")
            .map((t) => (
              <option key={t.id} value={t.id}>
                {t.group_name}
                {t.grade ? ` (${t.grade})` : ""} — {t.title} · {WEEKDAYS[Number(t.weekday) || 0]}
                {t.start_time ? ` ${t.start_time}` : ""}
              </option>
            ))}
        </select>
        {sessionInfo ? (
          <p className="mt-2 text-[11px] font-semibold text-primary">
            {sessionInfo.group_name || "مجموعة"} • {fmtDate(sessionInfo.session_date)}
            {sessionInfo.start_time ? ` • ${sessionInfo.start_time}` : ""}
            {Number(sessionInfo.price_piastres || 0) > 0 ? ` • ${money(sessionInfo.price_piastres)}` : ""}
          </p>
        ) : (
          <p className="mt-2 text-[11px] text-muted-foreground">
            اختار الحصة الثابتة، والتاريخ بيتحدد على أقرب يوم ليها — غيّر التاريخ وخلاص، مش محتاج تعمل حصة جديدة.
          </p>
        )}
      </div>

      <div className="mb-4 rounded-2xl border border-border bg-card/60 p-4">
        <span className="mb-1.5 block text-xs font-bold">المجموعة المرتبطة</span>
        <select
          value={groupId}
          onChange={(e) => setGroupId(e.target.value)}
          className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
        >
          <option value="">بدون مجموعة — سجّل بأي كود</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {centerName(g.center_id) ? `${centerName(g.center_id)} — ` : ""}{g.name}{g.grade ? ` (${g.grade})` : ""}
            </option>
          ))}
        </select>
        <p className="mt-2 text-[11px] text-muted-foreground">اختار المجموعة وهتظهرلك طلابها تحت — تسجّل حضورهم بالـ QR، أو تسجّل غياب الباقي بزرار واحد.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <QrScanner
            title="تسجيل الحضور بالـ QR"
            primary
            actionLabel="تسجيل بالـ QR"
            onDetect={(value) => {
              setCode(value);
              lookup(value);
            }}
          />

          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setMatches([]);
              }}
              onKeyDown={(e) => e.key === "Enter" && lookup()}
              placeholder="اسم الطالب أو ZAD-39474 أو رقم التليفون"
              dir="auto"
              className="flex-1 rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm"
            />
            <button onClick={() => lookup()} disabled={loading || !code.trim()} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-50">
              <Search className="h-4 w-4" /> بحث
            </button>
          </div>

          {matches.length > 1 && (
            <div className="mt-3 space-y-1.5 rounded-xl border border-border bg-background/60 p-2">
              <p className="px-1 text-[10px] font-bold text-muted-foreground">أكتر من طالب طابق البحث — اختار الطالب:</p>
              {matches.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setStudent(m);
                    setMatches([]);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-border px-2.5 py-2 text-right text-xs transition hover:bg-muted"
                >
                  <span className="truncate font-bold">{m.full_name}</span>
                  <span className="shrink-0 font-mono text-[10px] text-primary" dir="ltr">{m.code}</span>
                </button>
              ))}
            </div>
          )}

          {error && <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}
          {message && <p className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">{message}</p>}

          {student && (
            <div className="mt-4 space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
              <div>
                <p className="font-heading text-base font-bold">{student.full_name}</p>
                <p className="font-mono text-[11px] text-primary" dir="ltr">{student.code}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{student.grade} • {student.group || "—"} • {statusLabel(student.status)}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold">الحالة</span>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
                    <option value="present">حاضر</option>
                    <option value="late">متأخر</option>
                    <option value="absent">غائب</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold">طريقة الدفع</span>
                  <select value={method} onChange={(e) => setMethod(e.target.value)} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
                    <option value="cash">نقدي</option>
                    <option value="wallet">من المحفظة</option>
                    <option value="none">بدون دفع</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold">قيمة الحصة (جنيه)</span>
                  <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min="0" disabled={method === "none"} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs disabled:opacity-50" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold">اسم الحصة</span>
                  <input value={label} onChange={(e) => setLabel(e.target.value)} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-[10px] font-bold">التاريخ</span>
                  <input type="date" value={sessionDate} onChange={(e) => changeDate(e.target.value)} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-[10px] font-bold">فتح درس للطالب (يظهر في «دروسي»)</span>
                  <select value={lessonId} onChange={(e) => setLessonId(e.target.value)} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
                    <option value="">بدون فتح درس</option>
                    {lessons.map((l) => (
                      <option key={l.id} value={l.id}>{l.course_title ? `${l.course_title} — ` : ""}{l.title}</option>
                    ))}
                  </select>
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-[10px] font-bold">فتح درس تكميلي (يظهر في «دروسي التكميلية»)</span>
                  <select value={suppId} onChange={(e) => setSuppId(e.target.value)} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
                    <option value="">بدون درس تكميلي</option>
                    {suppOptions.map((s) => (
                      <option key={s.id} value={s.id}>{s.title}{s.grade ? ` — ${s.grade}` : ""}</option>
                    ))}
                  </select>
                </label>
              </div>

              <button onClick={mark} disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} تسجيل الحضور
              </button>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="font-heading text-base font-bold">سجل {fmtDate(sessionDate)}</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={downloadSheet}
                disabled={sheetBusy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] font-bold text-emerald-400 disabled:opacity-50"
              >
                {sheetBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />} كشف الحضور
              </button>
              <button
                onClick={downloadAllSheet}
                disabled={allBusy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-[11px] font-bold text-primary disabled:opacity-50"
              >
                {allBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />} كشف الحضور والغياب (بدون أكواد)
              </button>
              <WhatsAppGroupShare
                groups={groups}
                sessionDate={sessionDate}
                sessionLabel={label}
                defaultGroupId={groupId}
              />
            </div>
          </div>
          {records.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">لا يوجد حضور مسجل في هذا اليوم.</p>
          ) : (
            <div className="max-h-[520px] space-y-2 overflow-y-auto">
              {records.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{r.student_name}</p>
                    <p className="text-[10px] text-muted-foreground">{r.session_label} • {r.payment_method === "wallet" ? "محفظة" : r.payment_method === "cash" ? "نقدي" : "بدون دفع"}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => notifyParent(r)}
                      disabled={!r.guardian_phone}
                      title={r.guardian_phone ? "إرسال رسالة واتساب لولي الأمر" : "مفيش رقم ولي أمر مسجل"}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-400 disabled:opacity-40"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> واتساب
                    </button>
                    <div className="text-left">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${r.status === "present" ? "bg-emerald-500/15 text-emerald-400" : r.status === "late" ? "bg-amber-500/15 text-amber-400" : "bg-rose-500/15 text-rose-400"}`}>
                        {r.status === "present" ? "حاضر" : r.status === "late" ? "متأخر" : "غائب"}
                      </span>
                      <p className="mt-1 text-[10px] text-accent">{money(r.amount_piastres)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {groupId && (
        <div className="mt-4 rounded-2xl border border-border bg-card/60 p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 font-heading text-base font-bold">
              <Users className="h-4 w-4 text-accent" /> طلاب المجموعة ({roster.length})
            </p>
            <button
              onClick={markAbsentRest}
              disabled={rosterBusy || pendingCount === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[11px] font-bold text-rose-400 disabled:opacity-50"
            >
              {rosterBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserX className="h-3.5 w-3.5" />} غياب باقي الطلاب ({pendingCount})
            </button>
          </div>

          {roster.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">
              مفيش طلاب في المجموعة دي — ضيفهم من صفحة «طلاب المجموعات».
            </p>
          ) : (
            <div className="max-h-[420px] space-y-1.5 overflow-y-auto">
              {roster.map((s) => {
                const att = s.attendance;
                return (
                  <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-bold">{s.full_name}</p>
                      <p className="font-mono text-[10px] text-muted-foreground" dir="ltr">{s.code}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        !att
                          ? "bg-muted text-muted-foreground"
                          : att.status === "present"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : att.status === "late"
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-rose-500/15 text-rose-400"
                      }`}
                    >
                      {!att ? "لم يسجل" : att.status === "present" ? "حاضر" : att.status === "late" ? "متأخر" : "غائب"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}