import { CheckCircle2, Circle, Pencil, Trash2 } from "lucide-react";

export default function TopicRow({ topic, onToggle, onEdit, onDelete, busy }) {
  return (
    <div className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 ${topic.done ? "border-emerald-500/30 bg-emerald-500/5" : "border-border bg-background/40"}`}>
      <div className="flex min-w-0 items-start gap-2">
        <button
          onClick={() => onToggle(topic)}
          disabled={busy}
          title={topic.done ? "إلغاء علامة الشرح" : "تم شرحه"}
          className="mt-0.5 shrink-0 disabled:opacity-50"
        >
          {topic.done ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : <Circle className="h-5 w-5 text-muted-foreground/60" />}
        </button>
        <div className="min-w-0">
          <p className={`text-xs font-bold ${topic.done ? "text-emerald-300" : ""}`}>{topic.title}</p>
          {topic.summary && <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{topic.summary}</p>}
          {topic.done && topic.done_by && (
            <p className="mt-1 text-[10px] text-emerald-400/80">اتعلّم خلاص — {topic.done_by}</p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button onClick={() => onEdit(topic)} className="grid h-7 w-7 place-items-center rounded-lg border border-border"><Pencil className="h-3 w-3" /></button>
        <button onClick={() => onDelete(topic)} className="grid h-7 w-7 place-items-center rounded-lg border border-destructive/40 text-destructive"><Trash2 className="h-3 w-3" /></button>
      </div>
    </div>
  );
}