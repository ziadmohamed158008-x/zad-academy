import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Loader2, ArrowRight, Trophy, Crown, Lock, Layers, RefreshCw } from "lucide-react";
import PlayBackdrop from "@/components/play/PlayBackdrop";
import StageCard from "@/components/play/StageCard";
import {
  LEVEL_TOTAL, PLAY_LEVEL_RANGES, PLAY_LEVELS, PLAY_SUBJECTS, playApi, subjectMeta, XP_PER_CORRECT,
} from "@/lib/play";

const PAGE = 24;

export default function PortalPlayStages() {
  const { subject } = useParams();
  const navigate = useNavigate();
  const [level, setLevel] = useState("");
  const [data, setData] = useState(null);
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState("");
  const [more, setMore] = useState(false);

  const pull = async (nextCursor = "", replace = true) => {
    const res = await playApi("play.stages", {
      subject: subject || "", level, limit: PAGE, cursor: nextCursor,
    });
    setData(res || {});
    setItems((prev) => (replace ? (Array.isArray(res?.items) ? res.items : []) : [...prev, ...(res?.items || [])]));
    setCursor(res?.next_cursor || "");
    setHasMore(!!res?.has_more);
  };

  const reload = () => {
    setData(null);
    setItems([]);
    setCursor("");
    setError("");
    pull("", true).catch((err) => setError(err.message));
  };

  useEffect(() => {
    setData(null);
    setItems([]);
    setCursor("");
    setError("");
    pull("", true).catch((err) => setError(err.message));
  }, [subject, level]);

  const loadMore = async () => {
    setMore(true);
    try {
      await pull(cursor, false);
    } catch (err) {
      setError(err.message);
    } finally {
      setMore(false);
    }
  };

  const start = async (stage, setStageError) => {
    setStarting(stage.id);
    try {
      const res = await playApi("play.start", { stage_id: stage.id });
      navigate(`/portal/play/game/${res.attempt.id}`);
    } catch (err) {
      setStageError?.(err.message);
    } finally {
      setStarting("");
    }
  };

  if (!data) {
    return (
      <div className="relative">
        <PlayBackdrop />
        {error ? (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3">
            <p className="text-sm text-destructive">{error}</p>
            <button type="button" onClick={reload} className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-[11px] font-bold">
              <RefreshCw className="h-3 w-3" /> جرّب تاني
            </button>
          </div>
        ) : (
          <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        )}
      </div>
    );
  }

  // صفحة الأقسام (من غير قسم محدد)
  if (!subject) {
    const sections = Array.isArray(data.sections) ? data.sections : PLAY_SUBJECTS.map((s) => ({ ...s, levels: LEVEL_TOTAL, passed: 0, enabled: true }));
    return (
      <div className="relative pb-10">
        <PlayBackdrop />
        <Link to="/portal/play" className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground hover:text-foreground">
          <ArrowRight className="h-3.5 w-3.5" /> رجوع لـ ZAD PLAY
        </Link>
        <div className="rounded-[24px] border border-primary/25 bg-card/60 p-5 backdrop-blur">
          <h1 className="font-heading text-xl font-extrabold">كل أقسام ZAD PLAY</h1>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {sections.length} أقسام • {Number(data.total || 0).toLocaleString("en-US")} مستوى • ١٠ أسئلة لكل مستوى
          </p>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {sections.map((s) => {
              const meta = subjectMeta(s.key);
              return (
                <Link
                  key={s.key}
                  to={s.enabled === false ? "/portal/play" : `/portal/play/subject/${s.key}`}
                  className={`rounded-2xl border bg-gradient-to-br p-3.5 transition ${meta.tone} ${s.enabled === false ? "opacity-60" : "hover:-translate-y-0.5"}`}
                >
                  <span className="text-2xl">{s.icon || meta.icon}</span>
                  <p className="mt-2 font-heading text-sm font-extrabold">{s.label || meta.label} <span className="text-[10px] text-muted-foreground">— {s.ar || meta.ar}</span></p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">{s.levels || LEVEL_TOTAL} مستوى • خلّصت {s.passed || 0}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const meta = subjectMeta(subject);
  const total = Number(data.total || LEVEL_TOTAL);
  const passed = Number(data.passed || 0);
  const player = data.player || {};
  const season = data.season || null;

  return (
    <div className="relative pb-10">
      <PlayBackdrop />
      <Link to="/portal/play/levels" className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground hover:text-foreground">
        <ArrowRight className="h-3.5 w-3.5" /> كل الأقسام
      </Link>

      <div className="overflow-hidden rounded-[24px] border border-primary/25 bg-card/60 p-5 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/15 text-2xl">{meta.icon}</span>
            <div>
              <h1 className="font-heading text-xl font-extrabold">
                {meta.label} <span className="text-sm font-bold text-muted-foreground">— {meta.ar}</span>
              </h1>
              <p className="text-[11px] text-muted-foreground">
                {total.toLocaleString("en-US")} مستوى • ١٠ أسئلة لكل مستوى • إجمالي XP: <span className="font-bold text-amber-400" dir="ltr">{Number(player.total_xp || 0)}</span>
              </p>
            </div>
          </div>
          {season && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[10px] font-bold text-amber-400">
              <Crown className="h-3 w-3" /> {season.name} — باقي {season.days_left} يوم
            </span>
          )}
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[10px] font-bold text-amber-400">
            ⚡ كل إجابة صحيحة = {XP_PER_CORRECT} نقطة + {XP_PER_CORRECT} XP — أول مرة فقط
          </div>
          <div className="rounded-xl border border-border bg-card/70 px-3 py-2 text-[10px] font-bold text-muted-foreground">
            🔁 إعادة المستوى للتدريب مسموحة — بدون نقاط
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2">
          <Layers className="h-4 w-4 shrink-0 text-primary" />
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-background/70">
            <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700" style={{ width: `${Math.min(100, Math.round((passed / Math.max(1, total)) * 100))}%` }} />
          </div>
          <span className="shrink-0 text-[10px] font-extrabold text-primary" dir="ltr">{passed}/{total}</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setLevel("")}
            className={`rounded-full border px-3 py-1.5 text-[10px] font-bold transition ${!level ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground"}`}
          >
            كل المستويات
          </button>
          {PLAY_LEVELS.map((l) => (
            <button
              key={l.key}
              type="button"
              onClick={() => setLevel(l.key)}
              className={`rounded-full border px-3 py-1.5 text-[10px] font-bold transition ${level === l.key ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground"}`}
            >
              {l.ar} • {PLAY_LEVEL_RANGES[l.key]}
            </button>
          ))}
        </div>

        {!items.length ? (
          <div className="mt-4 rounded-xl border border-dashed border-border px-4 py-6 text-center">
            <p className="text-xs text-muted-foreground">مفيش مستويات مطابقة هنا — جرّب فلتر تاني.</p>
            <button type="button" onClick={reload} className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[11px] font-bold">
              <RefreshCw className="h-3 w-3" /> تحديث
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {items.map((stage) => (
              <StageCard key={stage.id} stage={stage} onStart={start} starting={starting === stage.id} />
            ))}
          </div>
        )}

        {hasMore && (
          <button
            type="button"
            onClick={loadMore}
            disabled={more}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 py-2.5 text-xs font-extrabold text-primary disabled:opacity-60"
          >
            {more ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Lock className="h-3.5 w-3.5" />} حمّل ٢٤ مستوى كمان
          </button>
        )}

        {error && <p className="mt-3 text-[11px] font-bold text-destructive">{error}</p>}

        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/portal/play/leaderboard" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card/70 px-3.5 py-2 text-[11px] font-bold hover:border-primary/40">
            <Trophy className="h-3.5 w-3.5 text-amber-400" /> لوحة الترتيب
          </Link>
          <Link to="/portal/play/profile" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card/70 px-3.5 py-2 text-[11px] font-bold hover:border-primary/40">
            ملفي كلاعب
          </Link>
        </div>
      </div>
    </div>
  );
}