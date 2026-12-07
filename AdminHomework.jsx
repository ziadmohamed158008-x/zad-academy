import { useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Trash2, Video, Clock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import LessonEditor from "./LessonEditor";
import HomeworkGrader from "@/components/admin/HomeworkGrader";
import { api } from "@/lib/session";

export default function AdminHomework() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [items, setItems] = useState(null);
  const [editor, setEditor] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadStaff", "courses.list")
      .then((res) => {
        setCourses(res.items);
        if (res.items.length) setCourseId(res.items[0].id);
      })
      .catch((err) => setError(err.message));
  }, []);

  const load = (id) => {
    if (!id) return;
    setItems(null);
    api("zadStaff", "lessons.list", { course_id: id })
      .then((res) => setItems(res.items.filter((l) => l.kind === "homework")))
      .catch((err) => setError(err.message));
  };

  useEffect(() => { load(courseId); }, [courseId]);

  const remove = async (lesson) => {
    if (!window.confirm(`حذف واجب "${lesson.title}"؟`)) return;
    try {
      await api("zadStaff", "lessons.delete", { id: lesson.id });
      load(courseId);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="واجبات الفيديو"
        description="أضف فيديو شرح الواجب — الطالب يشاهده فقط بنسبة إكمال، ويُستخدم كشرط لفتح الدرس التالي"
        action={
          <button
            onClick={() => setEditor({})}
            disabled={!courseId}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60"
          >
            <Plus className="h-4 w-4" /> واجب جديد
          </button>
        }
      />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="mb-4 w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm sm:max-w-xs">
        {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>

      {!items ? (
        <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="لا واجبات في هذا الكورس" description="أضف أول فيديو واجب ليظهر للطلاب المشتركين." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((l) => (
            <div key={l.id} className="rounded-2xl border border-border bg-card/60 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-2 font-heading text-sm font-bold">
                    <Video className="h-4 w-4 shrink-0 text-accent" />
                    <span className="truncate">{l.title}</span>
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> مشاهدة مطلوبة {Math.round((l.required_seconds || 0) / 60)} دقيقة
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1 text-[10px]">
                    <span className={`rounded-full px-2 py-0.5 font-bold ${l.status === "published" ? "bg-emerald-500/15 text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                      {l.status === "published" ? "منشور" : "مسودة"}
                    </span>
                    {l.watermark !== false && <span className="rounded-full bg-primary/15 px-2 py-0.5 font-bold text-primary">علامة مائية</span>}
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button onClick={() => setEditor({ lesson: l })} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => remove(l)} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <HomeworkGrader />

      <Modal open={!!editor} onClose={() => setEditor(null)} title={editor?.lesson ? "تعديل الواجب" : "واجب فيديو جديد"} wide>
        {editor && (
          <LessonEditor
            courseId={courseId}
            lesson={editor.lesson}
            forcedKind="homework"
            onDone={() => { setEditor(null); load(courseId); }}
          />
        )}
      </Modal>
    </div>
  );
}