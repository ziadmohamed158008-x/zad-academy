import Brand from "@/components/Brand";

export default function BrandLoader({ full = true, label = "بنحضّرلك المنصة…" }) {
  return (
    <div className={full ? "aurora grid min-h-screen place-items-center bg-background px-4" : "grid place-items-center py-16"}>
      <div className="flex flex-col items-center">
        <div className="relative grid place-items-center">
          <span className="absolute h-24 w-24 animate-ping rounded-full border border-primary/30" />
          <span className="absolute h-20 w-20 rounded-full bg-primary/10 blur-xl" />
          <div className="relative">
            <Brand size="lg" showTeacher />
          </div>
        </div>
        <div className="mt-7 h-1 w-44 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/3 animate-[zad-slide_1.3s_ease-in-out_infinite] rounded-full bg-gradient-to-l from-primary to-accent" />
        </div>
        <p className="mt-3 text-[11px] font-bold text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}