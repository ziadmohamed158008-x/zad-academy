import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Gift, Star, Sparkles, Coins, Loader2, AlertCircle, ChevronLeft } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import GiftCard from "@/components/gifts/GiftCard";
import { GIFT_STATUS_LABEL, GIFT_STATUS_STYLE } from "@/lib/gifts";
import { SkeletonGrid } from "@/components/motion/Skeleton";
import Reveal from "@/components/motion/Reveal";
import AnimatedBar from "@/components/motion/AnimatedBar";
import { celebrate } from "@/lib/motion";
import { api } from "@/lib/session";
import notify from "@/lib/toast";

export default function PortalGifts() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [done, setDone] = useState(null);

  const load = () => api("zadPortal", "gifts.store").then(setData).catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  // مينفعش نفتح تأكيد الاستبدال لو النقاط أقل من المطلوب — بنقول للطالب ناقصه كام
  const openConfirm = (gift) => {
    if (!data.can_redeem) {
      setError("الاستبدال متاح للطالب من حسابه");
      return;
    }
    const short = Number(gift.cost_points || 0) - Number(data.points || 0);
    if (short > 0) {
      const message = `نقاطك غير كافية — ناقصك ${short} نقطة لاستبدال «${gift.title}»`;
      setError(message);
      notify.error("الرصيد غير كافي", message);
      return;
    }
    setError("");
    setConfirm(gift);
  };

  const redeem = async (gift) => {
    setBusy(gift.id);
    setError("");
    try {
      const res = await api("zadPortal", "gifts.redeem", { reward_id: gift.id });
      setConfirm(null);
      setDone(res.order);
      celebrate({ particles: 80 });
      notify.success("تم استبدال نقاطك بنجاح", res.order?.reward_title || gift.title);
      await load();
    } catch (err) {
      setError(err.message);
      notify.error("تعذر الاستبدال", err.message);
    } finally {
      setBusy("");
    }
  };

  if (!data && !error) {
    return (
      <div className="space-y-4">
        <PageHeader title="متجر الهدايا" description="بنجهّز متجرك…" />
        <SkeletonGrid count={6} />
      </div>
    );
  }

  if (!data) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;

  return (
    <div className="space-y-4">
      <PageHeader
        title="متجر الهدايا ZAD REWARDS"
        description="حوّل نقاطك لهدية حقيقية — واستلمها بالـ QR من السنتر"
        sticker={null}
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {!data.enabled ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
          <AlertCircle className="empty-float mx-auto mb-2 h-9 w-9 text-muted-foreground" />
          <p className="font-heading text-base font-bold">متجر الهدايا غير مفعّل حاليًا</p>
          <p className="mt-1 text-xs text-muted-foreground">نقاطك محفوظة — المتجر هيرجع قريبًا 💙</p>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Reveal className="rounded-2xl border border-primary/30 bg-primary/10 p-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Star className="h-3.5 w-3.5 text-primary" /> رصيد النقاط</p>
              <p className="mt-1 font-heading text-3xl font-extrabold text-primary" dir="ltr">{data.points}</p>
            </Reveal>
            <Reveal delay={80} className="rounded-2xl border border-border bg-card/60 p-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Sparkles className="h-3.5 w-3.5 text-emerald-400" /> إجمالي النقاط المكتسبة</p>
              <p className="mt-1 font-heading text-3xl font-extrabold text-emerald-400" dir="ltr">{data.earned}</p>
            </Reveal>
            <Reveal delay={160} className="rounded-2xl border border-border bg-card/60 p-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Coins className="h-3.5 w-3.5 text-amber-400" /> إجمالي النقاط المستبدلة</p>
              <p className="mt-1 font-heading text-3xl font-extrabold text-amber-400" dir="ltr">{data.spent}</p>
            </Reveal>
          </div>

          {(() => {
            const next = data.rewards.filter((r) => r.cost_points > data.points).sort((a, b) => a.cost_points - b.cost_points)[0];
            if (!next) return null;
            return (
              <div className="rounded-2xl border border-border bg-card/60 p-4">
                <AnimatedBar
                  value={(data.points / next.cost_points) * 100}
                  label={`أقرب هدية: ${next.title} — باقي ${next.cost_points - data.points} نقطة`}
                />
              </div>
            );
          })()}

          {!data.store_enabled && (
            <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-300">
              الاستبدال متوقف مؤقتًا من الإدارة — تقدر تتصفح الهدايا بس.
            </p>
          )}

          <div className="rounded-2xl border border-border bg-card/40 p-4">
            <p className="mb-3 inline-flex items-center gap-2 font-heading text-base font-bold"><Gift className="h-4 w-4 text-accent" /> الهدايا المتاحة</p>
            {data.rewards.length === 0 ? (
              <div className="py-10 text-center">
                <div className="empty-float mx-auto mb-2 text-4xl">🎁</div>
                <p className="text-sm font-bold">مفيش هدايا معروضة دلوقتي</p>
                <p className="mt-1 text-[11px] text-muted-foreground">الإدارة بتجهّز هدايا جديدة — كمّل دروسك واجمع نقاط 💙</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {data.rewards.map((gift, i) => (
                  <Reveal key={gift.id} delay={i * 60}>
                    <GiftCard
                      gift={gift}
                      points={data.points}
                      busy={busy === gift.id}
                      onRedeem={openConfirm}
                    />
                  </Reveal>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="inline-flex items-center gap-2 text-sm font-bold"><Sparkles className="h-4 w-4 text-accent" /> طلباتي وهداياي</p>
              <Link to="/portal/points" className="text-[11px] font-bold text-primary hover:underline">سجل النقاط</Link>
            </div>
            {data.orders.length === 0 ? (
              <p className="py-6 text-center text-[11px] text-muted-foreground">لا طلبات بعد — اختار هدية واستبدل نقاطك.</p>
            ) : (
              <div className="space-y-2">
                {data.orders.map((o) => (
                  <Link
                    key={o.id}
                    to={`/portal/gifts/order/${o.id}`}
                    className="lift flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{o.reward_title}</p>
                      <p className="text-[10px] text-muted-foreground" dir="ltr">{o.order_no} · {o.cost_points} pts</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${GIFT_STATUS_STYLE[o.status]}`}>
                        {GIFT_STATUS_LABEL[o.status]}
                      </span>
                      <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {confirm && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setConfirm(null)}>
          <div className="reveal w-full max-w-sm rounded-3xl border border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary"><Gift className="h-7 w-7" /></div>
            <h3 className="mt-3 text-center font-heading text-lg font-extrabold">تأكيد الاستبدال</h3>
            <p className="mt-1 text-center text-xs leading-6 text-muted-foreground">
              هتستبدل <b className="text-foreground">{confirm.cost_points}</b> نقطة بـ «{confirm.title}». الخصم نهائي ومش بيرجع إلا لو الطلب اتلغى.
            </p>
            <div className="mt-3 rounded-xl border border-border bg-background/60 px-3 py-2 text-center text-[11px]" dir="ltr">
              {data.points} − {confirm.cost_points} = <b className="text-primary">{data.points - confirm.cost_points}</b>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button onClick={() => setConfirm(null)} className="press rounded-xl border border-border py-2.5 text-xs font-bold text-muted-foreground">إلغاء</button>
              <button
                onClick={() => redeem(confirm)}
                disabled={!!busy}
                className="press inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Star className="h-4 w-4" />} تأكيد الاستبدال
              </button>
            </div>
          </div>
        </div>
      )}

      {done && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setDone(null)}>
          <div className="reveal w-full max-w-sm rounded-3xl border border-emerald-500/40 bg-card p-5 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-emerald-500/15 text-3xl">🎉</div>
            <h3 className="mt-3 font-heading text-lg font-extrabold">تم استبدال نقاطك بنجاح!</h3>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">طلبك رقم <b dir="ltr">{done.order_no}</b> وصل للإدارة — هتوصلك إشعارات بكل مرحلة.</p>
            <Link to={`/portal/gifts/order/${done.id}`} onClick={() => setDone(null)} className="press mt-4 inline-flex w-full items-center justify-center rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground">
              تتبع الطلب
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}