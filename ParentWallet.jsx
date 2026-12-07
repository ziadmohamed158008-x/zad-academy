import { Wallet } from "lucide-react";
import { money, fmtDate } from "@/lib/format";

export default function ParentWallet({ wallet }) {
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="inline-flex items-center gap-2 text-sm font-bold"><Wallet className="h-4 w-4 text-primary" /> المحفظة والمدفوعات</p>
        <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-bold text-accent">{money(wallet.balance_piastres)}</span>
      </div>

      {wallet.transactions.length === 0 ? (
        <p className="text-[11px] text-muted-foreground">لا حركات مالية بعد.</p>
      ) : (
        <div className="space-y-1.5">
          {wallet.transactions.map((tx) => (
            <div key={tx.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2 text-[11px]">
              <div className="min-w-0">
                <p className="truncate font-bold">{tx.reason || "حركة محفظة"}</p>
                <p className="text-[10px] text-muted-foreground">{fmtDate(tx.created_date)} • {tx.method || "—"}</p>
              </div>
              <span className={`shrink-0 font-bold ${tx.direction === "credit" ? "text-emerald-400" : "text-rose-400"}`} dir="ltr">
                {tx.direction === "credit" ? "+" : "-"}{money(tx.amount_piastres)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}