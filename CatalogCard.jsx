import { Play, Pin, Video } from "lucide-react";
import { Image } from "@/components/ui/image";

export const CATEGORY_LABELS = {
  intro: "تعريف بالمنصة",
  courses: "الكورسات",
  center: "السنتر",
  exams: "الامتحانات",
  other: "أخرى",
};

export default function CatalogCard({ item, onOpen }) {
  return (
    <button
      onClick={() => onOpen(item)}
      className="card-hover group overflow-hidden rounded-2xl border border-border bg-card/60 text-right"
    >
      <div className="relative aspect-video bg-muted">
        {item.cover_url ? (
          <Image src={item.cover_url} alt={item.title} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center aurora text-muted-foreground">
            <Video className="h-7 w-7" />
          </div>
        )}
        <span className="absolute inset-0 grid place-items-center bg-black/25 opacity-0 transition group-hover:opacity-100">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground">
            <Play className="h-5 w-5" />
          </span>
        </span>
        {item.pinned && (
          <span className="absolute end-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary/90 px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
            <Pin className="h-3 w-3" /> مثبّت
          </span>
        )}
      </div>
      <div className="p-4">
        <span className="text-[10px] font-bold text-accent">{CATEGORY_LABELS[item.category] || "أخرى"}</span>
        <p className="mt-1 font-heading text-sm font-bold">{item.title}</p>
        {item.summary && <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">{item.summary}</p>}
      </div>
    </button>
  );
}