import { useState } from "react";
import { Loader2, Search, Wallet, CheckCircle2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QrScanner from "@/components/QrScanner";
import { api } from "@/lib/session";
import { money } from "@/lib/format";

export default function AdminRecharge() {
  const [code, setCode] = useState("");
  const [student, setStudent] = useState(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("شحن رصيد من السنتر");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const lookup = async (value) => {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await api("zadStaff", "attendance.lookup", { code: value || code });
      setStudent(res.student);
    } catch (err) {
      setError(err.message);
      setStudent(null);
    } finally {
      setLoading(false);
    }
  };

  const recharge = async () => {
    if (!student) return;
    const value = Math.round(Number(amount || 0) * 100);
    if (value <= 0) {
      setError("أدخل مبلغًا صحيحًا");
      return;
    }
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await api("zadStaff", "wallet.recharge", {
        student_id: student.id,
        amount_piastres: value,
        note,
      });
      setMessage(`تم شحن ${money(value)} إلى محفظة ${res.student.full_name} — الرصيد الآن ${money(res.balance_piastres)}`);
      setStudent(null);
      setCode("");
      setAmount("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title="شحن موحد" description="امسح QR الطالب أو أدخل الكود ثم حدّد المبلغ ليُضاف إلى محفظته فورًا" />

      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card/60 p-5">
        <QrScanner
          title="قراءة كود الطالب"
          onDetect={(value) => {
            setCode(value);
            lookup(value);
          }}
        />

        <div className="flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ZAD-39474"
            dir="ltr"
            className="flex-1 rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-left font-mono text-sm"
          />
          <button onClick={() => lookup()} disabled={loading || !code} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-50">
            <Search className="h-4 w-4" /> بحث
          </button>
        </div>

        {error && <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}
        {message && <p className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">{message}</p>}

        {student && (
          <div className="mt-4 space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
            <div>
              <p className="font-heading text-base font-bold">{student.full_name}</p>
              <p className="font-mono text-[11px] text-primary" dir="ltr">{student.code}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{student.grade} • {student.group || "—"}</p>
            </div>

            <label className="block">
              <span className="mb-1 block text-[10px] font-bold">المبلغ (جنيه)</span>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                type="number"
                min="1"
                inputMode="decimal"
                className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-sm"
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[50, 100, 200, 300].map((v) => (
                <button key={v} onClick={() => setAmount(String(v))} className="rounded-lg border border-border px-2.5 py-1 text-[11px] font-bold">
                  {v} ج.م
                </button>
              ))}
            </div>
            <label className="block">
              <span className="mb-1 block text-[10px] font-bold">ملاحظة (تظهر في كشف المحفظة)</span>
              <input value={note} onChange={(e) => setNote(e.target.value)} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </label>

            <button onClick={recharge} disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />} تأكيد الشحن
            </button>
            <p className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <CheckCircle2 className="h-3 w-3 text-emerald-400" /> يظهر الشحن فورًا للطالب وولي الأمر في كشف المحفظة.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}