import { useState } from "react";
import { Save, UserRound, Loader2 } from "lucide-react";
import { api } from "@/lib/session";

// بيانات اللي بيكلم الدعم — بتظهر حسب صلاحيات الموظف اللي حددها المدير
export default function RequesterCard({ requester, threadId, onUpdated }) {
  if (!requester) return null;

  return (
    <div className="rounded-xl border border-border bg-background/50 p-3">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary">
          <UserRound className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-extrabold">{requester.name}</p>
          <p className="text-[10px] text-muted-foreground">{requester.role_label}</p>
        </div>
      </div>

      {requester.fields.length > 0 && (
        <div className="mt-2 space-y-1">
          {requester.fields.map((field) => (
            <div key={field.key} className="flex items-center justify-between gap-2 text-[10px]">
              <span className="text-muted-foreground">{field.label}</span>
              <span className="font-bold">{field.value}</span>
            </div>
          ))}
        </div>
      )}

      {requester.editable.length > 0 && (
        <div className="mt-2 space-y-1.5 border-t border-border pt-2">
          <p className="text-[10px] font-bold text-muted-foreground">بيانات تقدر تعدّلها</p>
          {requester.editable.map((field) => (
            <EditableField key={field.key} field={field} threadId={threadId} onUpdated={onUpdated} />
          ))}
        </div>
      )}
    </div>
  );
}

function EditableField({ field, threadId, onUpdated }) {
  const [value, setValue] = useState(field.value || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "chatDesk.update", { id: threadId, field: field.key, value });
      onUpdated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-1.5">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={field.label}
          className="min-w-0 flex-1 rounded-lg border border-border bg-card px-2 py-1 text-[10px] outline-none focus:border-primary"
        />
        <button
          onClick={save}
          disabled={saving || value === (field.value || "")}
          className="grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-primary/40 text-primary disabled:opacity-40"
          title={`حفظ ${field.label}`}
        >
          {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
        </button>
      </div>
      {error && <p className="mt-0.5 text-[9px] font-bold text-destructive">{error}</p>}
    </div>
  );
}