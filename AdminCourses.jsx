import { useCallback, useEffect, useState } from "react";
import { Plus, Loader2, Layers, Trash2, BookOpen } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import CourseEditor from "./CourseEditor";
import CourseContent from "./CourseContent";
import { api } from "@/lib/session";
import { money } from "@/lib/format";

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [units, setUnits] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [tab, setTab] = useState("content");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api("zadStaff", "courses.list", {});
      setCourses(res.items);
      if (!selected && res.items.length) setSelected(res.items[0].id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [selected]);

  const loadContent = useCallback(async (courseId) => {
    if (!courseId) return;
    try {
      const [u, l] = await Promise.all([
        api("zadStaff", "units.list", { course_id: courseId }),
        api("zadStaff", "lessons.list", { course_id: courseId }),
      ]);
      setUnits(u.items);
      setLessons(l.items);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => { loadCourses(); }, []);
  useEffect(() => { loadContent(selected); }, [selected, loadContent]);

  const current = courses.find((c) => c.id === selected);

  const removeCourse = async () => {
    if (!current) return;
    if (!window.confirm(`حذف كورس "${current.title}" وكل محتواه؟`)) return;
    try {
      await api("zadStaff", "courses.delete", { id: current.id });
      setSelected(null);
      await loadCourses();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="الكورسات والدروس"
        description="أنشئ الكورسات، الوحدات، والدروس مع ضبط الفيديو والمؤقت"
        action={
          <button onClick={() => setCreating(true)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> كورس جديد
          </button>
        }
      />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <div className="space-y-2">
          {loading ? (
            <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : courses.length === 0 ? (
            <EmptyState title="لا كورسات" description="أضف أول كورس للبدء." />
          ) : (
            courses.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelected(c.id)}
                className={`w-full rounded-2xl border p-3.5 text-right transition ${
                  selected === c.id ? "border-primary/50 bg-primary/10" : "border-border bg-card/50 hover:border-primary/30"
                }`}
              >
                <p className="truncate text-sm font-bold">{c.title}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {c.grade} • {c.units_count} وحدة • {c.lessons_count} درس
                </p>
                <div className="mt-2 flex items-center justify-between text-[10px]">
                  <span className="font-bold text-accent">{money(c.price_piastres)}</span>
                  <span className={`rounded-full px-2 py-0.5 font-bold ${c.status === "published" ? "bg-emerald-500/15 text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                    {c.status === "published" ? "منشور" : c.status === "draft" ? "مسودة" : "مؤرشف"}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card/50 p-4">
          {!current ? (
            <EmptyState title="اختر كورسًا" description="اختر كورسًا من القائمة لإدارة محتواه." />
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex gap-1 rounded-xl bg-background/60 p-1">
                  <button onClick={() => setTab("content")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold ${tab === "content" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                    <Layers className="h-3.5 w-3.5" /> المحتوى
                  </button>
                  <button onClick={() => setTab("details")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold ${tab === "details" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                    <BookOpen className="h-3.5 w-3.5" /> التفاصيل
                  </button>
                </div>
                <button onClick={removeCourse} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>

              {tab === "content" ? (
                <CourseContent
                  course={current}
                  units={units}
                  lessons={lessons}
                  onChange={() => { loadContent(current.id); loadCourses(); }}
                />
              ) : (
                <CourseEditor
                  course={current}
                  onSaved={() => { loadCourses(); }}
                />
              )}
            </>
          )}
        </div>
      </div>

      {creating && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4" onClick={() => setCreating(false)}>
          <div className="my-8 w-full max-w-xl rounded-2xl border border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
            <p className="mb-4 font-heading text-lg font-extrabold">كورس جديد</p>
            <CourseEditor onSaved={() => { setCreating(false); loadCourses(); }} />
          </div>
        </div>
      )}
    </div>
  );
}