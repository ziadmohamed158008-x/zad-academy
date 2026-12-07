import { useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2, Search } from "lucide-react";
import { playApi, PLAY_SUBJECTS } from "@/lib/play";

const TYPES = [
  { key: "mcq", label: "اختيار من متعدد" },
  { key: "truefalse", label: "صح / خطأ" },
  { key: "fill", label: "إكمال الجملة" },
  { key: "order", label: "ترتيب الكلمات" },
  { key: "correction", label: "تصحيح الخطأ" },
  { key: "match", label: "توصيل" },
];

const empty = {
  id: "", subject: "grammar", level_order: 1, type: "mcq", prompt: "", correct: "", explanation: "",
  options: [{ key: "A", text: "" }, { key: "B", text: "" }, { key: "C", text: "" }, { key: "D", text: "" }],
  status: "active", order: 0, pairsText: "",
};

const levelLabel = (stageId) => {
  const [key, order] = String(stageId || "").split("-");
  const subject = PLAY_SUBJECTS.find((s) => s.key === key);
  return subject ? `${subject.label} — Level ${order}` : stageId || "مستوى محذوف";
};

export default function PlayQuestions() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState({ subject: "", level: "", search: "" });
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async (next = filter) => {
    setLoading(true);
    try {
      const stageId = next.subject && next.level ? `${next.subject}-${Number(next.level)}` : undefined;
      const res = await playApi("playAdmin.questions", {
        subject: next.subject || undefined,
        stage_id: stageId,
        search: next.search || undefined,
        limit: 150,
      });
      setItems(res.items);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => load(filter), 250);
    return () => clearTimeout(timer);
  }, [filter.subject, filter.level, filter.search]);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      const options = form.type === "match"
        ? form.pairsText.split("\n").map((line, i) => {
            const [text, match] = line.split("=").map((x) => String(x || "").trim());
            return { key: String(i + 1), text, match };
          }).filter((o) => o.text && o.match)
        : form.type === "order"
          ? (form.options[0]?.text || "").split(",").map((w, i) => ({ key: String(i + 1), text: w.trim() })).filter((o) => o.text)
          : form.options.filter((o) => String(o.text || "").trim());
      await playApi("playAdmin.question.save", {
        id: form.id || undefined,
        stage_id: `${form.subject}-${Math.min(20000, Math.max(1, Number(form.level_order || 1)))}`,
        type: form.type,
        prompt: form.prompt,
        options,
        correct: form.correct,
        explanation: form.explanation,
        status: form.status,
        order: form.order,
      });
      setForm({ ...empty, subject: form.subject, level_order: form.level_order });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const edit = (q) => setForm({
    ...empty,
    ...q,
    subject: String(q.stage_id || "grammar").split("-")[0],
    level_order: Number(String(q.stage_id || "").split("-")[1] || 1),
    options: q.type === "order" ? [{ key: "1", text: (q.options || []).map((o) => o.text).join(", ") }, ...empty.options.slice(1)] : (q.options?.length ? q.options : empty.options),
    pairsText: q.type === "match" ? (q.options || []).map((o) => `${o.text}=${o.match}`).join("\n") : "",
  });

  const remove = async (q) => {
    if (!window.confirm("حذف السؤال؟")) return;
    await playApi("playAdmin.question.delete", { id: q.id }).then(() => load()).catch((err) => setError(err.message));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div>
        <p className="mb-2 rounded-xl border border-primary/25 bg-primary/5 px-3 py-2 text-[10px] leading-relaxed text-muted-foreground">
          كل مستوى عنده ١٠ أسئلة جاهزة من بنك الأسئلة المولّد (١.٢ مليون سؤال) — الأسئلة اللي تضيفها هنا بتيجي قبلها وتستبدلها في المستوى المختار.
        </p>
        <div className="mb-2 grid gap-2 sm:grid-cols-3">
          <select value={filter.subject} onChange={(e) => setFilter((f) => ({ ...f, subject: e.target.value }))} className="rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]">
            <option value="">كل الأقسام</option>
            {PLAY_SUBJECTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <input
            value={filter.level}
            onChange={(e) => setFilter((f) => ({ ...f, level: e.target.value.replace(/[^0-9]/g, "") }))}
            placeholder="رقم المستوى (1 – 20000)"
            className="rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]"
          />
          <div className="relative">
            <Search className="absolute end-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input value={filter.search} onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))} placeholder="بحث في نص السؤال" className="w-full rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]" />
          </div>
        </div>

        {loading ? <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div> : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card/70">
            <p className="border-b border-border bg-muted/30 px-3 py-2 text-[10px] font-bold text-muted-foreground">{items.length} سؤال من الإدارة</p>
            {!items.length && <p className="px-4 py-8 text-center text-xs text-muted-foreground">مفيش أسئلة مضافة بالفلتر ده — البنك المولّد شغال لوحده.</p>}
            {items.map((q) => (
              <div key={q.id} className="flex flex-wrap items-start gap-2 border-b border-border/60 px-3 py-2.5 last:border-0">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold leading-relaxed">{q.prompt}</p>
                  <p className="mt-0.5 text-[9px] text-muted-foreground">
                    {TYPES.find((t) => t.key === q.type)?.label} • {levelLabel(q.stage_id)} • الإجابة: <span dir="ltr">{q.type === "match" ? "توصيل" : q.correct}</span>
                  </p>
                </div>
                {q.status !== "active" && <span className="rounded-full bg-muted px-2 py-0.5 text-[9px] font-bold">مخفي</span>}
                <button type="button" onClick={() => edit(q)} className="rounded-lg border border-border px-2 py-1 text-[10px] font-bold">تعديل</button>
                <button type="button" onClick={() => remove(q)} className="rounded-lg border border-destructive/40 px-2 py-1 text-[10px] text-destructive"><Trash2 className="h-3 w-3" /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-primary/25 bg-card/70 p-4">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold"><Plus className="h-4 w-4 text-primary" /> {form.id ? "تعديل سؤال" : "سؤال جديد"}</p>
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <select value={form.subject} onChange={set("subject")} className="rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]">
              {PLAY_SUBJECTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
            <input
              type="number"
              min="1"
              max="20000"
              value={form.level_order}
              onChange={set("level_order")}
              placeholder="رقم المستوى"
              className="rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select value={form.type} onChange={set("type")} className="rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]">
              {TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
            <select value={form.status} onChange={set("status")} className="rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]">
              <option value="active">نشط</option>
              <option value="hidden">مخفي</option>
            </select>
          </div>

          <textarea value={form.prompt} onChange={set("prompt")} rows={2} placeholder="نص السؤال" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />

          {(form.type === "mcq" || form.type === "truefalse") && (
            <div className="space-y-1.5">
              {form.type === "truefalse" ? (
                <select value={form.correct} onChange={set("correct")} className="w-full rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]">
                  <option value="">الإجابة الصحيحة</option>
                  <option value="صح">صح</option>
                  <option value="خطأ">خطأ</option>
                </select>
              ) : (
                <>
                  {form.options.map((opt, i) => (
                    <div key={opt.key || i} className="flex items-center gap-1.5">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-muted text-[10px] font-bold">{String.fromCharCode(65 + i)}</span>
                      <input
                        value={opt.text}
                        onChange={(e) => setForm((f) => {
                          const options = [...f.options];
                          options[i] = { key: String.fromCharCode(65 + i), text: e.target.value };
                          return { ...f, options };
                        })}
                        placeholder={`الاختيار ${String.fromCharCode(65 + i)}`}
                        className="w-full rounded-lg border border-border bg-background/70 px-2 py-1.5 text-xs"
                      />
                      <input type="radio" checked={form.correct === String.fromCharCode(65 + i)} onChange={() => setForm((f) => ({ ...f, correct: String.fromCharCode(65 + i) }))} className="h-3.5 w-3.5 accent-primary" />
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {(form.type === "fill" || form.type === "correction") && (
            <input value={form.correct} onChange={set("correct")} placeholder="الإجابة الصحيحة (بدائل بـ |)" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" dir="ltr" />
          )}

          {form.type === "order" && (
            <>
              <input
                value={form.options[0]?.text || ""}
                onChange={(e) => setForm((f) => ({ ...f, options: [{ key: "1", text: e.target.value }] }))}
                placeholder="الكلمات مفصولة بفاصلة: went, she, home"
                className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" dir="ltr"
              />
              <input value={form.correct} onChange={set("correct")} placeholder="الجملة بالترتيب الصحيح" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" dir="ltr" />
            </>
          )}

          {form.type === "match" && (
            <textarea value={form.pairsText} onChange={set("pairsText")} rows={4} placeholder={"rapid=سريع\nancient=قديم"} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
          )}

          <textarea value={form.explanation} onChange={set("explanation")} rows={2} placeholder="شرح الإجابة (اختياري)" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />

          {error && <p className="text-[10px] font-bold text-destructive">{error}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={save} disabled={busy} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60">
              {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />} حفظ السؤال
            </button>
            {form.id && <button type="button" onClick={() => setForm(empty)} className="rounded-lg border border-border px-3 text-[10px] font-bold">إلغاء</button>}
          </div>
          <p className="text-[9px] text-muted-foreground">المستوى بيتحدد من القسم + رقم المستوى.</p>
        </div>
      </div>
    </div>
  );
}