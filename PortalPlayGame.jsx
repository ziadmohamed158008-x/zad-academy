import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Loader2, Pause, Play, Timer, CheckCircle2, XCircle, ArrowLeft, Trophy, Send } from "lucide-react";
import PlayBackdrop from "@/components/play/PlayBackdrop";
import QuestionCard from "@/components/play/QuestionCard";
import SecureQuestionArea from "@/components/SecureQuestionArea";
import ToneWatch from "@/components/ToneWatch";
import ResultOverlay from "@/components/play/ResultOverlay";
import { PlayProgress } from "@/components/play/PlayBits";
import { levelMeta, playApi, subjectMeta } from "@/lib/play";
import { celebratePoints } from "@/lib/pointsFx";
import { toast } from "sonner";

function beep(ok) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = ok ? 880 : 240;
    osc.type = ok ? "sine" : "square";
    gain.gain.value = 0.05;
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
  } catch {
    // الصوت اختياري — لو المتصفح رفض مفيش مشكلة
  }
}

export default function PortalPlayGame() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const [values, setValues] = useState({});
  const [feedbacks, setFeedbacks] = useState({});
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [nextStage, setNextStage] = useState(null);
  const [xpPop, setXpPop] = useState(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    setData(null);
    setResult(null);
    setIndex(0);
    setValues({});
    setFeedbacks({});
    finishedRef.current = false;
    playApi("play.attempt", { attempt_id: id })
      .then((res) => {
        setData(res);
        if (res.attempt.status === "completed") {
          if (Number(res.attempt.points_awarded || 0) > 0) celebratePoints(res.attempt.points_awarded, "نقطة XP من ZAD PLAY");
          setResult({
            stage_title: res.attempt.stage_title,
            correct_count: res.attempt.correct_count,
            question_count: res.attempt.question_count,
            score_percent: res.attempt.score_percent,
            stars: res.attempt.stars,
            passed: res.attempt.passed,
            points_awarded: res.attempt.points_awarded,
            time_seconds: 0,
          });
          return;
        }
        const previous = {};
        for (const a of res.attempt.answers || []) previous[a.qid] = { correct: !!a.correct, correct_answer: "", explanation: "" };
        setFeedbacks(previous);
        const answered = new Set((res.attempt.answers || []).map((a) => a.qid));
        const firstOpen = (res.questions || []).findIndex((q) => !answered.has(q.id));
        setIndex(firstOpen >= 0 ? firstOpen : 0);
        const fallback = Math.max(0, Number(res.attempt.time_seconds || 180) - Math.round((Date.now() - new Date(res.attempt.started_at).getTime()) / 1000));
        setSecondsLeft(Number.isFinite(Number(res.attempt.remaining_seconds)) ? Math.max(0, Number(res.attempt.remaining_seconds)) : fallback);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  const question = data?.questions?.[index] || null;
  const total = data?.questions?.length || 0;
  const answeredCount = Object.keys(feedbacks).length + (data?.attempt?.status === "completed" ? 0 : 0);
  const feedback = question ? feedbacks[question.id] : null;
  const subject = subjectMeta(data?.attempt?.subject || "grammar");

  const finish = async () => {
    if (busy || finishedRef.current) return;
    setBusy(true);
    finishedRef.current = true;
    try {
      const res = await playApi("play.finish", { attempt_id: id, session_id: data?.attempt?.session_id });
      setResult(res.result);
      setAchievements(res.achievements || []);
      setNextStage(res.next_stage || null);
    } catch (err) {
      finishedRef.current = false;
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  // خروج من الشاشة أثناء الحل = إشارة اشتباه + إيقاف اللعبة
  useEffect(() => {
    if (!data || result) return undefined;
    const session = data.attempt?.session_id;
    const onVisibility = () => {
      if (!document.hidden) return;
      if (session && !finishedRef.current) {
        playApi("play.integrity", { attempt_id: id, session_id: session, code: "tab_hidden", detail: "visibilitychange" }).catch(() => null);
      }
      setPaused(true);
      toast.warning("خرجت من شاشة اللعبة — اللعبة اتوقفت والوقت مش بيتحسب");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [data, result, id]);

  useEffect(() => {
    if (!data || result || paused || data.attempt.status === "completed") return;
    if (secondsLeft <= 0) {
      finish();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, data, result, paused]);

  const submit = async () => {
    if (!question || busy || feedback) return;
    const value = values[question.id];
    const empty = value === undefined || value === "" || (Array.isArray(value) && value.length === 0) || (question.type === "match" && (!value || !Object.keys(value).length));
    if (empty) {
      setError("اختار إجابة الأول");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const res = await playApi("play.answer", { attempt_id: id, question_id: question.id, value, session_id: data?.attempt?.session_id });
      setFeedbacks((prev) => ({ ...prev, [question.id]: res }));
      if (res.correct) setXpPop((n) => n + 1);
      if (data.sound !== false) beep(res.correct);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const next = async () => {
    if (index + 1 < total) {
      setIndex(index + 1);
      setError("");
      return;
    }
    await finish();
  };

  const restart = async (stageId) => {
    setBusy(true);
    try {
      const res = await playApi("play.start", { stage_id: stageId || data?.attempt?.stage_id });
      setResult(null);
      setAchievements([]);
      setNextStage(null);
      navigate(`/portal/play/game/${res.attempt.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const meta = useMemo(() => levelMeta(data?.attempt?.level || "beginner"), [data]);

  if (!data) {
    return (
      <div className="relative">
        <PlayBackdrop />
        {error ? (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error} <Link to="/portal/play" className="block pt-2 font-bold text-primary">رجوع لـ ZAD PLAY</Link>
          </div>
        ) : (
          <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        )}
      </div>
    );
  }

  return (
    <div className="relative pb-10">
      <PlayBackdrop />
      <ToneWatch active={data.attempt.status !== "completed"} mode="play" />

      <div className="rounded-[24px] border border-primary/25 bg-card/70 p-4 backdrop-blur md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPaused((v) => !v)} className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-card">
              {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <div>
              <p className="font-heading text-sm font-extrabold">{data.attempt.stage_title}</p>
              <p className="text-[10px] text-muted-foreground">{subject.ar} • {meta.ar}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-extrabold tabular-nums ${secondsLeft <= 30 ? "animate-pulse border-destructive/50 bg-destructive/10 text-destructive" : "border-border bg-background/60"}`} dir="ltr">
              <Timer className={`h-3.5 w-3.5 ${secondsLeft <= 30 ? "text-destructive" : "text-primary"}`} />
              {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}
            </span>
            <span className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold ${data.attempt.attempt_no === 1 ? "border-amber-500/30 bg-amber-500/10 text-amber-400" : "border-border bg-background/60 text-muted-foreground"}`}>
              <Trophy className="h-3.5 w-3.5" /> {data.attempt.attempt_no === 1 ? "أول محاولة — نقاط" : "تدريب — بدون نقاط"}
            </span>
            {xpPop > 0 && (
              <span key={xpPop} className="xp-pop pointer-events-none fixed bottom-28 left-1/2 z-50 -translate-x-1/2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-sm font-extrabold text-emerald-400">
                +{data.attempt.per_correct || 1} XP ⚡
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <PlayProgress percent={total ? Math.round((index / total) * 100) : 0} />
          <span className="shrink-0 text-[10px] font-bold text-muted-foreground" dir="ltr">{answeredCount}/{total}</span>
        </div>

        <p className="mt-1 text-[10px] text-muted-foreground">السؤال {index + 1} / {total}</p>
      </div>

      {question && (
        <SecureQuestionArea
          key={question.id}
          onSignal={(code, detail) => {
            const session = data?.attempt?.session_id;
            if (!session || finishedRef.current) return;
            playApi("play.integrity", { attempt_id: id, session_id: session, code, detail }).catch(() => null);
          }}
        >
          <div className="play-question-in mt-3 rounded-[24px] border border-border bg-card/80 p-4 backdrop-blur md:p-5">
            <p className="whitespace-pre-line font-heading text-base font-extrabold leading-relaxed md:text-lg">{question.prompt}</p>
            {question.image_url && <img src={question.image_url} alt="" className="mt-2 h-40 w-full rounded-xl object-cover" />}
            {question.audio_url && <audio controls src={question.audio_url} className="mt-2 w-full" />}

            <div className="mt-4">
              <QuestionCard
                question={question}
                value={values[question.id]}
                setValue={(v) => setValues((prev) => ({ ...prev, [question.id]: v }))}
                disabled={!!feedback || busy}
                feedback={feedback}
              />
            </div>

            {feedback && (
              <div className={`mt-3 rounded-xl border px-3.5 py-3 ${feedback.correct ? "border-emerald-500/40 bg-emerald-500/10" : "border-destructive/40 bg-destructive/10"}`}>
                <p className={`flex items-center gap-1.5 text-sm font-extrabold ${feedback.correct ? "text-emerald-400" : "text-destructive"}`}>
                  {feedback.correct ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  {feedback.expired
                    ? "الوقت خلص قبل ما تجاوب — السؤال محسوب غلط ⏱"
                    : feedback.correct
                      ? "برافو يا وحش! إجابة صح 🎯"
                      : "لأ يا صاحبي… دي غلط"}
                </p>
                {!feedback.correct && feedback.correct_answer && (
                  <p className="mt-1 text-xs font-bold" dir="ltr">الإجابة الصحيحة: {feedback.correct_answer}</p>
                )}
                {feedback.idea && (
                  <p className="mt-1.5 rounded-lg bg-background/50 px-2 py-1 text-[11px] font-extrabold text-primary">💡 الفكرة: {feedback.idea}</p>
                )}
                {feedback.explanation && <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{feedback.explanation}</p>}
              </div>
            )}

            {error && <p className="mt-2 text-[11px] font-bold text-destructive">{error}</p>}

            <div className="mt-3 flex gap-2">
              {!feedback ? (
                <button type="button" onClick={submit} disabled={busy} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-extrabold text-primary-foreground disabled:opacity-60">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} تأكيد الإجابة
                </button>
              ) : (
                <button type="button" onClick={next} disabled={busy} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-extrabold text-slate-900 disabled:opacity-60">
                  {index + 1 < total ? "السؤال التالي" : "إنهاء المرحلة"} <ArrowLeft className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </SecureQuestionArea>
      )}

      {paused && !result && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-background/85 p-4 backdrop-blur">
          <div className="w-full max-w-xs rounded-2xl border border-border bg-card p-5 text-center">
            <Pause className="mx-auto h-8 w-8 text-primary" />
            <p className="mt-2 font-heading text-lg font-extrabold">اللعبة متوقفة</p>
            <p className="text-[11px] text-muted-foreground">الوقت مش بيتحسب وانت متوقف</p>
            <button type="button" onClick={() => setPaused(false)} className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground">
              <Play className="h-3.5 w-3.5" /> اكمل
            </button>
          </div>
        </div>
      )}

      <ResultOverlay
        result={result}
        achievements={achievements}
        nextStage={nextStage}
        busy={busy}
        onRetry={() => restart(null)}
        onNext={() => nextStage && restart(nextStage.id)}
      />
    </div>
  );
}