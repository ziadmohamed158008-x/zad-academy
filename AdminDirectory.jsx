import { useState } from "react";
import { Search, Loader2, ArrowRight, FileSearch, Printer } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StudentFile from "@/components/admin/directory/StudentFile";
import { api } from "@/lib/session";
import { statusLabel } from "@/lib/constants";

export default function AdminDirectory() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [opening, setOpening] = useState("");
  const [error, setError] = useState("");

  const search = async () => {
    if (!q.trim()) return;
    setLoading(true);
    setError("");
    setFile(null);
    try {
      const res = await api("zadStaff", "students.search", { q: q.trim() });
      setResults(res.items || []);
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openFile = async (id) => {
    setOpening(id);
    setError("");
    try {
      const res = await api("zadStaff", "students.file", { id });
      setFile(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setOpening("");
    }
  };

  if (file) {
    return (
      <div className="page-enter">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => setFile(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-bold transition hover:bg-muted"
          >
            <ArrowRight className="h-4 w-4" /> رجوع للبحث
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-bold transition hover:bg-muted"
          >
            <Printer className="h-4 w-4" /> طباعة الملف
          </button>
        </div>
        <StudentFile data={file} />
      </div>
    );
  }

  return (
    <div className="page-enter">
      <PageHeader
        title="الدليل الشامل"
        description="اكتب اسم الطالب أو كوده أو رقم تليفونه وافتح ملفه الكامل بكل سجلاته"
        sticker={null}
      />

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <div className="flex flex-wrap gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="اسم الطالب / ZAD-39474 / 010xxxxxxxx"
            className="min-w-[220px] flex-1 rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm"
          />
          <button
            onClick={search}
            disabled={loading || !q.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} بحث
          </button>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          البحث بيشتغل بالاسم (أو جزء منه)، الكود، رقم الطالب، أو رقم ولي الأمر.
        </p>
        {error && (
          <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>
        )}
      </div>

      {searched && !loading && results.length === 0 && (
        <div className="mt-4 rounded-2xl border border-border bg-card/60 p-8 text-center">
          <FileSearch className="mx-auto h-10 w-10 text-muted-foreground empty-float" />
          <p className="mt-3 text-sm font-bold">مفيش طالب بالبيانات دي</p>
          <p className="mt-1 text-[11px] text-muted-foreground">جرّب جزء من الاسم أو كود الطالب.</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {results.map((s) => (
            <button
              key={s.id}
              onClick={() => openFile(s.id)}
              disabled={opening === s.id}
              className="card-hover lift rounded-2xl border border-border bg-card/60 p-4 text-right"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="truncate font-heading text-sm font-extrabold">{s.full_name}</p>
                {opening === s.id ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
                ) : (
                  <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{s.points} نقطة</span>
                )}
              </div>
              <p className="mt-1 font-mono text-[11px] text-primary" dir="ltr">{s.code}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {s.grade} • {s.group || "بدون مجموعة"} • {s.study_mode === "center" ? "سنتر" : "أونلاين"}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground" dir="ltr">
                {s.contact_phone || s.guardian_phone || "—"}
              </p>
              <p className="mt-2 text-[10px] font-bold text-muted-foreground">{statusLabel(s.status)}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}