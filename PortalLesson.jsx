import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2, Lock, ArrowRight, ArrowLeft, CheckCircle2, Timer, ListChecks, ShieldAlert, Paperclip, MessageCircleQuestion, Eye, Presentation, GraduationCap } from "lucide-react";
import WatermarkVideo from "@/components/WatermarkVideo";
import ToneWatch from "@/components/ToneWatch";
import StarsRating from "@/components/feedback/StarsRating";
import SuggestionBook from "@/components/feedback/SuggestionBook";
import AchievementModal from "@/components/motion/AchievementModal";
import { api } from "@/lib/session";
import { celebratePoints } from "@/lib/pointsFx";
import { celebrate } from "@/lib/motion";

export default function PortalLesson() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState("");
  const [progress, setProgress] = useState({ watched_seconds: 0, required_seconds: 0, percent: 0, completed: false });
  const [courseDone, setCourseDone] = useState(null);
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
    setProgress({ watched_seconds: 0, required_seconds: 0, percent: 0, completed: false });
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
      if (res.awarded_points > 0) celebratePoints(res.awarded_points);
      if (res.course_completed) {
        setCourseDone(res.course_completed);
        celebrate({ particles: 150, spread: 95 });
      }
      setProgress(res);
    } catch (err) {
      pending.current += add;
      setError(err.message);
    }
  };

  // hidden timer: counts only while the video is actually playing, pauses when it stops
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

  const onTick = (_delta, position) => {
    positionRef.current = position;
  };

  if (error && !data) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const { lesson, lessons, locked, reason, previous_id, next_id, exam, viewer } = data;
  const currentIndex = lessons.findIndex((l) => l.id === lesson.id);

  return (
    <div className="space-y-4">
      <ToneWatch active={!locked} mode="lesson" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] text-muted-foreground">{data.course?.title}</p>
          <h1 className="font-heading text-xl font-extrabold md:text-2xl">{lesson.title}</h1>
        </div>
        <div className="flex gap-2">
          <Link
            to={previous_id ? `/portal/lesson/${previous_id}` : "/portal/my-courses"}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] font-bold"
          >
            <ArrowRight className="h-3.5 w-3.5" /> الدرس السابق
          </Link>
          {progress.completed && next_id ? (
            <Link to={`/portal/lesson/${next_id}`} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground">
              الدرس التالي <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <button disabled className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] font-bold opacity-50">
              الدرس التالي <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {blocked ? (
        <div className="grid place-items-center rounded-2xl border border-destructive/40 bg-destructive/10 px-6 py-16 text-center">
          <ShieldAlert className="mb-3 h-8 w-8 text-destructive" />
          <p className="font-heading text-lg font-bold">تعذر فتح الدرس</p>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{blocked}</p>
        </div>
      ) : locked ? (
        <div className="grid place-items-center rounded-2xl border border-amber-500/40 bg-amber-500/10 px-6 py-16 text-center">
          <Lock className="mb-3 h-8 w-8 text-amber-400" />
          <p className="font-heading text-lg font-bold">هذا الدرس مقفل</p>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{reason}</p>
        </div>
      ) : (
        <WatermarkVideo
          url={lesson.video_url}
          viewerCode={viewer.code}
          watermark={lesson.watermark !== false}
          startAt={Number(data.progress?.position_seconds || 0)}
          onTick={onTick}
          onPlayingChange={(playing) => {
            playingRef.current = playing;
          }}
        />
      )}

      {!locked && !blocked && (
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
              ? "أكملت هذا الدرس بنجاح ✓ — يمكنك الانتقال للدرس التالي"
              : "شغّل الفيديو وشاهد فقط — يُسجَّل إكمال الدرس تلقائيًا أثناء تشغيل الفيديو، بدون أي خطوات منك."}
          </p>
          {progress.completed && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" /> الدرس مكتمل — تقدر ترجع تشوفه تاني في حدود المشاهدات المسموح بها
            </p>
          )}
          <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <Eye className="h-3.5 w-3.5" />
            {Number(data.allowed_views || 0) > 0
              ? `المشاهدات: ${data.views || 0} من ${data.allowed_views}`
              : "عدد المشاهدات غير محدود لهذا الدرس"}
          </p>
        </div>
      )}

      {!locked && !blocked && (
        <Link
          to={`/portal/questions?lesson=${lesson.id}`}
          className="flex items-center justify-between rounded-2xl border border-border bg-card/60 p-4"
        >
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <MessageCircleQuestion className="h-4 w-4 text-accent" /> عندك سؤال في الدرس؟ اسأل المستر
          </span>
          <ArrowLeft className="h-4 w-4 text-muted-foreground" />
        </Link>
      )}

      {error && data && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {exam && (
        <Link to={`/portal/exam/${exam.id}`} className="flex items-center justify-between rounded-2xl border border-primary/30 bg-primary/5 p-4">
          <span className="inline-flex items-center gap-2 text-sm font-bold"><ListChecks className="h-4 w-4 text-primary" /> {exam.title}</span>
          <span className="text-[11px] font-bold text-primary">{exam.total_score} درجة</span>
        </Link>
      )}

      {!locked && !blocked && (
        <Link
          to={`/portal/boards?lesson=${lesson.id}`}
          className="flex items-center justify-between rounded-2xl border border-border bg-card/60 p-4 transition hover:border-primary/40"
        >
          <span className="inline-flex items-center gap-2 text-sm font-bold"><Presentation className="h-4 w-4 text-primary" /> سبورة الحصة</span>
          <span className="text-[11px] font-bold text-primary">افتح سبورتي</span>
        </Link>
      )}

      {data.attachments?.length > 0 && !locked && !blocked && (
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <p className="mb-2 text-xs font-bold">ملفات الدرس</p>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {data.attachments.map((f, i) => (
              <a
                key={i}
                href={f.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-xl border border-border bg-background/50 px-3 py-2 text-[11px] font-semibold transition hover:border-primary/40"
              >
                <Paperclip className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span className="truncate">{f.name}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {(lesson.vocabulary || lesson.grammar || lesson.description) && !locked && (
        <div className="grid gap-3 md:grid-cols-2">
          {lesson.description && (
            <div className="rounded-2xl border border-border bg-card/60 p-4 md:col-span-2">
              <p className="mb-1.5 text-xs font-bold">عن الدرس</p>
              <p className="whitespace-pre-line text-[11px] leading-relaxed text-muted-foreground">{lesson.description}</p>
            </div>
          )}
          {lesson.vocabulary && (
            <div className="rounded-2xl border border-border bg-card/60 p-4">
              <p className="mb-1.5 text-xs font-bold">المفردات</p>
              <p className="whitespace-pre-line text-[11px] leading-relaxed text-muted-foreground">{lesson.vocabulary}</p>
            </div>
          )}
          {lesson.grammar && (
            <div className="rounded-2xl border border-border bg-card/60 p-4">
              <p className="mb-1.5 text-xs font-bold">القواعد</p>
              <p className="whitespace-pre-line text-[11px] leading-relaxed text-muted-foreground">{lesson.grammar}</p>
            </div>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="mb-2 text-xs font-bold" dir="ltr">دروس الكورس ({currentIndex + 1}/{lessons.length})</p>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {lessons.map((l) => (
            <Link
              key={l.id}
              to={l.locked ? "#" : `/portal/lesson/${l.id}`}
              onClick={(e) => l.locked && e.preventDefault()}
              title={l.locked ? (l.reason || "مقفل") : undefined}
              className={`flex items-center justify-between rounded-xl border px-3 py-2 text-[11px] ${
                l.id === lesson.id ? "border-primary/50 bg-primary/10 font-bold text-primary"
                  : l.locked ? "cursor-not-allowed border-border/60 bg-background/40 text-muted-foreground/60"
                    : "border-border bg-background/50 hover:border-primary/30"
              }`}
            >
              <span className="truncate">{l.title}</span>
              {l.locked ? <Lock className="h-3 w-3" /> : l.completed ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : null}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <p className="mb-2 font-heading text-sm font-extrabold">قيّم الدرس</p>
          <p className="mb-2 text-[11px] text-muted-foreground">رأيك في الدرس ده بيساعدنا نطوّر الشرح.</p>
          <StarsRating targetType="lesson" targetId={lesson.id} targetTitle={lesson.title} label="الدرس ده مفيد؟" />
        </div>
        <SuggestionBook targetType="lesson" targetId={lesson.id} targetTitle={lesson.title} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to={previous_id ? `/portal/lesson/${previous_id}` : "/portal/my-courses"}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2.5 text-[11px] font-bold"
        >
          <ArrowRight className="h-3.5 w-3.5" /> الدرس السابق
        </Link>
        {next_id ? (
          <Link
            to={progress.completed ? `/portal/lesson/${next_id}` : "#"}
            onClick={(e) => !progress.completed && e.preventDefault()}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-[11px] font-bold ${
              progress.completed ? "bg-primary text-primary-foreground" : "cursor-not-allowed border border-border opacity-50"
            }`}
          >
            الدرس التالي <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <Link to="/portal/my-courses" className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2.5 text-[11px] font-bold text-primary-foreground">
            كل دروسي <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <AchievementModal
        open={!!courseDone}
        title={`خلّصت كورس ${courseDone?.title || ""}`}
        subtitle="كمّلت كل دروس الكورس — شهادتك جاهزة تقدر تحمّلها من صفحة الشهادات."
        icon={GraduationCap}
        onClose={() => setCourseDone(null)}
        actionLabel="تمام 🎉"
      />
    </div>
  );
}