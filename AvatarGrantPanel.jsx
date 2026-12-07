import { useState } from "react";
import { Loader2, Search, Coins, Sparkles } from "lucide-react";
import { api } from "@/lib/session";
import notify from "@/lib/toast";

// منح نقاط/عملات/ألقاب للطلاب — التحكم الكامل للإدارة
export default function AvatarGrantPanel() {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [student, setStudent] = useState(null);
  const [coins, setCoins] = useState("");
  const [points, setPoints] = useState("");
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  const find = async () => {
    setBusy(true);
    try {
      const res = await api("zadStaff", "students.list", { search });
      setResults(res.items || []);
    } catch (err) {
      notify.error("مش قادر أبحث", err.message);
    } finally {
      setBusy(false);
    }
  };

  const grant = async () => {
    if (!student) return;
    setBusy(true);
    try {
      const res = await api("zadStaff", "avatar.grant", {
        student_id: student.id,
        coins: Number(coins || 0),
        points: Number(points || 0),
        title,
      });
      setStudent((prev) => ({ ...prev, ...res.student }));
      setCoins("");
      setPoints("");
      notify.success("اتحدث", "النقاط والعملات اتضافت للطالب ووصلّه إشعار.");
    } catch (err) {
      notify.error("مش قادر أضيف", err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <p className="inline-flex items-center gap-1.5 font-heading text-sm font-extrabold">
        <Sparkles className="h-4 w-4 text-accent" /> نقاط وعملات وألقاب للطلاب
      </p>
      <p className="mt-1 text-[11px] text-muted-foreground">دوّر على الطالب بالاسم أو الكود، وبعدين أضف عملات ZAD أو نقاط أو لقب.</p>

      <div className="mt-3 flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="اسم الطالب أو كوده"
          className="w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-xs"
        />
        <button onClick={find} disabled={busy} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-bold">
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />} بحث
        </button>
      </div>

      {results.length > 0 && (
        <div className="mt-2 max-h-36 space-y-1 overflow-y-auto">
          {results.map((s) => (
            <button
              key={s.id}
              onClick={() => setStudent(s)}
              className={`w-full rounded-lg border px-2.5 py-1.5 text-start text-[11px] font-bold ${
                student?.id === s.id ? "border-primary bg-primary/10 text-primary" : "border-border"
              }`}
            >
              {s.full_name} <span className="font-normal text-muted-foreground">· {s.code} · {s.grade}</span>
            </button>
          ))}
        </div>
      )}

      {student && (
        <div className="mt-3 space-y-2.5 rounded-xl border border-primary/30 bg-background/50 p-3">
          <p className="text-xs font-extrabold">
            {student.full_name}
            <span className="ms-2 text-[10px] font-normal text-muted-foreground">
              {student.points ?? 0} نقطة • {student.coins ?? 0} عملة {student.title ? `• ${student.title}` : ""}
            </span>
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">عملات ZAD</span>
              <input type="number" value={coins} onChange={(e) => setCoins(e.target.value)} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">نقاط XP</span>
              <input type="number" value={points} onChange={(e) => setPoints(e.target.value)} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold">لقب</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="بطل الأسبوع" className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
            </label>
          </div>
          <button onClick={grant} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Coins className="h-3.5 w-3.5" />} تنفيذ
          </button>
        </div>
      )}
    </div>
  );
}