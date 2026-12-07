import { useState } from "react";
import { Loader2, Lock, Video, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/session";

// بوابة كود الحصة: اللينك مش بيوصل للطالب غير لما يكتب الكود الصح
export default function LiveGate({ session, onUnlocked }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!session.has_link) return null;

  if (session.unlocked && session.join_url) {
    return (
      <a
        href={session.join_url}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-white"
      >
        <Video className="h-4 w-4" /> ادخل حصة Zoom
      </a>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await api("zadPortal", "live_unlock", { id: session.id, code: code.trim() });
      onUnlocked?.(session.id, res.join_url);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
      <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-400">
        <Lock className="h-3.5 w-3.5" /> الحصة محمية بكود
      </p>
      <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
        اكتب كود الحصة اللي المستر بعتهولك، ولينك Zoom هيظهرلك على طول.
      </p>
      <div className="mt-2 flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          dir="ltr"
          placeholder="A7K2QD"
          className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-center font-mono text-sm tracking-[0.3em]"
        />
        <button type="submit" disabled={busy} className="shrink-0 rounded-lg bg-primary px-3.5 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "فتح"}
        </button>
      </div>
      {error && <p className="mt-1.5 text-[10px] font-bold text-destructive">{error}</p>}
      {!error && session.unlocked && !session.join_url && (
        <p className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-400">
          <CheckCircle2 className="h-3 w-3" /> الكود صح — استنى المستر يحدّد اللينك
        </p>
      )}
    </form>
  );
}