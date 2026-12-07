import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Plus, Save, Trash2, ArrowUp, ArrowDown, GraduationCap, Users, BookOpen, Layers } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import GradeTracksPanel from "@/components/admin/grades/GradeTracksPanel";

export default function AdminGrades() {
  const [items, setItems] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [tab, setTab] = useState("grades");
  const [unlisted, setUnlisted] = useState([]);
  const [list, setList] = useState([]);
  const [draft, setDraft] = useState("");
  const [scope, setScope] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await api("zadStaff", "grades.overview");
      setItems(res.items || []);
      setProfiles(res.profiles || []);
      setUnlisted(res.unlisted || []);
      setList((res.items || []).map((g) => g.name));
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const dirty = useMemo(() => JSON.stringify(list) !== JSON.stringify(items.map((g) => g.name)), [list, items]);

  const statsOf = (name) => items.find((g) => g.name === name) || { students: 0, courses: 0, groups: 0, groups_list: [] };
  const known = new Set(items.map((g) => g.name));
  const extra = list.filter((name) => !known.has(name));
  const visible = scope ? items.filter((g) => g.name === scope) : items;
  const removed = items.map((g) => g.name).filter((name) => !list.includes(name));

  const add = () => {
    const name = draft.trim();
    if (!name) return;
    if (list.includes(name)) {
      setError("الصف موجود بالفعل");
      return;
    }
    setError("");
    setList((prev) => [...prev, name]);
    setDraft("");
  };

  const rename = (index, value) => setList((prev) => prev.map((name, i) => (i === index ? value : name)));

  const move = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    setList((prev) => {
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const remove = (index) => {
    const name = list[index];
    const stats = statsOf(name);
    if (stats.students > 0) {
      setError(`صف «${name}» فيه ${stats.students} طالب — انقلهم لصف تاني الأول.`);
      return;
    }
    setError("");
    setList((prev) => prev.filter((_, i) => i !== index));
  };

  const save = async () => {
    setSaving(true);
    setError("");
    setDone("");
    try {
      await api("zadStaff", "grades.save", { grades: list.map((name) => name.trim()).filter(Boolean) });
      setDone("تم حفظ الصفوف — ظاهر في كل اختيارات الصفوف");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="الصفوف الدراسية" description="أنشئ وعدّل صفوف الأكاديمية — بتظهر في الطلاب والكورسات والامتحانات والمنهج" />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => setTab("grades")}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[11px] font-bold ${tab === "grades" ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
        >
          <Layers className="h-3.5 w-3.5" /> الصفوف
        </button>
        <button
          onClick={() => setTab("tracks")}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[11px] font-bold ${tab === "tracks" ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
        >
          <BookOpen className="h-3.5 w-3.5" /> المسارات والمواد
        </button>
      </div>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}
      {done && <p className="mb-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">{done}</p>}

      <div className={tab === "grades" ? "" : "hidden"}>
      <div className="mb-4 rounded-2xl border border-border bg-card/60 p-4">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold"><Plus className="h-3.5 w-3.5 text-primary" /> صف دراسي جديد</p>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
            placeholder="مثال: الصف الأول الثانوي"
            className="flex-1 rounded-xl border border-border bg-background/70 px-3 py-2 text-xs outline-none focus:border-primary"
          />
          <button onClick={add} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-[11px] font-bold text-primary">
            <Plus className="h-3.5 w-3.5" /> إضافة
          </button>
          <button
            onClick={save}
            disabled={saving || !dirty}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} حفظ التغييرات
          </button>
        </div>
        {dirty && <p className="mt-1.5 text-[10px] font-bold text-amber-400">في تغييرات لسه محتاجة حفظ</p>}
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold text-muted-foreground">اعرض فصول:</span>
        <button
          onClick={() => setScope("")}
          className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold ${scope === "" ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
        >
          كل الصفوف
        </button>
        {list.filter((name) => known.has(name)).map((name) => (
          <button
            key={name}
            onClick={() => setScope(name)}
            className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold ${scope === name ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}
          >
            {name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : visible.length === 0 ? (
        <EmptyState title="مفيش صفوف" description="ضيف أول صف دراسي من الفورم فوق." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visible.map((grade) => {
            const index = list.indexOf(grade.name);
            return (
              <div key={grade.name} className="rounded-2xl border border-border bg-card/60 p-4">
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><GraduationCap className="h-4 w-4" /></span>
                  <input
                    value={list[index] ?? grade.name}
                    onChange={(e) => rename(index, e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-bold outline-none hover:border-border focus:border-primary"
                  />
                  <button onClick={() => move(index, -1)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-muted-foreground" title="لأعلى"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button onClick={() => move(index, 1)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-muted-foreground" title="لأسفل"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button onClick={() => remove(index)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-destructive" title="حذف"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg border border-border bg-background/50 py-1.5">
                    <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><Users className="h-3 w-3" /> طلاب</p>
                    <p className="text-sm font-extrabold">{grade.students}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-background/50 py-1.5">
                    <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><BookOpen className="h-3 w-3" /> كورسات</p>
                    <p className="text-sm font-extrabold">{grade.courses}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-background/50 py-1.5">
                    <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><Layers className="h-3 w-3" /> فصول</p>
                    <p className="text-sm font-extrabold">{grade.groups}</p>
                  </div>
                </div>

                {(scope === grade.name || grade.groups_list.length > 0) && (
                  <div className="mt-2 space-y-1">
                    {grade.groups_list.length === 0 ? (
                      <p className="text-[10px] text-muted-foreground">مفيش فصول (مجموعات) على الصف ده — ضيفها من السناتر والمجموعات.</p>
                    ) : (
                      grade.groups_list.map((group) => (
                        <div key={group.id} className="flex items-center justify-between rounded-lg border border-border bg-background/40 px-2.5 py-1.5">
                          <p className="truncate text-[11px] font-bold">{group.name}{group.schedule ? ` · ${group.schedule}` : ""}</p>
                          <span className="shrink-0 text-[10px] text-muted-foreground">{group.students} طالب</span>
                        </div>
                      ))
                    )}
                    <Link to="/admin/groups" className="inline-block text-[10px] font-bold text-primary hover:underline">إدارة طلاب الفصول ←</Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {extra.length > 0 && (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card/40 p-4">
          <p className="text-[11px] font-bold">صفوف لسه محتاجة حفظ: {extra.join(" • ")}</p>
        </div>
      )}

      {removed.length > 0 && (
        <p className="mt-3 text-[10px] font-bold text-amber-400">هيتشال بعد الحفظ: {removed.join(" • ")}</p>
      )}

      {unlisted.length > 0 && (
        <p className="mt-2 text-[10px] text-muted-foreground">صفوف مستخدمة عند طلاب ومش في القائمة: {unlisted.join(" • ")} — ضيفها عشان تنظم.</p>
      )}
      </div>

      {tab === "tracks" && (
        <GradeTracksPanel items={items} profiles={profiles} onReload={load} />
      )}
    </div>
  );
}