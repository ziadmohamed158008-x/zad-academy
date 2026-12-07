import { useEffect, useState } from "react";
import { Loader2, RefreshCw, Save, ShieldCheck, TimerOff } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/session";
import notify from "@/lib/toast";
import { usePlatform } from "@/lib/platform";
import { cn } from "@/lib/utils";

const SWITCHES = [
  { key: "maintenance_mode", label: "وضع الصيانة", hint: "الطلاب وأولياء الأمور ميعرفوش يدخلوا — الإدارة بس." },
  { key: "registration_enabled", label: "التسجيل مفتوح", hint: "استمارة تسجيل الطلاب الجدد شغالة." },
  { key: "student_login_enabled", label: "دخول الطلاب", hint: "لو مقفول، الطالب ميقدرش يسجل دخول." },
  { key: "staff_only", label: "الإدارة فقط", hint: "يمنع دخول الطلاب وأولياء الأمور تمامًا." },
  { key: "rate_limit_enabled", label: "رسالة الحد الأقصى", hint: "رسالة ودية بعدّاد وزرار تحديث بدل الخطأ الخام." },
];

function Switch({ on, onToggle, disabled }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full border transition disabled:opacity-40",
        on ? "border-emerald-500/40 bg-emerald-500/30" : "border-border bg-muted",
      )}
      aria-pressed={on}
    >
      <span
        className={cn(
          "absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white transition-all",
          on ? "right-0.5" : "right-[22px]",
        )}
        style={{ width: 18, height: 18 }}
      />
    </button>
  );
}

export default function AdminSystem() {
  const { refresh } = usePlatform();
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await api("zadStaff", "platform.system.get");
      setConfig(res.config || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const set = (key) => (event) => {
    const value = event?.target ? event.target.value : event;
    setConfig((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await api("zadStaff", "platform.system.save", config);
      setConfig(res.config || config);
      notify.success("اتحفظت إعدادات النظام");
      await refresh();
    } catch (err) {
      notify.error("تعذر الحفظ", err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !config) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card/60 p-10 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        بنقرأ إعدادات النظام…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="التحكم في النظام"
        description="الصيانة والتسجيل ودخول الطلاب ورسالة الحد الأقصى — كلها بتتطبق على السيرفر مش على الشاشة بس."
        action={(
          <Button onClick={save} disabled={saving}>
            {saving ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Save className="ml-2 h-4 w-4" />}
            حفظ الإعدادات
          </Button>
        )}
      />

      {error && <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <h2 className="mb-3 flex items-center gap-2 font-heading text-sm font-extrabold">
          <ShieldCheck className="h-4 w-4 text-primary" />
          حالة المنصة
        </h2>
        <div className="space-y-2">
          {SWITCHES.map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/50 p-3">
              <div className="min-w-0">
                <p className="text-sm font-bold">{item.label}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{item.hint}</p>
              </div>
              <Switch
                on={!!config[item.key]}
                onToggle={() => setConfig((current) => ({ ...current, [item.key]: !current[item.key] }))}
                disabled={saving}
              />
            </div>
          ))}
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-xs font-bold text-muted-foreground">رسالة وضع الصيانة</label>
          <textarea
            rows={2}
            value={config.maintenance_message || ""}
            onChange={set("maintenance_message")}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>

        <div className="mt-3">
          <label className="mb-1 block text-xs font-bold text-muted-foreground">شريط إعلان أعلى المنصة (اختياري)</label>
          <input
            value={config.announcement_bar || ""}
            onChange={set("announcement_bar")}
            placeholder="مثال: مراجعة ليلة الامتحان يوم الجمعة ٨ مساءً"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <h2 className="mb-3 flex items-center gap-2 font-heading text-sm font-extrabold">
          <TimerOff className="h-4 w-4 text-amber-400" />
          رسالة الحد الأقصى للقراءة
        </h2>
        <p className="mb-3 text-[11px] text-muted-foreground">
          لما المنصة توصل لحد القراءة المسموح، الطالب بيشوف الرسالة دي بعدّاد وزرار تحديث بدل خطأ خام.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-muted-foreground">عنوان الرسالة</label>
            <input
              value={config.rate_limit_title || ""}
              onChange={set("rate_limit_title")}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-muted-foreground">مدة الانتظار (ثانية)</label>
            <input
              type="number"
              min="5"
              max="600"
              value={config.rate_limit_seconds || 30}
              onChange={set("rate_limit_seconds")}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="mt-3">
          <label className="mb-1 block text-xs font-bold text-muted-foreground">نص الرسالة</label>
          <textarea
            rows={3}
            value={config.rate_limit_message || ""}
            onChange={set("rate_limit_message")}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>

        <div className="mt-4 rounded-2xl border border-border bg-background/60 p-4 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-amber-500/15 text-amber-400">
            <TimerOff className="h-6 w-6" />
          </div>
          <p className="mt-3 font-heading text-base font-extrabold">{config.rate_limit_title || "استنى ٣٠ ثانية يا بطل"}</p>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            {config.rate_limit_message || "المنصة مشغولة شوية، استنى ثواني واضغط تحديث."}
          </p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-[11px] font-bold">
            فاضل {Math.max(5, Number(config.rate_limit_seconds || 30))} ثانية
          </div>
          <div className="mt-3 flex justify-center gap-2">
            <Button size="sm" onClick={() => window.dispatchEvent(new CustomEvent("zad:rate-limit"))}>
              <RefreshCw className="ml-2 h-4 w-4" />
              جرّب الرسالة
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}