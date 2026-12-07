import { useEffect, useState } from "react";
import { KeyRound, Loader2, Play, Paperclip, Lock, CheckCircle2, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import LessonWatchPlayer from "@/components/portal/LessonWatchPlayer";
import { Image } from "@/components/ui/image";
import { api } from "@/lib/session";
import notify from "@/lib/toast";
import { fileSignedUrl } from "@/lib/upload";

// دروس أونلاين بكود: الطالب بيشوف الدروس هنا مقفولة، ويفتحها بكود صحيح،
// والفيديو بيفتح بنفس شكل درس الكورسات (نسبة مشاهدة + علامة مائية)
export default function PortalLessonCode() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [active, setActive] = useState(null);
  const [askId, setAskId] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");

  const load = () => api("zadPortal", "online_code.lessons").then((res) => setItems(res.items || []));

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const submit = async (event, lesson) => {
    event.preventDefault();
    const value = code.trim();
    if (!value) {
      setFormError("اكتب كود الدرس الأول");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      const res = await api("zadPortal", "online_code.open", { code: value, lesson_id: lesson.id });
      setCode("");
      setAskId("");
      notify.success(res.reopened ? "الدرس مفتوح بالفعل" : "تم فتح الدرس بالكود", res.lesson.title);
      await load();
      setActive(res.lesson);
    } catch (err) {
      setFormError(err.message);
      notify.error("الكود غير صحيح", err.message);
    } finally {
      setBusy(false);
    }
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

  const startAsk = (lesson) => {
    setAskId(lesson.id);
    setCode("");
    setFormError("");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="دروس أونلاين بكود"
        description="معاك كود درس من المستر؟ اختار الدرس واكتب الكود الصح وافتحه فورًا — كل كود بيفتح الدرس لحسابك."
        sticker={null}
      />

      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-3.5">
        <p className="inline-flex items-center gap-2 text-xs font-bold text-primary">
          <ShieldCheck className="h-4 w-4" /> الدروس هنا مقفولة بكود — مفيش درس بيفتح إلا بالكود الصحيح
        </p>
      </div>

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="مفيش دروس بكود متاحة لصفك حاليًا" description="أول ما المستر ينزّل درس بكود هيظهر هنا." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((lesson) => {
            const p = lesson.progress || {};
            const locked = !lesson.unlocked;
            return (
              <div key={lesson.id} className="overflow-hidden rounded-2xl border border-border bg-card/60">
                <div className="relative">
                  {lesson.cover_url ? (
                    <Image src={lesson.cover_url} alt={lesson.title} className="h-40 w-full" fittingType="fill" />
                  ) : (
                    <div className="grid h-40 w-full place-items-center bg-primary/10 text-primary">
                      <Play className="h-8 w-8" />
                    </div>
                  )}
                  {locked && (
                    <div className="absolute inset-0 grid place-items-center bg-background/70 backdrop-blur-[2px]">
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-[11px] font-bold text-amber-400">
                        <Lock className="h-3.5 w-3.5" /> مقفول بكود
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-heading text-sm font-extrabold">{lesson.title}</p>
                    {!locked && p.completed && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> مكتمل
                      </span>
                    )}
                  </div>
                  {lesson.grade && <p className="mt-0.5 text-[10px] font-semibold text-primary">{lesson.grade}</p>}
                  {lesson.description && (
                    <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-muted-foreground">{lesson.description}</p>
                  )}

                  {!locked && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground">
                        <span>شاهدت {Number(p.percent || 0)}%</span>
                        <span className="text-primary">المطلوب {Number(p.required_percent || 80)}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full ${p.completed ? "bg-emerald-500" : "bg-primary"}`}
                          style={{ width: `${Math.min(100, Number(p.percent || 0))}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {locked && askId === lesson.id ? (
                    <form onSubmit={(event) => submit(event, lesson)} className="mt-3 rounded-xl border border-primary/30 bg-primary/5 p-2.5">
                      <label className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold">
                        <KeyRound className="h-3.5 w-3.5 text-primary" /> اكتب كود الدرس
                      </label>
                      <div className="flex gap-2">
                        <input
                          value={code}
                          onChange={(event) => setCode(event.target.value.toUpperCase())}
                          placeholder="ZADL-XXXX-XXXX"
                          dir="ltr"
                          autoFocus
                          className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-center font-mono text-xs tracking-widest outline-none focus:border-primary"
                        />
                        <button
                          type="submit"
                          disabled={busy}
                          className="press inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60"
                        >
                          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
                          افتح
                        </button>
                      </div>
                      {formError && <p className="mt-1.5 text-[10px] font-bold text-destructive">{formError}</p>}
                      <button
                        type="button"
                        onClick={() => setAskId("")}
                        className="mt-1.5 text-[10px] font-bold text-muted-foreground underline"
                      >
                        إلغاء
                      </button>
                    </form>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {locked ? (
                        <button
                          onClick={() => startAsk(lesson)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-[11px] font-bold text-primary-foreground"
                        >
                          <KeyRound className="h-3.5 w-3.5" /> افتح بالكود
                        </button>
                      ) : (
                        lesson.video_url && (
                          <button
                            onClick={() => setActive(lesson)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-[11px] font-bold text-primary-foreground"
                          >
                            <Play className="h-3.5 w-3.5" /> {p.completed ? "شاهد تاني" : "شاهد الدرس"}
                          </button>
                        )
                      )}
                      {!locked && lesson.attachment_url && (
                        <button
                          onClick={() => openAttachment(lesson)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-[11px] font-bold"
                        >
                          <Paperclip className="h-3.5 w-3.5" /> {lesson.attachment_name || "ملف الدرس"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {active && (
        <LessonWatchPlayer
          lesson={active}
          onClose={() => setActive(null)}
          onCompleted={() => load().catch(() => {})}
        />
      )}
    </div>
  );
}