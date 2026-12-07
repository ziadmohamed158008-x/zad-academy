import { useEffect, useState } from "react";
import { Image } from "@/components/ui/image";
import { Images, Plus } from "lucide-react";

const STEP = 48;

/** شبكة صور المعرض — بتعرض أول ٤٨ صورة وزر يزود الباقي (الألبوم ممكن يكون فيه مئات) */
export default function GalleryGrid({ photos = [], onOpen }) {
  const [limit, setLimit] = useState(STEP);

  useEffect(() => {
    setLimit(STEP);
  }, [photos]);

  const visible = photos.slice(0, limit);
  const remaining = photos.length - visible.length;

  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4">
        {visible.map((photo, index) => (
          <button
            key={photo.id || index}
            type="button"
            onClick={() => onOpen?.(index)}
            style={{ animationDelay: `${Math.min(index, 16) * 35}ms` }}
            className="card-hover play-question-in group relative overflow-hidden rounded-2xl border border-border bg-card/60 text-right"
          >
            <div className="aspect-square w-full overflow-hidden">
              <Image
                src={photo.image_url}
                alt={photo.title || "صورة"}
                className="h-full w-full transition duration-500 group-hover:scale-105"
                fittingType="fill"
              />
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-2.5">
              {photo.album && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/85 px-2 py-0.5 text-[9px] font-extrabold text-primary-foreground">
                  <Images className="h-2.5 w-2.5" /> {photo.album}
                </span>
              )}
              {photo.title && <p className="mt-1 line-clamp-1 text-[11px] font-bold text-white">{photo.title}</p>}
            </div>
          </button>
        ))}
      </div>

      {remaining > 0 && (
        <button
          type="button"
          onClick={() => setLimit((value) => value + STEP)}
          className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 py-3 text-xs font-extrabold text-primary transition hover:bg-primary/20"
        >
          <Plus className="h-4 w-4" /> شوف {Math.min(STEP, remaining)} صورة كمان ({visible.length} من {photos.length})
        </button>
      )}
    </div>
  );
}