import { useEffect, useRef, useState } from "react";
import { Loader2, Send, MessageCircleQuestion, CheckCircle2, Clock, Paperclip, X, Upload } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { uploadPrivateFile } from "@/lib/upload";
import VoiceRecorder from "@/components/VoiceRecorder";
import VoicePlayer from "@/components/VoicePlayer";

export default function PortalQuestions() {
  const lessonId = new URLSearchParams(window.location.search).get("lesson") || "";
  const [items, setItems] = useState([]);
  const [question, setQuestion] = useState("");
  const [file, setFile] = useState(null);
  const [audio, setAudio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const load = () =>
    api("zadPortal", "questions_list")
      .then((res) => setItems(res.items || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const pickFile = (picked) => {
    if (!picked) return;
    if (picked.size > 20 * 1024 * 1024) {
      setError("الملف كبير جدًا، الحد الأقصى 20 ميجا");
      return;
    }
    setError("");
    setFile(picked);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      let attachment_uri = "";
      let attachment_name = "";
      if (file) {
        attachment_uri = await uploadPrivateFile(file);
        attachment_name = file.name;
      }
      await api("zadPortal", "question_ask", {
        question,
        lesson_id: lessonId,
        attachment_uri,
        attachment_name,
        audio_uri: audio?.uri || "",
        audio_name: audio?.name || "",
      });
      setQuestion("");
      setFile(null);
      setAudio(null);
      if (inputRef.current) inputRef.current.value = "";
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHeader title="اسأل المستر" description="اكتب سؤالك والمستر هيرد عليك هنا — وتقدر ترفع صورة أو PDF للسؤال" />

      <form onSubmit={submit} className="rounded-2xl border border-border bg-card/60 p-5">
        <label className="mb-1.5 block text-xs font-bold">سؤالك *</label>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={3}
          minLength={audio?.uri ? undefined : 5}
          required={!audio?.uri}
          placeholder="اكتب سؤالك… أو سجّل صوتك بدل الكتابة"
          className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] font-bold">
            <Upload className="h-3.5 w-3.5" /> صورة أو PDF
            <input
              ref={inputRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => pickFile(e.target.files?.[0])}
            />
          </label>
          {file && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary">
              <Paperclip className="h-3 w-3" /> {file.name}
              <button type="button" onClick={() => { setFile(null); if (inputRef.current) inputRef.current.value = ""; }}>
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>

        <div className="mt-2">
          <p className="mb-1.5 text-[10px] font-bold text-muted-foreground">أو سجّل سؤالك بصوتك</p>
          <VoiceRecorder value={audio} onChange={setAudio} disabled={sending} />
        </div>

        {lessonId && <p className="mt-1.5 text-[10px] text-muted-foreground">السؤال مرتبط بالدرس المفتوح حاليًا</p>}
        {error && <p className="mt-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}
        <button
          type="submit"
          disabled={sending}
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          إرسال السؤال
        </button>
      </form>

      <div className="mt-5 space-y-3">
        {loading ? (
          <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
        ) : items.length === 0 ? (
          <EmptyState title="لا توجد أسئلة بعد" description="أول سؤال تكتبه هيظهر هنا مع رد المستر." />
        ) : (
          items.map((q) => (
            <div key={q.id} className="rounded-2xl border border-border bg-card/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold">
                  <MessageCircleQuestion className="h-4 w-4 text-primary" />
                  {q.lesson_title || "سؤال عام"}
                </p>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${q.status === "answered" ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"}`}>
                  {q.status === "answered" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                  {q.status === "answered" ? "تم الرد" : "في انتظار الرد"}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-line text-[12px] leading-relaxed">{q.question}</p>
              <VoicePlayer uri={q.audio_uri} label="سؤالك الصوتي" />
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
                  <p className="text-[10px] font-bold text-primary">رد المستر{q.answered_by ? ` — ${q.answered_by}` : ""}</p>
                  <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed">{q.answer}</p>
                  <VoicePlayer uri={q.answer_audio_uri} label="رد المستر الصوتي" />
                </div>
              )}
              {!q.answer && q.answer_audio_uri && (
                <div className="mt-3 rounded-xl border border-primary/30 bg-primary/5 p-3">
                  <p className="text-[10px] font-bold text-primary">رد المستر{q.answered_by ? ` — ${q.answered_by}` : ""}</p>
                  <VoicePlayer uri={q.answer_audio_uri} label="رد المستر الصوتي" />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}