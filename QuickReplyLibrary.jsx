import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, Eye, EyeOff, Pencil, X } from "lucide-react";
import { api } from "@/lib/session";
import { cn } from "@/lib/utils";

const EMPTY = { id: "", category: "greeting", text: "", status: "active" };

// مكتبة الردود السريعة: المدير بيضيف ردود جاهزة بتصنيفات وفريق الدعم بيستخدمها
export default function QuickReplyLibrary() {
  const [items, setItems] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    api("zadStaff", "chatDesk.quick_list")
      .then((res) => {
        setItems(res.items || []);
        setCategories(res.categories || []);
      })
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const save = async (payload = form) => {
    if (!String(payload.text || "").trim()) return;
    setBusy("save");
    setError("");
    try {
      await api("zadStaff", "chatDesk.quick_save", payload);
      setForm(EMPTY);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const toggle = (item) =>
    save({
      id: item.id,
      category: item.category,
      text: item.text,
      order: item.order || 0,
      status: item.status === "active" ? "hidden" : "active",
    });

  const remove = async (item) => {
    setBusy(item.id);
    setError("");
    try {
      await api("zadStaff", "chatDesk.quick_delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const label = (key) => categories.find((c) => c.key === key)?.label || key;
  const list = (items || []).filter((item) => !filter || item.category === filter);

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="mb-2 inline-flex items-center gap-1.5 font-heading text-sm font-extrabold">
          <Plus className="h-4 w-4 text-primary" /> {form.id ? "تعديل رد سريع" : "إضافة رد سريع"}
        </p>
        <div className="grid gap-2 sm:grid-cols-[180px_1fr]">
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-bold"
          >
            {categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
          <textarea
            value={form.text}
            onChange={(e) => setForm({ ...form, text: e.target.value })}
            rows={2}
            placeholder="نص الرد الجاهز…"
            className="resize-y rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-primary"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            onClick={() => save()}
            disabled={busy === "save" || !form.text.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60"
          >
            {busy === "save" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
            {form.id ? "حفظ التعديل" : "إضافة"}
          </button>
          {form.id && (
            <button onClick={() => setForm(EMPTY)} className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-bold">
              <X className="h-3.5 w-3.5" /> إلغاء
            </button>
          )}
        </div>
        {error && <p className="mt-2 rounded-lg border border-destructive/40 bg-destructive/10 px-2.5 py-1.5 text-[10px] font-bold text-destructive">{error}</p>}
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => setFilter("")}
          className={cn("rounded-full border px-3 py-1 text-[10px] font-bold", !filter ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground")}
        >
          الكل
        </button>
        {categories.map((c) => (
          <button
            key={c.key}
            onClick={() => setFilter(c.key)}
            className={cn("rounded-full border px-3 py-1 text-[10px] font-bold", filter === c.key ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground")}
          >
            {c.label}
          </button>
        ))}
      </div>

      {!items ? (
        <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : list.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs text-muted-foreground">مفيش ردود في التصنيف ده — ضيف واحد من الفورم فوق</p>
      ) : (
        <div className="space-y-1.5">
          {list.map((item) => (
            <div key={item.id} className={cn("flex items-start gap-2 rounded-xl border border-border bg-card/50 p-2.5", item.status === "hidden" && "opacity-60")}>
              <span className="mt-0.5 shrink-0 rounded-full bg-muted px-2 py-0.5 text-[9px] font-bold text-muted-foreground">{label(item.category)}</span>
              <p className="flex-1 text-[11px] leading-6">{item.text}</p>
              <button onClick={() => setForm({ id: item.id, category: item.category, text: item.text, status: item.status })} className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground hover:text-primary" aria-label="تعديل">
                <Pencil className="h-3 w-3" />
              </button>
              <button onClick={() => toggle(item)} disabled={busy === "save"} className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground hover:text-amber-400" aria-label="إخفاء / إظهار">
                {item.status === "active" ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
              </button>
              <button onClick={() => remove(item)} disabled={busy === item.id} className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground hover:text-destructive" aria-label="حذف">
                {busy === item.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}