import { cn } from "@/lib/utils";

export default function Brand({ size = "md", showTeacher = false, className }) {
  const dims = {
    sm: { box: "h-9 w-9", title: "text-base", sub: "text-[10px]" },
    md: { box: "h-11 w-11", title: "text-lg", sub: "text-[11px]" },
    lg: { box: "h-14 w-14", title: "text-2xl", sub: "text-xs" },
  }[size];

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className={cn(
          "relative grid place-items-center rounded-2xl bg-gradient-to-br from-[hsl(217_91%_60%)] to-[hsl(196_92%_50%)] shadow-[0_10px_30px_-12px_hsl(217_91%_50%/0.9)]",
          dims.box
        )}
      >
        <span className="font-heading text-lg font-extrabold text-[hsl(222_47%_8%)]">Z</span>
        <span className="absolute -bottom-1 -left-1 h-2.5 w-2.5 rounded-full bg-[hsl(196_92%_60%)] ring-2 ring-background" />
      </div>
      <div className="leading-tight">
        <div className={cn("font-heading font-extrabold tracking-tight", dims.title)}>
          ZAD <span className="text-gradient">ACADEMY</span>
        </div>
        <div className={cn("text-muted-foreground", dims.sub)}>
          {showTeacher ? "مستر خالد أبو العنين" : "منصة تعليم اللغة الإنجليزية"}
        </div>
      </div>
    </div>
  );
}