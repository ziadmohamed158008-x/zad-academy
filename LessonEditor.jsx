import { useEffect, useState } from "react";
import { Loader2, Paperclip, Trash2, FileText, Unlock } from "lucide-react";
import { api } from "@/lib/session";
import { uploadPrivateFile } from "@/lib/upload";

const blank = {
  title: "", description: "", kind: "lecture", video_url: "",
  required_minutes: 15, allowed_views: 0, watermark: true,
  status: "published", vocabulary: "", grammar: "", require_previous: true,
  require_exam_pass: false, require_homework: false,
};

const parseAttachments = (json) => {
  try {
    const raw = JSON.parse(json || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
};

export default function LessonEditor({ courseId, unitId, lesson, forcedKind, onDone }) {
  const [form, setForm] = useState(() => lesson
    ? {
        ...blank, ...lesson,
        attachments: parseAttachments(lesson.attachments_json),
        required_minutes: Math.round((lesson.required_seconds || 0) / 60),
      }
    : { ...blank, kind: forcedKind || "lecture", unit_id: unitId || "", attachments: [] });
  const [exams, setExams] = useState([]);
  const [homeworks, setHomeworks] = useState([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    let alive = true;
    api("zadStaff", "exams.list")
      .then((res) => { if (alive) setExams(res.items); })
      .catch(() => {});
    api("zadStaff", "lessons.list", { course_id: courseId })
      .then((res) => {
        if (alive) setHomeworks(res.items.filter((l) => l.kind === "homework" && l.id !== lesson?.id));
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [courseId, lesson?.id]);

  const addAttachment = async (file) => {
    setUploading(true);
    setError("");
    try {
      const uri = await uploadPrivateFile(file);
      setForm((f) => ({ ...f, attachments: [...f.attachments, { name: file.name, uri }] }));
    } catch (err) {
      setError(err.message || "تعذر رفع الملف");
    } finally {
      setUploading(false);
    }
  };

  const removeAttachment = (index) => {
    setForm((f) => ({ ...f, attachments: f.attachments.filter((_, j) => j !== index) }));
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "lessons.save", {
        id: lesson?.id,
        course_id: courseId,
        unit_id: form.unit_id || "",
        title: form.title,
        description: form.description || "",
        kind: forcedKind || form.kind,
        video_url: form.video_url || "",
        watermark: form.watermark,
        allowed_views: Number(form.allowed_views || 0),
        required_seconds: Math.max(0, Math.round(Number(form.required_minutes || 0) * 60)),
        order: Number(form.order || 0),
        status: form.status,
        exam_id: form.exam_id || "",
        vocabulary: form.vocabulary || "",
        grammar: form.grammar || "",
        resources_note: form.resources_note || "",
        require_previous: form.require_previous,
        require_exam_pass: !!form.require_exam_pass,
        require_homework: !!form.require_homework,
        gate_exam_id: form.gate_exam_id || "",
        homework_id: form.homework_id || "",
        attachments_json: JSON.stringify(form.attachments || []),
      });
      onDone?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">عنوان الدرس</span>
          <input value={form.title} onChange={set("title")} placeholder="مثال: المحاضرة الأولى — Present Simple" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
        </label>
        {!forcedKind && (
          <label className="block">
            <span className="mb-1 block text-xs font-bold">نوع الدرس</span>
            <select value={form.kind} onChange={set("kind")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm">
              <option value="lecture">محاضرة</option>
              <option value="homework">شرح واجب</option>
            </select>
          </label>
        )}
        <label className="block">
          <span className="mb-1 block text-xs font-bold">حالة النشر</span>
          <select value={form.status} onChange={set("status")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm">
            <option value="draft">مسودة</option>
            <option value="published">منشور</option>
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">رابط الفيديو (YouTube)</span>
          <input value={form.video_url} onChange={set("video_url")} dir="ltr" placeholder="https://youtu.be/..." className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-left text-xs" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold">مدة المشاهدة المطلوبة (دقائق)</span>
          <input type="number" min="0" value={form.required_minutes} onChange={set("required_minutes")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold">عدد المشاهدات المسموح (0 = غير محدود)</span>
          <input type="number" min="0" value={form.allowed_views} onChange={set("allowed_views")} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs font-bold">
          <input type="checkbox" checked={!!form.watermark} onChange={(e) => setForm((f) => ({ ...f, watermark: e.target.checked }))} />
          العلامة المائية بكود الطالب
        </label>
        <div className="space-y-2 rounded-xl border border-primary/25 bg-primary/5 p-3 sm:col-span-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold"><Unlock className="h-3.5 w-3.5 text-primary" /> شروط فتح هذا الدرس للطالب</p>

          <label className="flex items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-2 text-[11px] font-bold">
            <input type="checkbox" checked={!!form.require_previous} onChange={(e) => setForm((f) => ({ ...f, require_previous: e.target.checked }))} />
            إكمال الدرس السابق
          </label>

          <label className="flex items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-2 text-[11px] font-bold">
            <input type="checkbox" checked={!!form.require_exam_pass} onChange={(e) => setForm((f) => ({ ...f, require_exam_pass: e.target.checked }))} />
            اجتياز امتحان محدد
          </label>
          {form.require_exam_pass && (
            <select value={form.gate_exam_id || ""} onChange={set("gate_exam_id")} className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-[11px]">
              <option value="">اختر الامتحان المطلوب</option>
              {exams.filter((e) => !e.course_id || e.course_id === courseId).map((e) => (
                <option key={e.id} value={e.id}>{e.title}</option>
              ))}
            </select>
          )}

          <label className="flex items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-2 text-[11px] font-bold">
            <input type="checkbox" checked={!!form.require_homework} onChange={(e) => setForm((f) => ({ ...f, require_homework: e.target.checked }))} />
            إكمال مشاهدة واجب فيديو محدد
          </label>
          {form.require_homework && (
            <select value={form.homework_id || ""} onChange={set("homework_id")} className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-[11px]">
              <option value="">اختر الواجب المطلوب</option>
              {homeworks.map((h) => (
                <option key={h.id} value={h.id}>{h.title}</option>
              ))}
            </select>
          )}
          {form.require_homework && homeworks.length === 0 && (
            <p className="text-[10px] text-muted-foreground">لا يوجد واجبات فيديو في هذا الكورس — أضفها من صفحة واجبات الفيديو.</p>
          )}
        </div>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">وصف الدرس</span>
          <textarea value={form.description} onChange={set("description")} rows={2} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">المفردات (كلمة — المعنى في كل سطر)</span>
          <textarea value={form.vocabulary} onChange={set("vocabulary")} rows={3} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs" />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">شرح القواعد</span>
          <textarea value={form.grammar} onChange={set("grammar")} rows={3} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs" />
        </label>

        <div className="sm:col-span-2">
          <span className="mb-1 block text-xs font-bold">ملفات الدرس (مرفقات للطالب)</span>
          <div className="space-y-1.5">
            {(form.attachments || []).map((f, i) => (
              <div key={i} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-[11px]">
                <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span className="truncate">{f.name}</span>
                </span>
                <button type="button" onClick={() => removeAttachment(i)} className="shrink-0 text-rose-400 hover:text-rose-300">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-2 text-[11px] font-bold">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Paperclip className="h-3.5 w-3.5" />}
              رفع ملف (PDF، صورة، …)
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) addAttachment(file);
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <button onClick={save} disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />} حفظ الدرس
      </button>
    </div>
  );
}