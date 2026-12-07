import { useEffect, useState } from "react";
import { Loader2, Layers, Lightbulb, Search, Sparkles, ChevronLeft } from "lucide-react";
import { playApi, PLAY_LEVELS, PLAY_SUBJECTS } from "@/lib/play";

const BAND_TONE = {
  beginner: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
  easy: "text-teal-400 border-teal-500/40 bg-teal-500/10",
  medium: "text-amber-400 border-amber-500/40 bg-amber-500/10",
  hard: "text-orange-400 border-orange-500/40 bg-orange-500/10",
  expert: "text-rose-400 border-rose-500/40 bg-rose-500/10",
};

export default function PlayStages() {
  const [subject, setSubject] = useState("grammar");
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState("");
  const [totals, setTotals] = useState({ levels: 0, questions: 0 });
  const [preview, setPreview] = useState(null);
  const [previewing, setPreviewing] = useState("");

  const load = async (next = "", append = false) => {
    setLoading(!append);
    try {
      const res = await playApi("playAdmin.stages", { subject, cursor: next || "", limit: 48 });
      setItems((prev) => (append ? [...prev, ...res.items] : res.items));
      setCursor(res.next_cursor || "");
      setHasMore(!!res.has_more);
      setTotals({ levels: res.total_levels || 0, questions: res.total_questions || 0 });
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setMore(false);
    }
  };

  useEffect(() => {
    setItems([]);
    setPreview(null);
    setCursor("");
    load("", false);
  }, [subject]);

  const open = async (levelId) => {
    setPreviewing(levelId);
    try {
      const res = await playApi("playAdmin.level", { level_id: levelId });
      setPreview(res);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setPreviewing("");
    }
  };

  const jump = (event) => {
    event.preventDefault();
    const order = Math.min(20000, Math.max(1, Number(event.target.order.value || 1)));
    open(`${subject}-${order}`);
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-primary/25 bg-card/70 p-3.5">
        <p className="flex items-center gap-1.5 text-xs font-extrabold">
          <Sparkles className="h-3.5 w-3.5 text-primary" /> بنك المستويات الجديد
        </p>
        <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
          ٢٠,٠٠٠ مستوى في كل قسم × ٦ أقسام = {totals.levels.toLocaleString("en-US")} مستوى، و١٠ أسئلة لكل مستوى = {totals.questions.toLocaleString("en-US")} سؤال.
          كل مستوى بيتفتح بعد اللي قبله، وأغلب المستويات صعبة/خبير وفيها «فكرة» وشرحها.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PLAY_SUBJECTS.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setSubject(s.key)}
            className={`rounded-full px-3 py-1.5 text-[10px] font-bold transition ${subject === s.key ? "bg-primary/15 text-primary" : "border border-border text-muted-foreground"}`}
          >
            {s.icon} {s.label}
          </button>
        ))}
      </div>

      <form onSubmit={jump} className="flex items-center gap-2 rounded-xl border border-border bg-card/70 p-2">
        <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <input
          name="order"
          type="number"
          min="1"
          max="20000"
          placeholder="اكتب رقم المستوى (١ – 20000)"
          className="w-full bg-transparent text-[11px] outline-none"
        />
        <button type="submit" className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-[10px] font-bold text-primary-foreground">معاينة</button>
      </form>

      {preview && (
        <div className="rounded-2xl border border-primary/30 bg-card/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-extrabold">
              <Layers className="h-3.5 w-3.5 text-primary" /> {preview.design.title}
              <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold ${BAND_TONE[preview.design.level] || BAND_TONE.medium}`}>
                {PLAY_LEVELS.find((l) => l.key === preview.design.level)?.ar || preview.design.level}
              </span>
            </p>
            <button type="button" onClick={() => setPreview(null)} className="text-[10px] font-bold text-muted-foreground">إغلاق</button>
          </div>
          <p className="mt-0.5 text-[10px] text-muted-foreground">
            {preview.design.description} • {preview.design.time_seconds}ث • نجاح {preview.design.pass_percent}%
            {preview.custom?.length ? ` • ${preview.custom.length} سؤال إضافي من الإدارة` : ""}
          </p>
          <div className="mt-2 space-y-2">
            {(preview.questions || []).map((q) => (
              <div key={q.order} className="rounded-xl border border-border bg-background/40 p-2.5">
                <p className="text-[11px] font-bold leading-relaxed">{q.order}. {q.prompt}</p>
                <p className="mt-1 text-[10px] font-extrabold text-emerald-400" dir="ltr">✓ {q.correct}</p>
                <p className="mt-1 flex items-start gap-1 text-[10px] font-bold text-primary">
                  <Lightbulb className="mt-0.5 h-3 w-3 shrink-0" /> {q.idea}
                </p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-muted-foreground">{q.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card/70">
          {!items.length && <p className="px-4 py-8 text-center text-xs text-muted-foreground">مفيش مستويات هنا — جرّب قسم تاني.</p>}
          {items.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => open(s.id)}
              className="flex w-full items-center gap-2 border-b border-border/60 px-3 py-2.5 text-right last:border-0 hover:bg-muted/20"
            >
              <span className="w-16 shrink-0 text-[10px] font-extrabold" dir="ltr">#{s.order}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold">{s.title}</p>
                <p className="text-[9px] text-muted-foreground">
                  {PLAY_LEVELS.find((l) => l.key === s.level)?.ar} • {s.time_seconds}ث • نجاح {s.pass_percent}% • {s.questions} سؤال
                </p>
              </div>
              {previewing === s.id ? <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" /> : <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground" />}
            </button>
          ))}
        </div>
      )}

      {hasMore && (
        <button
          type="button"
          onClick={() => { setMore(true); load(cursor, true); }}
          disabled={more}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 py-2 text-[11px] font-bold text-primary disabled:opacity-60"
        >
          {more ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} تحميل ٤٨ مستوى كمان
        </button>
      )}

      {error && <p className="text-[10px] font-bold text-destructive">{error}</p>}
    </div>
  );
}