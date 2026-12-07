import { useEffect, useRef, useState } from "react";
import { Loader2, Send, CheckCircle2, RotateCcw, ArrowRight, Headphones, Search } from "lucide-react";
import { api } from "@/lib/session";
import RequesterCard from "./RequesterCard";
import ThreadControls from "./ThreadControls";
import QuickReplyPicker from "./QuickReplyPicker";
import ChatImage from "@/components/support/ChatImage";
import { cn } from "@/lib/utils";
import { isUnderPressure } from "@/lib/dataStore";

const timeOf = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("ar-EG", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
};

// صندوق محادثات الدعم — بيستخدمه المدير وصفحة فريق الدعم
export default function SupportInbox() {
  const [filter, setFilter] = useState("open");
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("");
  const [threads, setThreads] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [data, setData] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  const loadThreads = () =>
    api("zadStaff", "chatDesk.threads", { status: filter, search, priority })
      .then((res) => setThreads(res.items || []))
      .catch((err) => setError(err.message));

  useEffect(() => {
    setLoading(true);
    loadThreads().finally(() => setLoading(false));
    const timer = setInterval(() => {
      if (document.hidden) return;
      loadThreads();
    }, 25000);
    return () => clearInterval(timer);
  }, [filter, priority]);

  const openThread = (id) =>
    api("zadStaff", "chatDesk.thread", { id })
      .then((res) => setData(res))
      .catch((err) => setError(err.message));

  useEffect(() => {
    if (!activeId) { setData(null); return; }
    openThread(activeId);
    const timer = setInterval(() => {
      if (document.hidden || isUnderPressure()) return;
      openThread(activeId);
    }, 30000);
    return () => clearInterval(timer);
  }, [activeId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [data?.messages?.length]);

  const reply = async (body) => {
    const message = String(body ?? text).trim();
    if (!message || !activeId) return;
    setSending(true);
    setError("");
    setText("");
    try {
      await api("zadStaff", "chatDesk.reply", { id: activeId, message });
      await openThread(activeId);
      await loadThreads();
    } catch (err) {
      setError(err.message);
      setText(message);
    } finally {
      setSending(false);
    }
  };

  const setStatus = async (status) => {
    try {
      await api("zadStaff", "chatDesk.status", { id: activeId, status });
      await openThread(activeId);
      await loadThreads();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="grid gap-3 lg:grid-cols-[300px_1fr]">
      {/* قائمة المحادثات */}
      <div className={cn("rounded-2xl border border-border bg-card/60 p-3", activeId && "hidden lg:block")}>
        <div className="mb-2 flex gap-1.5">
          {[
            { key: "open", label: "مفتوحة" },
            { key: "closed", label: "مقفولة" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => { setFilter(tab.key); setActiveId(""); }}
              className={cn(
                "flex-1 rounded-lg border px-2 py-1.5 text-[10px] font-bold",
                filter === tab.key ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); loadThreads(); }}
          className="mb-2 flex gap-1.5"
        >
          <div className="relative flex-1">
            <Search className="absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="اسم / كود الطالب"
              className="w-full rounded-lg border border-border bg-background/70 py-1.5 pr-7 pl-2 text-[10px] outline-none focus:border-primary"
            />
          </div>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-lg border border-border bg-background/70 px-1.5 text-[10px]"
          >
            <option value="">الأولوية</option>
            <option value="urgent">عاجلة</option>
            <option value="high">عالية</option>
            <option value="normal">عادية</option>
            <option value="low">منخفضة</option>
          </select>
        </form>

        {loading ? (
          <div className="grid place-items-center py-10"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : threads.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-[10px] text-muted-foreground">
            مفيش محادثات {filter === "open" ? "مفتوحة" : "مقفولة"} دلوقتي
          </p>
        ) : (
          <div className="max-h-[62vh] space-y-1.5 overflow-y-auto">
            {threads.map((thread) => (
              <button
                key={thread.id}
                onClick={() => setActiveId(thread.id)}
                className={cn(
                  "w-full rounded-xl border p-2.5 text-right transition",
                  activeId === thread.id ? "border-primary/60 bg-primary/10" : "border-border bg-background/40 hover:border-primary/40",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] font-extrabold">{thread.name}</span>
                  {thread.unread_agent > 0 && (
                    <span className="grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
                      {thread.unread_agent}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{thread.last_message || "محادثة جديدة"}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[9px] text-muted-foreground">
                  {thread.role_label}{thread.grade ? ` • ${thread.grade}` : ""} • {timeOf(thread.last_message_at)}
                  {thread.priority && thread.priority !== "normal" && (
                    <span className={`rounded-full px-1 text-[8px] font-bold ${thread.priority === "urgent" ? "bg-rose-500/20 text-rose-300" : thread.priority === "high" ? "bg-amber-500/20 text-amber-300" : "bg-muted"}`}>
                      {thread.priority === "urgent" ? "عاجلة" : thread.priority === "high" ? "عالية" : "منخفضة"}
                    </span>
                  )}
                  {thread.rating > 0 && <span className="text-amber-300" dir="ltr">★{thread.rating}</span>}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* المحادثة */}
      <div className={cn("rounded-2xl border border-border bg-card/60", !activeId && "hidden lg:block")}>
        {!activeId ? (
          <div className="grid h-full min-h-[46vh] place-items-center p-6 text-center">
            <div>
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Headphones className="h-6 w-6" />
              </div>
              <p className="text-xs font-bold">اختار محادثة من القائمة عشان تبدأ ترد</p>
              <p className="mt-1 text-[10px] text-muted-foreground">هتلاقي بيانات اللي بيكلمك والردود السريعة جوه المحادثة</p>
            </div>
          </div>
        ) : !data ? (
          <div className="grid min-h-[46vh] place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (
          <div className="flex min-h-[60vh] flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <button onClick={() => setActiveId("")} className="grid h-7 w-7 place-items-center rounded-lg border border-border lg:hidden">
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <div>
                  <p className="text-xs font-extrabold">{data.thread.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {data.thread.role_label} • {data.thread.status === "closed" ? "مقفولة" : data.thread.status === "answered" ? "تم الرد" : "مفتوحة"}
                  </p>
                </div>
              </div>
              {data.thread.status === "closed" ? (
                <button onClick={() => setStatus("open")} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-bold hover:bg-muted">
                  <RotateCcw className="h-3 w-3" /> إعادة فتح
                </button>
              ) : (
                <button onClick={() => setStatus("closed")} className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 px-2.5 py-1.5 text-[10px] font-bold text-emerald-400 hover:bg-emerald-500/10">
                  <CheckCircle2 className="h-3 w-3" /> إغلاق المحادثة
                </button>
              )}
            </div>

            {error && <p className="mx-3 mt-2 rounded-lg border border-destructive/40 bg-destructive/10 px-2.5 py-1.5 text-[10px] font-bold text-destructive">{error}</p>}

            <div className="px-3 pt-2">
              <ThreadControls thread={data.thread} onChanged={() => openThread(activeId)} />
            </div>

            <div className="grid flex-1 gap-3 p-3 lg:grid-cols-[1fr_220px]">
              <div className="flex min-h-[34vh] flex-col">
                <div className="max-h-[42vh] flex-1 space-y-2 overflow-y-auto pl-1">
                  {data.messages.length === 0 && <p className="py-6 text-center text-[10px] text-muted-foreground">مفيش رسايل لسه</p>}
                  {data.messages.map((message) => (
                    <div key={message.id} className={cn("flex", message.sender === "agent" ? "justify-end" : "justify-start")}>
                      <div className={cn("max-w-[85%] rounded-2xl px-3 py-2 text-[11px] leading-relaxed", message.sender === "agent" ? "bg-primary/10" : "bg-muted")}>
                        <p className="mb-0.5 text-[9px] font-bold text-muted-foreground">{message.sender_name || (message.sender === "agent" ? "الدعم" : "العميل")}</p>
                        {message.attachment_url && <div className="mb-1"><ChatImage uri={message.attachment_url} /></div>}
                        <p className="whitespace-pre-line">{message.body}</p>
                        <p className="mt-0.5 text-[8px] text-muted-foreground" dir="ltr">{message.at ? new Date(message.at).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }) : ""}</p>
                      </div>
                    </div>
                  ))}
                  <div ref={endRef} />
                </div>

                <div className="mt-2">
                  <QuickReplyPicker
                    groups={[
                      ...(data.quick_replies?.length
                        ? [{ key: "mine", label: "ردودي", items: data.quick_replies.map((t, i) => ({ id: `mine-${i}`, text: t })) }]
                        : []),
                      ...(data.quick_library || []),
                    ]}
                    onPick={setText}
                  />
                </div>

                <form
                  onSubmit={(e) => { e.preventDefault(); reply(); }}
                  className="mt-2 flex items-end gap-2 border-t border-border pt-2"
                >
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={1}
                    placeholder="اكتب ردك…"
                    className="max-h-24 min-h-[40px] w-full resize-y rounded-xl border border-border bg-background/70 px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                  <button
                    type="submit"
                    disabled={sending || !text.trim()}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-bold text-primary-foreground disabled:opacity-60"
                  >
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </button>
                </form>
              </div>

              <div className="hidden lg:block">
                <RequesterCard requester={data.requester} threadId={activeId} onUpdated={() => openThread(activeId)} />
              </div>
            </div>

            <div className="border-t border-border p-3 lg:hidden">
              <RequesterCard requester={data.requester} threadId={activeId} onUpdated={() => openThread(activeId)} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}