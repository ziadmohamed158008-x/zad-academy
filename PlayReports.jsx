import { useEffect, useMemo, useState } from "react";
import { Loader2, Download, Search, Coins, RefreshCw, Trophy } from "lucide-react";
import { playApi, PLAY_SUBJECTS } from "@/lib/play";
import { GRADES } from "@/lib/constants";

function downloadCsv(filename, columns, rows) {
  const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const content = [columns.map((c) => escape(c.label)).join(","), ...rows.map((row) => columns.map((c) => escape(row[c.key])).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

const TABS = [
  { key: "students", label: "تقارير الطلاب" },
  { key: "subjects", label: "تقارير الأقسام" },
  { key: "seasons", label: "المواسم" },
  { key: "leaderboard", label: "الترتيب وتصحيح النقاط" },
];

export default function PlayReports() {
  const [tab, setTab] = useState("students");
  const [data, setData] = useState(null);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [board, setBoard] = useState(null);
  const [boardFilter, setBoardFilter] = useState({ scope: "platform", subject: "", grade: "", group: "" });
  const [adjust, setAdjust] = useState({ student_id: "", amount: 0, reason: "" });
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    playApi("playAdmin.reports").then(setData).catch((err) => setError(err.message));
    playApi("playAdmin.students").then((res) => setStudents(res.items)).catch(() => {});
    playApi("playAdmin.leaderboard", { limit: 50 }).then(setBoard).catch(() => {});
  }, []);

  const loadBoard = async () => {
    setBusy(true);
    try {
      setBoard(await playApi("playAdmin.leaderboard", { ...boardFilter, limit: 100 }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const rows = useMemo(() => {
    const list = data?.per_student || [];
    const q = search.trim();
    return q ? list.filter((r) => String(r.student_name || "").includes(q) || String(r.student_code || "").includes(q)) : list;
  }, [data, search]);

  const saveAdjust = async () => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await playApi("playAdmin.points.adjust", adjust);
      setNotice(`تم تحديث نقاط الطالب — رصيده الآن ${res.points}`);
      setAdjust({ student_id: "", amount: 0, reason: "" });
      playApi("playAdmin.reports").then(setData).catch(() => {});
      loadBoard();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!data) return error ? <p className="text-sm text-destructive">{error}</p> : <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button key={t.key} type="button" onClick={() => setTab(t.key)} className={`rounded-xl px-3 py-2 text-[11px] font-bold ${tab === t.key ? "bg-primary text-primary-foreground" : "border border-border bg-card/70 text-muted-foreground"}`}>{t.label}</button>
        ))}
      </div>

      {tab === "students" && (
        <div className="rounded-2xl border border-border bg-card/70 p-3.5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute end-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث بالاسم أو الكود" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </div>
            <button type="button" onClick={() => downloadCsv("zad-play-students.csv", [
              { key: "student_name", label: "الطالب" },
              { key: "student_code", label: "الكود" },
              { key: "grade", label: "الصف" },
              { key: "group", label: "المجموعة" },
              { key: "total_xp", label: "إجمالي XP" },
              { key: "season_xp", label: "نقاط الموسم" },
              { key: "attempts", label: "المحاولات" },
              { key: "correct", label: "إجابات صحيحة" },
              { key: "questions", label: "إجمالي الأسئلة" },
              { key: "stages", label: "مراحل مكتملة" },
            ], rows)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-[10px] font-bold">
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-[11px]">
              <thead className="text-[9px] text-muted-foreground">
                <tr><th className="py-1.5">الطالب</th><th>الصف</th><th>إجمالي XP</th><th>الموسم</th><th>المحاولات</th><th>دقة</th><th>المراحل</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.student_id} className="border-t border-border/50">
                    <td className="py-1.5 font-bold">{r.student_name}<span className="block text-[9px] font-normal text-muted-foreground" dir="ltr">{r.student_code}</span></td>
                    <td className="text-[10px] text-muted-foreground">{r.grade}</td>
                    <td className="font-extrabold text-primary" dir="ltr">{r.total_xp}</td>
                    <td className="font-bold" dir="ltr">{r.season_xp}</td>
                    <td>{r.attempts}</td>
                    <td>{r.questions ? Math.round((r.correct / r.questions) * 100) : 0}%</td>
                    <td>{r.stages}</td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={7} className="py-6 text-center text-xs text-muted-foreground">مفيش بيانات لسه.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "subjects" && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {data.per_subject.map((s) => {
            const meta = PLAY_SUBJECTS.find((x) => x.key === s.key);
            return (
              <div key={s.key} className="rounded-2xl border border-border bg-card/70 p-3.5">
                <p className="font-heading text-sm font-extrabold">{meta?.icon} {s.label} — {s.ar}</p>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  <div><p className="text-[9px] text-muted-foreground">محاولات</p><p className="font-heading text-base font-extrabold">{s.attempts}</p></div>
                  <div><p className="text-[9px] text-muted-foreground">نقاط</p><p className="font-heading text-base font-extrabold text-amber-400" dir="ltr">{s.points}</p></div>
                  <div><p className="text-[9px] text-muted-foreground">دقة</p><p className="font-heading text-base font-extrabold text-emerald-400">{s.accuracy}%</p></div>
                </div>
              </div>
            );
          })}
          <button type="button" onClick={() => downloadCsv("zad-play-subjects.csv", [
            { key: "label", label: "القسم" },
            { key: "attempts", label: "محاولات" },
            { key: "points", label: "نقاط" },
            { key: "accuracy", label: "دقة %" },
          ], data.per_subject)} className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-border bg-card/70 py-3 text-[11px] font-bold">
            <Download className="h-3.5 w-3.5" /> تحميل تقرير الأقسام CSV
          </button>
        </div>
      )}

      {tab === "seasons" && (
        <div className="space-y-2">
          {!data.seasons.length && <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs text-muted-foreground">مفيش مواسم مؤرشفة لسه.</p>}
          {data.seasons.map((s) => (
            <div key={s.id} className="rounded-2xl border border-border bg-card/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold"><Trophy className="h-4 w-4 text-amber-400" /> {s.name}</p>
                <button type="button" onClick={() => downloadCsv(`season-${s.id}.csv`, [
                  { key: "rank", label: "المركز" }, { key: "student_name", label: "الطالب" }, { key: "xp", label: "نقاط الموسم" },
                ], s.top)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-[10px] font-bold"><Download className="h-3 w-3" /> CSV</button>
              </div>
              <p className="text-[10px] text-muted-foreground" dir="ltr">{s.starts_at} → {s.ends_at}</p>
              <div className="mt-2 grid gap-1 sm:grid-cols-2">
                {s.top.slice(0, 10).map((r) => (
                  <div key={`${s.id}-${r.student_id}`} className="flex items-center justify-between rounded-lg bg-background/50 px-2 py-1 text-[10px]">
                    <span className="font-bold">#{r.rank} {r.student_name}</span>
                    <span className="text-primary" dir="ltr">{r.xp} XP</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "leaderboard" && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-border bg-card/70 p-3.5">
            <div className="grid gap-2 sm:grid-cols-4">
              <select value={boardFilter.scope} onChange={(e) => setBoardFilter((f) => ({ ...f, scope: e.target.value }))} className="rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]">
                <option value="platform">كل المنصة</option>
                <option value="class">فصل الطالب</option>
                <option value="friends">المجموعة</option>
              </select>
              <select value={boardFilter.subject} onChange={(e) => setBoardFilter((f) => ({ ...f, subject: e.target.value }))} className="rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]">
                <option value="">كل الأقسام</option>
                {PLAY_SUBJECTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
              <select value={boardFilter.grade} onChange={(e) => setBoardFilter((f) => ({ ...f, grade: e.target.value }))} className="rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]">
                <option value="">كل الصفوف</option>
                {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              <button type="button" onClick={loadBoard} disabled={busy} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60">
                {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />} تحديث الترتيب
              </button>
            </div>
            <div className="mt-2 max-h-72 overflow-y-auto">
              {(board?.rows || []).map((r) => (
                <div key={r.student_id} className="flex items-center justify-between border-b border-border/50 py-1.5 text-[11px] last:border-0">
                  <span className="font-bold">#{r.rank} {r.display_name} <span className="text-[9px] font-normal text-muted-foreground">{r.grade}</span></span>
                  <span className="font-bold text-primary" dir="ltr">{r.xp} XP</span>
                </div>
              ))}
              {!board?.rows?.length && <p className="py-3 text-center text-[11px] text-muted-foreground">مفيش نتائج.</p>}
            </div>
            <button type="button" onClick={() => downloadCsv("zad-play-leaderboard.csv", [
              { key: "rank", label: "المركز" }, { key: "display_name", label: "الطالب" }, { key: "grade", label: "الصف" }, { key: "xp", label: "النقاط" }, { key: "stages", label: "المراحل" },
            ], board?.rows || [])} className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[10px] font-bold"><Download className="h-3 w-3" /> تحميل الترتيب CSV</button>
          </div>

          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-3.5">
            <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold"><Coins className="h-4 w-4 text-amber-400" /> تصحيح نقاط (مسجل في السجل)</p>
            <div className="grid gap-2 sm:grid-cols-4">
              <select value={adjust.student_id} onChange={(e) => setAdjust((a) => ({ ...a, student_id: e.target.value }))} className="rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px] sm:col-span-2">
                <option value="">اختار الطالب</option>
                {students.map((s) => <option key={s.id} value={s.id}>{s.full_name} — {s.code}</option>)}
              </select>
              <input type="number" value={adjust.amount} onChange={(e) => setAdjust((a) => ({ ...a, amount: Number(e.target.value) }))} placeholder="+/- النقاط" className="rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]" />
              <button type="button" onClick={saveAdjust} disabled={busy} className="rounded-lg bg-amber-400 py-2 text-[11px] font-extrabold text-slate-900 disabled:opacity-60">تنفيذ</button>
            </div>
            <input value={adjust.reason} onChange={(e) => setAdjust((a) => ({ ...a, reason: e.target.value }))} placeholder="سبب التعديل (إلزامي)" className="mt-2 w-full rounded-lg border border-border bg-background/70 px-2 py-2 text-[11px]" />
            {notice && <p className="mt-1.5 text-[10px] font-bold text-emerald-400">{notice}</p>}
            {error && <p className="mt-1.5 text-[10px] font-bold text-destructive">{error}</p>}
          </div>
        </div>
      )}
    </div>
  );
}