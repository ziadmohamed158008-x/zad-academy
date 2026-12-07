import { useEffect, useRef, useState } from "react";
import { QrCode, Camera, CameraOff, Zap, ZapOff } from "lucide-react";
import jsQR from "jsqr";

export default function QrScanner({ title = "قراءة QR", onDetect, actionLabel, primary = false }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const loopRef = useRef(null);
  const detectRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const [torch, setTorch] = useState({ on: false, supported: false });

  detectRef.current = onDetect;

  // الفلاش (الكشاف) — بيظهر بس لو الكاميرا بتدعمه
  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks?.()[0];
    if (!track) return;
    const next = !torch.on;
    try {
      await track.applyConstraints({ advanced: [{ torch: next }] });
      setTorch((prev) => ({ ...prev, on: next }));
    } catch {
      setTorch({ on: false, supported: false });
      setError("الفلاش غير مدعوم على الكاميرا دي — جرّب تضيف إضاءة");
    }
  };

  useEffect(() => {
    if (!scanning) return undefined;
    let cancelled = false;

    const stopStream = () => {
      streamRef.current?.getTracks?.().forEach((t) => t.stop());
      streamRef.current = null;
      if (loopRef.current) cancelAnimationFrame(loopRef.current);
      loopRef.current = null;
      setTorch({ on: false, supported: false });
    };

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          window.isSecureContext
            ? "المتصفح لا يدعم فتح الكاميرا — استخدم إدخال الكود يدويًا"
            : "لازم تفتح المنصة على رابط https حتى تعمل الكاميرا على الموبايل"
        );
        setScanning(false);
        return;
      }

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        });
      } catch (err) {
        if (cancelled) return;
        if (err?.name === "NotAllowedError") setError("تم رفض الإذن — اسمح للمتصفح باستخدام الكاميرا ثم أعد المحاولة");
        else if (err?.name === "NotFoundError") setError("لا توجد كاميرا متاحة على هذا الجهاز — استخدم إدخال الكود يدويًا");
        else setError(`تعذر فتح الكاميرا (${err?.name || "خطأ"}) — استخدم إدخال الكود يدويًا`);
        setScanning(false);
        return;
      }

      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      video.setAttribute("playsinline", "true");
      try { await video.play(); } catch { /* iOS sometimes needs another user tap */ }

      const track = stream.getVideoTracks()[0];
      const caps = track?.getCapabilities?.() || {};
      setTorch({ on: false, supported: !!caps.torch });

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      let lastDecode = 0;

      const tick = (ts) => {
        if (!streamRef.current) return;
        if (ts - lastDecode < 200) {
          loopRef.current = requestAnimationFrame(tick);
          return;
        }
        lastDecode = ts;
        try {
          if (video.readyState >= 2 && video.videoWidth) {
            const scale = Math.min(1, 640 / video.videoWidth);
            canvas.width = Math.round(video.videoWidth * scale);
            canvas.height = Math.round(video.videoHeight * scale);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const result = jsQR(img.data, img.width, img.height, { inversionAttempts: "attemptBoth" });
            if (result?.data) {
              stopStream();
              setScanning(false);
              detectRef.current?.(result.data);
              return;
            }
          }
        } catch {
          /* keep scanning */
        }
        loopRef.current = requestAnimationFrame(tick);
      };
      loopRef.current = requestAnimationFrame(tick);
    };

    start();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [scanning]);

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between">
        <p className="inline-flex items-center gap-2 font-heading text-base font-bold">
          <QrCode className="h-4 w-4 text-accent" /> {title}
        </p>
        <button
          type="button"
          onClick={() => {
            setError("");
            setScanning((s) => !s);
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
            primary && !scanning ? "bg-primary text-primary-foreground" : "border border-border"
          }`}
        >
          {scanning ? <CameraOff className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
          {scanning ? "إيقاف الكاميرا" : actionLabel || "فتح الكاميرا"}
        </button>
      </div>

      {error && (
        <p className="mt-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>
      )}

      <div className={`relative mt-3 overflow-hidden rounded-xl border border-primary/40 bg-black ${scanning ? "" : "hidden"}`}>
        <video ref={videoRef} className="h-52 w-full object-cover" muted playsInline autoPlay />
        {torch.supported && (
          <button
            type="button"
            onClick={toggleTorch}
            className={`absolute left-2 top-2 z-10 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-white backdrop-blur ${
              torch.on ? "bg-amber-400 text-slate-900" : "bg-black/60"
            }`}
          >
            {torch.on ? <ZapOff className="h-3.5 w-3.5" /> : <Zap className="h-3.5 w-3.5" />}
            {torch.on ? "إطفاء الفلاش" : "تشغيل الفلاش"}
          </button>
        )}
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="h-32 w-32 rounded-2xl border-2 border-white/70 shadow-[0_0_0_9999px_rgba(0,0,0,0.28)]" />
        </div>
        <p className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-[10px] font-bold text-white/80">وجّه كود الطالب داخل الإطار</p>
      </div>
    </div>
  );
}