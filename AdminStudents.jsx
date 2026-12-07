import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Download, Loader2, Printer, UserCog, Eye, Ban, CheckCircle2, Trash2, QrCode } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import StudentForm from "./StudentForm";
import StudentDetail from "./StudentDetail";
import { printStudentCard } from "./StudentCard";
import StudentQr from "@/components/admin/StudentQr";
import { api } from "@/lib/session";
import { GRADES, STUDY_MODES, STUDENT_STATUS, statusLabel, modeLabel } from "@/lib/constants";
import { downloadCsv } from "@/lib/format";

export default function AdminStudents() {
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState("");
  const [status, setStatus] = useState("");
  const [mode, setMode] = useState("");
  const [form, setForm] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [qrStudent, setQrStudent] = useState(null);

  const load = useCallback(async (append = false) => {
    setLoading(true);
    setError("");
    try {
      const res = await api("zadStaff", "students.list", {
        search, grade, status, study_mode: mode,
        cursor: append ? cursor : null,
      });
      setItems((prev) => (append ? [...prev, ...res.items] : res.items));
      setCursor(res.next_cursor || null);
      setHasMore(!!res.has_more);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, grade, status, mode, cursor]);

  useEffect(() => {
    const timer = setTimeout(() => load(false), 300);
    return () => clearTimeout(timer);
  }, [search, grade, status, mode]);

  const toggleStatus = async (student) => {
    const next = student.status === "active" ? "disabled" : "active";
    if (!window.confirm(next === "disabled" ? `إيقاف حساب ${student.full_name}؟` : `تنشيط حساب ${student.full_name}؟`)) return;
    try {
      await api("zadStaff", "students.status", { id: student.id, status: next });
      setItems((prev) => prev.map((s) => (s.id === student.id ? { ...s, status: next } : s)));
    } catch (err) {
      setError(err.message);
    }
  };

  const removeStudent = async (student) => {
    if (!window.confirm(`حذف ${student.full_name} نهائيًا مع كل بياناته (المحفظة، التقدم، النتائج، الحضور)؟`)) return;
    try {
      await api("zadStaff", "students.delete", { id: student.id });
      setItems((prev) => prev.filter((s) => s.id !== student.id));
    } catch (err) {
      setError(err.message);
    }
  };

  const exportCsv = () => {
    downloadCsv(
      "zad-students.csv",
      ["الاسم", "الكود", "الصف", "المجموعة", "النظام", "هاتف ولي الأمر", "الحالة"],
      items.map((s) => [s.full_name, s.code, s.grade, s.group, modeLabel(s.study_mode), s.guardian_phone, statusLabel(s.status)])
    );
  };

  return (
    <div>
      <PageHeader
        title="الطلاب"
        description="إدارة حسابات الطلاب، توليد الأكواد، والمحافظ"
        action={
          <div className="flex gap-2">
            <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-xs font-bold">
              <Download className="h-4 w-4" /> تصدير CSV
            </button>
            <button onClick={() => setForm({ mode: "create" })} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
              <Plus className="h-4 w-4" /> طالب جديد
            </button>
          </div>
        }
      />

      <div className="mb-4 grid gap-2 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث بالاسم أو الكود أو الهاتف"
            className="w-full rounded-xl border border-border bg-card/60 py-2.5 pr-9 pl-3 text-sm outline-none focus:border-primary"
          />
        </div>
        <select value={grade} onChange={(e) => setGrade(e.target.value)} className="rounded-xl border border-border bg-card/60 px-3 py-2.5 text-xs">
          <option value="">كل الصفوف</option>
          {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select value={mode} onChange={(e) => setMode(e.target.value)} className="rounded-xl border border-border bg-card/60 px-3 py-2.5 text-xs">
          <option value="">كل الأنظمة</option>
          {STUDY_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-border bg-card/60 px-3 py-2.5 text-xs">
          <option value="">كل الحالات</option>
          {STUDENT_STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      {loading && items.length === 0 ? (
        <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="لا يوجد طلاب" description="أضف أول طالب وسيتم توليد كود ZAD تلقائيًا." action={<button onClick={() => setForm({ mode: "create" })} className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">إضافة طالب</button>} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border">
          <table className="w-full text-right text-xs">
            <thead className="bg-card/80 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">الطالب</th>
                <th className="hidden px-4 py-3 font-semibold md:table-cell">الصف / المجموعة</th>
                <th className="hidden px-4 py-3 font-semibold lg:table-cell">ولي الأمر</th>
                <th className="px-4 py-3 font-semibold">الحالة</th>
                <th className="px-4 py-3 font-semibold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {items.map((s) => (
                <tr key={s.id} className="bg-background/40 transition hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <p className="font-bold">{s.full_name}</p>
                    <p className="font-mono text-[11px] text-primary" dir="ltr">{s.code}</p>
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                    {s.grade}<br /><span className="text-[10px]">{s.group || "—"} • {modeLabel(s.study_mode)}</span>
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground lg:table-cell" dir="ltr">{s.guardian_phone || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${s.status === "active" ? "bg-emerald-500/15 text-emerald-400" : s.status === "disabled" ? "bg-rose-500/15 text-rose-400" : "bg-muted text-muted-foreground"}`}>
                      {statusLabel(s.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setDetailId(s.id)} title="تفاصيل" className="grid h-8 w-8 place-items-center rounded-lg border border-border hover:bg-muted"><Eye className="h-3.5 w-3.5" /></button>
                      <button onClick={() => setForm({ mode: "edit", student: s })} title="تعديل" className="grid h-8 w-8 place-items-center rounded-lg border border-border hover:bg-muted"><UserCog className="h-3.5 w-3.5" /></button>
                      <button onClick={() => setQrStudent(s)} title="عرض QR" className="grid h-8 w-8 place-items-center rounded-lg border border-border text-primary hover:bg-primary/10"><QrCode className="h-3.5 w-3.5" /></button>
                      <button onClick={() => printStudentCard(s)} title="كارت QR" className="grid h-8 w-8 place-items-center rounded-lg border border-border hover:bg-muted"><Printer className="h-3.5 w-3.5" /></button>
                      <button onClick={() => toggleStatus(s)} title="تغيير الحالة" className={`grid h-8 w-8 place-items-center rounded-lg border border-border hover:bg-muted ${s.status === "active" ? "text-rose-400" : "text-emerald-400"}`}>
                        {s.status === "active" ? <Ban className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                      </button>
                      <button onClick={() => removeStudent(s)} title="حذف نهائي" className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-400 hover:bg-rose-500/10"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {hasMore && (
        <div className="mt-4 text-center">
          <button onClick={() => load(true)} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-2.5 text-xs font-bold disabled:opacity-60">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} تحميل المزيد
          </button>
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.student ? "تعديل بيانات الطالب" : "إضافة طالب جديد"} wide>
        {form && (
          <StudentForm
            student={form.student}
            onDone={() => { setForm(null); load(false); }}
          />
        )}
      </Modal>

      <Modal open={!!detailId} onClose={() => setDetailId(null)} title="ملف الطالب" wide>
        {detailId && <StudentDetail studentId={detailId} />}
      </Modal>

      <Modal open={!!qrStudent} onClose={() => setQrStudent(null)} title="كود الطالب QR">
        <StudentQr student={qrStudent} />
      </Modal>
    </div>
  );
}