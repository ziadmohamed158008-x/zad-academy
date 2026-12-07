import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, Send, Film } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import EmptyState from "@/components/EmptyState";
import CatalogCard, { CATEGORY_LABELS } from "@/components/catalog/CatalogCard";
import CatalogPlayer from "@/components/catalog/CatalogPlayer";
import QuickReplies from "@/components/catalog/QuickReplies";
import MyQuestions from "@/components/catalog/MyQuestions";
import { api } from "@/lib/session";

const FILTERS = [{ key: "", label: "الكل" }, ...Object.entries(CATEGORY_LABELS).map(([key, label]) => ({ key, label }))];

export default function PortalCatalog() {
  const [items, setItems] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const loadQuestions = () =>
    api("zadPortal", "questions_list")
      .then((res) => setQuestions(res.items || []))
      .catch(() => {})
      .finally(() => setQuestionsLoading(false));

  useEffect(() => {
    api("zadPortal", "vcatalog")
      .then((res) => setItems(res.items || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    loadQuestions();
  }, []);

  const shown = useMemo(() => {
    const term = search.trim();
    return items
      .filter((i) => (!category || i.category === category) && (!term || `${i.title} ${i.summary || ""}`.includes(term)))
      .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || Number(a.order || 0) - Number(b.order || 0));
  }, [items, category, search]);

  const ask = async () => {
    if (draft.trim().length < 5) {
      setError("اكتب سؤالك بشكل أوضح");
      return;
    }
    setSending(true);
    setError("");
    try {
      await api("zadPortal", "question_ask", { question: draft });
      setDraft("");
      await loadQuestions();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHeader title="كتالوج المنصة" description="فيديوهات وشرح منشور من المستر — اتفرج واسأل على طول" />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="دوّر في الكتالوج…"
            className="w-full rounded-xl border border-border bg-background/70 pe-9 ps-3 py-2.5 text-sm outline-none focus:border-primary"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.key || "all"}
              onClick={() => setCategory(f.key)}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                category === f.key ? "border-primary/50 bg-primary/15 text-primary" : "border-border text-muted-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      {loading ? (
        <p className="grid place-items-center py-16 text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin" /></p>
      ) : shown.length === 0 ? (
        <EmptyState title="الكتالوج فاضي لسه" description="المستر هينشر فيديوهات وشرح هنا قريبًا." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <CatalogCard key={item.id} item={item} onOpen={setActive} />
          ))}
        </div>
      )}

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="mb-3 inline-flex items-center gap-1.5 font-heading text-base font-bold">
            <Film className="h-4 w-4 text-accent" /> اسأل المستر
          </p>
          <QuickReplies onPick={setDraft} />
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            placeholder="اكتب سؤالك…"
            className="mt-3 w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
          />
          <button
            onClick={ask}
            disabled={sending}
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} إرسال السؤال
          </button>
        </div>

        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="mb-3 font-heading text-base font-bold">أسالتي ({questions.length})</p>
          <div className="max-h-[420px] overflow-y-auto">
            <MyQuestions items={questions} loading={questionsLoading} />
          </div>
        </div>
      </div>

      <Modal open={!!active} onClose={() => setActive(null)} title={active?.title} description={CATEGORY_LABELS[active?.category]} wide>
        {active && (
          <div className="space-y-3">
            <CatalogPlayer item={active} />
            {active.summary && <p className="whitespace-pre-line text-sm leading-7 text-foreground/90">{active.summary}</p>}
            {!active.video_url && !active.summary && <p className="text-xs text-muted-foreground">مفيش محتوى في العنصر ده.</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}