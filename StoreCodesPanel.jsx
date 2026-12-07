import { useState } from "react";
import { Loader2, Ticket, Copy, Ban } from "lucide-react";
import { api } from "@/lib/session";
import { fmtDate } from "@/lib/format";

const TONE = {
  unused: "bg-primary/15 text-primary",
  used: "bg-emerald-500/15 text-emerald-400",
  revoked: "bg-rose-500/15 text-rose-400",
};

export default function StoreCodesPanel({ books, onError }) {
  const [bookId, setBookId] = useState(books[0]?.id || "");
  const [count, setCount] = useState(10);
  const [codes, setCodes] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = async (id = bookId) => {
    if (!id) return;
    try {
      const res = await api("zadStaff", "store.codes", { book_id: id });
      setCodes(res.items);
    } catch (err) {
      onError?.(err.message);
    }
  };

  const generate = async () => {
    setBusy(true);
    setMessage("");
    try {
      const res = await api("zadStaff", "store.codes_generate", { book_id: bookId, count });
      setMessage(`تم توليد ${res.count} كود`);
      await load();
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (id) => {
    try {
      await api("zadStaff", "store.code_revoke", { id });
      await load();
    } catch (err) {
      onError?.(err.message);
    }
  };

  const copy = (code) => navigator.clipboard?.writeText(code);

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <div className="grid gap-2 sm:grid-cols-[1fr_120px_auto]">
          <select
            value={bookId}
            onChange={(e) => { setBookId(e.target.value); load(e.target.value); }}
            className="rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs"
          >
            <option value="">اختار الكتاب</option>
            {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
          </select>
          <input type="number" min="1" max="200" value={count} onChange={(e) => setCount(e.target.value)} className="rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
          <button onClick={generate} disabled={!bookId || busy} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-50">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Ticket className="h-3.5 w-3.5" />} توليد أكواد
          </button>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">الكود بيتولّد هنا وبتديه للطالب بعد ما يدفع — والطالب بيدخله في صفحة ZAD STORE.</p>
        {message && <p className="mt-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-bold text-emerald-400">{message}</p>}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <div className="max-h-[420px] space-y-1.5 overflow-y-auto">
          {codes.length === 0 ? (
            <p className="py-6 text-center text-[11px] text-muted-foreground">لا أكواد بعد — ولّد أكواد للكتاب.</p>
          ) : (
            codes.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-bold" dir="ltr">{c.code}</p>
                  <p className="text-[10px] text-muted-foreground">{fmtDate(c.used_at || c.created_date)}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${TONE[c.status] || TONE.unused}`}>
                    {c.status === "unused" ? "متاح" : c.status === "used" ? "مستخدم" : "ملغي"}
                  </span>
                  <button onClick={() => copy(c.code)} title="نسخ" className="grid h-7 w-7 place-items-center rounded-lg border border-border text-muted-foreground"><Copy className="h-3 w-3" /></button>
                  {c.status === "unused" && (
                    <button onClick={() => revoke(c.id)} title="إلغاء" className="grid h-7 w-7 place-items-center rounded-lg border border-rose-500/40 text-rose-400"><Ban className="h-3 w-3" /></button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}