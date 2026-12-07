import { useState } from "react";
import { Loader2, Search, CheckCircle2, XCircle, UserCheck } from "lucide-react";
import QrScanner from "@/components/QrScanner";
import { api } from "@/lib/session";

export default function CenterHomeworkMarker({ homework, onSaved }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [student, setStudent] = useState(null);
  const [solved, setSolved] = useState(true);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const search = async (value) => {
    const q = String(value ?? query).trim();
    if (!q) return;
    setBusy(true);
    setError("");
    setMessage("");
    setStudent(null);
    try {
      const res = await api("zadStaff", "chw.lookup", { q });
      setResults(res.items || []);
      if ((res.items || []).length === 1) {
        setStudent(res.items[0]);
        setResults([]);
      }
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setBusy(false);
    }
  };

  const scanned = (text) => {
    setQuery(text);
    search(text);
  };

  const reset = () => {
    setStudent(null);
    setResults([]);
    setQuery("");
    setNote("");
    setSolved(true);
  };

  const save = async () => {
    if (!student) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await api("zadStaff", "chw.mark", {
        homework_id: homework.id,
        student_id: student.id,
        solved,
        note,
      });
      setMessage(
        `تم تسجيل ${res.record.student_name} — ${res.record.solved ? "حل الواجب ✅" : "لم يحل الواجب ❌"}`,
      );
      reset();
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <p className="font-heading text-base font-bold">تسجيل واجب: {homework.title}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">
        اكتب اسم الطالب أو كوده، أو امسح كارت الـ QR، وبعدها حدد حل الواجب أم لا
      </p>

      <div className="mt-3 flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && search()}
          placeholder="اسم الطالب أو الكود (ZAD-12345)"
          className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
        />
        <button
          onClick={() => search()}
          disabled={busy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} بحث
        </button>
      </div>

      <div className="mt-3">
        <QrScanner title="مسح كارت الطالب" onDetect={scanned} />
      </div>

      {error && (
        <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>
      )}
      {message && (
        <p className="mb-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">{message}</p>
      )}

      {results.length > 1 && (
        <div className="mb-3 space-y-1.5">
          <p className="text-[11px] font-bold text-muted-foreground">أكثر من طالب — اختار:</p>
          {results.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                setStudent(r);
                setResults([]);
                setQuery(r.full_name);
              }}
              className="flex w-full items-center justify-between rounded-xl border border-border bg-background/60 px-3 py-2 text-right text-xs"
            >
              <span className="font-bold">{r.full_name}</span>
              <span className="text-muted-foreground">{r.code} • {r.grade}</span>
            </button>
          ))}
        </div>
      )}

      {student && (
        <div className="rounded-xl border border-primary/40 bg-primary/5 p-3">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/15 text-primary">
              <UserCheck className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-bold">{student.full_name}</p>
              <p className="text-[11px] text-muted-foreground">
                {student.code}
                {student.grade ? ` • ${student.grade}` : ""}
                {student.group ? ` • ${student.group}` : ""}
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              onClick={() => setSolved(true)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold ${
                solved ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-400" : "border-border"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" /> حل الواجب
            </button>
            <button
              onClick={() => setSolved(false)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold ${
                !solved ? "border-rose-500/60 bg-rose-500/15 text-rose-400" : "border-border"
              }`}
            >
              <XCircle className="h-4 w-4" /> لم يحل الواجب
            </button>
          </div>

          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="ملاحظة (اختياري)"
            className="mt-2 w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs"
          />

          <button
            onClick={save}
            disabled={busy}
            className="mt-3 w-full rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60"
          >
            {busy ? "جاري التسجيل…" : "تسجيل"}
          </button>
        </div>
      )}
    </div>
  );
}