import { useState } from "react";
import { CircleDot } from "lucide-react";
import { api, getSession } from "@/lib/session";

// الموظف بيحدد إذا كان متاح لاستقبال المحادثات — الطالب بيشوف الحالة في الشات
export default function AgentAvailability() {
  const session = getSession();
  const [available, setAvailable] = useState(session?.profile?.support_available !== false);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    const next = !available;
    setBusy(true);
    try {
      await api("zadStaff", "chatDesk.agentStatus", { available: next });
      setAvailable(next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={busy}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition disabled:opacity-60 ${available ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-border text-muted-foreground"}`}
    >
      <CircleDot className="h-3 w-3" /> {available ? "متاح" : "غير متاح"}
    </button>
  );
}