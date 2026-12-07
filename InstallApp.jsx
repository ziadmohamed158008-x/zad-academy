import { useEffect, useState } from "react";
import { Download, Smartphone, CheckCircle2, Share, MoreVertical } from "lucide-react";
import Modal from "@/components/Modal";

export default function InstallApp() {
  const [promptEvent, setPromptEvent] = useState(null);
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  const isIOS = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault();
      setPromptEvent(event);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if (window.matchMedia?.("(display-mode: standalone)").matches) setInstalled(true);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (promptEvent) {
      promptEvent.prompt();
      try {
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === "accepted") setInstalled(true);
      } catch {
        /* ignore */
      }
      setPromptEvent(null);
      return;
    }
    setOpen(true);
  };

  return (
    <>
      <button
        onClick={install}
        className={`inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-sm font-bold transition ${
          installed
            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
            : "border-border bg-card/70 hover:border-primary/40"
        }`}
      >
        {installed ? <CheckCircle2 className="h-4 w-4" /> : <Download className="h-4 w-4" />}
        {installed ? "المنصة مثبّتة على جهازك" : "نزّل المنصة"}
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="ثبّت ZAD ACADEMY على جهازك">
        <div className="space-y-4 text-sm">
          <p className="text-xs leading-relaxed text-muted-foreground">
            تثبيت المنصة يضيف أيقونة على شاشة موبايلك تفتح المنصة مباشرة كتطبيق — بدون متجر تطبيقات.
          </p>

          {isIOS ? (
            <div className="space-y-2 rounded-xl border border-border bg-background/60 p-3 text-xs">
              <p className="inline-flex items-center gap-2 font-bold"><Share className="h-4 w-4 text-primary" /> على الآيفون (Safari)</p>
              <p>١. اضغط زر المشاركة في أسفل المتصفح.</p>
              <p>٢. اختر «إضافة إلى الشاشة الرئيسية».</p>
              <p>٣. اضغط «إضافة» — ستظهر الأيقونة مع تطبيقاتك.</p>
            </div>
          ) : (
            <div className="space-y-2 rounded-xl border border-border bg-background/60 p-3 text-xs">
              <p className="inline-flex items-center gap-2 font-bold"><MoreVertical className="h-4 w-4 text-primary" /> على أندرويد (Chrome)</p>
              <p>١. اضغط الثلاث نقاط أعلى المتصفح.</p>
              <p>٢. اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>
              <p>٣. اضغط «تثبيت» — ستظهر الأيقونة مع تطبيقاتك.</p>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-[11px] font-semibold text-primary">
            <Smartphone className="h-4 w-4 shrink-0" /> افتح المنصة من موبايلك أولًا ثم اتبع الخطوات
          </div>

          <button onClick={() => setOpen(false)} className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground">تم</button>
        </div>
      </Modal>
    </>
  );
}