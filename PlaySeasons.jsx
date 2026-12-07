import { useEffect, useState } from "react";
import { Loader2, Save, Plus, Lock, Trophy, CalendarDays } from "lucide-react";
import { playApi } from "@/lib/play";

const empty = { id: "", name: "", code: "", starts_at: "", ends_at: "", status: "upcoming", prizes: "", champion_bonus: 200, note: "" };

function monthRange(offset = 0) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 0);
  return { starts_at: start.toISOString().slice(0, 10), ends_at: end.toISOString().slice(0, 10) };
}

export default function PlaySeasons() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () => playApi("playAdmin.seasons").then(setData).catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await playApi("playAdmin.season.save", form);
      setForm(empty);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const closeSeason = async (season) => {
    if (!window.confirm(`إغلاق «${season.name}» وأرشفة الترتيب النهائي؟`)) return;
    setBusy(true);
    try {
      await playApi("playAdmin.season.close", { id: season.id });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const edit = (s) => setForm({ ...empty, ...s });

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <div className="space-y-2">
        {!data && !error && <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
        {data?.items.length === 0 && <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs text-muted-foreground">مفيش مواسم — أنشئ أول موسم وحدد جوائزه.</p>}
        {data?.items.map((s) => (
          <div key={s.id} className="rounded-2xl border border-border bg-card/70 p-3.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-heading text-sm font-extrabold">
                  <Trophy className="h-4 w-4 text-amber-400" /> {s.name}
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${s.status === "active" ? "bg-emerald-500/15 text-emerald-400" : s.status === "closed" ? "bg-muted text-muted-foreground" : "bg-primary/15 text-primary"}`}>
                    {s.status === "active" ? "شغال" : s.status === "closed" ? "مؤرشف" : "قادم"}
                  </span>
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground" dir="ltr"><CalendarDays className="h-3 w-3" /> {s.starts_at} → {s.ends_at}</p>
                {s.prizes && <p className="mt-1 text-[10px] text-muted-foreground">الجوائز: {s.prizes}</p>}
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => edit(s)} className="rounded-lg border border-border px-2.5 py-1 text-[10px] font-bold">تعديل</button>
                {s.status !== "closed" && (
                  <button type="button" onClick={() => closeSeason(s)} disabled={busy} className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-400 disabled:opacity-60">
                    <Lock className="h-3 w-3" /> إغلاق وأرشفة
                  </button>
                )}
              </div>
            </div>

            {!!(s.top_results || []).length && (
              <div className="mt-2 grid gap-1 sm:grid-cols-2">
                {(s.top_results || []).slice(0, 10).map((r) => (
                  <div key={r.student_id} className="flex items-center justify-between rounded-lg bg-background/50 px-2 py-1 text-[10px]">
                    <span className="font-bold">#{r.rank} {r.student_name}</span>
                    <span className="font-bold text-primary" dir="ltr">{r.xp} XP</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-primary/25 bg-card/70 p-4">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold"><Plus className="h-4 w-4 text-primary" /> {form.id ? "تعديل موسم" : "موسم جديد"}</p>
        <div className="space-y-2">
          <input value={form.name} onChange={set("name")} placeholder="ZAD PLAY SEASON 01 — NOVEMBER" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
          <input value={form.code} onChange={set("code")} placeholder="SEASON-01" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" dir="ltr" />
          <div className="grid grid-cols-2 gap-2">
            <label className="block"><span className="mb-0.5 block text-[9px] font-bold text-muted-foreground">البداية</span><input type="date" value={form.starts_at} onChange={set("starts_at")} className="w-full rounded-lg border border-border bg-background/70 px-2 py-1.5 text-xs" /></label>
            <label className="block"><span className="mb-0.5 block text-[9px] font-bold text-muted-foreground">النهاية</span><input type="date" value={form.ends_at} onChange={set("ends_at")} className="w-full rounded-lg border border-border bg-background/70 px-2 py-1.5 text-xs" /></label>
          </div>
          <button type="button" onClick={() => setForm((f) => ({ ...f, ...monthRange(0) }))} className="w-full rounded-lg border border-border py-1.5 text-[10px] font-bold">املا الشهر الحالي</button>
          <select value={form.status} onChange={set("status")} className="w-full rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]">
            <option value="upcoming">قادم</option>
            <option value="active">شغال</option>
            <option value="closed">مؤرشف</option>
          </select>
          <textarea value={form.prizes} onChange={set("prizes")} rows={2} placeholder="جوائز الموسم (تظهر للطلاب)" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
          <label className="block"><span className="mb-0.5 block text-[9px] font-bold text-muted-foreground">مكافأة بطل الموسم (نقاط)</span><input type="number" value={form.champion_bonus} onChange={set("champion_bonus")} className="w-full rounded-lg border border-border bg-background/70 px-2 py-1.5 text-xs" /></label>
          {error && <p className="text-[10px] font-bold text-destructive">{error}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={save} disabled={busy} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60">
              {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />} حفظ الموسم
            </button>
            {form.id && <button type="button" onClick={() => setForm(empty)} className="rounded-lg border border-border px-3 text-[10px] font-bold">إلغاء</button>}
          </div>
          <p className="text-[9px] leading-relaxed text-muted-foreground">إغلاق الموسم بيحفظ أفضل 10 ويمنح مكافأة البطل، وإجمالي XP القديم مش بيتصفر.</p>
        </div>
      </div>
    </div>
  );
}