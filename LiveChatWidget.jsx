import { useEffect, useRef, useState } from "react";
import { Headphones, Loader2, Send, MessageCircle, RefreshCw, Paperclip, Check, CheckCheck, Star, History, X, ShieldAlert, Volume2, VolumeX } from "lucide-react";
import { getSession } from "@/lib/session";
import { startChat, loadChat, sendChat, savedThread, saveThread, clearThread, chatUnread, chatHistory, rateChat } from "@/lib/supportChat";
import { uploadPrivateFile } from "@/lib/upload";
import ChatImage from "@/components/support/ChatImage";
import { isUnderPressure } from "@/lib/dataStore";

const clock = (iso) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
};

// شات الدعم المباشر: أي حد يقدر يفتح محادثة ويكلم فريق الدعم
export default function LiveChatWidget({ heightClass = "h-[58vh]" }) {
  const session = getSession();
  const profile = session?.profile || {};
  const [thread, setThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState(profile.full_name || "");
  const [phone, setPhone] = useState(profile.contact_phone || profile.phone || "");
  const [category, setCategory] = useState("general");
  const [text, setText] = useState("");
  const [available, setAvailable] = useState(true);
  const [history, setHistory] = useState(null);
  const [rating, setRating] = useState(0);
  const [ratingNote, setRatingNote] = useState("");
  const [rated, setRated] = useState(false);
  const [sound, setSound] = useState(() => localStorage.getItem("zad_chat_sound") !== "off");
  const endRef = useRef(null);

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    localStorage.setItem("zad_chat_sound", next ? "on" : "off");
  };

  useEffect(() => {
    chatUnread().then((res) => setAvailable(res.available !== false)).catch(() => {});
    const saved = savedThread();
    if (!saved) { setLoading(false); return; }
    loadChat(saved)
      .then((data) => { setThread(data.thread); setMessages(data.messages || []); })
      .catch(() => clearThread())
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  useEffect(() => {
    if (!thread?.id || thread.status === "closed") return undefined;
    // تحديث المحادثة كل ١٥ ثانية، وبيتوقف لما التاب في الخلفية أو وقت ضغط الطلبات
    const timer = setInterval(() => {
      if (document.hidden || isUnderPressure()) return;
      loadChat(thread)
        .then((data) => { setMessages(data.messages || []); setThread(data.thread); })
        .catch(() => {});
    }, 15000);
    return () => clearInterval(timer);
  }, [thread?.id, thread?.status]);

  const start = async () => {
    if (!session && !name.trim()) { setError("اكتب اسمك الأول"); return; }
    if (!text.trim()) { setError("اكتب رسالتك الأول"); return; }
    setSending(true);
    setError("");
    try {
      const data = await startChat({ name, phone, message: text.trim(), category });
      setThread(data.thread);
      setMessages(data.messages || []);
      saveThread(data.thread);
      setText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const send = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    setError("");
    const body = text.trim();
    setText("");
    try {
      await sendChat(thread, body);
      const data = await loadChat(thread);
      setMessages(data.messages || []);
      setThread(data.thread);
    } catch (err) {
      setError(err.message);
      setText(body);
    } finally {
      setSending(false);
    }
  };

  const attach = async (file) => {
    if (!file || sending) return;
    setSending(true);
    setError("");
    try {
      const uri = await uploadPrivateFile(file);
      await sendChat(thread, text.trim() || "📎 صورة", uri);
      setText("");
      const data = await loadChat(thread);
      setMessages(data.messages || []);
      setThread(data.thread);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const submitRating = async () => {
    if (!rating) { setError("اختار تقييم من ١ لـ ٥"); return; }
    setSending(true);
    try {
      await rateChat(thread, rating, ratingNote);
      setRated(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const openHistory = async () => {
    try {
      const res = await chatHistory();
      setHistory(res.items || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const openThread = (item) => {
    saveThread(item);
    setHistory(null);
    setThread(item);
    setMessages([]);
    loadChat(item).then((data) => { setMessages(data.messages || []); setThread(data.thread); }).catch(() => {});
  };

  const newChat = () => {
    clearThread();
    setThread(null);
    setMessages([]);
    setRated(false);
    setRating(0);
  };

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card/70">
      <div className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="relative grid h-8 w-8 place-items-center rounded-xl bg-primary/15 text-primary">
            <Headphones className="h-4 w-4" />
            <span className={`absolute -left-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-card ${available ? "bg-emerald-400" : "bg-amber-400"}`} />
          </span>
          <div>
            <p className="text-xs font-extrabold">الدعم الفني — ZAD ACADEMY</p>
            <p className="text-[10px] text-muted-foreground">
              {thread?.agent_name ? `${thread.agent_name} معاك دلوقتي` : available ? "فريق الدعم متاح دلوقتي 🟢" : "فريق الدعم غير متاح حاليًا — سيب رسالتك ويردوا عليك"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={toggleSound} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground" aria-label={sound ? "إيقاف صوت التنبيه" : "تشغيل صوت التنبيه"}>
            {sound ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          <button onClick={openHistory} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground" aria-label="محادثاتي السابقة">
            <History className="h-3.5 w-3.5" />
          </button>
          {thread && (
            <button onClick={newChat} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground" aria-label="محادثة جديدة">
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && <p className="mx-3 mt-2 rounded-lg border border-destructive/40 bg-destructive/10 px-2.5 py-1.5 text-[10px] font-bold text-destructive">{error}</p>}

      {history && (
        <div className="border-b border-border p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-bold">محادثاتي السابقة</p>
            <button onClick={() => setHistory(null)} className="grid h-6 w-6 place-items-center rounded-md border border-border"><X className="h-3 w-3" /></button>
          </div>
          {history.length === 0 ? (
            <p className="py-3 text-center text-[10px] text-muted-foreground">مفيش محادثات قديمة.</p>
          ) : (
            <div className="max-h-40 space-y-1.5 overflow-y-auto">
              {history.map((h) => (
                <button key={h.id} onClick={() => openThread(h)} className="press block w-full rounded-lg border border-border bg-background/60 px-2.5 py-1.5 text-right">
                  <p className="truncate text-[11px] font-bold">{h.last_message || "محادثة"}</p>
                  <p className="text-[9px] text-muted-foreground">{h.status === "closed" ? "مقفولة" : "مفتوحة"} · {clock(h.last_message_at)}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="grid flex-1 place-items-center py-14"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : !thread ? (
        <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
          <div className="rounded-xl border border-dashed border-border p-4 text-center">
            <div className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-primary">
              <MessageCircle className="h-5 w-5" />
            </div>
            <p className="text-xs font-bold">أهلاً بيك 👋 اكتب رسالتك وفريق الدعم هيرد عليك هنا</p>
          </div>
          {!session && (
            <>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسمك" className={inputCls} />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="رقم التواصل (اختياري)" dir="ltr" className={`${inputCls} text-left`} />
            </>
          )}
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
            <option value="general">استفسار عام</option>
            <option value="registration">التسجيل</option>
            <option value="account">تفعيل الحساب</option>
            <option value="video">مشاكل الفيديو</option>
            <option value="payment">الدفع</option>
            <option value="points">النقاط والهدايا</option>
            <option value="exams">الامتحانات</option>
            <option value="homework">الواجبات</option>
            <option value="attendance">الحضور</option>
            <option value="technical">مشكلة تقنية</option>
            <option value="complaint">شكوى</option>
          </select>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="اكتب مشكلتك أو سؤالك…" className={inputCls} />
          <button onClick={start} disabled={sending} className="press inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : category === "complaint" ? <ShieldAlert className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            {category === "complaint" ? "إرسال الشكوى" : "ابدأ المحادثة"}
          </button>
        </div>
      ) : (
        <>
          <div className={`${heightClass} flex-1 space-y-2.5 overflow-y-auto p-3.5`}>
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.sender === "user" ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-[12px] leading-relaxed ${m.sender === "user" ? "bg-muted" : "bg-primary/10"}`}>
                  {m.sender === "agent" && <p className="mb-0.5 text-[10px] font-bold text-primary">{m.sender_name || "الدعم الفني"}</p>}
                  {m.attachment_url && <div className="mb-1"><ChatImage uri={m.attachment_url} /></div>}
                  {m.body && <p className="whitespace-pre-line">{m.body}</p>}
                  <p className="mt-1 flex items-center justify-end gap-1 text-[9px] text-muted-foreground">
                    <span dir="ltr">{clock(m.at)}</span>
                    {m.sender === "user" && (m.seen ? <CheckCheck className="h-3 w-3 text-primary" /> : <Check className="h-3 w-3" />)}
                  </p>
                </div>
              </div>
            ))}
            {thread.status === "closed" && (
              <p className="rounded-xl border border-border bg-background/60 px-3 py-2 text-center text-[10px] font-bold text-muted-foreground">
                المحادثة اتقفلت — اضغط «محادثة جديدة» لو محتاج مساعدة تانية.
              </p>
            )}
            <div ref={endRef} />
          </div>

          {thread.status === "closed" && !thread.rating && !rated && (
            <div className="border-t border-border p-3">
              <p className="mb-1.5 text-[11px] font-bold">قيّم خدمة الدعم</p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => setRating(n)} aria-label={`${n} نجوم`}>
                    <Star className={`h-5 w-5 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} />
                  </button>
                ))}
              </div>
              <input value={ratingNote} onChange={(e) => setRatingNote(e.target.value)} placeholder="ملاحظة (اختياري)" className={`${inputCls} mt-2`} />
              <button onClick={submitRating} disabled={sending} className="press mt-2 w-full rounded-xl bg-primary py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60">
                إرسال التقييم
              </button>
            </div>
          )}
          {rated && <p className="border-t border-border p-2.5 text-center text-[10px] font-bold text-emerald-400">شكرًا لتقييمك 💙</p>}

          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2 border-t border-border p-2.5">
            <label className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-border text-muted-foreground hover:text-foreground" aria-label="إرفاق صورة">
              <Paperclip className="h-4 w-4" />
              <input type="file" accept="image/*" className="hidden" onChange={(e) => attach(e.target.files?.[0])} />
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={1}
              placeholder="اكتب رسالتك…"
              className="max-h-24 min-h-[40px] w-full resize-y rounded-xl border border-border bg-background/70 px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <button type="submit" disabled={sending || thread.status === "closed"} className="press inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-bold text-primary-foreground disabled:opacity-60">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </>
      )}
    </div>
  );
}

const inputCls = "w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm outline-none transition focus:border-primary";