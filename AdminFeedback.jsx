import { useEffect, useState } from "react";
import { Loader2, Star, Lightbulb, Send, Trash2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api, getSession } from "@/lib/session";
import notify from "@/lib/toast";

export default function AdminFeedback() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [replies, setReplies] = useState({});
  const isAdmin = getSession()?.role === "admin";

  const load = () =>
    api("zadStaff", "feedback.list", {})
      .then(setData)
      .catch((err) => setError(err.message));

  useEffect(() => { load(); }, []);

  const reply = async (item) => {
    setBusy(item.id);
    try {
      await api("zadStaff", "feedback.reply", { id: item.id, reply: replies[item.id] || "" });
      notify.success("تم الرد", "التقييم اتعلّم كمقروء.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const remove = async (item) => {
    if (!window.confirm("حذف التقييم نهائيًا؟")) return;
    try {
      await api("zadStaff", "feedback.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!data) {
    return error ? (
      <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>
    ) : (
      <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="تقييمات النجوم وكتاب المقترحات"
        description="تقييمات الطلاب لكل كورس ودرس، والاقتراحات اللي بيكتبها الطلبة"
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="mb-3 inline-flex items-center gap-2 font-heading text-sm font-extrabold">
          <Star className="h-4 w-4 text-amber-400" /> متوسط التقييم لكل كورس / درس
        </p>
        {data.courses.length === 0 ? (
          <EmptyState title="لا تقييمات بعد" description="أول ما الطلبة تقيّم الدروس هتظهر هنا." />
        ) : (
          <div className="space-y-1.5">
            {data.courses.map((course) => (
              <div key={`${course.target_type}-${course.target_id}`} className="rounded-xl border border-border bg-background/50 px-3 py-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold">
                    {course.target_title || "بدون اسم"}
                    <span className="ms-1 text-[10px] font-normal text-muted-foreground">
                      ({course.target_type === "lesson" ? "درس" : "كورس"})
                    </span>
                  </p>
                  <p className="text-[11px] font-bold text-amber-400" dir="ltr">
                    {course.avg} ★ · {course.count}
                  </p>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-amber-400" style={{ width: `${(course.avg / 5) * 100}%` }} />
                </div>
                {course.comments?.length > 0 && (
                  <div className="mt-1.5 space-y-0.5">
                    {course.comments.slice(0, 3).map((c) => (
                      <p key={c.id} className="text-[10px] text-muted-foreground">
                        {c.student || "طالب"} ({c.stars}★): {c.comment}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="mb-3 inline-flex items-center gap-2 font-heading text-sm font-extrabold">
          <Lightbulb className="h-4 w-4 text-amber-400" /> كتاب المقترحات ({data.suggestions.length})
        </p>
        {data.suggestions.length === 0 ? (
          <EmptyState title="لا اقتراحات بعد" description="الطلبة تقدر تكتب اقتراحاتها من صفحة الدروس." />
        ) : (
          <div className="space-y-2">
            {data.suggestions.map((item) => (
              <div key={item.id} className="rounded-xl border border-border bg-background/50 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold">{item.student_name || "طالب"} <span className="font-normal text-muted-foreground">· {item.student_code}</span></p>
                    <p className="mt-1 text-[11px] leading-relaxed">{item.comment}</p>
                    {item.target_title && <p className="mt-1 text-[10px] text-muted-foreground">بخصوص: {item.target_title}</p>}
                    <p className="mt-1 text-[10px] text-muted-foreground">{String(item.created_date || "").slice(0, 16).replace("T", " ")}</p>
                    {item.reply && (
                      <p className="mt-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] text-emerald-400">
                        ردّك: {item.reply}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.status === "new" ? "bg-amber-500/15 text-amber-400" : "bg-emerald-500/15 text-emerald-400"}`}>
                      {item.status === "new" ? "جديد" : "مقروء"}
                    </span>
                    {isAdmin && (
                      <button onClick={() => remove(item)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-rose-400">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-2 flex gap-1.5">
                  <input
                    value={replies[item.id] ?? item.reply ?? ""}
                    onChange={(e) => setReplies((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="ردّك على الاقتراح"
                    className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-1.5 text-[11px]"
                  />
                  <button
                    onClick={() => reply(item)}
                    disabled={busy === item.id}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-[10px] font-bold text-primary-foreground disabled:opacity-60"
                  >
                    {busy === item.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />} حفظ
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}