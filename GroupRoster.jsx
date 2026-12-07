import { useEffect, useState } from "react";
import { Loader2, Plus, Search, Trash2, Users } from "lucide-react";
import { api } from "@/lib/session";

export default function GroupRoster({ group }) {
  const [students, setStudents] = useState(null);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    api("zadStaff", "groups.students", { id: group.id })
      .then((res) => setStudents(res.items))
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    setStudents(null);
    setSearch("");
    setResults([]);
    load();
  }, [group.id]);

  const runSearch = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await api("zadStaff", "groups.search_students", { group_id: group.id, search });
      setResults(res.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const add = async (student) => {
    setBusy(true);
    setError("");
    try {
      await api("zadStaff", "groups.assign", { group_id: group.id, student_ids: [student.id] });
      setResults((list) => list.filter((item) => item.id !== student.id));
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (student) => {
    if (!window.confirm(`شيل "${student.full_name}" من المجموعة؟`)) return;
    setBusy(true);
    setError("");
    try {
      await api("zadStaff", "groups.unassign", { student_ids: [student.id] });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="inline-flex items-center gap-1.5 font-heading text-base font-bold">
          <Plus className="h-4 w-4 text-accent" /> إضافة طالب للمجموعة
        </p>
        <div className="mt-2 flex gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runSearch()}
            placeholder="اسم الطالب أو الكود ZAD-39474"
            className="flex-1 rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm"
          />
          <button onClick={runSearch} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-50">
            <Search className="h-4 w-4" /> بحث
          </button>
        </div>

        {results.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {results.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">{s.full_name}</p>
                  <p className="font-mono text-[10px] text-muted-foreground" dir="ltr">{s.code} • {s.grade}</p>
                </div>
                <button onClick={() => add(s)} disabled={busy} className="shrink-0 rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-bold text-white disabled:opacity-50">
                  إضافة
                </button>
              </div>
            ))}
          </div>
        )}
        {results.length === 0 && search && !busy && (
          <p className="mt-3 text-[11px] text-muted-foreground">اكتب اسم أو كود واضغط بحث.</p>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="inline-flex items-center gap-1.5 font-heading text-base font-bold">
            <Users className="h-4 w-4 text-accent" /> طلاب المجموعة {students ? `(${students.length})` : ""}
          </p>
        </div>

        {error && <p className="mb-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

        {!students ? (
          <div className="grid place-items-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : students.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">مفيش طلاب في المجموعة دي — ضيفهم من فوق.</p>
        ) : (
          <div className="max-h-[480px] space-y-1.5 overflow-y-auto">
            {students.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">{s.full_name}</p>
                  <p className="font-mono text-[10px] text-muted-foreground" dir="ltr">{s.code} • {s.grade}</p>
                </div>
                <button onClick={() => remove(s)} disabled={busy} className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-border text-rose-400 disabled:opacity-50">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}