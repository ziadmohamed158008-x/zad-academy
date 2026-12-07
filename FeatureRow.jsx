import { Ban, EyeOff, Pencil, Power } from "lucide-react";
import { featureIcon } from "@/lib/featureIcons";
import { cn } from "@/lib/utils";

const STATUS = {
  active: { label: "مفعّلة", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  disabled: { label: "موقوفة", className: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
  hidden: { label: "مخفية", className: "bg-slate-500/15 text-slate-300 border-slate-500/30" },
};

export default function FeatureRow({ feature, checked, onCheck, onStatus, onEdit, busy }) {
  const Icon = featureIcon(feature.icon);
  const status = STATUS[feature.status] || STATUS.active;

  return (
    <div className={cn(
      "flex flex-wrap items-center gap-3 rounded-2xl border bg-card/60 p-3 transition",
      checked ? "border-primary/50 bg-primary/5" : "border-border hover:border-primary/30",
    )}>
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(event) => onCheck(event.target.checked)}
        className="h-4 w-4 shrink-0 accent-primary"
      />

      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-bold">{feature.name}</p>
          <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-bold", status.className)}>{status.label}</span>
        </div>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground" dir="ltr">
          {feature.key}{feature.path ? ` · ${feature.path}` : ""}
        </p>
        {feature.description && <p className="mt-1 truncate text-[11px] text-muted-foreground">{feature.description}</p>}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          disabled={busy}
          onClick={() => onStatus("active")}
          title="تفعيل"
          className={cn(
            "grid h-8 w-8 place-items-center rounded-lg border transition disabled:opacity-40",
            feature.status === "active" ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400" : "border-border text-muted-foreground hover:bg-muted",
          )}
        >
          <Power className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onStatus("disabled")}
          title="إيقاف"
          className={cn(
            "grid h-8 w-8 place-items-center rounded-lg border transition disabled:opacity-40",
            feature.status === "disabled" ? "border-rose-500/40 bg-rose-500/15 text-rose-400" : "border-border text-muted-foreground hover:bg-muted",
          )}
        >
          <Ban className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onStatus("hidden")}
          title="إخفاء"
          className={cn(
            "grid h-8 w-8 place-items-center rounded-lg border transition disabled:opacity-40",
            feature.status === "hidden" ? "border-slate-500/40 bg-slate-500/15 text-slate-300" : "border-border text-muted-foreground hover:bg-muted",
          )}
        >
          <EyeOff className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onEdit}
          title="تخصيص"
          className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <Pencil className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}