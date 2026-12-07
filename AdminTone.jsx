import { useEffect, useState } from "react";
import { Check, Loader2, Plus, Sparkles, Wand2, Languages } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ToneRibbon from "@/components/ToneRibbon";
import ToneLineCard from "@/components/admin/tone/ToneLineCard";
import { api } from "@/lib/session";
import notify from "@/lib/toast";
import { DEFAULT_LINES, DIALECTS, KINDS } from "@/lib/tone";
import { TONE_BANK } from "@/lib/toneBank";
import { cn } from "@/lib/utils";

/** لغة المنصة: الأدمن بيختار اللهجة ويحرّر الكلام الشعبي والنصايح والتنبيهات */
export default function AdminTone() {
  const [data, setData] = useState(null);
  const [dialect, setDialect] = useState("masry");
  const [tab, setTab] = useState("tip");
  const [draft, setDraft] = useState(null);
  const [savingId, setSavingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api("zadStaff", "tone.list");
      setData(res);
      setDialect(res.dialect || "masry");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const chooseDialect = async (key) => {
    setDialect(key);
    try {
      await api("zadStaff", "tone.config", { dialect: key, animations: data?.animations !== false });
      const picked = DIALECTS.find((item) => item.key === key);
      notify.success(`كلام المنصة بقى ${picked?.label}`, "التغيير اتحفظ وبيظهر على طول");
      await load();
    } catch (err) {
      notify.error("تعذر تغيير اللهجة", err.message);
    }
  };

  const seed = async () => {
    setSeeding(true);
    try {
      const res = await api("zadStaff", "tone.seed", { lines: DEFAULT_LINES });
      notify.success(res.created ? `نزّلنا ${res.created} نص جاهز` : "النصوص الجاهزة موجودة بالفعل", "عدّل فيها زي ما تحب");
      await load();
    } catch (err) {
      notify.error("تعذر تحميل النصوص", err.message);
    } finally {
      setSeeding(false);
    }
  };

  // توليد ٢٠٠ نص شعبي جاهز بضغطة واحدة
  const generate = async () => {
    setGenerating(true);
    try {
      const res = await api("zadStaff", "tone.seed", { lines: TONE_BANK });
      notify.success(
        res.created ? `اتولد ${res.created} نص جديد` : "الـ٢٠٠ نص موجودين بالفعل",
        "تقدر تعدّل في أي نص أو تقفله",
      );
      await load();
    } catch (err) {
      notify.error("تعذر توليد النصوص", err.message);
    } finally {
      setGenerating(false);
    }
  };

  const saveLine = async (line) => {
    setSavingId(line.id || line.key);
    try {
      await api("zadStaff", "tone.saveLine", { line });
      notify.success("النص اتحفظ");
      setDraft(null);
      await load();
    } catch (err) {
      notify.error("تعذر حفظ النص", err.message);
    } finally {
      setSavingId("");
    }
  };

  const removeLine = async (line) => {
    if (!line.id) {
      setDraft(null);
      return;
    }
    if (!window.confirm("متأكد إنك عايز تحذف النص ده؟")) return;
    try {
      await api("zadStaff", "tone.deleteLine", { id: line.id });
      notify.success("اتحذف");
      await load();
    } catch (err) {
      notify.error("تعذر الحذف", err.message);
    }
  };

  const lines = data?.lines?.length ? data.lines : DEFAULT_LINES;
  const shown = lines.filter((line) => (line.kind || "tip") === tab);
  const tone = { dialect, lines: lines.map((line) => ({ ...line })) };

  return (
    <div>
      <PageHeader
        title="لغة المنصة"
        description="اختار المنصة تتكلم إزاي: عادي، مصري شعبي، ولا إسكندري — وعدّل النصايح والتنبيهات والإشعارات بنفسك."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={generate}
              disabled={generating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-extrabold text-primary-foreground disabled:opacity-60"
            >
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} توليد ٢٠٠ نص
            </button>
            <button
              type="button"
              onClick={seed}
              disabled={seeding}
              className="inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3.5 py-2 text-xs font-extrabold text-primary disabled:opacity-60"
            >
              {seeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />} نزّل النصوص الأساسية
            </button>
          </div>
        }
      />

      <div className="grid gap-2.5 md:grid-cols-3">
        {DIALECTS.map((item) => {
          const on = dialect === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => chooseDialect(item.key)}
              className={cn(
                "card-hover relative overflow-hidden rounded-2xl border p-4 text-right transition",
                on ? "border-primary bg-primary/10" : "border-border bg-card/60",
              )}
            >
              <div className="pointer-events-none absolute -left-6 -top-6 h-20 w-20 rounded-full bg-primary/10 blur-2xl" />
              <div className="flex items-center justify-between">
                <span className={cn("text-2xl", on && "animate-float")}>{item.emoji}</span>
                {on && (
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
              <p className="mt-2 font-heading text-base font-extrabold">{item.label}</p>
              <p className="text-[11px] text-muted-foreground">{item.hint}</p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card/50 p-3.5">
        <p className="mb-2 flex items-center gap-1.5 font-heading text-sm font-extrabold">
          <Sparkles className="h-4 w-4 text-primary animate-float" /> معاينة على طول
        </p>
        <div className="grid gap-2">
          <ToneRibbon tone={tone} kind="tip" />
          <ToneRibbon tone={tone} kind="alert" />
          <ToneRibbon tone={tone} kind="notification" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex overflow-hidden rounded-xl border border-border">
          {KINDS.map((kind) => (
            <button
              key={kind.key}
              type="button"
              onClick={() => setTab(kind.key)}
              className={cn(
                "px-3.5 py-2.5 text-xs font-extrabold",
                tab === kind.key ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground",
              )}
            >
              {kind.label} ({lines.filter((line) => (line.kind || "tip") === kind.key).length})
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setDraft({ key: "", label: "", kind: tab, standard: "", masry: "", eskandrany: "", enabled: true })}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-extrabold text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> نص جديد
        </button>
      </div>

      {error && <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-bold text-destructive">{error}</p>}

      {loading && !data ? (
        <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : (
        <div className="mt-3 grid gap-2.5">
          {draft && (
            <ToneLineCard
              key="draft"
              line={draft}
              saving={!!savingId}
              onSave={(line) => saveLine({ ...line, key: line.key || `line_${Date.now().toString(36)}`, order: lines.length })}
              onDelete={() => setDraft(null)}
            />
          )}
          {shown.map((line) => (
            <ToneLineCard
              key={line.id || line.key}
              line={line}
              saving={savingId === (line.id || line.key)}
              onSave={saveLine}
              onDelete={removeLine}
            />
          ))}
          {!shown.length && !draft && (
            <div className="rounded-2xl border border-border bg-card/60 px-5 py-12 text-center">
              <Languages className="mx-auto h-7 w-7 text-muted-foreground" />
              <p className="mt-2 font-heading text-sm font-extrabold">مفيش نصوص هنا لسه</p>
              <p className="mt-1 text-[11px] text-muted-foreground">اضغط «نزّل النصوص الجاهزة» أو «نص جديد».</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}