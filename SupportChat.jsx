import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, Send, Sparkles } from "lucide-react";
import { supportChat, supportInfo } from "@/lib/support";
import { getSession } from "@/lib/session";

const QUICK = {
  student: [
    "إيه الدرس اللي المفروض أبدأ بيه؟",
    "إيه مستوايا في المنصة؟",
    "مش فاهم قاعدة الـ Present Simple، اشرحهالي 🙂",
  ],
  parent: [
    "إيه مستوى ابني في المنصة؟",
    "ابني حضوره عامل إيه؟",
    "إزاي أشحن محفظته؟",
  ],
  admin: [
    "إيه أهم حاجة محتاجة متابعة؟",
    "كام طالب نشط؟",
    "إيه الأسئلة اللي بدون رد؟",
  ],
  visitor: [
    "إيه الكورسات المتاحة؟",
    "إزاي أسجل في المنصة؟",
    "إيه مواعيد حصص السنتر؟",
  ],
};

const roleKey = (role) => (role === "student" || role === "parent" || role === "admin" || role === "assistant"
  ? (role === "assistant" ? "admin" : role)
  : "visitor");

export default function SupportChat({ heightClass = "max-h-[58vh]" }) {
  const role = roleKey(getSession()?.role);
  const [messages, setMessages] = useState([]);
  const [info, setInfo] = useState({ enabled: true, name: "مساعد ZAD", greeting: "" });
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    supportInfo()
      .then((res) => setInfo({
        enabled: res.enabled !== false,
        name: res.name || "مساعد ZAD",
        greeting: res.greeting || "",
      }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  const send = async (raw) => {
    const value = String(raw ?? text).trim();
    if (!value || sending) return;
    setSending(true);
    setError("");
    setText("");
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", content: value }]);
    try {
      const res = await supportChat(value, history);
      setMessages((prev) => [...prev, { id: `b-${Date.now()}`, role: "assistant", content: res.reply }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      {!info.enabled && (
        <p className="mb-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-400">
          المساعد متوقف حاليًا، تقدر تسأل المستر من صفحة «اسأل المستر».
        </p>
      )}
      {error && (
        <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>
      )}

      {loading ? (
        <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : (
        <div className={`${heightClass} space-y-3 overflow-y-auto pl-1`}>
          {info.greeting && (
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 text-[12px] leading-relaxed">{info.greeting}</div>
          )}
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-primary/15 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <p className="text-xs font-bold">أهلاً بيك 👋 اسألني في أي حاجة تخص المنصة أو دروسك</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {(QUICK[role] || QUICK.visitor).map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="rounded-full border border-border px-3 py-1.5 text-[10px] font-bold transition hover:border-primary/50 hover:bg-primary/10"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex gap-2 ${m.role === "user" ? "justify-start" : "justify-end"}`}>
                {m.role === "assistant" && (
                  <div className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                )}
                <p className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed ${
                  m.role === "user" ? "bg-muted text-foreground" : "bg-primary/10 text-foreground"
                }`}>{m.content}</p>
              </div>
            ))
          )}
          {sending && (
            <div className="flex justify-end">
              <span className="inline-flex items-center gap-2 rounded-2xl bg-primary/10 px-3.5 py-2.5 text-[11px] font-bold text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> بيكتب…
              </span>
            </div>
          )}
          <div ref={endRef} />
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="mt-3 flex items-end gap-2 border-t border-border pt-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={1}
          placeholder="اكتب سؤالك هنا…"
          className="max-h-28 min-h-[44px] w-full resize-y rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={sending || !info.enabled}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground disabled:opacity-60"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          إرسال
        </button>
      </form>
    </div>
  );
}