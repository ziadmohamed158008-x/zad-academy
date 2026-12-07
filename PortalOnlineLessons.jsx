import { useEffect, useState } from "react";
import { Loader2, Play, Paperclip, CheckCircle2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import LessonWatchPlayer from "@/components/portal/LessonWatchPlayer";
import { Image } from "@/components/ui/image";
import { api } from "@/lib/session";
import { fileSignedUrl } from "@/lib/upload";

export default function PortalOnlineLessons() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [active, setActive] = useState(null);

  const load = () => api("zadPortal", "online_lessons").then((res) => setItems(res.items || []));

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const openAttachment = async (lesson) => {
    try {
      const url = /^https?:\/\//i.test(lesson.attachment_url)
        ? lesson.attachment_url
        : await fileSignedUrl(lesson.attachment_url);
      window.open(url, "_blank", "noopener");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="دروسي أونلاين" description="دروس فيديو مسجلة يرفعها المستر — لازم تكمل نسبة المشاهدة المطلوبة في كل درس" />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="لا توجد دروس أونلاين بعد" description="المستر هينزل دروس إضافية هنا قريبًا." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((lesson) => {
            const p = lesson.progress || {};
            return (
              <div key={lesson.id} className="overflow-hidden rounded-2xl border border-border bg-card/60">
                {lesson.cover_url ? (
                  <Image src={lesson.cover_url} alt={lesson.title} className="h-40 w-full" fittingType="fill" />
                ) : (
                  <div className="grid h-40 w-full place-items-center bg-primary/10 text-primary">
                    <Play className="h-8 w-8" />
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-heading text-sm font-extrabold">{lesson.title}</p>
                    {p.completed && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> مكتمل
                      </span>
                    )}
                  </div>
                  {lesson.grade && <p className="mt-0.5 text-[10px] font-semibold text-primary">{lesson.grade}</p>}
                  {lesson.description && (
                    <p className="mt-1.5 whitespace-pre-line text-[11px] leading-relaxed text-muted-foreground">{lesson.description}</p>
                  )}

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

                  <div className="mt-3 flex flex-wrap gap-2">
                    {lesson.video_url && (
                      <button
                        onClick={() => setActive(lesson)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-[11px] font-bold text-primary-foreground"
                      >
                        <Play className="h-3.5 w-3.5" /> {p.completed ? "شاهد تاني" : "شاهد الدرس"}
                      </button>
                    )}
                    {lesson.attachment_url && (
                      <button
                        onClick={() => openAttachment(lesson)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-[11px] font-bold"
                      >
                        <Paperclip className="h-3.5 w-3.5" /> {lesson.attachment_name || "ملف الدرس"}
                      </button>
                    )}
                  </div>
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