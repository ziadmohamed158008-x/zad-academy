export default function PlayAntiCheatSettings({ config, setConfig }) {
  const set = (key) => (event) => {
    const value = event.target.type === "checkbox" ? event.target.checked : Number(event.target.value);
    setConfig((c) => ({ ...c, [key]: value }));
  };

  return (
    <div className="rounded-2xl border border-primary/25 bg-card/70 p-4">
      <p className="mb-1 text-sm font-extrabold">🛡️ الحماية ومكافحة الغش</p>
      <p className="mb-2 text-[10px] text-muted-foreground">التحقق كله بيتم على الخادم — ده بيأثر على كل اللاعبين</p>

      <label className="flex items-center justify-between rounded-lg border border-border bg-background/50 px-3 py-2 text-[11px] font-bold">
        تشغيل نظام الحماية (خلط الأسئلة + فحص المحاولات)
        <input type="checkbox" checked={config.anti_cheat !== false} onChange={set("anti_cheat")} className="h-4 w-4 accent-primary" />
      </label>
      <label className="mt-2 flex items-center justify-between rounded-lg border border-border bg-background/50 px-3 py-2 text-[11px] font-bold">
        منع أكثر من محاولة متزامنة لنفس المستوى
        <input type="checkbox" checked={config.block_concurrent !== false} onChange={set("block_concurrent")} className="h-4 w-4 accent-primary" />
      </label>

      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold text-muted-foreground">وقت السؤال (ثانية)</span>
          <input type="number" min="10" value={Number(config.question_seconds || 45)} onChange={set("question_seconds")} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
        </label>
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold text-muted-foreground">حد التنبيه (درجة اشتباه)</span>
          <input type="number" min="20" max="100" value={Number(config.flag_threshold || 45)} onChange={set("flag_threshold")} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
        </label>
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold text-muted-foreground">أقل زمن إجابة (ملي ثانية)</span>
          <input type="number" min="150" step="50" value={Number(config.min_answer_ms || 400)} onChange={set("min_answer_ms")} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
        </label>
      </div>
    </div>
  );
}