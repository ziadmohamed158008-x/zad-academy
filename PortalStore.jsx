import { useEffect, useState } from "react";
import { Loader2, ShoppingBag, BookMarked, ArrowRight, KeyRound, CheckCircle2, Package } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import StoreSteps from "@/components/store/StoreSteps";
import OrderTracker from "@/components/store/OrderTracker";
import StoreInvoice from "@/components/store/StoreInvoice";
import { Image } from "@/components/ui/image";
import { api, getSession } from "@/lib/session";
import { money, fmtDateTime } from "@/lib/format";
import notify from "@/lib/toast";

const METHODS = [
  { value: "wallet", label: "محفظة الطالب (خصم فوري)" },
  { value: "center_code", label: "كود السنتر (من الإدارة)" },
  { value: "cash", label: "نقدي بالسنتر" },
  { value: "transfer", label: "تحويل / فودافون كاش" },
];

export default function PortalStore() {
  const profile = getSession()?.profile || {};
  const [tab, setTab] = useState("store");
  const [books, setBooks] = useState(null);
  const [orders, setOrders] = useState([]);
  const [stage, setStage] = useState("browse");
  const [book, setBook] = useState(null);
  const [order, setOrder] = useState(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [balance, setBalance] = useState(0);
  const [form, setForm] = useState({
    full_name: profile.full_name || "",
    student_code: profile.code || "",
    phone: profile.contact_phone || "",
    guardian_phone: profile.guardian_phone || "",
    payment_method: "wallet",
    type: "purchase",
    code: "",
    note: "",
  });

  const load = async () => {
    try {
      const [b, o] = await Promise.all([api("zadPortal", "shop.books"), api("zadPortal", "shop.orders")]);
      setBooks(b.items);
      setOrders(o.items);
      setBalance(Number(b.balance_piastres || 0));
    } catch (err) {
      setError(err.message);
      notify.error("تعذر تحميل المتجر", err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startOrder = (item) => {
    if (item.owned) {
      setError("إنت اشتريت الكتاب ده بالفعل ✅ — موجود في «طلباتي»");
      setTab("orders");
      return;
    }
    setBook(item);
    setOrder(null);
    setCode("");
    setError("");
    setStage("form");
    setTab("store");
  };

  const createOrder = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await api("zadPortal", "shop.order_create", { ...form, book_id: book.id });
      setOrder(res.order);
      if (res.order.status === "confirmed") {
        notify.success("تم الشراء بنجاح ✅", `${book.title} — تقدر تستلمه من السنتر`);
        setStage("done");
      } else {
        notify.info("تم إنشاء الطلب", "ادفع في السنتر وخد كود الشراء لتأكيد الطلب");
        setStage("code");
      }
      await load();
    } catch (err) {
      setError(err.message);
      notify.error("تعذر إتمام الطلب", err.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmCode = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await api("zadPortal", "shop.order_code", { order_id: order.id, code });
      setOrder(res.order);
      setStage("done");
      notify.success("تم تأكيد طلبك ✅", "تقدر تستلم الكتاب من السنتر");
      await load();
    } catch (err) {
      setError(err.message);
      notify.error("كود غير صحيح", err.message);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setStage("browse");
    setBook(null);
    setOrder(null);
    setCode("");
    setError("");
  };

  return (
    <div>
      <PageHeader title="ZAD STORE" description="كتب الأكاديمية — اشتري أو احجز، وبكود الشراء يتم تأكيد طلبك" />

      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { value: "store", label: "المتجر", icon: ShoppingBag },
          { value: "orders", label: `طلباتي (${orders.length})`, icon: BookMarked },
        ].map((item) => (
          <button
            key={item.value}
            onClick={() => setTab(item.value)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-[11px] font-bold ${
              tab === item.value ? "border-primary bg-primary/10 text-primary" : "border-border bg-card/50 text-muted-foreground"
            }`}
          >
            <item.icon className="h-4 w-4" /> {item.label}
          </button>
        ))}
      </div>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      {tab === "orders" ? (
        <OrdersTab orders={orders} />
      ) : (
        <>
          <StoreSteps active={stage === "browse" ? 0 : stage === "form" ? 1 : stage === "code" ? 2 : 3} />

          {stage === "browse" && (
            <Browse books={books} onPick={startOrder} />
          )}

          {stage === "form" && book && (
            <div className="rounded-2xl border border-border bg-card/60 p-5">
              <p className="font-heading text-base font-bold">{book.title}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{money(book.price_piastres)} • المتاح {book.stock} نسخة</p>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Field label="الاسم ثلاثي" value={form.full_name} onChange={(v) => setForm({ ...form, full_name: v })} placeholder="مثال: محمد أحمد علي" />
                <Field label="كود الطالب" value={form.student_code} onChange={(v) => setForm({ ...form, student_code: v.toUpperCase() })} placeholder="ZAD-00000" mono />
                <Field label="رقم موبايلك" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="01xxxxxxxxx" mono />
                <Field label="رقم ولي الأمر" value={form.guardian_phone} onChange={(v) => setForm({ ...form, guardian_phone: v })} placeholder="01xxxxxxxxx" mono />
                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold">نوع الطلب</span>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
                    <option value="purchase">شراء</option>
                    <option value="reserve">حجز</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[10px] font-bold">طريقة الدفع</span>
                  <select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
                    {METHODS.map((m) => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </label>

                {form.payment_method === "center_code" && (
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-[10px] font-bold">كود السنتر</span>
                    <input
                      value={form.code || ""}
                      onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                      placeholder="ZAD-XXXX-XXXX"
                      dir="ltr"
                      className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2.5 text-center font-mono text-sm tracking-widest"
                    />
                  </label>
                )}

                {form.payment_method === "wallet" && (
                  <div className="sm:col-span-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2.5 text-[11px] font-semibold text-primary">
                    رصيد محفظتك: {money(balance)} — هيتخصم {money(book.price_piastres)} فورًا من الرصيد.
                  </div>
                )}
              </div>

              <div className="mt-4 flex gap-2">
                <button onClick={createOrder} disabled={busy} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                  {form.payment_method === "wallet"
                    ? "ادفع من المحفظة واشترِ"
                    : form.payment_method === "center_code"
                    ? "تأكيد بكود السنتر"
                    : "متابعة لكود الشراء"}
                </button>
                <button onClick={reset} className="rounded-xl border border-border px-4 text-xs font-bold text-muted-foreground">رجوع</button>
              </div>
            </div>
          )}

          {stage === "code" && order && (
            <div className="rounded-2xl border border-border bg-card/60 p-5">
              <p className="inline-flex items-center gap-2 font-heading text-base font-bold"><KeyRound className="h-4 w-4 text-accent" /> خطوة أخيرة: كود الشراء</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                بعد ما تدفع في السنتر أو بتحويل، الإدارة بتديك كود شراء خاص بطلبك — اكتبه هنا لتأكيد الطلب.
              </p>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="ZAD-XXXX-XXXX"
                dir="ltr"
                className="mt-3 w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-center font-mono text-sm tracking-widest"
              />
              <button onClick={confirmCode} disabled={busy || code.trim().length < 6} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} تأكيد الكود
              </button>
              <div className="mt-3">
                <OrderTracker order={order} />
              </div>
            </div>
          )}

          {stage === "done" && order && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-center">
                <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-400" />
                <p className="font-heading text-base font-bold text-emerald-400">
                  تم {order.type === "reserve" ? "حجز" : "شراء"} الكتاب بنجاح
                </p>
                <p className="mt-1 text-[11px] text-foreground/80">تابع حالة طلبك لحد ما تستلم الكتاب من السنتر.</p>
              </div>
              <StoreInvoice order={order} />
              <OrderTracker order={order} />
              <button onClick={reset} className="w-full rounded-xl border border-border py-2.5 text-xs font-bold text-muted-foreground">
                شراء كتاب آخر
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Browse({ books, onPick }) {
  if (!books) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!books.length) return <EmptyState title="المتجر فاضي حاليًا" description="هنعلن هنا أول ما تنزل كتب جديدة." />;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {books.map((b) => (
        <div key={b.id} className="card-hover flex flex-col overflow-hidden rounded-2xl border border-border bg-card/60">
          <div className="relative aspect-[4/3] bg-muted">
            {b.cover_url ? (
              <Image src={b.cover_url} alt={b.title} className="h-full w-full" fittingType="fill" />
            ) : (
              <div className="grid h-full place-items-center text-muted-foreground"><Package className="h-8 w-8" /></div>
            )}
            {b.owned ? (
              <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
                <CheckCircle2 className="h-3 w-3" /> تم الشراء
              </span>
            ) : b.for_my_grade && (
              <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">لصفك</span>
            )}
          </div>
          <div className="flex flex-1 flex-col p-3.5">
            <p className="font-heading text-sm font-bold">{b.title}</p>
            {b.author && <p className="text-[10px] text-muted-foreground">{b.author}</p>}
            {b.description && <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-muted-foreground">{b.description}</p>}
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="font-bold text-accent">{money(b.price_piastres)}</span>
              <span className={b.in_stock ? "text-emerald-400" : "text-rose-400"}>
                {b.in_stock ? `متوفر ${b.stock}` : "خلص"}
              </span>
            </div>
            <button
              onClick={() => onPick(b)}
              disabled={!b.in_stock || b.owned}
              className={`mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-bold disabled:opacity-100 ${
                b.owned ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-400" : "bg-primary text-primary-foreground disabled:opacity-50"
              }`}
            >
              {b.owned ? <><CheckCircle2 className="h-3.5 w-3.5" /> تم الشراء</> : <><ShoppingBag className="h-3.5 w-3.5" /> شراء / حجز</>}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function OrdersTab({ orders }) {
  if (!orders.length) return <EmptyState title="لا طلبات بعد" description="اختار كتاب من المتجر وابدأ أول طلب." />;
  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <div key={o.id} className="rounded-2xl border border-border bg-card/60 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-heading text-sm font-bold">{o.book_title}</p>
              <p className="text-[10px] text-muted-foreground">{fmtDateTime(o.created_date)} • {o.type === "reserve" ? "حجز" : "شراء"}</p>
            </div>
            <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-bold text-muted-foreground">{money(o.price_piastres)}</span>
          </div>
          <OrderTracker order={o} />
          <div className="mt-3">
            <StoreInvoice order={o} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, mono }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-bold">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        dir={mono ? "ltr" : undefined}
        className={`w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs ${mono ? "font-mono" : ""}`}
      />
    </label>
  );
}