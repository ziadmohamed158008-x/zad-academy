import { useState } from "react";
import { Loader2, ImagePlus, Trash2 } from "lucide-react";
import { api } from "@/lib/session";
import { uploadPublicImage } from "@/lib/upload";

const blank = { type: "mcq", text: "", image_url: "", options: ["", "", "", ""], correct_index: 0, correct_text: "", points: 1 };

export default function QuestionEditor({ examId, question, order, onDone }) {
  const [form, setForm] = useState(question ? { ...blank, ...question, options: question.options?.length ? question.options : ["", "", "", ""] } : blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const upload = async (file) => {
    setUploading(true);
    setError("");
    try {
      const file_url = await uploadPublicImage(file);
      setForm((f) => ({ ...f, image_url: file_url }));
    } catch (err) {
      setError(err.message || "تعذر رفع الصورة");
    } finally {
      setUploading(false);
    }
  };

  const setOption = (index, value) => {
    const options = [...form.options];
    options[index] = value;
    setForm((f) => ({ ...f, options }));
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "questions.save", {
        ...form,
        id: question?.id,
        exam_id: examId,
        order: question?.order ?? order,
        options: form.type === "mcq" ? form.options.filter((o) => o.trim()) : [],
        correct_index: Number(form.correct_index || 0),
        points: Number(form.points || 1),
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
      <div className="flex gap-2">
        {[
          { v: "mcq", l: "اختيار من متعدد" },
          { v: "truefalse", l: "صح / خطأ" },
          { v: "written", l: "مقالي" },
        ].map((t) => (
          <button
            key={t.v}
            onClick={() => setForm((f) => ({ ...f, type: t.v }))}
            className={`flex-1 rounded-lg border px-2 py-2 text-[11px] font-bold ${form.type === t.v ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
          >
            {t.l}
          </button>
        ))}
      </div>

      <textarea
        value={form.text}
        onChange={(e) => setForm({ ...form, text: e.target.value })}
        rows={2}
        placeholder="نص السؤال"
        className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm"
      />

      <div>
        <span className="mb-1.5 block text-xs font-bold">صورة السؤال (اختياري)</span>
        {form.image_url ? (
          <div className="flex items-center gap-3">
            <img src={form.image_url} alt="question" className="h-20 w-auto rounded-lg border border-border object-cover" />
            <button onClick={() => setForm((f) => ({ ...f, image_url: "" }))} className="text-xs font-bold text-destructive">إزالة</button>
          </div>
        ) : (
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border px-4 py-2.5 text-xs font-bold">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            رفع صورة
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
        )}
      </div>

      {form.type === "mcq" && (
        <div className="space-y-2">
          {form.options.map((opt, index) => (
            <div key={index} className="flex items-center gap-2">
              <button
                onClick={() => setForm((f) => ({ ...f, correct_index: index }))}
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[10px] font-bold ${Number(form.correct_index) === index ? "border-emerald-500 bg-emerald-500/20 text-emerald-400" : "border-border text-muted-foreground"}`}
                title="تحديد الإجابة الصحيحة"
              >
                {index + 1}
              </button>
              <input
                value={opt}
                onChange={(e) => setOption(index, e.target.value)}
                placeholder={`الاختيار ${index + 1}`}
                className="flex-1 rounded-xl border border-border bg-background/70 px-3 py-2 text-xs"
              />
              {form.options.length > 2 && (
                <button onClick={() => setForm((f) => ({ ...f, options: f.options.filter((_, i) => i !== index) }))} className="text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
              )}
            </div>
          ))}
          <button onClick={() => setForm((f) => ({ ...f, options: [...f.options, ""] }))} className="text-[11px] font-bold text-primary">+ إضافة اختيار</button>
          <p className="text-[10px] text-muted-foreground">اضغط على رقم الاختيار لتحديد الإجابة الصحيحة.</p>
        </div>
      )}

      {form.type === "truefalse" && (
        <div className="flex gap-2">
          {[{ i: 0, l: "صح" }, { i: 1, l: "خطأ" }].map((o) => (
            <button
              key={o.i}
              onClick={() => setForm((f) => ({ ...f, correct_index: o.i, options: ["صح", "خطأ"] }))}
              className={`flex-1 rounded-lg border py-2 text-xs font-bold ${Number(form.correct_index) === o.i ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-border"}`}
            >
              {o.l}
            </button>
          ))}
        </div>
      )}

      {form.type === "written" && (
        <input
          value={form.correct_text}
          onChange={(e) => setForm({ ...form, correct_text: e.target.value })}
          placeholder="الإجابة النموذجية (اتركها فارغة لتصحيحها يدويًا)"
          className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs"
        />
      )}

      <label className="block">
        <span className="mb-1 block text-xs font-bold">درجة السؤال</span>
        <input type="number" min="0.5" step="0.5" value={form.points} onChange={(e) => setForm({ ...form, points: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
      </label>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <button onClick={save} disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />} حفظ السؤال
      </button>
    </div>
  );
}