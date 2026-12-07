export default function StatCard({ icon: Icon, label, value, hint, tone = "primary" }) {
  const tones = {
    primary: "from-primary/20 to-primary/5 text-primary",
    accent: "from-accent/20 to-accent/5 text-accent",
    success: "from-emerald-500/20 to-emerald-500/5 text-emerald-400",
    warning: "from-amber-500/20 to-amber-500/5 text-amber-400",
    danger: "from-rose-500/20 to-rose-500/5 text-rose-400",
  };

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5 transition hover:border-primary/30">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted-foreground">{label}</p>
          <p className="mt-2 font-heading text-2xl font-extrabold">{value}</p>
          {hint && <p className="mt-1 truncate text-[11px] text-muted-foreground">{hint}</p>}
        </div>
        {Icon && (
          <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${tones[tone] || tones.primary}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}