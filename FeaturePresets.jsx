import { useState } from "react";
import { BookmarkPlus, Loader2, Play, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FeaturePresets({ presets, onSave, onApply, onDelete, busy }) {
  const [name, setName] = useState("");

  const save = () => {
    const clean = name.trim();
    if (!clean) return;
    onSave(clean);
    setName("");
  };

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-heading text-sm font-extrabold">مجموعات الإعدادات (Presets)</h3>
          <p className="mt-1 text-[11px] text-muted-foreground">احفظ حالة كل المميزات دلوقتي واسترجعها في أي وقت.</p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="اسم المجموعة"
            className="min-w-0 flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm sm:w-56"
          />
          <Button onClick={save} disabled={busy || !name.trim()}>
            {busy ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <BookmarkPlus className="ml-2 h-4 w-4" />}
            حفظ
          </Button>
        </div>
      </div>

      {presets.length > 0 && (
        <div className="mt-4 space-y-2">
          {presets.map((preset) => (
            <div key={preset.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2">
              <p className="text-sm font-semibold">{preset.name}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onApply(preset.id)}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1.5 text-[11px] font-bold text-primary disabled:opacity-40"
                >
                  <Play className="h-3.5 w-3.5" />
                  استرجاع
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(preset.id)}
                  disabled={busy}
                  className="grid h-7 w-7 place-items-center rounded-lg border border-border text-destructive disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}