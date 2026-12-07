import { Image } from "@/components/ui/image";

export default function QuestionCard({ question, value, setValue, disabled, feedback }) {
  const type = question.type || "mcq";
  const options = question.options || [];
  const pickedMcq = String(value || "");

  if (type === "mcq" || type === "truefalse") {
    const list = type === "truefalse" && options.length === 0
      ? [{ key: "صح", text: "صح" }, { key: "خطأ", text: "خطأ" }]
      : options;
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        {list.map((opt, i) => {
          const key = opt.key || String.fromCharCode(65 + i);
          const active = pickedMcq === key;
          const revealCorrect = !!feedback && (
            (feedback.correct_keys || []).includes(key)
            || (String(feedback.correct_answer || "").split("|").includes(key))
            || (!!feedback.correct_answer && String(opt.text || "") === String(feedback.correct_answer))
          );
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => setValue(key)}
              className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-right text-sm font-bold transition ${
                active
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-border bg-card/70 hover:border-primary/40"
              } ${feedback && revealCorrect ? "border-emerald-500/60 bg-emerald-500/10" : ""} disabled:opacity-80`}
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-muted text-[10px] font-extrabold">{key}</span>
              <span className="min-w-0 leading-relaxed">{opt.text}</span>
            </button>
          );
        })}
      </div>
    );
  }

  if (type === "order") {
    const chosen = Array.isArray(value) ? value : [];
    return (
      <div>
        <div className="min-h-[54px] rounded-xl border border-dashed border-primary/40 bg-card/60 p-2.5 text-sm font-bold">
          {chosen.length ? (
            <div className="flex flex-wrap gap-1.5">
              {chosen.map((word, idx) => (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => setValue(chosen.filter((_, i) => i !== idx))}
                  className="rounded-lg bg-primary/20 px-2 py-1 text-primary"
                >
                  {word} <span className="text-[10px]">×</span>
                </button>
              ))}
            </div>
          ) : (
            <span className="text-[11px] font-normal text-muted-foreground">اضغط الكلمات بالترتيب الصح…</span>
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {options.map((opt, i) => {
            const word = String(opt.text || "");
            const used = chosen.filter((w) => w === word).length;
            const total = options.filter((o) => o.text === word).length;
            return (
              <button
                key={opt.key || i}
                type="button"
                disabled={disabled || used >= total}
                onClick={() => setValue([...chosen, word])}
                className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-bold transition hover:border-primary/50 disabled:opacity-40"
              >
                {word}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === "match") {
    const pairs = Array.isArray(value) && typeof value === "object" ? value : {};
    const targets = [...new Set(options.map((o) => o.match).filter(Boolean))];
    return (
      <div className="space-y-2">
        {options.map((opt) => (
          <div key={opt.key} className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card/60 px-3 py-2">
            <span className="min-w-[110px] flex-1 text-sm font-bold">{opt.text}</span>
            <select
              disabled={disabled}
              value={pairs[opt.key] || ""}
              onChange={(e) => setValue({ ...pairs, [opt.key]: e.target.value })}
              className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-bold outline-none focus:border-primary"
            >
              <option value="">اختار المعنى</option>
              {targets.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {question.image_url && <Image src={question.image_url} className="mb-2 h-40 w-full rounded-xl object-cover" />}
      {question.audio_url && <audio controls src={question.audio_url} className="mb-2 w-full" />}
      <input
        value={typeof value === "string" ? value : ""}
        onChange={(e) => setValue(e.target.value)}
        disabled={disabled}
        placeholder={type === "correction" ? "اكتب الجملة بعد التصحيح" : "اكتب الإجابة"}
        className="w-full rounded-xl border border-border bg-background/80 px-3.5 py-3 text-sm outline-none focus:border-primary"
      />
    </div>
  );
}