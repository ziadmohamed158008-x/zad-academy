import { useEffect, useState } from "react";
import { BookOpen, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import LibraryEditor from "@/components/admin/LibraryEditor";
import { api } from "@/lib/session";

const STATUS_TONE = {
  published: "bg-emerald-500/15 text-emerald-400",
  draft: "bg-muted text-muted-foreground",
};

export default function AdminLibrary() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("");
  const [editing, setEditing] = useState(null);

  const load = () =>
    api("zadStaff", "library.list")
      .then((res) => setData(res))
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const remove = async (item) => {
    if (!window.confirm(`حذف «${item.title}» من المكتبة؟`)) return;
    try {
      await api("zadStaff", "library.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!data && !error) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const categories = data?.categories || [];
  const items = (data?.items || []).filter((i) => !category || i.category === category);
  const label = (value) => categories.find((c) => c.value === value)?.label || value;

  return (
    <div className="space-y-4">
      <PageHeader
        title="ZAD DIGITAL LIBRARY"
        description="كتب وملخصات ومراجعات وبنك أسئلة وملفات المدرس — تصنيف حسب المرحلة والترم والوحدة"
        action={
          <button onClick={() => setEditing({})} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> ملف جديد
          </button>
        }
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setCategory("")} className={`rounded-xl border px-3 py-2 text-[11px] font-bold ${!category ? "border-primary bg-primary/10 text-primary" : "border-border"}`}>الكل</button>
        {categories.map((c) => (
          <button key={c.value} onClick={() => setCategory(c.value)} className={`rounded-xl border px-3 py-2 text-[11px] font-bold ${category === c.value ? "border-primary bg-primary/10 text-primary" : "border-border"}`}>{c.label}</button>
        ))}
      </div>

      {editing && (
        <div className="rounded-2xl border border-primary/30 bg-card/70 p-5">
          <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><BookOpen className="h-4 w-4 text-primary" /> {editing.id ? "تعديل الملف" : "ملف جديد"}</p>
          <LibraryEditor
            key={editing.id || "new"}
            item={editing.id ? editing : null}
            categories={categories}
            terms={data?.terms || []}
            onCancel={() => setEditing(null)}
            onDone={() => { setEditing(null); load(); }}
          />
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState title="المكتبة فاضية" description="ارفع أول ملف تعليمي ليظهر للطلاب في مكتبة ZAD الرقمية." />
      ) : (
        <div className="grid gap-2 md:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-border bg-card/60 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{item.title}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {label(item.category)} • {item.grade || "كل المراحل"} • {item.unit || "بدون وحدة"} {item.pages ? `• ${item.pages} صفحة` : ""}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${STATUS_TONE[item.status] || STATUS_TONE.draft}`}>
                  {item.status === "published" ? "منشور" : "مسودة"}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-3 text-[11px] font-bold">
                {item.file_url && <a href={item.file_url} target="_blank" rel="noreferrer" className="text-primary">فتح الملف</a>}
                {!item.file_url && item.external_url && <a href={item.external_url} target="_blank" rel="noreferrer" className="text-primary">فتح الرابط</a>}
                <button onClick={() => setEditing(item)} className="mr-auto inline-flex items-center gap-1 text-muted-foreground"><Pencil className="h-3.5 w-3.5" /> تعديل</button>
                <button onClick={() => remove(item)} className="inline-flex items-center gap-1 text-destructive"><Trash2 className="h-3.5 w-3.5" /> حذف</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}