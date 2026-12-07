import { useState } from "react";
import { Plus, X } from "lucide-react";

// محرر قوائم نصية بسيط: إضافة عنصر ومسحه — بيستخدم في مسارات البكالوريا والمواد
export default function TagEditor({ items, onChange, placeholder }) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const value = draft.trim();
    if (!value) return;
    if (!items.includes(value)) onChange([...items, value]);
    setDraft("");
  };

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {items.length === 0 && <p className="text-[10px] text-muted-foreground">مفيش عناصر لسه</p>}
        {items.map((item) => (
          <span key={item} className="inline-flex items-center gap-1 rounded-lg border border-border bg-background/60 px-2 py-1 text-[10px] font-bold">
            {item}
            <button type="button" onClick={() => onChange(items.filter((v) => v !== item))} className="text-muted-foreground hover:text-destructive" title="مسح">
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-lg border border-border bg-background/70 px-2.5 py-1.5 text-[11px] outline-none focus:border-primary"
        />
        <button type="button" onClick={add} className="inline-flex items-center gap-1 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1.5 text-[10px] font-bold text-primary">
          <Plus className="h-3 w-3" /> ضيف
        </button>
      </div>
    </div>
  );
}