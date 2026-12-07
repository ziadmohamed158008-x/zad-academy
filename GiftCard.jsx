import { Star, Package, MapPin, Ban, CheckCircle2, AlertTriangle } from "lucide-react";
import { Image } from "@/components/ui/image";
import { categoryEmoji, categoryLabel } from "@/lib/gifts";

export default function GiftCard({ gift, points, busy, onRedeem }) {
  const short = Math.max(0, Number(gift.cost_points || 0) - Number(points || 0));
  const affordable = short === 0;
  const blocked = gift.sold_out || gift.redeem_paused || gift.limit_reached;
  const reason = gift.sold_out ? "خلصت الكمية" : gift.redeem_paused ? "الاستبدال متوقف" : "وصلت للحد الأقصى";

  return (
    <div className="lift flex flex-col overflow-hidden rounded-2xl border border-border bg-card/60">
      <div className="relative h-36 w-full bg-muted">
        {gift.image_url ? (
          <Image src={gift.image_url} alt={gift.title} fittingType="fill" className="h-36 w-full object-cover" />
        ) : (
          <div className="grid h-36 w-full place-items-center text-4xl">{categoryEmoji(gift.category)}</div>
        )}
        <span className="absolute right-2 top-2 rounded-full bg-background/85 px-2 py-1 text-[10px] font-bold backdrop-blur">
          {categoryLabel(gift.category)}
        </span>
        {gift.stock !== null && (
          <span className="absolute left-2 top-2 rounded-full bg-background/85 px-2 py-1 text-[10px] font-bold backdrop-blur" dir="ltr">
            {gift.stock}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <p className="font-heading text-sm font-extrabold">{gift.title}</p>
        {gift.description && <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-muted-foreground">{gift.description}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 font-bold text-accent" dir="ltr">
            <Star className="h-3 w-3" /> {gift.cost_points}
          </span>
          {gift.pickup_location && (
            <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {gift.pickup_location}</span>
          )}
          {gift.max_per_student > 0 && (
            <span className="inline-flex items-center gap-1"><Package className="h-3 w-3" /> حد {gift.max_per_student}</span>
          )}
        </div>

        {!blocked && !affordable && (
          <p className="mt-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[10px] font-bold text-amber-300">
            ناقصك {short} نقطة — كمّل دروسك واجمعها
          </p>
        )}

        <button
          onClick={() => onRedeem(gift)}
          disabled={blocked || busy}
          className={
            blocked
              ? "press mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-muted py-2 text-[11px] font-bold text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
              : affordable
                ? "press mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60"
                : "press mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-500/10 py-2 text-[11px] font-bold text-amber-300 disabled:opacity-60"
          }
        >
          {blocked ? (
            <><Ban className="h-3.5 w-3.5" /> {reason}</>
          ) : affordable ? (
            <><CheckCircle2 className="h-3.5 w-3.5" /> استبدال النقاط</>
          ) : (
            <><AlertTriangle className="h-3.5 w-3.5" /> الرصيد غير كافي</>
          )}
        </button>
      </div>
    </div>
  );
}