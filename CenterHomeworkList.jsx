import { Pencil, Trash2, Plus, CheckCircle2, XCircle } from "lucide-react";
import { fmtDate } from "@/lib/format";

export default function CenterHomeworkList({ items, activeId, onSelect, onEdit, onDelete, onNew }) {
  return (
    <div className="mb-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-heading text-sm font-bold">واجبات السنتر</p>
        <button
          onClick={onNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground"
        >
          <Plus className="h-3.5 w-3.5" /> واجب جديد
        </button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
          لسه مفيش واجبات — اضغط «واجب جديد» وابدأ التسجيل
        </p>
      ) : (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {items.map((h) => {
            const active = h.id === activeId;
            return (
              <div
                key={h.id}
                className={`min-w-[210px] flex-1 rounded-2xl border p-3 transition ${
                  active ? "border-primary/60 bg-primary/10" : "border-border bg-card/50"
                }`}
              >
                <button onClick={() => onSelect(h.id)} className="block w-full text-right">
                  <p className="truncate font-heading text-sm font-bold">{h.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {fmtDate(h.session_date)}
                    {h.grade ? ` • ${h.grade}` : ""}
                  </p>
                </button>
                <div className="mt-2 flex items-center gap-2 text-[10px] font-bold">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-1.5 py-1 text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" /> {h.solved_count || 0}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-1.5 py-1 text-rose-400">
                    <XCircle className="h-3 w-3" /> {h.missing_count || 0}
                  </span>
                  <span className="ms-auto flex gap-1">
                    <button onClick={() => onEdit(h)} className="rounded-lg border border-border p-1.5" title="تعديل">
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button onClick={() => onDelete(h)} className="rounded-lg border border-border p-1.5 text-destructive" title="حذف">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}