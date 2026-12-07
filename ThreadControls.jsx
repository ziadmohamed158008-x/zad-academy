import { useEffect, useState } from "react";
import { Loader2, Flag, UserCog, StickyNote, Star } from "lucide-react";
import { api } from "@/lib/session";

const PRIORITIES = [
  ["low", "منخفضة"],
  ["normal", "عادية"],
  ["high", "عالية"],
  ["urgent", "عاجلة"],
];

// تحكم المحادثة: الأولوية + الموظف المسؤول + ملاحظة داخلية
export default function ThreadControls({ thread, onChanged }) {
  const [agents, setAgents] = useState([]);
  const [note, setNote] = useState(thread?.note || "");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    api("zadStaff", "chatDesk.stats").then((res) => setAgents(res.agents || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setNote(thread?.note || "");
  }, [thread?.id, thread?.note]);

  const act = async (action, payload) => {
    setBusy(action);
    try {
      await api("zadStaff", action, { id: thread.id, ...payload });
      await onChanged?.();
    } finally {
      setBusy("");
    }
  };

  if (!thread) return null;

  return (
    <div className="mt-2 space-y-2 rounded-xl border border-border bg-background/50 p-2.5">
      <div className="flex items-center gap-1.5">
        <Flag className="h-3 w-3 text-amber-400" />
        <select
          value={thread.priority || "normal"}
          onChange={(e) => act("chatDesk.priority", { priority: e.target.value })}
          className="flex-1 rounded-lg border border-border bg-background px-2 py-1 text-[10px] font-bold"
        >
          {PRIORITIES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        {busy === "chatDesk.priority" && <Loader2 className="h-3 w-3 animate-spin" />}
      </div>

      <div className="flex items-center gap-1.5">
        <UserCog className="h-3 w-3 text-primary" />
        <select
          value={thread.agent_id || ""}
          onChange={(e) => act("chatDesk.assign", { agent_id: e.target.value })}
          className="flex-1 rounded-lg border border-border bg-background px-2 py-1 text-[10px] font-bold"
        >
          <option value="">غير معيّن</option>
          {agents.map((a) => <option key={a.id} value={a.id}>{a.name}{a.available ? "" : " (غير متاح)"}</option>)}
        </select>
        {busy === "chatDesk.assign" && <Loader2 className="h-3 w-3 animate-spin" />}
      </div>

      {Number(thread.rating || 0) > 0 && (
        <div className="flex items-center gap-1 rounded-lg bg-amber-500/10 px-2 py-1">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          <span className="text-[10px] font-bold text-amber-300" dir="ltr">{thread.rating}/5</span>
          {thread.rating_note && <span className="truncate text-[9px] text-muted-foreground">— {thread.rating_note}</span>}
        </div>
      )}

      <div>
        <p className="mb-1 inline-flex items-center gap-1 text-[9px] font-bold text-muted-foreground"><StickyNote className="h-3 w-3" /> ملاحظة داخلية</p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="ملاحظة للفريق (مش بتظهر للطالب)"
          className="w-full resize-y rounded-lg border border-border bg-background px-2 py-1.5 text-[10px] outline-none focus:border-primary"
        />
        <button
          onClick={() => act("chatDesk.note", { note })}
          disabled={busy === "chatDesk.note"}
          className="mt-1 w-full rounded-lg border border-border py-1 text-[10px] font-bold hover:bg-muted disabled:opacity-60"
        >
          {busy === "chatDesk.note" ? "بيحفظ…" : "حفظ الملاحظة"}
        </button>
      </div>
    </div>
  );
}