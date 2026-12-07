import { useEffect, useState } from "react";
import { ShieldAlert, Loader2, Search, Snowflake, CheckCircle2, XCircle, Eye, RefreshCw } from "lucide-react";
import { playApi, levelMeta } from "@/lib/play";
import { toast } from "sonner";

const SEVERITY = {
  high: { ar: "خطر عالي", cls: "border-destructive/50 bg-destructive/10 text-destructive" },
  medium: { ar: "متوسط", cls: "border-amber-500/50 bg-amber-500/10 text-amber-400" },
  low: { ar: "منخفض", cls: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400" },
};

const STATUS = {
  pending: { ar: "بانتظار المراجعة", cls: "text-amber-400" },
  reviewing: { ar: "تحت المراجعة", cls: "text-primary" },
  cleared: { ar: "تم الفحص", cls: "text-emerald-400" },
  confirmed: { ar: "مؤكد", cls: "text-destructive" },
};

const SOURCE = { play: "ZAD PLAY", exam: "امتحان" };

const when = (value) => (value ? new Date(value).toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" }) : "—");

export default function PlayIntegrity() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [filter, setFilter] = useState({ status: "pending", source: "", severity: "", search: "" });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [notes, setNotes] = useState({});
  const [events, setEvents] = useState({});

  const load = async (next = filter) => {
    setLoading(true);
    try {
      const res = await playApi("playAdmin.integrity", next);
      setItems(res.items || []);
      setStats(res.stats || {});
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filter.status, filter.source, filter.severity]);

  const showEvents = async (flag) => {
    if (events[flag.id]) {
      setEvents((e) => ({ ...e, [flag.id]: null }));
      return;
    }
    setBusy(`ev-${flag.id}`);
    try {
      const res = await playApi("playAdmin.integrity.events", { attempt_id: flag.attempt_id, exam_id: flag.exam_id, limit: 60 });
      setEvents((e) => ({ ...e, [flag.id]: res.items || [] }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  const review = async (flag, decision, restore) => {
    setBusy(`${decision}-${flag.id}`);
    try {
      const res = await playApi("playAdmin.integrity.review", { flag_id: flag.id, decision, note: notes[flag.id] || "", restore });
      toast.success(decision === "cleared" ? `تم الفحص${res.restored ? ` — رجّعت ${res.restored} XP` : ""}` : decision === "confirmed" ? "تم تأكيد الاشتباه" : "تم النقل لقيد المراجعة");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  const freeze = async (flag, frozen) => {
    setBusy(`freeze-${flag.id}`);
    try {
      await playApi("playAdmin.integrity.freeze", { student_id: flag.student_id, frozen, reason: notes[flag.id] || "مراجعة الحماية" });
      toast.success(frozen ? "تم تجميد مكافآت الطالب مؤقتًا" : "تم فك التجميد");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "بانتظار المراجعة", value: stats.pending || 0, tone: "text-amber-400" },
          { label: "تحت المراجعة", value: stats.reviewing || 0, tone: "text-primary" },
          { label: "مؤكدة", value: stats.confirmed || 0, tone: "text-destructive" },
          { label: "مكافآت مجمّدة", value: stats.frozen || 0, tone: "text-sky-400" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card/70 px-3 py-2.5">
            <p className="text-[10px] font-bold text-muted-foreground">{s.label}</p>
            <p className={`font-heading text-xl font-extrabold ${s.tone}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {["pending", "reviewing", "confirmed", "cleared", ""].map((st) => (
          <button
            key={st || "all"}
            type="button"
            onClick={() => setFilter((f) => ({ ...f, status: st }))}
            className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold ${filter.status === st ? "bg-primary text-primary-foreground" : "border border-border bg-card/70 text-muted-foreground"}`}
          >
            {st ? STATUS[st].ar : "الكل"}
          </button>
        ))}
        <select value={filter.source} onChange={(e) => setFilter((f) => ({ ...f, source: e.target.value }))} className="rounded-xl border border-border bg-card/70 px-2.5 py-1.5 text-[11px] font-bold">
          <option value="">كل المصادر</option>
          <option value="play">ZAD PLAY</option>
          <option value="exam">الامتحانات</option>
        </select>
        <select value={filter.severity} onChange={(e) => setFilter((f) => ({ ...f, severity: e.target.value }))} className="rounded-xl border border-border bg-card/70 px-2.5 py-1.5 text-[11px] font-bold">
          <option value="">كل الدرجات</option>
          <option value="high">خطر عالي</option>
          <option value="medium">متوسط</option>
          <option value="low">منخفض</option>
        </select>
        <div className="flex items-center gap-1 rounded-xl border border-border bg-card/70 px-2 py-1">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={filter.search}
            onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && load()}
            placeholder="اسم الطالب أو الكود"
            className="w-32 bg-transparent text-[11px] outline-none"
          />
        </div>
        <button type="button" onClick={() => load()} className="grid h-8 w-8 place-items-center rounded-xl border border-border bg-card/70">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {loading ? (
        <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-emerald-400" />
          <p className="mt-2 text-sm font-bold">مفيش اشتباهات في الفلتر ده</p>
          <p className="text-[11px] text-muted-foreground">كل المحاولات عدّت التحقق السليم</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((flag) => {
            const sev = SEVERITY[flag.severity] || SEVERITY.low;
            return (
              <div key={flag.id} className="rounded-2xl border border-border bg-card/70 p-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold">
                      {flag.student_name || "طالب"}
                      <span className="mr-2 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground" dir="ltr">{flag.student_code || "—"}</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {SOURCE[flag.source] || flag.source} • {flag.stage_title || "—"} • {levelMeta(flag.level).ar}
                      {flag.grade ? ` • ${flag.grade}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-lg border px-2 py-0.5 text-[10px] font-extrabold ${sev.cls}`}>{sev.ar}</span>
                    <span className="rounded-lg border border-border bg-background/60 px-2 py-0.5 text-[10px] font-bold">درجة {Math.round(flag.risk_score || 0)}</span>
                    <span className={`text-[10px] font-bold ${(STATUS[flag.status] || STATUS.pending).cls}`}>{(STATUS[flag.status] || STATUS.pending).ar}</span>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap gap-1">
                  {(flag.signals || []).slice(-6).map((s, i) => (
                    <span key={`${s.code}-${i}`} className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground">
                      {s.label}{s.detail ? ` — ${s.detail}` : ""}
                    </span>
                  ))}
                </div>

                <p className="mt-2 rounded-lg bg-background/60 px-2 py-1.5 text-[10px] leading-relaxed text-muted-foreground">
                  {flag.evidence || "—"}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-bold text-muted-foreground">
                  <span>⏱ {when(flag.created_date)}</span>
                  <span>النتيجة: {flag.correct_count || 0}/{flag.question_count || 0} ({flag.percent || 0}%)</span>
                  {Number(flag.pending_xp || 0) > 0 && <span className="text-amber-400">XP محجوز: {flag.pending_xp}</span>}
                  <button type="button" onClick={() => showEvents(flag)} className="inline-flex items-center gap-1 text-primary">
                    {busy === `ev-${flag.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : <Eye className="h-3 w-3" />} الأدلة المسجلة
                  </button>
                  {flag.status === "pending" && (
                    <span className="inline-flex items-center gap-1 text-sky-400">
                      <Snowflake className="h-3 w-3" /> {flag.reward_frozen ? "المكافأة مجمّدة" : "المكافأة محجوزة"}
                    </span>
                  )}
                </div>

                {events[flag.id] && (
                  <div className="mt-2 max-h-52 space-y-1 overflow-y-auto rounded-lg border border-border bg-background/60 p-2">
                    {events[flag.id].length === 0 ? (
                      <p className="text-[10px] text-muted-foreground">لا توجد أحداث خام مسجلة</p>
                    ) : events[flag.id].map((e, i) => (
                      <div key={e.id || i} className="flex items-start justify-between gap-2 border-b border-border/50 pb-1 text-[10px] last:border-0">
                        <span className="font-bold">{e.label}{e.detail ? ` — ${e.detail}` : ""}</span>
                        <span className="shrink-0 text-muted-foreground">{when(e.at || e.created_date)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <input
                    value={notes[flag.id] || ""}
                    onChange={(e) => setNotes((n) => ({ ...n, [flag.id]: e.target.value }))}
                    placeholder="ملاحظة المراجعة (اختياري)"
                    className="min-w-[140px] flex-1 rounded-lg border border-border bg-background/70 px-2.5 py-1.5 text-[11px]"
                  />
                  <button type="button" onClick={() => review(flag, "reviewing")} disabled={!!busy} className="rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-bold">
                    {busy === `reviewing-${flag.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : "تحت المراجعة"}
                  </button>
                  <button type="button" onClick={() => review(flag, "cleared", true)} disabled={!!busy} className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[10px] font-bold text-white">
                    {busy === `cleared-${flag.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />} سليم — رجّع المكافأة
                  </button>
                  <button type="button" onClick={() => review(flag, "confirmed")} disabled={!!busy} className="inline-flex items-center gap-1 rounded-lg bg-destructive px-2.5 py-1.5 text-[10px] font-bold text-destructive-foreground">
                    {busy === `confirmed-${flag.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : <XCircle className="h-3 w-3" />} تأكيد الاشتباه
                  </button>
                  <button type="button" onClick={() => freeze(flag, true)} disabled={!!busy} className="inline-flex items-center gap-1 rounded-lg border border-sky-500/50 bg-sky-500/10 px-2.5 py-1.5 text-[10px] font-bold text-sky-400">
                    <Snowflake className="h-3 w-3" /> تجميد المكافآت
                  </button>
                  <button type="button" onClick={() => freeze(flag, false)} disabled={!!busy} className="rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-bold">
                    فك التجميد
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}