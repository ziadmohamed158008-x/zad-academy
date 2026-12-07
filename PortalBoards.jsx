import { useEffect, useState } from "react";
import { Loader2, ExternalLink, Presentation, Download } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { Image } from "@/components/ui/image";
import { api } from "@/lib/session";

function BoardContent({ board }) {
  if (!board.url) {
    return <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-xs text-muted-foreground">الملف غير متاح حاليًا، جرّب تحديث الصفحة.</p>;
  }
  if (board.kind === "image") {
    return <Image src={board.url} alt={board.title} className="max-h-[70vh] w-full rounded-xl" fittingType="fit" />;
  }
  if (board.kind === "pdf") {
    return <iframe src={board.url} title={board.title} className="h-[70vh] w-full rounded-xl border border-border bg-background" />;
  }
  return (
    <a href={board.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
      <ExternalLink className="h-4 w-4" /> فتح السبورة
    </a>
  );
}

export default function PortalBoards() {
  const lessonFilter = new URLSearchParams(window.location.search).get("lesson") || "";
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "boards", lessonFilter ? { lesson_id: lessonFilter } : {})
      .then((res) => {
        setItems(res.items || []);
        setActive((res.items || [])[0] || null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [lessonFilter]);

  return (
    <div>
      <PageHeader title="سبورتي" description="سبورة كل حصة زي ما المستر كتبها — PDF أو صورة أو رابط" />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="مفيش سبورة متاحة ليك لسه" description="أول ما المستر يرفع سبورة حصة من دروسك هتلاقيها هنا." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <div className="space-y-2">
            {items.map((board) => (
              <button
                key={board.id}
                onClick={() => setActive(board)}
                className={`w-full rounded-xl border p-3 text-right transition ${
                  active?.id === board.id ? "border-primary/60 bg-primary/10" : "border-border bg-card/60 hover:border-primary/40"
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Presentation className="h-4 w-4 text-primary" />
                  {board.title}
                </span>
                <span className="mt-1 block text-[10px] text-muted-foreground">
                  {board.mode === "center" ? `سنتر • ${board.group_name || board.center_name || "مجموعتي"}` : board.lesson_title || "درس"}
                </span>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-border bg-card/60 p-4">
            {active && (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-heading text-sm font-extrabold">{active.title}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {active.mode === "center" ? `سبورة سنتر • ${active.group_name || active.center_name || ""}` : active.lesson_title}
                    </p>
                  </div>
                  <a href={active.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[11px] font-bold hover:bg-muted">
                    {active.kind === "link" ? <ExternalLink className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
                    فتح / تحميل
                  </a>
                </div>
                {active.note && <p className="mb-3 rounded-lg border border-border bg-background/60 px-3 py-2 text-[11px] text-muted-foreground">{active.note}</p>}
                <BoardContent board={active} />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}