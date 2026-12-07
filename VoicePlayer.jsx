import { useState } from "react";
import { Headphones, Loader2 } from "lucide-react";
import { fileSignedUrl } from "@/lib/upload";

// مشغّل صوت للردود والأسئلة الصوتية — بيجيب رابط موقّع مؤقت للتسجيل الخاص
export default function VoicePlayer({ uri, label = "تسجيل صوتي" }) {
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");

  const play = async () => {
    if (url) return;
    setBusy(true);
    try {
      const signed = await fileSignedUrl(uri);
      setUrl(signed);
    } catch {
      setUrl("");
    } finally {
      setBusy(false);
    }
  };

  if (!uri) return null;

  return (
    <div className="mt-2 rounded-xl border border-border bg-background/50 p-2.5">
      {url ? (
        <audio src={url} controls autoPlay className="w-full" />
      ) : (
        <button
          type="button"
          onClick={play}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[11px] font-bold text-primary disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Headphones className="h-3.5 w-3.5" />}
          تشغيل {label}
        </button>
      )}
    </div>
  );
}