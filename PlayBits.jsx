export function PlayStat({ label, value, hint, icon, tone = "text-primary" }) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 px-3.5 py-3 backdrop-blur">
      <p className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
        {icon && <span>{icon}</span>}
        {label}
      </p>
      <p className={`mt-1 font-heading text-xl font-extrabold ${tone}`} dir="ltr">{value}</p>
      {hint && <p className="mt-0.5 text-[10px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function PlayProgress({ percent = 0, tone = "from-primary to-accent" }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
      <div className={`h-full rounded-full bg-gradient-to-l ${tone} transition-all duration-700`} style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
    </div>
  );
}

export function PlaySection({ title, subtitle, action, children }) {
  return (
    <section className="mt-6">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-heading text-lg font-extrabold">{title}</h2>
          {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}