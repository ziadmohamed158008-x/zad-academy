import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function GalleryLightbox({ photos = [], index = -1, onClose, onChange }) {
  const open = index >= 0 && index < photos.length;
  const photo = open ? photos[index] : null;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "ArrowRight") onChange?.((index + 1) % photos.length);
      if (e.key === "ArrowLeft") onChange?.((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, photos.length, onClose, onChange]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-3 backdrop-blur" onClick={onClose}>
      <button
        type="button"
        onClick={onClose}
        aria-label="إغلاق"
        className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/50 text-white"
      >
        <X className="h-5 w-5" />
      </button>

      {photos.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onChange?.((index + 1) % photos.length); }}
            aria-label="التالي"
            className="absolute right-2 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/50 text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onChange?.((index - 1 + photos.length) % photos.length); }}
            aria-label="السابق"
            className="absolute left-2 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/50 text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </>
      )}

      <div className="max-h-full w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
        <div className="overflow-hidden rounded-2xl border border-white/15 bg-black">
          <Image src={photo.image_url} alt={photo.title || "صورة"} className="max-h-[74vh] w-full" fittingType="fit" />
        </div>
        {(photo.title || photo.caption) && (
          <div className="mt-2 text-center">
            {photo.title && <p className="font-heading text-sm font-extrabold text-white">{photo.title}</p>}
            {photo.caption && <p className="mt-1 text-[11px] leading-relaxed text-white/70">{photo.caption}</p>}
          </div>
        )}
      </div>
    </div>
  );
}