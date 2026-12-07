import { Inbox } from "lucide-react";

export default function EmptyState({ title = "لا توجد بيانات بعد", description, action }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card/30 px-6 py-14 text-center">
      <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <Inbox className="h-5 w-5" />
      </div>
      <p className="font-heading text-base font-bold">{title}</p>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}