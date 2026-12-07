import { useEffect, useState } from "react";
import { Loader2, BookOpen, CheckCircle2, Wallet, Play } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Sticker from "@/components/Sticker";
import { STICKERS } from "@/lib/stickers";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { money } from "@/lib/format";
import StarsRating from "@/components/feedback/StarsRating";
import SuggestionBook from "@/components/feedback/SuggestionBook";

export default function PortalCourses() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");

  const load = () => {
    api("zadPortal", "courses")
      .then(setData)
      .catch((err) => setError(err.message));
  };

  const [ratings, setRatings] = useState({ stats: {}, mine: [] });

  useEffect(() => { load(); }, []);

  useEffect(() => {
    api("zadPortal", "feedback_summary", {})
      .then((res) => setRatings({ stats: res.stats || {}, mine: res.mine || [] }))
      .catch(() => {});
  }, []);

  const buy = async (course) => {
    if (!window.confirm(`شراء "${course.title}" بمبلغ ${money(course.price_piastres)} من رصيد محفظتك؟`)) return;
    setBusy(course.id);
    setError("");
    try {
      await api("zadPortal", "purchase", { course_id: course.id });
      setNote(`تم شراء ${course.title} بنجاح — ستجده في "كورساتي"`);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div>
      <PageHeader
        title="كل الكورسات"
        description="اختر الكورس المناسب لصفك وابدأ التعلم"
        action={
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-xs font-bold">
              <Wallet className="h-4 w-4 text-accent" /> رصيدك: {money(data.balance_piastres)}
            </div>
            <Sticker src={STICKERS.books} size="h-12 w-12" rotate={-8} float={false} />
          </div>
        }
      />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}
      {note && <p className="mb-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">{note}</p>}

      {data.items.length === 0 ? (
        <EmptyState title="لا كورسات منشورة" description="سيتم إضافة الكورسات قريبًا." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.items.map((c) => (
            <div key={c.id} className="card-hover group overflow-hidden rounded-2xl border border-border bg-card/60">
              <div className="relative h-36 w-full bg-muted">
                {c.cover_url ? (
                  <img src={c.cover_url} alt={c.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-gradient-to-br from-primary/20 to-accent/10">
                    <BookOpen className="h-8 w-8 text-primary/70" />
                  </div>
                )}
                <div className="absolute inset-0 grid place-items-center">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-black/55 shadow-lg backdrop-blur transition-transform duration-300 group-hover:scale-110">
                    <Play className="h-5 w-5 text-white" />
                  </span>
                </div>
                <span className="absolute bottom-2 left-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-white" dir="ltr">{c.lessons_count} درس</span>
                <span className="absolute right-2 top-2 rounded-full bg-background/80 px-2.5 py-1 text-[10px] font-bold">{c.grade}</span>
              </div>
              <div className="p-4">
                <p className="font-heading text-base font-bold">{c.title}</p>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">{c.description || "بدون وصف"}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-heading text-base font-extrabold text-accent">{money(c.price_piastres)}</span>
                  <span className="text-[10px] text-muted-foreground">{c.lessons_count} درس</span>
                </div>
                <div className="mt-2 border-t border-border/60 pt-2">
                  <StarsRating
                    targetType="course"
                    targetId={c.id}
                    targetTitle={c.title}
                    avg={ratings.stats?.[c.id] || null}
                    initial={ratings.mine?.find((m) => m.target_type === "course" && m.target_id === c.id)?.stars || 0}
                  />
                </div>
                {c.enrolled ? (
                  <div className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500/10 py-2 text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> مشترك بالفعل
                  </div>
                ) : (
                  <button
                    onClick={() => buy(c)}
                    disabled={busy === c.id || !data.can_buy}
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60"
                  >
                    {busy === c.id && <Loader2 className="h-4 w-4 animate-spin" />}
                    {c.price_piastres > 0 ? "شراء من المحفظة" : "اشترك مجانًا"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4">
        <SuggestionBook />
      </div>
    </div>
  );
}