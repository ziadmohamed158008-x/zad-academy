import { useEffect, useMemo, useState } from "react";
import { Loader2, NotebookPen, Plus, Pin, PinOff, Pencil, Trash2, Search, Save, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";

const COLORS = [
  { value: "blue", dot: "bg-primary", card: "border-primary/40 bg-primary/5", icon: "text-primary", bar: "bg-primary" },
  { value: "green", dot: "bg-emerald-400", card: "border-emerald-500/40 bg-emerald-500/5", icon: "text-emerald-400", bar: "bg-emerald-400" },
  { value: "amber", dot: "bg-amber-400", card: "border-amber-500/40 bg-amber-500/5", icon: "text-amber-400", bar: "bg-amber-400" },
  { value: "violet", dot: "bg-violet-400", card: "border-violet-500/40 bg-violet-500/5", icon: "text-violet-400", bar: "bg-violet-400" },
  { value: "rose", dot: "bg-rose-400", card: "border-rose-500/40 bg-rose-500/5", icon: "text-rose-400", bar: "bg-rose-400" },
];

const blank = { title: "", body: "", color: "blue", pinned: false };

export default function PortalNotes() {
  const [notes, setNotes] = useState(null);
  const [draft, setDraft] = useState(null);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    api("zadPortal", "notes")
      .then((res) => setNotes(res.items))
      .catch((err) => setError(err.message));

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const list = notes || [];
    const term = search.trim().toLowerCase();
    const matched = term
      ? list.filter((n) => `${n.title} ${n.body} ${n.tags}`.toLowerCase().includes(term))
      : list;
    return [...matched].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  }, [notes, search]);

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await api("zadPortal", "note_save", draft);
      setDraft(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (note) => {
    if (!window.confirm("حذف المذكرة؟")) return;
    try {
      await api("zadPortal", "note_delete", { id: note.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const togglePin = async (note) => {
    try {
      await api("zadPortal", "note_save", { ...note, pinned: !note.pinned });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="مذكرتي"
        description="اكتب مذكراتك وملاحظاتك الدراسية — بتتحفظ وترجع لها في أي وقت"
        action={
          <button onClick={() => setDraft({ ...blank })} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> مذكرة جديدة
          </button>
        }
      />

      <div className="mb-4 flex items-center gap-2 rounded-xl border border-border bg-card/60 px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث في مذكراتك…"
          className="flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
        />
      </div>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      {!notes ? (
        <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState title="مذكرتك فاضية" description="اكتب أول مذكرة — كلمات جديدة، قاعدة جرامر، أو ملاحظة من الحصة." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((note) => {
            const tone = COLORS.find((c) => c.value === note.color) || COLORS[0];
            return (
              <div key={note.id} className={`flex flex-col rounded-2xl border p-4 ${tone.card}`}>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 font-heading text-sm font-bold">
                    <NotebookPen className={`h-4 w-4 ${tone.icon}`} />
                    {note.title || "بدون عنوان"}
                  </p>
                  <div className="flex gap-1">
                    <button onClick={() => togglePin(note)} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-muted-foreground" title={note.pinned ? "فك التثبيت" : "تثبيت"}>
                      {note.pinned ? <Pin className="h-3 w-3 text-accent" /> : <PinOff className="h-3 w-3" />}
                    </button>
                    <button onClick={() => setDraft({ ...note })} className="grid h-7 w-7 place-items-center rounded-lg border border-border text-muted-foreground"><Pencil className="h-3 w-3" /></button>
                    <button onClick={() => remove(note)} className="grid h-7 w-7 place-items-center rounded-lg border border-rose-500/40 text-rose-400"><Trash2 className="h-3 w-3" /></button>
                  </div>
                </div>
                <p className="flex-1 whitespace-pre-wrap text-[11px] leading-relaxed text-foreground/85">{note.body}</p>
                <p className="mt-2 text-[10px] text-muted-foreground">{fmtDateTime(note.updated_date || note.created_date)}</p>
              </div>
            );
          })}
        </div>
      )}

      {draft && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 md:items-center">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setDraft(null)} />
          <div className="relative my-6 w-full max-w-lg rounded-2xl border border-border bg-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-heading text-lg font-bold">{draft.id ? "تعديل مذكرة" : "مذكرة جديدة"}</p>
              <button onClick={() => setDraft(null)} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground"><X className="h-4 w-4" /></button>
            </div>
            <input
              value={draft.title || ""}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="عنوان المذكرة"
              className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
            />
            <textarea
              value={draft.body || ""}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              rows={9}
              placeholder="اكتب هنا…"
              className="mt-2 w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-xs leading-relaxed"
            />
            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {COLORS.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setDraft({ ...draft, color: c.value })}
                    className={`h-6 w-6 rounded-full ${c.dot} ${draft.color === c.value ? "ring-2 ring-foreground ring-offset-2 ring-offset-card" : ""}`}
                    aria-label={c.value}
                  />
                ))}
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
                <input type="checkbox" checked={!!draft.pinned} onChange={(e) => setDraft({ ...draft, pinned: e.target.checked })} /> تثبيت
              </label>
            </div>
            <button
              onClick={save}
              disabled={busy || !String(draft.body || "").trim()}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ المذكرة
            </button>
          </div>
        </div>
      )}
    </div>
  );
}