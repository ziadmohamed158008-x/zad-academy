import { useEffect, useState } from "react";
import { Loader2, Minus, Plus, RotateCcw, Search, Zap } from "lucide-react";
import { playApi } from "@/lib/play";

export default function PlayXp() {
  const [search, setSearch] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [amounts, setAmounts] = useState({});
  const [reason, setReason] = useState("");
  const [scope, setScope] = useState("xp");
  const [confirm, setConfirm] = useState("");
  const [resetting, setResetting] = useState(false);

  const load = async (q = search) => {
    setLoading(true);
    try {
      const res = await playApi("playAdmin.xp.students", { search: q });
      setItems(res.items || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => load(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const adjust = async (student, sign) => {
    const amount = Math.abs(Math.round(Number(amounts[student.id] || 0)));
    if (!amount) {
      setError("اكتب عدد XP الأول");
      return;
    }
    setBusy(student.id);
    setNote("");
    setError("");
    try {
      const res = await playApi("playAdmin.xp.adjust", {
        student_id: student.id,
        amount: sign * amount,
        reason: reason.trim() || "تعديل يدوي من الإدارة",
      });
      setItems((prev) => prev.map((s) => (s.id === student.id ? { ...s, xp: res.xp } : s)));
      setAmounts((prev) => ({ ...prev, [student.id]: "" }));
      setNote(`تم تعديل XP لـ ${student.full_name} — الرصيد الحالي ${res.xp}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const reset = async () => {
    setResetting(true);
    setError("");
    setNote("");
    try {
      const res = await playApi("playAdmin.xp.reset", { scope, confirm });
      setNote(res.reset === "all" ? "تم تصفير XP وكل تقدم اللعبة (المحاولات والشارات والترتيب)" : "تم تصفير XP لكل الطلاب");
      setConfirm("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="rounded-2xl border border-border bg-card/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 font-heading text-sm font-extrabold"><Zap className="h-4 w-4 text-amber-400" /> نقاط XP للطلاب</p>
          <label className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="اسم أو كود الطالب" className="w-40 bg-transparent text-[11px] outline-none" />
          </label>
        </div>

        <label className="mt-2 block">
          <span className="mb-1 block text-[10px] font-bold text-muted-foreground">سبب التعديل (اختياري)</span>
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="مثال: تعويض عن مشكلة تقنية" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
        </label>

        <div className="mt-3 max-h-[520px] overflow-y-auto">
          {loading ? (
            <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : !items.length ? (
            <p className="px-3 py-8 text-center text-xs text-muted-foreground">مفيش طلاب مطابقين للبحث.</p>
          ) : items.map((student) => (
            <div key={student.id} className="flex flex-wrap items-center gap-2 border-b border-border/60 px-1 py-2.5 last:border-0">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold">{student.full_name}</p>
                <p className="text-[9px] text-muted-foreground" dir="ltr">
                  {student.code} • XP: {student.xp} • نقاط: {student.points} • PLAY: {student.play_xp}
                </p>
              </div>
              <input
                type="number"
                min="1"
                value={amounts[student.id] || ""}
                onChange={(e) => setAmounts((prev) => ({ ...prev, [student.id]: e.target.value }))}
                placeholder="XP"
                className="w-16 rounded-lg border border-border bg-background/70 px-2 py-1.5 text-center text-[11px]"
              />
              <button type="button" onClick={() => adjust(student, 1)} disabled={busy === student.id} className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2 py-1.5 text-[10px] font-bold text-emerald-400 disabled:opacity-60">
                {busy === student.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />} زيادة
              </button>
              <button type="button" onClick={() => adjust(student, -1)} disabled={busy === student.id} className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 bg-destructive/10 px-2 py-1.5 text-[10px] font-bold text-destructive disabled:opacity-60">
                <Minus className="h-3 w-3" /> خصم
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
          <p className="flex items-center gap-1.5 text-sm font-extrabold text-destructive"><RotateCcw className="h-4 w-4" /> تصفير النقاط</p>
          <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
            التصفير نهائي. «XP فقط» بيرجّع نقاط الطلاب للصفر. «كل حاجة» بيمسح المحاولات والشارات وXP والترتيب، والمستويات بترجع من الأول.
          </p>
          <div className="mt-2 flex gap-1.5">
            <button type="button" onClick={() => setScope("xp")} className={`flex-1 rounded-lg border px-2 py-1.5 text-[10px] font-bold ${scope === "xp" ? "border-destructive bg-destructive/15 text-destructive" : "border-border text-muted-foreground"}`}>XP فقط</button>
            <button type="button" onClick={() => setScope("all")} className={`flex-1 rounded-lg border px-2 py-1.5 text-[10px] font-bold ${scope === "all" ? "border-destructive bg-destructive/15 text-destructive" : "border-border text-muted-foreground"}`}>كل حاجة</button>
          </div>
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="اكتب RESET للتأكيد" className="mt-2 w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" dir="ltr" />
          <button type="button" onClick={reset} disabled={resetting || confirm.trim().toUpperCase() !== "RESET"} className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-destructive py-2 text-[11px] font-bold text-destructive-foreground disabled:opacity-50">
            {resetting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />} تصفير
          </button>
        </div>

        {note && <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] font-bold text-emerald-400">{note}</p>}
        {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] font-bold text-destructive">{error}</p>}
      </div>
    </div>
  );
}