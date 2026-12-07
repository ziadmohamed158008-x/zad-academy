import { useEffect, useState } from "react";
import { Loader2, Search, ScrollText, RefreshCw, Users, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import LogEntry from "@/components/activity/LogEntry";
import { api } from "@/lib/session";
import { LOG_CATEGORIES } from "@/lib/activityLabels";

const PERIODS = [
  { value: "today", label: "النهاردة" },
  { value: "week", label: "آخر ٧ أيام" },
  { value: "month", label: "آخر ٣٠ يوم" },
  { value: "all", label: "كل الفترات" },
];

const sinceFor = (period) => {
  if (period === "today") {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }
  if (period === "week") return new Date(Date.now() - 7 * 86400000).toISOString();
  if (period === "month") return new Date(Date.now() - 30 * 86400000).toISOString();
  return "";
};

export default function AdminActivity() {
  const [items, setItems] = useState([]);
  const [actorType, setActorType] = useState("student");
  const [search, setSearch] = useState("");
  const [prefix, setPrefix] = useState("");
  const [period, setPeriod] = useState("week");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (overrides = {}) => {
    setLoading(true);
    setError("");
    const filters = {
      actor_type: actorType,
      search: overrides.search ?? search,
      prefix: overrides.prefix ?? prefix,
      since: sinceFor(overrides.period ?? period),
    };
    try {
      const res = await api("zadStaff", "activity.list", filters);
      setItems(res.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actorType]);

  const submit = (event) => {
    event.preventDefault();
    load();
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="السجلات"
        description="كل حركة على المنصة بالتفصيل: مين عمل إيه، على إيه، وامتى — اضغط على أي سطر تشوف كل التفاصيل"
        action={
          <button onClick={() => load()} className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-xs font-bold">
            <RefreshCw className="h-3.5 w-3.5" /> تحديث
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => setActorType("student")}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${actorType === "student" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card/60"}`}
        >
          <Users className="h-3.5 w-3.5" /> نشاط الطلاب
        </button>
        <button
          onClick={() => setActorType("staff")}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${actorType === "staff" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card/60"}`}
        >
          <ShieldCheck className="h-3.5 w-3.5" /> نشاط الإدارة
        </button>
      </div>

      <form onSubmit={submit} className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={actorType === "student" ? "ابحث باسم الطالب" : "ابحث باسم عضو الإدارة"}
          className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm"
        />
        <select value={prefix} onChange={(e) => setPrefix(e.target.value)} className="rounded-xl border border-border bg-background/70 px-3 py-2.5 text-xs font-bold">
          {LOG_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} className="rounded-xl border border-border bg-background/70 px-3 py-2.5 text-xs font-bold">
          {PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
          <Search className="h-4 w-4" /> عرض
        </button>
      </form>

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
          <ScrollText className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="font-heading text-base font-bold">مفيش سجلات في الفترة دي</p>
          <p className="mt-1 text-xs text-muted-foreground">جرّب تغيّر الفترة أو تصفير البحث.</p>
        </div>
      ) : (
        <div className="space-y-1.5">
          <p className="text-[11px] text-muted-foreground">عدد السجلات المعروضة: {items.length}</p>
          {items.map((entry) => (
            <LogEntry key={entry.id} entry={entry} tone={actorType === "staff" ? "violet" : "blue"} />
          ))}
        </div>
      )}
    </div>
  );
}