import { useState } from "react";
import { Loader2, Save, Trash2 } from "lucide-react";
import { DIALECTS, KINDS } from "@/lib/tone";
import { cn } from "@/lib/utils";

/** كارت النص الواحد: نفس الكلام بالعادي والمصري والإسكندري */
export default function ToneLineCard({ line, saving, onSave, onDelete }) {
  const [form, setForm] = useState({
    id: line.id || "",
    key: line.key || "",
    label: line.label || "",
    kind: line.kind || "tip",
    standard: line.standard || "",
    masry: line.masry || "",
    eskandrany: line.eskandrany || "",
    enabled: line.enabled !== false,
    order: Number(line.order || 0),
  });

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  return (
    <div className="card-hover rounded-2xl border border-border bg-card/70 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input
          value={form.label}
          onChange={(event) => set({ label: event.target.value })}
          placeholder="اسم النص"
          className="min-w-[140px] flex-1 rounded-lg border border-transparent bg-transparent px-1 py-0.5 font-heading text-sm font-extrabold outline-none focus:border-primary/40"
        />
        <div className="flex items-center gap-1.5">
          <select
            value={form.kind}
            onChange={(event) => set({ kind: event.target.value })}
            className="rounded-lg border border-border bg-background/70 px-2 py-1 text-[10px] font-bold"
          >
            {KINDS.map((kind) => <option key={kind.key} value={kind.key}>{kind.label}</option>)}
          </select>
          <button
            type="button"
            onClick={() => set({ enabled: !form.enabled })}
            className={cn(
              "rounded-full px-2.5 py-1 text-[10px] font-extrabold",
              form.enabled ? "bg-emerald-500/15 text-emerald-400" : "bg-muted text-muted-foreground",
            )}
          >
            {form.enabled ? "ظاهر" : "مقفول"}
          </button>
        </div>
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-3">
        {DIALECTS.map((dialect) => (
          <label key={dialect.key} className="block">
            <span className="mb-1 flex items-center gap-1 text-[10px] font-extrabold text-muted-foreground">
              <span>{dialect.emoji}</span> {dialect.label}
            </span>
            <textarea
              value={form[dialect.key]}
              onChange={(event) => set({ [dialect.key]: event.target.value })}
              rows={2}
              className="w-full rounded-xl border border-border bg-background/70 px-2.5 py-2 text-[11px] leading-relaxed"
            />
          </label>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[9px] font-bold text-muted-foreground" dir="ltr">{form.key || "—"}</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => onDelete?.(form)}
            className="grid h-8 w-8 place-items-center rounded-lg border border-destructive/40 text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onSave?.(form)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-[11px] font-extrabold text-primary-foreground disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} حفظ
          </button>
        </div>
      </div>
    </div>
  );
}