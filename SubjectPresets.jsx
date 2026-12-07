import { Wand2 } from "lucide-react";
import { subjectPresetsFor } from "@/lib/constants";

// قائمة المواد الجاهزة للصف — ضغطة واحدة تضيف المادة
export default function SubjectPresets({ subjects, onChange, grade }) {
  const presets = subjectPresetsFor(grade);
  const missing = presets.filter((subject) => !subjects.includes(subject));

  const add = (subject) => onChange([...subjects, subject]);
  const addAll = () => onChange([...subjects, ...missing]);

  return (
    <div className="mt-2 rounded-xl border border-dashed border-border bg-background/40 p-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold text-muted-foreground">مواد جاهزة للصف</p>
        {missing.length > 0 && (
          <button type="button" onClick={addAll} className="inline-flex items-center gap-1 rounded-lg border border-primary/40 bg-primary/10 px-2 py-1 text-[10px] font-bold text-primary">
            <Wand2 className="h-3 w-3" /> ضيف الكل
          </button>
        )}
      </div>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {missing.length === 0 ? (
          <p className="text-[10px] text-muted-foreground">كل المواد الجاهزة مضافة ✓</p>
        ) : (
          missing.map((subject) => (
            <button
              key={subject}
              type="button"
              onClick={() => add(subject)}
              className="rounded-lg border border-border bg-card px-2 py-1 text-[10px] font-bold text-muted-foreground transition hover:border-primary/50 hover:text-primary"
            >
              + {subject}
            </button>
          ))
        )}
      </div>
    </div>
  );
}