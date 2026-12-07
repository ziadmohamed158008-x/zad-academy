import { useEffect, useState } from "react";
import { Loader2, NotebookPen, ExternalLink, CheckCircle2 } from "lucide-react";
import Modal from "@/components/Modal";
import SessionSelect from "@/components/admin/SessionSelect";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";

// تصحيح تسليمات الطلاب وربط كل تصحيح بالحصة اللي اتعمل فيها الواجب
export default function HomeworkGrader() {
  const [items, setItems] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ score: "", feedback: "", session_id: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    api("zadStaff", "homework.list", {})
      .then((res) => setItems(res.items || []))
      .catch((err) => {
        setError(err.message);
        setItems([]);
      });

  useEffect(() => {
    load();
    api("zadStaff", "sessions.options", {})
      .then((res) => setSessions(res.items || []))
      .catch(() => {});
  }, []);

  const open = (item) => {
    setEditing(item);
    setForm({
      score: item.score ? String(item.score) : "",
      feedback: item.feedback || "",
      session_id: item.session_id || "",
    });
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "homework.review", {
        id: editing.id,
        score: Number(form.score || 0),
        feedback: form.feedback,
        session_id: form.session_id,
      });
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-6 rounded-2xl border border-border bg-card/60 p-4">
      <p className="inline-flex items-center gap-2 font-heading text-base font-bold">
        <NotebookPen className="h-4 w-4 text-accent" /> تصحيح تسليمات الطلاب
      </p>
      <p className="mt-1 text-[11px] text-muted-foreground">صحّح الإجابة وحدد الحصة اللي اتعمل فيها الواجب.</p>

      {error && <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {!items ? (
        <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <div className="mt-3"><EmptyState title="مفيش تسليمات" description="لما الطالب يسلّم واجب هيظهر هنا للتصحيح." /></div>
      ) : (
        <div className="mt-3 space-y-2">
          {items.map((h) => (
            <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-xs">
              <div className="min-w-0">
                <p className="font-bold">{h.student_name || "طالب"}{h.student_code ? ` · ${h.student_code}` : ""}</p>
                <p className="text-[10px] text-muted-foreground">
                  {h.lesson_title || "واجب"}
                  {h.session_title ? ` • حصة: ${h.session_title}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {h.status === "reviewed" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" /> {h.score || 0}
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-400">بانتظار التصحيح</span>
                )}
                {h.file_url && (
                  <a href={h.file_url} target="_blank" rel="noreferrer" className="grid h-7 w-7 place-items-center rounded-lg border border-border text-accent" title="فتح ملف الطالب">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button onClick={() => open(h)} className="rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold">تصحيح</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title="تصحيح الواجب" description={editing ? `${editing.student_name || "طالب"} • ${editing.lesson_title || "واجب"}` : ""}>
        {editing && (
          <div className="space-y-3">
            {editing.answer_text && (
              <div className="rounded-xl border border-border bg-background/60 p-3 text-xs">
                <p className="mb-1 text-[10px] font-bold text-muted-foreground">إجابة الطالب</p>
                <p className="whitespace-pre-wrap">{editing.answer_text}</p>
              </div>
            )}
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الحصة</span>
              <SessionSelect items={sessions} value={form.session_id} onChange={(id) => setForm((f) => ({ ...f, session_id: id }))} placeholder="بدون حصة محددة" />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-bold">الدرجة</span>
                <input type="number" min="0" value={form.score} onChange={(e) => setForm((f) => ({ ...f, score: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-xs font-bold">ملاحظة للطالب</span>
                <textarea value={form.feedback} onChange={(e) => setForm((f) => ({ ...f, feedback: e.target.value }))} rows={2} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
              </label>
            </div>
            <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} حفظ التصحيح
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}