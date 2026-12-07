import { useEffect, useState } from "react";
import { BookOpen, Loader2, Receipt, ShoppingCart, Truck } from "lucide-react";
import StatCard from "@/components/StatCard";
import { api } from "@/lib/session";
import { money } from "@/lib/format";

export default function StoreStats() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadStaff", "store.stats").then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;

  const totals = data.totals || {};

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Receipt} label="إجمالي الطلبات" value={totals.orders || 0} hint={`${totals.cancelled || 0} ملغي`} />
        <StatCard icon={ShoppingCart} label="اشتروا الكتب" value={totals.purchased || 0} hint="مدفوع ومؤكد" tone="success" />
        <StatCard icon={BookOpen} label="حاجزين الكتب" value={totals.reserved || 0} hint="بانتظار كود الشراء" tone="warning" />
        <StatCard icon={Truck} label="تم التسليم" value={totals.delivered || 0} hint={money(totals.revenue || 0)} tone="accent" />
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="font-heading text-sm font-extrabold">التوزيع على الصفوف الدراسية</p>
        {(data.by_grade || []).length === 0 ? (
          <p className="mt-1 text-[11px] text-muted-foreground">لسه مفيش طلبات مسجلة.</p>
        ) : (
          <div className="mt-2 space-y-1.5">
            {data.by_grade.map((row) => (
              <div key={row.grade} className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background/50 px-3 py-2">
                <p className="min-w-0 flex-1 text-[11px] font-bold">{row.grade}</p>
                <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">شاري {row.purchased}</span>
                <span className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-400">حاجز {row.reserved}</span>
                <span className="text-[10px] font-bold text-muted-foreground">{money(row.revenue)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="font-heading text-sm font-extrabold">تفاصيل كل كتاب</p>
        {(data.items || []).length === 0 ? (
          <p className="mt-1 text-[11px] text-muted-foreground">مفيش كتب في المتجر.</p>
        ) : (
          <div className="mt-2 space-y-2">
            {data.items.map((book) => (
              <div key={book.id} className="rounded-xl border border-border bg-background/50 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="min-w-0 flex-1 truncate text-xs font-extrabold">{book.title}</p>
                  <span className="text-[10px] text-muted-foreground">{book.grade} • {money(book.price_piastres)} • مخزون {book.stock}</span>
                  <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">شاري {book.purchased}</span>
                  <span className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-400">حاجز {book.reserved}</span>
                </div>
                {book.by_grade?.length > 0 && (
                  <p className="mt-1.5 flex flex-wrap gap-1.5 text-[9px] text-muted-foreground">
                    {book.by_grade.map((row) => (
                      <span key={row.grade} className="rounded-md border border-border px-1.5 py-0.5">{row.grade}: شاري {row.purchased} • حاجز {row.reserved}</span>
                    ))}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
        {data.unknown_book?.reserved > 0 || data.unknown_book?.purchased > 0 ? (
          <p className="mt-2 text-[10px] text-muted-foreground">طلبات على كتب محذوفة: شاري {data.unknown_book.purchased} • حاجز {data.unknown_book.reserved}</p>
        ) : null}
      </div>
    </div>
  );
}