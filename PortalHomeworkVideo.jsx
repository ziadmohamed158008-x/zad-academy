import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2, ArrowRight, CheckCircle2, Timer, ShieldAlert, Lock, Play } from "lucide-react";
import WatermarkVideo from "@/components/WatermarkVideo";
import { api } from "@/lib/session";

export default function PortalHomeworkVideo() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState("");
  const [progress, setProgress] = useState({ watched_seconds: 0, required_seconds: 0, percent: 0, completed: false });
  const pending = useRef(0);
  const positionRef = useRef(0);
  const progressIdRef = useRef(null);
  const lessonIdRef = useRef(id);
  const blockedRef = useRef("");
  const playingRef = useRef(false);

  blockedRef.current = blocked;

  const load = async () => {
    setError("");
    try {
      const res = await api("zadPortal", "lesson", { lesson_id: id });
      setData(res);
      if (res.progress) {
        const required = Number(res.lesson.required_seconds || 0);
        progressIdRef.current = res.progress.id;
        setProgress({
          watched_seconds: res.progress.watched_seconds || 0,
          required_seconds: required,
          percent: required
            ? Math.min(100, Math.round(((res.progress.watched_seconds || 0) / required) * 100))
            : res.progress.completed ? 100 : 0,
          completed: !!res.progress.completed,
        });
      } else {
        const required = Number(res.lesson.required_seconds || 0);
        setProgress({ watched_seconds: 0, required_seconds: required, percent: 0, completed: false });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    lessonIdRef.current = id;
    setData(null);
    setError("");
    setBlocked("");
    pending.current = 0;
    progressIdRef.current = null;
    load();
    api("zadPortal", "view_start", { lesson_id: id })
      .then((res) => {
        if (res?.progress?.id) progressIdRef.current = res.progress.id;
      })
      .catch((err) => setBlocked(err.message));
  }, [id]);

  const flush = async () => {
    const add = pending.current;
    if (add <= 0 || blockedRef.current) return;
    pending.current = 0;
    try {
      const res = await api("zadPortal", "progress", {
        lesson_id: lessonIdRef.current,
        add_seconds: add,
        position: Math.floor(positionRef.current),
        progress_id: progressIdRef.current,
      });
      if (res.id) progressIdRef.current = res.id;
      setProgress(res);
    } catch (err) {
      pending.current += add;
      setError(err.message);
    }
  };

  useEffect(() => {
    const tick = setInterval(() => {
      if (document.hidden || blockedRef.current || !playingRef.current) return;
      const required = Number(data?.lesson?.required_seconds || 0);
      if (required > 0 && progress.watched_seconds >= required) return;
      pending.current += 5;
      setProgress((p) => {
        const next = p.watched_seconds + 5;
        return {
          ...p,
          watched_seconds: next,
          percent: p.required_seconds ? Math.min(100, Math.round((next / p.required_seconds) * 100)) : p.percent,
        };
      });
    }, 5000);
    const flushTimer = setInterval(flush, 20000);
    return () => {
      clearInterval(tick);
      clearInterval(flushTimer);
      flush();
    };
  }, [data?.lesson?.id, progress.completed, blocked]);

  if (error && !data) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const { lesson, course } = data;
  const nextLesson = (data.lessons || []).find((l) => l.kind !== "homework" && l.order > (lesson.order || 0) && !l.locked);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] text-muted-foreground">{course?.title} • واجب</p>
          <h1 className="font-heading text-xl font-extrabold md:text-2xl">{lesson.title}</h1>
        </div>
        <Link to="/portal/homework" className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] font-bold">
          <ArrowRight className="h-3.5 w-3.5" /> كل الواجبات
        </Link>
      </div>

      {blocked ? (
        <div className="grid place-items-center rounded-2xl border border-destructive/40 bg-destructive/10 px-6 py-16 text-center">
          <ShieldAlert className="mb-3 h-8 w-8 text-destructive" />
          <p className="font-heading text-lg font-bold">تعذر فتح الواجب</p>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{blocked}</p>
        </div>
      ) : data.locked ? (
        <div className="grid place-items-center rounded-2xl border border-amber-500/40 bg-amber-500/10 px-6 py-16 text-center">
          <Lock className="mb-3 h-8 w-8 text-amber-400" />
          <p className="font-heading text-lg font-bold">هذا الواجب مقفل</p>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{data.reason}</p>
        </div>
      ) : (
        <>
          <WatermarkVideo
            url={lesson.video_url}
            viewerCode={data.viewer?.code}
            watermark={lesson.watermark !== false}
            startAt={Number(data.progress?.position_seconds || 0)}
            onTick={(_delta, position) => { positionRef.current = position; }}
            onPlayingChange={(playing) => { playingRef.current = playing; }}
          />

          <div className="rounded-2xl border border-border bg-card/60 p-4">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5"><Timer className="h-3.5 w-3.5 text-primary" /> نسبة إكمال الواجب</span>
              <span dir="ltr">{progress.percent}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-gradient-to-l from-primary to-accent transition-all duration-500" style={{ width: `${progress.percent}%` }} />
            </div>
            <p className="mt-2 text-[10px] text-muted-foreground">
              {progress.completed
                ? "أكملت مشاهدة الواجب ✓ — الدرس التالي مفتوح لك الآن"
                : "شغّل الفيديو واتركه يعمل — يُسجَّل الإكمال تلقائيًا عند الوصول للمدة المطلوبة."}
            </p>
            {progress.completed && (
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> الواجب مكتمل
                </span>
                {nextLesson && (
                  <Link to={`/portal/lesson/${nextLesson.id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground">
                    الدرس المفتوح <Play className="h-3 w-3" />
                  </Link>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {error && data && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {lesson.description && !data.locked && !blocked && (
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <p className="mb-1.5 text-xs font-bold">عن الواجب</p>
          <p className="whitespace-pre-line text-[11px] leading-relaxed text-muted-foreground">{lesson.description}</p>
        </div>
      )}
    </div>
  );
}