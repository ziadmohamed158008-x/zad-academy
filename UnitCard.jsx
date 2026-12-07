import { FolderOpen, Trash2, Plus } from "lucide-react";
import TopicRow from "./TopicRow";

export default function UnitCard({ unit, onToggle, onEdit, onDelete, onDeleteUnit, onAdd, busy }) {
  const done = unit.topics.filter((t) => t.done).length;
  const percent = unit.topics.length ? Math.round((done / unit.topics.length) * 100) : 0;

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-3.5">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"><FolderOpen className="h-4 w-4" /></span>
          <div className="min-w-0">
            <p className="truncate font-heading text-sm font-extrabold">{unit.title}</p>
            <p className="text-[10px] text-muted-foreground">{done} من {unit.topics.length} اتشرحوا · {percent}%</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={() => onAdd(unit)} className="inline-flex items-center gap-1 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1.5 text-[11px] font-bold text-primary">
            <Plus className="h-3 w-3" /> درس
          </button>
          <button onClick={() => onDeleteUnit(unit)} className="grid h-7 w-7 place-items-center rounded-lg border border-destructive/40 text-destructive"><Trash2 className="h-3 w-3" /></button>
        </div>
      </div>

      <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${percent}%` }} />
      </div>

      <div className="space-y-1.5">
        {unit.topics.map((topic) => (
          <TopicRow key={topic.id} topic={topic} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} busy={busy} />
        ))}
      </div>
    </div>
  );
}