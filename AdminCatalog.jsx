import { useEffect, useState } from "react";
import { Film, Loader2, Pencil, Plus, Trash2, Eye, EyeOff } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import CatalogEditor from "@/components/admin/CatalogEditor";
import { Image } from "@/components/ui/image";
import { CATEGORY_LABELS } from "@/components/catalog/CatalogCard";
import { api } from "@/lib/session";
import { fmtDate } from "@/lib/format";

export default function AdminCatalog() {
  const [items, setItems] = useState([]);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () =>
    api("zadStaff", "vcatalog.list")
      .then((res) => setItems(res.items || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    api("zadStaff", "settings.get")
      .then((res) => setGrades(res.settings?.grades || []))
      .catch(() => {});
  }, []);

  const save = async (form) => {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await api("zadStaff", "vcatalog.save", form);
      setEditing(null);
      setMessage(form.id ? "تم تحديث العنصر" : "تم نشر العنصر في الكتالوج");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`تحذف «${item.title}» من الكتالوج؟`)) return;
    setError("");
    try {
      await api("zadStaff", "vcatalog.delete", { id: item.id });
      setMessage("تم حذف العنصر");
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggle = async (item) => {
    setError("");
    try {
      await api("zadStaff", "vcatalog.save", { ...item, status: item.status === "published" ? "draft" : "published" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="كتالوج المنصة"
        description="انشر فيديوهات وعنوان ونص توضيحي — الطلاب هيشوفوها في «كتالوج المنصة» في بوابة الطالب"
        action={
          <button
            onClick={() => setEditing({})}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> فيديو/عنصر جديد
          </button>
        }
      />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}
      {message && <p className="mb-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">{message}</p>}

      {loading ? (
        <p className="grid place-items-center py-16 text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin" /></p>
      ) : items.length === 0 ? (
        <EmptyState
          title="الكتالوج فاضي"
          description="ابدأ بإضافة فيديو تعريف بالمنصة — وتحته نص يشرح للطالب إيه اللي هيستفيده."
          action={
            <button onClick={() => setEditing({})} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
              <Plus className="h-4 w-4" /> إضافة أول عنصر
            </button>
          }
        />
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/60 p-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="grid h-11 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
                  {item.cover_url ? <Image src={item.cover_url} alt="" className="h-full w-full object-cover" /> : <Film className="h-4 w-4" />}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-bold">{item.title}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {CATEGORY_LABELS[item.category] || "أخرى"}
                    {item.grade ? ` • ${item.grade}` : ""}
                    {item.video_url ? " • فيديو" : " • نص فقط"}
                    {item.pinned ? " • مثبّت" : ""}
                    {` • ${fmtDate(item.created_date)}`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.status === "published" ? "bg-emerald-500/15 text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                  {item.status === "published" ? "منشور" : "مسودة"}
                </span>
                <button onClick={() => toggle(item)} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground hover:text-primary">
                  {item.status === "published" ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
                <button onClick={() => setEditing(item)} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground hover:text-primary">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => remove(item)} className="grid h-8 w-8 place-items-center rounded-lg border border-rose-500/40 text-rose-400">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <CatalogEditor
          key={editing.id || "new"}
          open
          item={editing.id ? editing : null}
          grades={grades}
          saving={saving}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}