import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

/**
 * سلايدر معرض الصور — بيتحرك لوحده، وفيه أسهم ونقاط، وكل صورة بوصفها.
 */
export default function GallerySlider({ photos = [], to = "/gallery", moreLabel = "شوف كل الصور" }) {
  const list = (photos || []).filter((p) => p?.image_url);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index > list.length - 1) setIndex(0);
  }, [list.length, index]);

  useEffect(() => {
    if (list.length < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % list.length), 5200);
    return () => clearInterval(timer);
  }, [list.length]);

  if (!list.length) return null;
  const active = list[index];
  const go = (step) => setIndex((i) => (i + step + list.length) % list.length);

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-border bg-card/70 shadow-[0_30px_80px_-50px_hsl(var(--primary))]">
      <div className="relative aspect-[4/3] w-full sm:aspect-[16/9] lg:aspect-[21/9]">
        {list.map((photo, i) => (
          <div
            key={photo.id || i}
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              i === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <Image src={photo.image_url} alt={photo.title || "صورة من المنصة"} className="h-full w-full" fittingType="fill" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
          </div>
        ))}

        <div className="absolute inset-x-0 bottom-0 p-4 md:p-6">
          {active.album && (
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary/90 px-2.5 py-1 text-[10px] font-extrabold text-primary-foreground">
              <Images className="h-3 w-3" /> {active.album}
            </span>
          )}
          {active.title && <p className="font-heading text-base font-extrabold text-white md:text-2xl">{active.title}</p>}
          {active.caption && <p className="mt-1 max-w-2xl text-[11px] leading-relaxed text-white/75 md:text-xs">{active.caption}</p>}
        </div>

        {list.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="الصورة السابقة"
              className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur transition hover:bg-black/65"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="الصورة التالية"
              className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur transition hover:bg-black/65"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-card/80 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          {list.slice(0, 10).map((photo, i) => (
            <button
              key={photo.id || i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`صورة ${i + 1}`}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === index ? "w-6 bg-primary" : "w-1.5 bg-border hover:bg-primary/50",
              )}
            />
          ))}
        </div>
        <Link to={to} className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-primary hover:underline">
          {moreLabel} <ChevronLeft className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}