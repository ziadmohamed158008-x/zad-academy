import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, Eye, CheckCircle2, Target, RefreshCw } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";

const fmtTime = (seconds) => {
  const t = Math.max(0, Math.round(Number(seconds || 0)));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

export default function AdminWatchReport() {
  const [items, setItems] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [kind, setKind] = useState("all");
  const [lessonId, setLessonId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    return api("zadStaff", "watch.report", { kind, lesson_id: lessonId, search })
      .then((res) => {
        setItems(res.items || []);
        setLessons(res.lessons || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => load(), 350);
    return () => clearTimeout(timer);
  }, [kind, lessonId, search]);

  const visibleLessons = useMemo(
    () => (kind === "all" ? lessons : lessons.filter((l) => l.kind === kind)),
    [lessons, kind],
  );

  const summary = useMemo(() => {
    const completed = items.filter((i) => i.completed).length;
    const avg = items.length ? Math.round(items.reduce((sum, i) => sum + Number(i.percent || 0), 0) / items.length) : 0;
    return { total: items.length, completed, avg };
  }, [items]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="الاستعلام عن المشاهدة"
        description="سجل مشاهدة الطلاب للدروس أونلاين والدروس التكميلية — نسبة كل طالب في كل درس"
        action={
          <button onClick={load} className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-xs font-bold">
            <RefreshCw className="h-3.5 w-3.5" /> تحديث
          </button>
        }
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <div className="grid gap-3 rounded-2xl border border-border bg-card/60 p-4 sm:grid-cols-3">
        <label className="block sm:col-span-1">
          <span className="mb-1 block text-xs font-bold">النوع</span>
          <select
            value={kind}
            onChange={(e) => { setKind(e.target.value); setLessonId(""); }}
            className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
          >
            <option value="all">كل الدروس</option>
            <option value="online">دروس أونلاين مسجلة</option>
            <option value="supp">دروس تكميلية</option>
          </select>
        </label>
        <label className="block sm:col-span-1">
          <span className="mb-1 block text-xs font-bold">الدرس</span>
          <select
            value={lessonId}
            onChange={(e) => setLessonId(e.target.value)}
            className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
          >
            <option value="">كل الدروس</option>
            {visibleLessons.map((l) => (
              <option key={`${l.kind}-${l.id}`} value={l.id}>
                {l.kind === "supp" ? "تكميلي — " : ""}{l.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-1">
          <span className="mb-1 block text-xs font-bold">بحث بالاسم أو الكود أو التليفون</span>
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="اكتب اسم الطالب أو الكود أو الرقم…"
              className="w-full rounded-xl border border-border bg-background/70 py-2.5 pl-3 pr-9 text-sm"
            />
          </div>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground"><Eye className="h-3.5 w-3.5" /> سجلات المشاهدة</p>
          <p className="mt-1 font-heading text-2xl font-extrabold">{summary.total}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5" /> أكملوا الدرس</p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-400">{summary.completed}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground"><Target className="h-3.5 w-3.5" /> متوسط المشاهدة</p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-primary">{summary.avg}%</p>
        </div>
      </div>

      {loading ? (
        <div className="grid place-items-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="مفيش سجلات مشاهدة" description="أول ما الطلاب يفتحوا الدروس، نسبة مشاهدتهم هتظهر هنا." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[720px] text-right text-xs">
            <thead className="bg-muted/50 text-[11px] text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5 font-bold">الطالب</th>
                <th className="px-3 py-2.5 font-bold">الكود</th>
                <th className="px-3 py-2.5 font-bold">التليفون</th>
                <th className="px-3 py-2.5 font-bold">الدرس</th>
                <th className="px-3 py-2.5 font-bold">نسبة المشاهدة</th>
                <th className="px-3 py-2.5 font-bold">الوقت</th>
                <th className="px-3 py-2.5 font-bold">المشاهدات</th>
                <th className="px-3 py-2.5 font-bold">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={`${row.kind}-${row.id}`} className="border-t border-border/70">
                  <td className="px-3 py-2.5 font-bold">{row.student_name || "—"}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{row.student_code || "—"}</td>
                  <td className="px-3 py-2.5 text-muted-foreground" dir="ltr">{row.student_phone || "—"}</td>
                  <td className="px-3 py-2.5">
                    <span className="block max-w-[220px] truncate">{row.lesson_title}</span>
                    <span className="text-[10px] text-muted-foreground">{row.kind === "supp" ? "درس تكميلي" : "درس أونلاين"}</span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full ${row.completed ? "bg-emerald-500" : "bg-primary"}`}
                          style={{ width: `${Math.min(100, Number(row.percent || 0))}%` }}
                        />
                      </div>
                      <span className="font-bold">{Number(row.percent || 0)}%</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">المطلوب {Number(row.required_percent || 80)}%</span>
                  </td>
                  <td className="px-3 py-2.5 text-muted-foreground">
                    {fmtTime(row.watched_seconds)} / {row.required_seconds ? fmtTime(row.required_seconds) : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-muted-foreground">{Number(row.views || 0)}</td>
                  <td className="px-3 py-2.5">
                    {row.completed ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> مكتمل
                      </span>
                    ) : (
                      <span className="inline-flex rounded-lg bg-amber-500/15 px-2 py-1 text-[10px] font-bold text-amber-400">لم يكتمل</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}