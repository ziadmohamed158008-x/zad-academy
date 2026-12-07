import { useState } from "react";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

// مكتبة الردود السريعة: تصنيفات + ردود جاهزة تتحط في خانة الرد بضغطة
export default function QuickReplyPicker({ groups = [], onPick }) {
  const usable = groups.filter((g) => g.items?.length);
  const [active, setActive] = useState("");
  const current = usable.find((g) => g.key === active) || usable[0] || null;

  if (!usable.length) return null;

  return (
    <div className="rounded-xl border border-border bg-background/50 p-2">
      <div className="mb-1.5 flex flex-wrap gap-1">
        {usable.map((group) => (
          <button
            key={group.key}
            type="button"
            onClick={() => setActive(group.key)}
            className={cn(
              "rounded-full border px-2 py-0.5 text-[9px] font-bold",
              current?.key === group.key ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground",
            )}
          >
            {group.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1">
        {current?.items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onPick(item.text)}
            title={item.text}
            className="inline-flex max-w-full items-center gap-1 rounded-lg border border-border px-2 py-1 text-[9px] font-bold text-muted-foreground transition hover:border-primary/50 hover:text-primary"
          >
            <Zap className="h-2.5 w-2.5 shrink-0" />
            <span className="truncate">{item.text.slice(0, 42)}{item.text.length > 42 ? "…" : ""}</span>
          </button>
        ))}
      </div>
    </div>
  );
}