import { useState } from "react";
import { Plus, Video, Trash2, Pencil, FolderPlus, Lock } from "lucide-react";
import Modal from "@/components/Modal";
import LessonEditor from "./LessonEditor";
import { api } from "@/lib/session";

export default function CourseContent({ course, units, lessons, onChange }) {
  const [editor, setEditor] = useState(null);
  const [unitTitle, setUnitTitle] = useState("");
  const [error, setError] = useState("");

  const addUnit = async () => {
    if (!unitTitle.trim()) return;
    try {
      await api("zadStaff", "units.save", { course_id: course.id, title: unitTitle, order: units.length + 1 });
      setUnitTitle("");
      onChange?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeUnit = async (id) => {
    if (!window.confirm("حذف الوحدة وكل دروسها؟")) return;
    try {
      await api("zadStaff", "units.delete", { id });
      onChange?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeLesson = async (id) => {
    if (!window.confirm("حذف هذا الدرس؟")) return;
    try {
      await api("zadStaff", "lessons.delete", { id });
      onChange?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const orphanLessons = lessons.filter((l) => !l.unit_id || !units.some((u) => u.id === l.unit_id));

  const renderLesson = (lesson) => (
    <div key={lesson.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2.5">
      <div className="min-w-0">
        <p className="truncate text-xs font-bold">{lesson.title}</p>
        <p className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground">
          <Video className="h-3 w-3" />
          {Math.round((lesson.required_seconds || 0) / 60)} دقيقة مطلوبة
          {lesson.kind === "homework" && <span className="rounded bg-accent/15 px-1.5 py-0.5 text-accent">واجب</span>}
          {lesson.status === "draft" && <span className="rounded bg-muted px-1.5 py-0.5">مسودة</span>}
        </p>
      </div>
      <div className="flex shrink-0 gap-1">
        <button onClick={() => setEditor({ lesson, unitId: lesson.unit_id })} className="grid h-7 w-7 place-items-center rounded-lg border border-border"><Pencil className="h-3 w-3" /></button>
        <button onClick={() => removeLesson(lesson.id)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3 w-3" /></button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          value={unitTitle}
          onChange={(e) => setUnitTitle(e.target.value)}
          placeholder="اسم وحدة جديدة"
          className="flex-1 rounded-xl border border-border bg-background/70 px-3.5 py-2 text-xs"
        />
        <button onClick={addUnit} className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-bold">
          <FolderPlus className="h-4 w-4" /> وحدة
        </button>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      {units.length === 0 && lessons.length === 0 && (
        <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
          أضف وحدة أولاً ثم أضف الدروس داخلها.
        </p>
      )}

      {units.map((unit) => {
        const unitLessons = lessons.filter((l) => l.unit_id === unit.id);
        return (
          <div key={unit.id} className="rounded-2xl border border-border bg-card/50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-bold">{unit.title}</p>
              <div className="flex gap-1">
                <button onClick={() => setEditor({ unitId: unit.id })} className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[10px] font-bold">
                  <Plus className="h-3 w-3" /> درس
                </button>
                <button onClick={() => removeUnit(unit.id)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
            <div className="space-y-2">
              {unitLessons.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-3 text-center text-[10px] text-muted-foreground">لا دروس في هذه الوحدة</p>
              ) : unitLessons.map(renderLesson)}
            </div>
          </div>
        );
      })}

      {orphanLessons.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3">
          <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-amber-400"><Lock className="h-3.5 w-3.5" /> دروس بدون وحدة</p>
          <div className="space-y-2">{orphanLessons.map(renderLesson)}</div>
        </div>
      )}

      <Modal
        open={!!editor}
        onClose={() => setEditor(null)}
        title={editor?.lesson ? "تعديل الدرس" : "درس جديد"}
        wide
      >
        {editor && (
          <LessonEditor
            courseId={course.id}
            unitId={editor.unitId}
            lesson={editor.lesson}
            onDone={() => { setEditor(null); onChange?.(); }}
          />
        )}
      </Modal>
    </div>
  );
}