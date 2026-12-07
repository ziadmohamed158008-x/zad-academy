export default function RegisterField({ label, icon: Icon, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold">
        {Icon && <Icon className="h-3.5 w-3.5 text-accent" />}
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[10px] text-muted-foreground">{hint}</span>}
    </label>
  );
}