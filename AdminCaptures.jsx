import { useEffect, useState } from "react";
import { Loader2, Search, RefreshCw, Camera, Users, CalendarDays, ShieldAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import CaptureStudentCard from "@/components/admin/captures/CaptureStudentCard";
import { api, getSession } from "@/lib/session";

const TABS = [
  { key: "today", label: "النهاردة" },
  { key: "all", label: "كل السجلات" },
];

const TILES = [
  { key: "today_students", label: "طلاب صوّروا النهاردة", icon: CalendarDays, tone: "text-destructive" },
  { key: "today_events", label: "محاولات النهاردة", icon: ShieldAlert, tone: "text-amber-400" },
  { key: "students", label: "إجمالي الطلاب", icon: Users, tone: "text-primary" },
  { key: "events", label: "إجمالي المحاولات", icon: Camera, tone: "text-emerald-400" },
];

export default function AdminCaptures() {
  const canClear = getSession()?.role === "admin";
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("today");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async (term = "") => {
    setLoading(true);
    setError("");
    try {
      setData(await api("zadStaff", "captures.list", { search: term }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load("");
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => load(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const clear = async (student) => {
    const all = !student;
    const message = all
      ? "متأكد إنك عايز تمسح كل سجلات التصوير؟"
      : `متأكد إنك عايز تمسح سجلات ${student.full_name}؟`;
    if (!window.confirm(message)) return;
    setBusy(true);
    try {
      await api("zadStaff", "captures.clear", all ? { all: true } : { student_id: student.student_id });
      toast.success("اتمسحت السجلات");
      await load(search.trim());
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const students = data?.students || [];
  const visible = tab === "today" ? students.filter((s) => s.today > 0) : students;

  return (
    <div>
      <PageHeader
        title="التصوير وتسجيل الشاشة"
        description="كل محاولة تصوير أو تسجيل شاشة على المنصة متسجلة باسم الطالب والصفحة والجهاز."
        action={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => load(search.trim())}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> تحديث
            </button>
            {canClear && students.length > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => clear(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-destructive/40 px-3 py-2 text-xs font-bold text-destructive disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" /> مسح الكل
              </button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {TILES.map((tile) => (
          <div key={tile.key} className="rounded-2xl border border-border bg-card/60 p-3.5">
            <tile.icon className={`h-4 w-4 ${tile.tone}`} />
            <p className="mt-2 font-heading text-xl font-extrabold tabular-nums">{data?.totals?.[tile.key] ?? 0}</p>
            <p className="text-[10px] font-bold text-muted-foreground">{tile.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="اسم الطالب أو الكود أو الصف"
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-3 pr-9 text-sm"
          />
        </div>
        <div className="flex overflow-hidden rounded-xl border border-border">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-3.5 py-2.5 text-xs font-extrabold ${tab === item.key ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-bold text-destructive">{error}</p>}

      {loading && !data ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : visible.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title={tab === "today" ? "مفيش تصوير النهاردة" : "مفيش سجلات تصوير"}
            description={search ? "جرّب اسم تاني أو كود الطالب." : "أي محاولة تصوير أو تسجيل شاشة هتظهر هنا تلقائيًا."}
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-2.5 md:grid-cols-2">
          {visible.map((student) => (
            <CaptureStudentCard
              key={student.student_id || student.code || student.full_name}
              student={student}
              canClear={canClear}
              onClear={clear}
            />
          ))}
        </div>
      )}
    </div>
  );
}