import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  KeyRound, Loader2, Printer, Copy, Trash2, Ban, RefreshCw, Ticket, CheckCircle2, Clock, ExternalLink,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { api } from "@/lib/session";
import notify from "@/lib/toast";

const STATUS_LABEL = { unused: "متاح", used: "مستخدم", revoked: "ملغي" };
const STATUS_STYLE = {
  unused: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  used: "border-blue-500/40 bg-blue-500/10 text-blue-400",
  revoked: "border-destructive/40 bg-destructive/10 text-destructive",
};

function PrintSheet({ codes, lessonTitle, batchId }) {
  return (
    <div className="print-sheet">
      <div className="mb-3 flex items-end justify-between border-b border-black pb-2">
        <div>
          <p className="text-lg font-bold">ZAD ACADEMY</p>
          <p className="text-xs">أكواد درس أونلاين: {lessonTitle || "—"}</p>
        </div>
        <div className="text-left text-[10px]">
          <p>دفعة: {batchId || "—"}</p>
          <p>عدد الأكواد: {codes.length}</p>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {codes.map((item, index) => (
          <div key={item.id || item.code} className="rounded border border-black/50 px-1.5 py-1 text-center">
            <p className="text-[10px] font-bold tracking-wider" dir="ltr">{item.code}</p>
            <p className="text-[7px]">ZAD ACADEMY · {index + 1}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminOnlineCodes() {
  const [lessons, setLessons] = useState([]);
  const [lessonId, setLessonId] = useState("");
  const [count, setCount] = useState(1000);
  const [expires, setExpires] = useState("");
  const [codes, setCodes] = useState([]);
  const [batches, setBatches] = useState([]);
  const [batch, setBatch] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const loadCodes = async (payload = {}) => {
    const res = await api("zadStaff", "onlineCodes.list", { status: status || undefined, ...payload });
    setCodes(res.items || []);
  };

  const loadBatches = () =>
    api("zadStaff", "onlineCodes.batches")
      .then((res) => setBatches(res.items || []))
      .catch(() => {});

  useEffect(() => {
    Promise.all([
      api("zadStaff", "onlineCodes.lessons").then((res) => {
        const items = res.items || [];
        setLessons(items);
        const first = items.find((item) => item.status === "published") || items[0];
        if (first) setLessonId(first.id);
      }),
      loadBatches(),
      loadCodes({ limit: 200 }),
    ])
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedLesson = useMemo(() => lessons.find((item) => item.id === lessonId), [lessons, lessonId]);

  const generate = async () => {
    if (!lessonId) {
      setError("اختار الدرس الأول");
      return;
    }
    const amount = Math.round(Number(count || 0));
    if (!amount || amount < 1) {
      setError("اكتب عدد أكواد صحيح");
      return;
    }
    setBusy("generate");
    setError("");
    try {
      const res = await api("zadStaff", "onlineCodes.generate", {
        lesson_id: lessonId,
        count: amount,
        expires_at: expires,
      });
      setBatch({ batch_id: res.batch_id, lesson_title: res.lesson_title, count: res.count });
      await loadCodes({ batch_id: res.batch_id });
      await loadBatches();
      notify.success("تم توليد الأكواد", `${res.count} كود لدرس «${res.lesson_title}»`);
    } catch (err) {
      setError(err.message);
      notify.error("تعذر توليد الأكواد", err.message);
    } finally {
      setBusy("");
    }
  };

  const viewBatch = async (item) => {
    setBusy(item.batch_id);
    setError("");
    try {
      setBatch({ batch_id: item.batch_id, lesson_title: item.lesson_title, count: item.total });
      const res = await api("zadStaff", "onlineCodes.list", { batch_id: item.batch_id, limit: 2000 });
      setCodes(res.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const revoke = async (item) => {
    setBusy(item.id);
    try {
      await api("zadStaff", "onlineCodes.revoke", { id: item.id });
      notify.success("تم إلغاء الكود", item.code);
      await loadCodes(batch ? { batch_id: batch.batch_id } : { limit: 200 });
    } catch (err) {
      notify.error("تعذر إلغاء الكود", err.message);
    } finally {
      setBusy("");
    }
  };

  const deleteBatch = async (batchId) => {
    if (!batchId) return;
    if (!window.confirm("هتمسح كل أكواد الدفعة دي نهائيًا. متأكد؟")) return;
    setBusy(batchId);
    try {
      await api("zadStaff", "onlineCodes.deleteBatch", { batch_id: batchId });
      notify.success("تم مسح الدفعة");
      setBatch(null);
      await loadCodes({ limit: 200 });
      await loadBatches();
    } catch (err) {
      notify.error("تعذر مسح الدفعة", err.message);
    } finally {
      setBusy("");
    }
  };

  const copyAll = async () => {
    if (!codes.length) return;
    try {
      await navigator.clipboard.writeText(codes.map((item) => item.code).join("\n"));
      notify.success("تم نسخ الأكواد", `${codes.length} كود`);
    } catch {
      notify.error("المتصفح مش سامح بالنسخ", "افتح الأكواد وانسخها يدويًا");
    }
  };

  const print = () => {
    if (!codes.length) {
      notify.warning("مفيش أكواد للطباعة", "ولّد أكواد أو افتح دفعة الأول");
      return;
    }
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card/60 p-10 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        بنجهّز أكواد الدروس…
      </div>
    );
  }

  return (
    <>
      <div className="print-hide space-y-4">
        <PageHeader
          title="دروس أونلاين بكود"
          description="ولّد أكواد لدرس أونلاين (بالآلاف لو حبيت)، اطبعها أو وزّعها — كل كود بيفتح الدرس لطالب واحد."
          sticker={null}
        />

        {error && <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

        <div className="rounded-2xl border border-border bg-card/50 p-4">
          <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold">
            <Ticket className="h-4 w-4 text-accent" />
            توليد أكواد جديدة
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-bold text-muted-foreground">الدرس</label>
              <select
                value={lessonId}
                onChange={(event) => setLessonId(event.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="">اختار الدرس</option>
                {lessons.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}{item.grade ? ` — ${item.grade}` : ""}{item.status !== "published" ? " (مسودة)" : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-muted-foreground">عدد الأكواد (حتى 5000)</label>
              <input
                type="number"
                min="1"
                max="5000"
                value={count}
                onChange={(event) => setCount(event.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                dir="ltr"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-muted-foreground">تنتهي في (اختياري)</label>
              <input
                type="date"
                value={expires}
                onChange={(event) => setExpires(event.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={generate}
              disabled={!!busy || !lessonId}
              className="press inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60"
            >
              {busy === "generate" ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              ولّد الأكواد
            </button>
            <Link to="/admin/online" className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2.5 text-xs font-bold">
              <ExternalLink className="h-3.5 w-3.5" />
              إدارة دروس أونلاين
            </Link>
          </div>
          {selectedLesson && (
            <p className="mt-2 text-[11px] text-muted-foreground">
              الأكواد هتتفتح على درس «{selectedLesson.title}» — تقدر توقف أي كود أو تمسح الدفعة كلها في أي وقت.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card/50 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-2 text-sm font-bold">
              <RefreshCw className="h-4 w-4 text-accent" />
              دفعات الأكواد
            </p>
            <button
              type="button"
              onClick={loadBatches}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold"
            >
              <RefreshCw className="h-3.5 w-3.5" /> تحديث
            </button>
          </div>
          {batches.length === 0 ? (
            <p className="py-6 text-center text-[11px] text-muted-foreground">لسه مفيش دفعات — ولّد أول دفعة من فوق.</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((item) => (
                <button
                  key={item.batch_id}
                  type="button"
                  onClick={() => viewBatch(item)}
                  className={`lift rounded-xl border p-3 text-right ${batch?.batch_id === item.batch_id ? "border-primary/60 bg-primary/5" : "border-border bg-background/40"}`}
                >
                  <p className="truncate text-xs font-bold">{item.lesson_title || "درس"}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground" dir="ltr">{item.batch_id}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="rounded-full border border-border px-2 py-0.5 font-bold">{item.total} كود</span>
                    <span className="rounded-full border border-blue-500/40 bg-blue-500/10 px-2 py-0.5 font-bold text-blue-400">{item.used} مستخدم</span>
                    {item.revoked > 0 && (
                      <span className="rounded-full border border-destructive/40 bg-destructive/10 px-2 py-0.5 font-bold text-destructive">{item.revoked} ملغي</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card/50 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 text-sm font-bold">
                <KeyRound className="h-4 w-4 text-primary" />
                {batch ? `أكواد دفعة ${batch.batch_id}` : "أحدث الأكواد"}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {batch?.lesson_title || "كل الدروس"} · {codes.length} كود معروض
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="rounded-lg border border-border bg-background px-2 py-1.5 text-[11px] font-bold"
              >
                <option value="">كل الحالات</option>
                <option value="unused">متاح</option>
                <option value="used">مستخدم</option>
                <option value="revoked">ملغي</option>
              </select>
              <button type="button" onClick={copyAll} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold">
                <Copy className="h-3.5 w-3.5" /> نسخ الكل
              </button>
              <button type="button" onClick={print} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-bold text-primary-foreground">
                <Printer className="h-3.5 w-3.5" /> طباعة
              </button>
              {batch?.batch_id && (
                <button
                  type="button"
                  onClick={() => deleteBatch(batch.batch_id)}
                  disabled={!!busy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/40 px-2.5 py-1.5 text-[11px] font-bold text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" /> مسح الدفعة
                </button>
              )}
            </div>
          </div>

          {codes.length === 0 ? (
            <p className="py-8 text-center text-[11px] text-muted-foreground">مفيش أكواد معروضة — اختار دفعة أو ولّد أكواد جديدة.</p>
          ) : (
            <div className="max-h-[520px] overflow-auto rounded-xl border border-border">
              <table className="w-full text-right text-[11px]">
                <thead className="sticky top-0 bg-card">
                  <tr className="text-muted-foreground">
                    <th className="px-3 py-2 font-bold">الكود</th>
                    <th className="px-3 py-2 font-bold">الحالة</th>
                    <th className="px-3 py-2 font-bold">الطالب</th>
                    <th className="px-3 py-2 font-bold">الدرس</th>
                    <th className="px-3 py-2 font-bold" />
                  </tr>
                </thead>
                <tbody>
                  {codes.map((item) => (
                    <tr key={item.id} className="border-t border-border/60">
                      <td className="px-3 py-2 font-mono font-bold" dir="ltr">{item.code}</td>
                      <td className="px-3 py-2">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[item.status] || STATUS_STYLE.unused}`}>
                          {item.status === "used" ? <CheckCircle2 className="h-3 w-3" /> : item.status === "revoked" ? <Ban className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                          {STATUS_LABEL[item.status] || item.status}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">{item.student_name || "—"}</td>
                      <td className="px-3 py-2 text-muted-foreground">{item.lesson_title || "—"}</td>
                      <td className="px-3 py-2 text-left">
                        {item.status === "unused" && (
                          <button
                            type="button"
                            onClick={() => revoke(item)}
                            disabled={busy === item.id}
                            className="rounded-lg border border-destructive/40 px-2 py-1 text-[10px] font-bold text-destructive"
                          >
                            إلغاء
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <PrintSheet codes={codes} lessonTitle={batch?.lesson_title || ""} batchId={batch?.batch_id || ""} />
    </>
  );
}