import { useState } from "react";
import { BellRing, Check, Loader2, ShieldAlert } from "lucide-react";
import { askPushPermission, pushState, showPush } from "@/lib/push";

// كارت تشغيل إشعارات التلفون — بياخد السماح من الجهاز وبعدها الإشعارات بتوصل زي الواتساب
export default function PushPermissionCard() {
  const [state, setState] = useState(() => pushState());
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const enable = async () => {
    setBusy(true);
    try {
      const result = await askPushPermission();
      setState(result);
      if (result === "granted") {
        setDone(true);
        await showPush("إشعارات ZAD اتفعّلت 🔔", "من دلوقتي هنبعتلك على تلفونك أول ما ييجي جديد.", "/portal/notifications");
      }
    } finally {
      setBusy(false);
    }
  };

  if (state === "granted") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-500/20 text-emerald-400">
          <Check className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-emerald-300">
            {done ? "تم! إشعارات التلفون شغالة" : "إشعارات التلفون مفعّلة على جهازك"}
          </p>
          <p className="text-[11px] text-muted-foreground">أول ما ييجي إشعار جديد هيظهر على شاشة تلفونك زي الواتساب.</p>
        </div>
      </div>
    );
  }

  if (state === "unsupported") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/60 px-4 py-3">
        <ShieldAlert className="h-5 w-5 shrink-0 text-muted-foreground" />
        <p className="text-[11px] text-muted-foreground">
          المتصفح اللي فاتح منه مش بيدعم إشعارات التلفون. افتح المنصة من Chrome أو Safari على الموبايل.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
          <BellRing className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-extrabold">شغّل إشعارات التلفون</p>
          <p className="text-[11px] text-muted-foreground">
            {state === "denied"
              ? "السماح مرفوض من إعدادات المتصفح — افتح إعدادات الموقع واسمح بالإشعارات."
              : "هيطلعلك طلب سماح من التلفون مرة واحدة، وبعدها الإشعارات توصل زي الواتساب."}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={enable}
        disabled={busy || state === "denied"}
        className="press inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BellRing className="h-3.5 w-3.5" />}
        تشغيل الإشعارات
      </button>
    </div>
  );
}