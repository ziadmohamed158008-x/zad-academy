import { useState } from "react";
import { Coins, Check, Lock, ShoppingBag } from "lucide-react";

const TONE = {
  blue: "bg-primary/12 text-primary ring-primary/25",
  emerald: "bg-emerald-500/12 text-emerald-400 ring-emerald-500/25",
  amber: "bg-amber-500/12 text-amber-400 ring-amber-500/25",
  violet: "bg-violet-500/12 text-violet-300 ring-violet-500/25",
  rose: "bg-rose-500/12 text-rose-400 ring-rose-500/25",
};

export default function AvatarShop({ state, busy = false, onBuy, onEquip }) {
  const [tab, setTab] = useState("all");
  const items = (state?.items || []).filter((item) => tab === "all" || item.category === tab);
  const categories = state?.categories || [];

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold">
          <ShoppingBag className="h-4 w-4 text-accent" /> متجر الشخصية
        </p>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/12 px-2.5 py-1 text-[11px] font-bold text-amber-400">
          <Coins className="h-3.5 w-3.5" /> {state?.points ?? 0} نقطة
        </span>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {[{ value: "all", label: "الكل" }, ...categories].map((c) => (
          <button
            key={c.value}
            onClick={() => setTab(c.value)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
              tab === c.value ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-[11px] text-muted-foreground">
          مفيش عناصر في القسم ده لسه.
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {items.map((item) => {
            const locked = Number(item.level_required || 0) > Number(state?.xp || 0) && !item.owned;
            const affordable = Number(item.cost_points || 0) <= Number(state?.points || 0);
            return (
              <div key={item.id} className="flex items-center gap-2.5 rounded-xl border border-border bg-background/50 p-2.5">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg ring-1 ${TONE[item.color]}`}>{item.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold">{item.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {item.owned ? "متاح في شخصيتك" : `${item.cost_points} نقطة`}
                    {item.level_required > 0 && !item.owned ? ` • يفتح عند ${item.level_required} نقطة` : ""}
                  </p>
                </div>
                {item.owned ? (
                  item.equipped ? (
                    <button
                      onClick={() => onEquip({ category: item.category, item_id: "" })}
                      disabled={busy}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1.5 text-[10px] font-bold text-emerald-400 disabled:opacity-60"
                    >
                      <Check className="h-3 w-3" /> مستخدم
                    </button>
                  ) : (
                    <button
                      onClick={() => onEquip({ category: item.category, item_id: item.id })}
                      disabled={busy}
                      className="shrink-0 rounded-lg border border-primary/40 px-2 py-1.5 text-[10px] font-bold text-primary disabled:opacity-60"
                    >
                      استخدم
                    </button>
                  )
                ) : (
                  <button
                    onClick={() => onBuy(item)}
                    disabled={busy || locked || !affordable}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary px-2 py-1.5 text-[10px] font-bold text-primary-foreground disabled:opacity-40"
                  >
                    {locked ? <Lock className="h-3 w-3" /> : <Coins className="h-3 w-3" />}
                    افتح
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}