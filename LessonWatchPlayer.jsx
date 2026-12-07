import { useEffect, useRef, useState } from "react";
import { Loader2, X, CheckCircle2, Target, ShieldCheck, Paperclip } from "lucide-react";
import WatermarkVideo, { isDirectVideo } from "@/components/WatermarkVideo";
import { api, getSession } from "@/lib/session";
import { celebratePoints } from "@/lib/pointsFx";
import { fileSignedUrl } from "@/lib/upload";
import notify from "@/lib/toast";

const youtubeId = (url) => {
  const match = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  return match ? match[1] : "";
};

const emptyProgress = { percent: 0, required_percent: 80, completed: false, watched_seconds: 0, required_seconds: 0 };

// مشغل الدرس الموحّد: نفس شكل فيديو الكورسات — علامة مائية + شريط نسبة المشاهدة
export default function LessonWatchPlayer({ lesson, onClose, onCompleted }) {
  const session = getSession();
  const [active, setActive] = useState(null);
  const [progress, setProgress] = useState(emptyProgress);
  const [error, setError] = useState("");
  const pending = useRef(0);
  const positionRef = useRef(0);
  const durationRef = useRef(0);
  const lessonRef = useRef("");
  const id = lesson?.id || "";

  useEffect(() => {
    if (!id) return undefined;
    let alive = true;
    setError("");
    setActive({ ...lesson, loading: true });
    setProgress({ ...emptyProgress, required_percent: Number(lesson.required_watch_percent || 80) });
    pending.current = 0;
    positionRef.current = 0;
    durationRef.current = 0;
    lessonRef.current = id;
    api("zadPortal", "watch.start", { lesson_id: id })
      .then((res) => {
        if (!alive) return;
        lessonRef.current = res.lesson.id;
        positionRef.current = Number(res.progress?.position_seconds || 0);
        setActive({ ...res.lesson, loading: false });
        setProgress({ ...emptyProgress, ...(res.progress || {}) });
      })
      .catch((err) => {
        if (!alive) return;
        setError(err.message);
        setActive(null);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const flush = async (finished = false) => {
    const add = finished ? Math.max(pending.current, 1) : pending.current;
    if (add <= 0 && !finished) return;
    pending.current = 0;
    try {
      const res = await api("zadPortal", "watch.progress", {
        lesson_id: lessonRef.current,
        add_seconds: add,
        position: Math.floor(positionRef.current),
        duration: Math.floor(durationRef.current),
        finished,
      });
      if (res.awarded_points > 0) celebratePoints(res.awarded_points);
      setProgress({
        percent: res.percent,
        required_percent: res.required_percent,
        completed: res.completed,
        watched_seconds: res.watched_seconds,
        required_seconds: res.required_seconds,
      });
      if (res.completed) onCompleted?.();
    } catch (err) {
      pending.current += add;
      setError(err.message);
    }
  };

  useEffect(() => {
    if (!active || active.loading || progress.completed) return undefined;
    const timer = setInterval(() => {
      if (document.hidden) return;
      flush();
    }, 15000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.loading, progress.completed]);

  const close = () => {
    if (!active?.loading && lessonRef.current) flush();
    onClose?.();
  };

  const openAttachment = async (item) => {
    try {
      const url = /^https?:\/\//i.test(item.attachment_url)
        ? item.attachment_url
        : await fileSignedUrl(item.attachment_url);
      window.open(url, "_blank", "noopener");
    } catch (err) {
      notify.error("تعذر فتح المرفق", err.message);
    }
  };

  if (!lesson) return null;
  const videoId = active ? youtubeId(active.video_url) : "";

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4" onClick={close}>
      <div className="w-full max-w-3xl" onClick={(event) => event.stopPropagation()}>
        <div className="mb-2 flex items-center justify-between gap-3 text-white">
          <p className="truncate text-sm font-bold">{active?.title || lesson.title}</p>
          <button onClick={close} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10" aria-label="إغلاق">
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <p className="mb-2 rounded-xl border border-destructive/40 bg-destructive/15 px-3 py-2 text-xs text-white">{error}</p>
        )}

        {!active ? (
          <div className="grid aspect-video w-full place-items-center rounded-2xl bg-card">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : active.loading ? (
          <div className="grid aspect-video w-full place-items-center rounded-2xl bg-card">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : videoId || isDirectVideo(active.video_url) ? (
          <WatermarkVideo
            url={active.video_url}
            viewerCode={session?.profile?.code || ""}
            watermark={active.watermark !== false}
            startAt={Number(positionRef.current || 0)}
            onDuration={(value) => {
              durationRef.current = Number(value || 0);
            }}
            onTick={(_delta, position) => {
              positionRef.current = position;
              pending.current += 1;
            }}
            onEnded={() => flush(true)}
          />
        ) : (
          <a
            href={active.video_url}
            target="_blank"
            rel="noreferrer"
            className="block rounded-2xl bg-white p-6 text-center text-sm font-bold text-primary"
          >
            افتح الفيديو في نافذة جديدة
          </a>
        )}

        <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-white">
            <span className="inline-flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5 text-primary" />
              شاهدت {Number(progress.percent || 0)}% من الدرس
            </span>
            <span className={progress.completed ? "text-emerald-400" : "text-white/70"}>
              {progress.completed ? (
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" /> أكملت الدرس بنجاح
                </span>
              ) : (
                `المطلوب ${Number(progress.required_percent || 80)}% لإكمال الدرس`
              )}
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className={`h-full rounded-full transition-all ${progress.completed ? "bg-emerald-500" : "bg-primary"}`}
              style={{ width: `${Math.min(100, Number(progress.percent || 0))}%` }}
            />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-white/60">
            <ShieldCheck className="h-3 w-3" /> العدّاد بيحسب وقت المشاهدة الفعلي بس — لو وقفت الفيديو الوقت مش بيتحسب.
          </p>
        </div>

        {(active?.description || active?.attachment_url) && (
          <div className="mt-2 max-h-40 overflow-y-auto rounded-2xl border border-white/10 bg-white/5 p-3 text-white">
            {active?.description && (
              <p className="whitespace-pre-line text-[11px] leading-relaxed text-white/80">{active.description}</p>
            )}
            {active?.attachment_url && (
              <button
                type="button"
                onClick={() => openAttachment(active)}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-2.5 py-1.5 text-[11px] font-bold text-white"
              >
                <Paperclip className="h-3.5 w-3.5" /> {active.attachment_name || "ملف الدرس"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}