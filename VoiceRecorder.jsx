import { useEffect, useRef, useState } from "react";
import { Mic, Square, Trash2, Loader2, Play } from "lucide-react";
import { uploadPrivateFile } from "@/lib/upload";

// مسجل صوت — بيرفع التسجيل على التخزين الخاص (stored privately) وبيرجع uri
export default function VoiceRecorder({ value, onChange, disabled = false }) {
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  const cleanup = () => {
    clearInterval(timerRef.current);
    streamRef.current?.getTracks?.().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => cleanup, []);

  const start = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = async () => {
        cleanup();
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        if (!blob.size) {
          setError("التسجيل فاضي، جرب تاني");
          return;
        }
        setBusy(true);
        try {
          const file = new File([blob], `voice-${Date.now()}.webm`, { type: "audio/webm" });
          const uri = await uploadPrivateFile(file);
          onChange({ uri, name: file.name });
        } catch (err) {
          setError(err.message || "تعذر رفع التسجيل");
        } finally {
          setBusy(false);
        }
      };
      recorder.start();
      recorderRef.current = recorder;
      setSeconds(0);
      setRecording(true);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError("المتصفح مش سامح بالمايك — اسمح بالوصول وجرب تاني");
    }
  };

  const stop = () => {
    clearInterval(timerRef.current);
    setRecording(false);
    recorderRef.current?.stop();
  };

  const clear = () => {
    onChange(null);
    setSeconds(0);
  };

  const mmss = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="rounded-xl border border-border bg-background/50 p-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {!recording ? (
          <button
            type="button"
            onClick={start}
            disabled={disabled || busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[11px] font-bold transition hover:border-primary/50 hover:text-primary disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mic className="h-3.5 w-3.5" />}
            {value?.uri ? "تسجيل تاني" : "سجّل صوتك"}
          </button>
        ) : (
          <button
            type="button"
            onClick={stop}
            className="inline-flex items-center gap-1.5 rounded-lg bg-destructive px-3 py-1.5 text-[11px] font-bold text-destructive-foreground"
          >
            <Square className="h-3.5 w-3.5" /> وقف ({mmss})
          </button>
        )}

        {recording && <span className="text-[10px] font-bold text-destructive">جاري التسجيل…</span>}

        {value?.uri && !recording && (
          <>
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-400">
              <Play className="h-3 w-3" /> تسجيل جاهز
            </span>
            <button type="button" onClick={clear} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-destructive" title="حذف التسجيل">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>
      {error && <p className="mt-1.5 text-[10px] font-bold text-destructive">{error}</p>}
    </div>
  );
}