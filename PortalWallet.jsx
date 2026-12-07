import { useEffect, useState } from "react";
import { Loader2, Wallet, Ticket, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { api } from "@/lib/session";
import { money, fmtDateTime } from "@/lib/format";

export default function PortalWallet() {
  const [data, setData] = useState(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const load = () => {
    api("zadPortal", "wallet")
      .then(setData)
      .catch((err) => setError(err.message));
  };

  useEffect(() => { load(); }, []);

  const redeem = async () => {
    setBusy(true);
    setError("");
    setNote("");
    try {
      const res = await api("zadPortal", "redeem", { code });
      setNote(`تم شحن ${money(res.amount_piastres)} إلى محفظتك بنجاح`);
      setCode("");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!data) {
    return (
      <div className="space-y-3">
        <PageHeader title="المحفظة" description="رصيدك وكل حركات الشحن والشراء" />
        {error ? (
          <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>
        ) : (
          <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader title="المحفظة" description="رصيدك وكل حركات الشحن والشراء" />

      <div className="grid gap-4 md:grid-cols-[1fr_1.2fr]">
        <div className="rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/20 via-card to-accent/10 p-6">
          <p className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground"><Wallet className="h-4 w-4 text-accent" /> الرصيد الحالي</p>
          <p className="mt-3 font-heading text-4xl font-extrabold text-accent">{money(data.wallet.balance_piastres)}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">تُخصم قيمة الكورسات وحصص السنتر من هذا الرصيد</p>

          {data.can_redeem && (
            <div className="mt-5">
              <label className="mb-1.5 block text-[11px] font-bold">كود الشحن</label>
              <div className="flex gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="XXXX-XXXX-XXXX"
                  dir="ltr"
                  className="flex-1 rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-left font-mono text-xs"
                />
                <button onClick={redeem} disabled={busy || !code} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-50">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ticket className="h-4 w-4" />} شحن
                </button>
              </div>
            </div>
          )}

          {note && <p className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] font-semibold text-emerald-400">{note}</p>}
          {error && <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] font-semibold text-destructive">{error}</p>}
        </div>

        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="mb-3 font-heading text-base font-bold">سجل الحركات</p>
          {data.transactions.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">لا توجد حركات بعد.</p>
          ) : (
            <div className="max-h-[420px] space-y-2 overflow-y-auto">
              {data.transactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className={`grid h-7 w-7 place-items-center rounded-lg ${t.direction === "credit" ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"}`}>
                      {t.direction === "credit" ? <ArrowDownLeft className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
                    </span>
                    <div>
                      <p className="text-[11px] font-bold">{t.reason || (t.direction === "credit" ? "شحن" : "خصم")}</p>
                      <p className="text-[10px] text-muted-foreground">{fmtDateTime(t.created_date)}</p>
                    </div>
                  </div>
                  <p className={`text-xs font-bold ${t.direction === "credit" ? "text-emerald-400" : "text-rose-400"}`}>
                    {t.direction === "credit" ? "+" : "−"}{money(t.amount_piastres)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}