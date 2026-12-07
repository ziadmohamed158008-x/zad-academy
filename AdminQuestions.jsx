import { useEffect, useMemo, useState } from "react";
import { Loader2, Send, Trash2, CheckCircle2, Paperclip } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { fmtDate } from "@/lib/format";
import VoiceRecorder from "@/components/VoiceRecorder";
import VoicePlayer from "@/components/VoicePlayer";

const filters = [
  { value: "", label: "الكل" },
  { value: "open", label: "بدون رد" },
  { value: "answered", label: "تم الرد" },
];

export default function AdminQuestions() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("open");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState({});
  const [audioDrafts, setAudioDrafts] = useState({});
  const [savingId, setSavingId] = useState("");

  const load = async (status = filter) => {
    setLoading(true);
    try {
      const res = await api("zadStaff", "sq.list", status ? { status } : {});
      setItems(res.items || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(filter);
  }, [filter]);

  const counts = useMemo(() => items.length, [items]);

  const answer = async (q) => {
    setSavingId(q.id);
    setError("");
    try {
      await api("zadStaff", "sq.answer", {
        id: q.id,
        answer: drafts[q.id],
        answer_audio_uri: audioDrafts[q.id]?.uri || "",
        answer_audio_name: audioDrafts[q.id]?.name || "",
      });
      setDrafts((d) => ({ ...d, [q.id]: "" }));
      setAudioDrafts((d) => ({ ...d, [q.id]: null }));
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId("");
    }
  };

  const remove = async (q) => {
    if (!window.confirm("حذف هذا السؤال؟")) return;
    try {
      await api("zadStaff", "sq.delete", { id: q.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="أسئلة الطلاب" description={`اسأل المستر — ${counts} سؤال`} />

      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-xl border px-3.5 py-2 text-[11px] font-bold transition ${filter === f.value ? "border-primary/50 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="لا توجد أسئلة في هذا القسم" description="أسئلة الطلاب هتظهر هنا أول ما يبعتوها." />
      ) : (
        <div className="space-y-3">
          {items.map((q) => (
            <div key={q.id} className="rounded-2xl border border-border bg-card/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold">{q.student_name} <span className="font-mono text-[10px] text-primary" dir="ltr">{q.student_code}</span></p>
                  <p className="text-[10px] text-muted-foreground">{q.lesson_title || "سؤال عام"} • {fmtDate(q.created_date)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {q.status === "answered" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" /> تم الرد
                    </span>
                  )}
                  <button onClick={() => remove(q)} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-2 whitespace-pre-line text-[12px] leading-relaxed">{q.question}</p>
              <VoicePlayer uri={q.audio_uri} label="سؤال الطالب الصوتي" />

              {q.attachment_url && (
                <a
                  href={q.attachment_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-bold text-primary"
                >
                  <Paperclip className="h-3 w-3" /> {q.attachment_name || "المرفق"}
                </a>
              )}

              {q.answer && (
                <div className="mt-3 rounded-xl border border-primary/30 bg-primary/5 p-3">
                  <p className="text-[10px] font-bold text-primary">ردك{q.answered_by ? ` — ${q.answered_by}` : ""}</p>
                  <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed">{q.answer}</p>
                  <VoicePlayer uri={q.answer_audio_uri} label="ردك الصوتي" />
                </div>
              )}

              <div className="mt-3">
                <VoiceRecorder
                  value={audioDrafts[q.id] || null}
                  onChange={(val) => setAudioDrafts((d) => ({ ...d, [q.id]: val }))}
                  disabled={savingId === q.id}
                />
              </div>

              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <textarea
                  value={drafts[q.id] ?? ""}
                  onChange={(e) => setDrafts((d) => ({ ...d, [q.id]: e.target.value }))}
                  rows={2}
                  placeholder={q.answer ? "تعديل الرد..." : "اكتب الرد..."}
                  className="flex-1 rounded-xl border border-border bg-background/70 px-3 py-2 text-xs outline-none focus:border-primary"
                />
                <button
                  onClick={() => answer(q)}
                  disabled={savingId === q.id || (!String(drafts[q.id] || "").trim() && !audioDrafts[q.id]?.uri)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-50"
                >
                  {savingId === q.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                  إرسال الرد
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}