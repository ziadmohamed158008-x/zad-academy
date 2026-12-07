import { useEffect, useState } from "react";
import { Ticket, Loader2, Copy, Printer, Ban } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { money, fmtDateTime } from "@/lib/format";

const statusMap = {
  unused: { label: "غير مستخدم", cls: "bg-emerald-500/15 text-emerald-400" },
  redeemed: { label: "مستخدم", cls: "bg-muted text-muted-foreground" },
  expired: { label: "منتهي", cls: "bg-amber-500/15 text-amber-400" },
  revoked: { label: "ملغي", cls: "bg-rose-500/15 text-rose-400" },
};

export default function AdminCodes() {
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [value, setValue] = useState(50);
  const [count, setCount] = useState(10);
  const [expires, setExpires] = useState("");
  const [generated, setGenerated] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api("zadStaff", "codes.list", {});
      setCodes(res.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const generate = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await api("zadStaff", "codes.generate", {
        value_piastres: Math.round(Number(value) * 100),
        count: Number(count),
        expires_at: expires || "",
      });
      setGenerated(res.codes);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const copyAll = async () => {
    await navigator.clipboard.writeText(generated.join("\n"));
  };

  const printCodes = () => {
    const win = window.open("", "_blank", "width=600,height=800");
    if (!win) return;
    win.document.write(`<!doctype html><html dir="rtl"><head><meta charset="utf-8"><title>أكواد الشحن</title>
    <style>body{font-family:Tajawal,Arial;padding:24px}h1{font-size:18px}ol{columns:2;font-family:monospace;font-size:15px;line-height:2}</style>
    </head><body><h1>ZAD ACADEMY — أكواد شحن بقيمة ${value} ج.م</h1><ol>${generated.map((c) => `<li>${c}</li>`).join("")}</ol>
    <script>window.onload=function(){setTimeout(function(){window.print()},300)}</script></body></html>`);
    win.document.close();
  };

  const revoke = async (id) => {
    if (!window.confirm("إلغاء هذا الكود؟")) return;
    try {
      await api("zadStaff", "codes.revoke", { id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="أكواد الشحن" description="توليد أكواد محفظة آمنة — تُحفظ مشفّرة ولا تُعرض إلا مرة واحدة" />

      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="mb-4 inline-flex items-center gap-2 font-heading text-base font-bold"><Ticket className="h-4 w-4 text-accent" /> توليد دفعة جديدة</p>
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-bold">القيمة (جنيه)</span>
              <input type="number" min="1" value={value} onChange={(e) => setValue(e.target.value)} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">عدد الأكواد (حتى 200)</span>
              <input type="number" min="1" max="200" value={count} onChange={(e) => setCount(e.target.value)} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">تاريخ الانتهاء (اختياري)</span>
              <input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            </label>
            <button onClick={generate} disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} توليد الأكواد
            </button>
          </div>

          {generated.length > 0 && (
            <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-bold text-emerald-400">احفظ هذه الأكواد الآن — لن تُعرض مرة أخرى</p>
                <div className="flex gap-1">
                  <button onClick={copyAll} className="grid h-8 w-8 place-items-center rounded-lg border border-border" title="نسخ"><Copy className="h-3.5 w-3.5" /></button>
                  <button onClick={printCodes} className="grid h-8 w-8 place-items-center rounded-lg border border-border" title="طباعة"><Printer className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <div className="max-h-52 overflow-y-auto rounded-lg bg-background/70 p-2 font-mono text-[11px]" dir="ltr">
                {generated.map((c) => <div key={c} className="py-0.5">{c}</div>)}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="mb-4 font-heading text-base font-bold">الأكواد المسجلة</p>
          {error && <p className="mb-2 text-xs text-destructive">{error}</p>}
          {loading ? (
            <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : codes.length === 0 ? (
            <EmptyState title="لا توجد أكواد" description="ولّد أول دفعة شحن لتظهر هنا." />
          ) : (
            <div className="max-h-[420px] space-y-2 overflow-y-auto">
              {codes.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs">
                  <div>
                    <p className="font-mono text-[11px]" dir="ltr">{c.code_masked}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {money(c.value_piastres)} • {fmtDateTime(c.created_date)}
                      {c.redeemed_at ? ` • استُخدم ${fmtDateTime(c.redeemed_at)}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusMap[c.status]?.cls}`}>{statusMap[c.status]?.label}</span>
                    {c.status === "unused" && (
                      <button onClick={() => revoke(c.id)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-rose-400" title="إلغاء"><Ban className="h-3 w-3" /></button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}