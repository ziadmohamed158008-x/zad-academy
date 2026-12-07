import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2, ArrowRight, CheckCircle2, Timer, Eye, ShieldAlert, Paperclip } from "lucide-react";
import WatermarkVideo from "@/components/WatermarkVideo";
import { api } from "@/lib/session";
import { celebratePoints } from "@/lib/pointsFx";

export default function PortalSuppLesson() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState({ watched_seconds: 0, required_seconds: 0, percent: 0, completed: false });
  const pending = useRef(0);
  const positionRef = useRef(0);
  const durationRef = useRef(0);
  const playingRef = useRef(false);
  const idRef = useRef(id);

  useEffect(() => {
    idRef.current = id;
    setData(null);
    setError("");
    pending.current = 0;
    positionRef.current = 0;
    durationRef.current = 0;
    setProgress({ watched_seconds: 0, required_seconds: 0, percent: 0, completed: false });
    api("zadPortal", "supp.view_start", { supp_id: id })
      .then((res) => {
        setData(res);
        const p = res.progress || {};
        const required = Number(p.required_seconds || 0);
        setProgress({
          watched_seconds: Number(p.watched_seconds || 0),
          required_seconds: required,
          percent: Number(p.percent || 0),
          completed: !!p.completed,
        });
        positionRef.current = Number(p.position_seconds || 0);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  const flush = async (finished = false) => {
    const add = finished ? Math.max(pending.current, 1) : pending.current;
    if (add <= 0 && !finished) return;
    pending.current = 0;
    try {
      const res = await api("zadPortal", "supp.progress", {
        supp_id: idRef.current,
        add_seconds: add,
        position: Math.floor(positionRef.current),
        duration: Math.floor(durationRef.current),
        finished,
      });
      if (res.awarded_points > 0) celebratePoints(res.awarded_points);
      setProgress({
        watched_seconds: res.watched_seconds,
        required_seconds: res.required_seconds,
        percent: res.percent,
        completed: res.completed,
      });
    } catch (err) {
      pending.current += add;
      setError(err.message);
    }
  };

  // عدّاد يشوف بس وقت التشغيل الفعلي للفيديو
  useEffect(() => {
    const tick = setInterval(() => {
      if (document.hidden || !playingRef.current) return;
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
    const flushTimer = setInterval(() => flush(), 15000);
    return () => {
      clearInterval(tick);
      clearInterval(flushTimer);
    };
  }, [data?.lesson?.id, progress.completed]);

  if (error && !data) {
    return (
      <div className="grid place-items-center rounded-2xl border border-destructive/40 bg-destructive/10 px-6 py-16 text-center">
        <ShieldAlert className="mb-3 h-8 w-8 text-destructive" />
        <p className="font-heading text-lg font-bold">تعذر فتح الدرس</p>
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
        <Link to="/portal/supplementary" className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
          رجوع لدروسي التكميلية
        </Link>
      </div>
    );
  }

  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const { lesson, viewer, views, allowed_views } = data;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] text-muted-foreground">درس تكميلي</p>
          <h1 className="font-heading text-xl font-extrabold md:text-2xl">{lesson.title}</h1>
        </div>
        <Link
          to="/portal/supplementary"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] font-bold"
        >
          <ArrowRight className="h-3.5 w-3.5" /> كل دروسي التكميلية
        </Link>
      </div>

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <WatermarkVideo
        url={lesson.video_url}
        viewerCode={viewer.code}
        watermark={lesson.watermark !== false}
        startAt={Number(data.progress?.position_seconds || 0)}
        onTick={(_delta, position) => {
          positionRef.current = position;
        }}
        onDuration={(seconds) => {
          durationRef.current = seconds;
        }}
        onPlayingChange={(playing) => {
          playingRef.current = playing;
        }}
        onEnded={() => flush(true)}
      />

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className="inline-flex items-center gap-1.5"><Timer className="h-3.5 w-3.5 text-primary" /> نسبة إكمال الدرس</span>
          <span dir="ltr">{progress.percent}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-gradient-to-l from-primary to-accent transition-all duration-500" style={{ width: `${progress.percent}%` }} />
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">
          {progress.completed
            ? "أكملت هذا الدرس التكميلي بنجاح ✓"
            : "شغّل الفيديو — يُسجَّل إكمال الدرس تلقائيًا أثناء التشغيل، وتاخد نقاط زي الدروس العادية."}
        </p>
        {progress.completed && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> الدرس مكتمل
          </p>
        )}
        <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <Eye className="h-3.5 w-3.5" />
          {Number(allowed_views || 0) > 0 ? `المشاهدات: ${views || 0} من ${allowed_views}` : "عدد المشاهدات غير محدود لهذا الدرس"}
        </p>
      </div>

      {lesson.description && (
        <div className="rounded-2xl border border-border bg-card/40 p-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold"><Paperclip className="h-3.5 w-3.5 text-primary" /> ملاحظات المستر</p>
          <p className="mt-2 whitespace-pre-line text-[12px] leading-relaxed text-muted-foreground">{lesson.description}</p>
        </div>
      )}
    </div>
  );
}