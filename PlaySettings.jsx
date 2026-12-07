import { useEffect, useState } from "react";
import { Loader2, Save, Power } from "lucide-react";
import { playApi, PLAY_SUBJECTS } from "@/lib/play";
import PlayAntiCheatSettings from "@/components/admin/play/PlayAntiCheatSettings";

export default function PlaySettings() {
  const [config, setConfig] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    playApi("playAdmin.config").then((res) => setConfig(res.config)).catch((err) => setError(err.message));
  }, []);

  const set = (key) => (event) => {
    const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setConfig((c) => ({ ...c, [key]: event.target.type === "number" ? Number(value) : value }));
  };

  const toggleSubject = (key) => {
    const list = config.subjects || [];
    setConfig((c) => ({ ...c, subjects: list.includes(key) ? list.filter((s) => s !== key) : [...list, key] }));
  };

  const save = async () => {
    setBusy(true);
    setError("");
    setSaved("");
    try {
      await playApi("playAdmin.config.save", config);
      setSaved("تم حفظ إعدادات ZAD PLAY");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!config) return error ? <p className="text-sm text-destructive">{error}</p> : <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;

  const numbers = [
    ["points_correct", "نقاط الإجابة الصحيحة"],
    ["points_speed_bonus", "مكافأة السرعة"],
    ["points_stage_bonus", "مكافأة إنهاء المرحلة (افتراضي)"],
    ["points_daily_bonus", "مكافأة التحدي اليومي"],
    ["points_weekly_bonus", "مكافأة التحدي الأسبوعي"],
    ["points_season_champion", "مكافأة بطل الموسم"],
    ["default_attempts", "عدد المحاولات الافتراضي"],
    ["daily_goal_questions", "هدف أسئلة التحدي اليومي"],
    ["weekly_goal_points", "هدف نقاط التحدي الأسبوعي"],
  ];

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border bg-card/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-heading text-sm font-extrabold"><Power className="h-4 w-4 text-primary" /> تشغيل اللعبة</p>
          <label className="inline-flex items-center gap-2 text-[11px] font-bold">
            <input type="checkbox" checked={config.enabled !== false} onChange={set("enabled")} className="h-4 w-4 accent-primary" />
            {config.enabled !== false ? "ZAD PLAY شغال" : "ZAD PLAY متوقف"}
          </label>
        </div>
        <p className="mt-1 text-[10px] text-muted-foreground">إيقاف اللعبة بيمنع بدء أي مرحلة جديدة، والبيانات القديمة بتفضل محفوظة.</p>
      </div>

      <div className="rounded-2xl border border-border bg-card/70 p-4">
        <p className="mb-2 text-sm font-extrabold">الأقسام المتاحة</p>
        <div className="flex flex-wrap gap-1.5">
          {PLAY_SUBJECTS.map((s) => {
            const on = (config.subjects || []).includes(s.key);
            return (
              <button key={s.key} type="button" onClick={() => toggleSubject(s.key)} className={`rounded-xl border px-3 py-1.5 text-[11px] font-bold ${on ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground"}`}>
                {s.icon} {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card/70 p-4">
          <p className="mb-2 text-sm font-extrabold">النقاط والمكافآت</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {numbers.map(([key, label]) => (
              <label key={key} className="block">
                <span className="mb-1 block text-[10px] font-bold text-muted-foreground">{label}</span>
                <input type="number" min="0" value={config[key] ?? 0} onChange={set(key)} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
              </label>
            ))}
          </div>
        </div>

        <PlayAntiCheatSettings config={config} setConfig={setConfig} />

        <div className="rounded-2xl border border-border bg-card/70 p-4">
          <p className="mb-2 text-sm font-extrabold">إعدادات العرض</p>
          <label className="flex items-center justify-between rounded-lg border border-border bg-background/50 px-3 py-2 text-[11px] font-bold">
            إظهار شرح الإجابة بعد كل سؤال
            <input type="checkbox" checked={config.show_explanation !== false} onChange={set("show_explanation")} className="h-4 w-4 accent-primary" />
          </label>
          <label className="mt-2 flex items-center justify-between rounded-lg border border-border bg-background/50 px-3 py-2 text-[11px] font-bold">
            أصوات اللعبة
            <input type="checkbox" checked={config.sound !== false} onChange={set("sound")} className="h-4 w-4 accent-primary" />
          </label>
          <label className="mt-2 block">
            <span className="mb-1 block text-[10px] font-bold text-muted-foreground">الصفوف المسموح بها (كل صف في سطر — فاضي = الكل)</span>
            <textarea rows={3} value={(config.allowed_grades || []).join("\n")} onChange={(e) => setConfig((c) => ({ ...c, allowed_grades: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
          </label>
          <label className="mt-2 block">
            <span className="mb-1 block text-[10px] font-bold text-muted-foreground">المجموعات المسموح بها (كل مجموعة في سطر — فاضي = الكل)</span>
            <textarea rows={2} value={(config.allowed_groups || []).join("\n")} onChange={(e) => setConfig((c) => ({ ...c, allowed_groups: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) }))} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
          </label>
        </div>
      </div>

      {error && <p className="text-xs font-bold text-destructive">{error}</p>}
      {saved && <p className="text-xs font-bold text-emerald-400">{saved}</p>}
      <button type="button" onClick={save} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-60">
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} حفظ الإعدادات
      </button>
    </div>
  );
}