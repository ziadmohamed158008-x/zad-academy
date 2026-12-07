const STEPS = ["اختار الكتاب", "بياناتك", "كود الشراء", "الفاتورة"];

export default function StoreSteps({ active }) {
  return (
    <div className="mb-5 flex items-center gap-2 rounded-2xl border border-border bg-card/60 p-3">
      {STEPS.map((label, index) => (
        <div key={label} className="flex flex-1 items-center gap-2">
          <span
            dir="ltr"
            className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
              index <= active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            {index + 1}
          </span>
          <span className={`hidden text-[11px] font-bold sm:block ${index <= active ? "text-foreground" : "text-muted-foreground"}`}>
            {label}
          </span>
          {index < STEPS.length - 1 && (
            <span className={`h-0.5 flex-1 rounded ${index < active ? "bg-primary" : "bg-border"}`} />
          )}
        </div>
      ))}
    </div>
  );
}