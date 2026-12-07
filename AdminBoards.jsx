import { useEffect, useState } from "react";
import { Loader2, Paperclip, Trash2, Link2, Eye, EyeOff, Presentation, Monitor, Building2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { uploadPrivateFile } from "@/lib/upload";
import { cn } from "@/lib/utils";

export default function AdminBoards() {
  const [mode, setMode] = useState("online");
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [lessons, setLessons] = useState([]);
  const [lessonId, setLessonId] = useState("");
  const [centers, setCenters] = useState([]);
  const [centerId, setCenterId] = useState("");
  const [grade, setGrade] = useState("");
  const [groups, setGroups] = useState([]);
  const [groupId, setGroupId] = useState("");
  const [boards, setBoards] = useState([]);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBoards = () =>
    api("zadStaff", "boards.list", { mode })
      .then((res) => setBoards(res.items || []))
      .catch((err) => setError(err.message));

  useEffect(() => {
    Promise.all([api("zadStaff", "courses.list"), api("zadStaff", "centers.list"), api("zadStaff", "groups.list")])
      .then(([courseRes, centerRes, groupRes]) => {
        setCourses(courseRes.items || []);
        setCourseId((courseRes.items || [])[0]?.id || "");
        setCenters(centerRes.items || []);
        setCenterId((centerRes.items || [])[0]?.id || "");
        setGroups(groupRes.items || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadBoards();
  }, [mode]);

  useEffect(() => {
    if (!courseId) { setLessons([]); setLessonId(""); return; }
    api("zadStaff", "lessons.list", { course_id: courseId })
      .then((res) => {
        setLessons(res.items || []);
        setLessonId((res.items || [])[0]?.id || "");
      })
      .catch((err) => setError(err.message));
  }, [courseId]);

  const gradeOptions = [...new Set(groups.map((g) => g.grade).filter(Boolean))];
  const centerGroups = groups.filter(
    (g) => (!grade || g.grade === grade) && (!centerId || g.center_id === centerId),
  );

  useEffect(() => {
    if (mode !== "center") return;
    setGroupId(centerGroups[0]?.id || "");
  }, [centerId, grade, groups, mode]);

  const selectedGroup = groups.find((g) => g.id === groupId);

  const basePayload = () => {
    if (mode === "center") {
      if (!groupId) { setError("اختر السنتر والمجموعة أولًا"); return null; }
      return { mode: "center", group_id: groupId };
    }
    if (!lessonId) { setError("اختر الكورس والدرس أولًا"); return null; }
    return { mode: "online", lesson_id: lessonId };
  };

  const addFile = async (file) => {
    const base = basePayload();
    if (!base) return;
    setUploading(true);
    setError("");
    try {
      const uri = await uploadPrivateFile(file);
      await api("zadStaff", "boards.save", {
        ...base,
        title,
        note,
        file_uri: uri,
        kind: String(file.type || "").startsWith("image/") ? "image" : "pdf",
      });
      setTitle("");
      setNote("");
      await loadBoards();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const addLink = async () => {
    const base = basePayload();
    if (!base) return;
    if (!link.trim()) { setError("ضع رابط السبورة"); return; }
    setError("");
    try {
      await api("zadStaff", "boards.save", { ...base, title, note, url: link.trim() });
      setLink("");
      setTitle("");
      setNote("");
      await loadBoards();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggle = async (board) => {
    try {
      await api("zadStaff", "boards.save", { id: board.id, title: board.title, note: board.note, visible: !board.visible });
      await loadBoards();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (board) => {
    if (!window.confirm(`حذف سبورة «${board.title}»؟`)) return;
    try {
      await api("zadStaff", "boards.delete", { id: board.id });
      await loadBoards();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div>
      <PageHeader title="سبورات الحصص" description="سبورة لكل حصة — أونلاين بالكورس والدرس، أو سنتر بالصف والمجموعة. الطالب يلاقيها في «سبورتي»" />

      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { key: "online", label: "سبورة الأونلاين", icon: Monitor },
          { key: "center", label: "سبورة السنتر", icon: Building2 },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setMode(tab.key)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[11px] font-bold",
              mode === tab.key ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground",
            )}
          >
            <tab.icon className="h-3.5 w-3.5" /> {tab.label}
          </button>
        ))}
      </div>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {mode === "online" ? (
            <>
              <label className="block">
                <span className="mb-1 block text-xs font-bold">الكورس</span>
                <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className={selectCls}>
                  <option value="">اختر الكورس</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold">الدرس</span>
                <select value={lessonId} onChange={(e) => setLessonId(e.target.value)} className={selectCls}>
                  <option value="">اختر الدرس</option>
                  {lessons.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
                </select>
              </label>
            </>
          ) : (
            <>
              <label className="block">
                <span className="mb-1 block text-xs font-bold">الصف</span>
                <select value={grade} onChange={(e) => setGrade(e.target.value)} className={selectCls}>
                  <option value="">كل الصفوف</option>
                  {gradeOptions.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold">السنتر</span>
                <select value={centerId} onChange={(e) => setCenterId(e.target.value)} className={selectCls}>
                  <option value="">كل السناتر</option>
                  {centers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold">المجموعة</span>
                <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className={selectCls}>
                  <option value="">اختر المجموعة</option>
                  {centerGroups.map((g) => <option key={g.id} value={g.id}>{g.name}{g.grade ? ` — ${g.grade}` : ""}</option>)}
                </select>
              </label>
              {selectedGroup && (
                <p className="text-[10px] font-bold text-muted-foreground sm:col-span-2">
                  الصف: {selectedGroup.grade || "غير محدد"} • الموعد: {selectedGroup.schedule || "غير محدد"} • هتظهر لطلاب المجموعة بس
                </p>
              )}
            </>
          )}
          <label className="block">
            <span className="mb-1 block text-xs font-bold">عنوان السبورة</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: سبورة الحصة الرابعة" className={selectCls} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold">ملاحظة للطالب (اختياري)</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} className={selectCls} />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
            رفع سبورة (PDF أو صورة)
            <input
              type="file"
              accept="application/pdf,image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) addFile(file);
              }}
            />
          </label>
          <div className="flex items-center gap-2">
            <input value={link} onChange={(e) => setLink(e.target.value)} dir="ltr" placeholder="https://..." className="w-56 rounded-xl border border-border bg-background/70 px-3 py-2 text-left text-[11px]" />
            <button onClick={addLink} className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] font-bold hover:bg-muted">
              <Link2 className="h-3.5 w-3.5" /> إضافة رابط
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        {boards.length === 0 ? (
          <EmptyState title="لا توجد سبورات هنا" description={mode === "center" ? "اختار السنتر والمجموعة وارفع أول سبورة." : "اختار الكورس والدرس وارفع أول سبورة."} />
        ) : (
          boards.map((board) => (
            <div key={board.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card/60 px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 truncate text-xs font-bold">
                  <Presentation className="h-4 w-4 shrink-0 text-primary" />
                  {board.title}
                </p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  {board.mode === "center"
                    ? `${board.center_name || "سنتر"} • ${board.group_name || "مجموعة"}${board.grade ? ` • ${board.grade}` : ""}`
                    : board.lesson_title || "درس"}
                  {" • "}{board.kind === "link" ? "رابط" : board.kind === "image" ? "صورة" : "PDF"} • {board.uploaded_by}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => toggle(board)} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-bold hover:bg-muted">
                  {board.visible !== false ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {board.visible !== false ? "ظاهرة" : "مخفية"}
                </button>
                <button onClick={() => remove(board)} className="rounded-lg border border-rose-500/40 px-2 py-1.5 text-rose-400 hover:bg-rose-500/10">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const selectCls = "w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm";