import { useEffect, useMemo, useState } from "react";
import { Loader2, Plus, Search, RefreshCw, Trash2, Pencil, Eye, EyeOff, Images, Star, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import GalleryForm from "@/components/admin/gallery/GalleryForm";
import GalleryBulkUpload from "@/components/admin/gallery/GalleryBulkUpload";
import { Image } from "@/components/ui/image";
import { api } from "@/lib/session";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "all", label: "الكل" },
  { key: "published", label: "منشورة" },
  { key: "draft", label: "مسودة" },
];

const AUDIENCE_LABELS = { visitor: "زائر", student: "طالب", parent: "ولي أمر" };

export default function AdminGallery() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [form, setForm] = useState(null);
  const [bulk, setBulk] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (term = "") => {
    setLoading(true);
    setError("");
    try {
      setData(await api("zadStaff", "gallery.list", { search: term }));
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

  const photos = data?.photos || [];
  const shown = useMemo(() => {
    if (tab === "published") return photos.filter((p) => p.status === "published");
    if (tab === "draft") return photos.filter((p) => p.status !== "published");
    return photos;
  }, [photos, tab]);

  const save = async (photo) => {
    await api("zadStaff", "gallery.save", { photo });
    toast.success(photo.id ? "اتعدلت الصورة" : "اتضافت الصورة للمعرض");
    await load(search.trim());
  };

  // رفع صور كتير مرة واحدة — كلهم بينزلوا في نفس الألبوم
  const saveBulk = async (photos) => {
    await api("zadStaff", "gallery.bulk", { photos });
    await load(search.trim());
  };

  const toggle = async (photo) => {
    try {
      await api("zadStaff", "gallery.toggle", { id: photo.id, status: photo.status === "published" ? "draft" : "published" });
      await load(search.trim());
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (photo) => {
    if (!window.confirm("متأكد إنك عايز تحذف الصورة من المعرض؟")) return;
    try {
      await api("zadStaff", "gallery.delete", { id: photo.id });
      toast.success("اتحذفت الصورة");
      await load(search.trim());
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="معرض الصور"
        description="ارفع صور المنصة (زي صور أوائل الشامل) واختار مين يشوفها."
        action={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => load(search.trim())}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> تحديث
            </button>
            <button
              type="button"
              onClick={() => setBulk(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3.5 py-2 text-xs font-extrabold text-primary"
            >
              <UploadCloud className="h-4 w-4" /> رفع صور كتير
            </button>
            <button
              type="button"
              onClick={() => setForm({})}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-extrabold text-primary-foreground"
            >
              <Plus className="h-4 w-4" /> صورة واحدة
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {[
          { key: "all", label: "كل الصور", icon: Images, tone: "text-primary" },
          { key: "published", label: "منشورة", icon: Eye, tone: "text-emerald-400" },
          { key: "draft", label: "مسودة", icon: EyeOff, tone: "text-muted-foreground" },
          { key: "featured", label: "في السلايدر", icon: Star, tone: "text-amber-400" },
        ].map((tile) => (
          <div key={tile.key} className="rounded-2xl border border-border bg-card/60 p-3.5">
            <tile.icon className={`h-4 w-4 ${tile.tone}`} />
            <p className="mt-2 font-heading text-xl font-extrabold tabular-nums">{data?.counts?.[tile.key] ?? 0}</p>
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
            placeholder="دوّر باسم الصورة أو الألبوم"
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-3 pr-9 text-sm"
          />
        </div>
        <div className="flex overflow-hidden rounded-xl border border-border">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "px-3.5 py-2.5 text-xs font-extrabold",
                tab === item.key ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-bold text-destructive">{error}</p>}

      {loading && !data ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : shown.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="مفيش صور هنا لسه"
            description="اضغط «رفع صور كتير» وارفع الألبوم كله مرة واحدة — مفيش حد لعدد الصور."
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((photo) => (
            <div key={photo.id} className="overflow-hidden rounded-2xl border border-border bg-card/60">
              <div className="relative aspect-video w-full">
                <Image src={photo.image_url} alt={photo.title || "صورة"} className="h-full w-full" fittingType="fill" />
                <span
                  className={cn(
                    "absolute right-2 top-2 rounded-full px-2 py-0.5 text-[9px] font-extrabold",
                    photo.status === "published" ? "bg-emerald-500 text-white" : "bg-slate-700 text-white",
                  )}
                >
                  {photo.status === "published" ? "منشورة" : "مسودة"}
                </span>
                {photo.featured && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-extrabold text-slate-900">
                    <Star className="h-2.5 w-2.5" /> سلايدر
                  </span>
                )}
              </div>
              <div className="p-3">
                <p className="line-clamp-1 font-heading text-sm font-extrabold">{photo.title || "بدون عنوان"}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  {photo.album || "بدون ألبوم"} • {photo.audience.map((a) => AUDIENCE_LABELS[a] || a).join("، ")}
                </p>
                <div className="mt-2 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setForm(photo)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-border py-1.5 text-[10px] font-bold"
                  >
                    <Pencil className="h-3 w-3" /> تعديل
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(photo)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-primary/40 bg-primary/10 py-1.5 text-[10px] font-bold text-primary"
                  >
                    {photo.status === "published" ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {photo.status === "published" ? "إخفاء" : "نشر"}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(photo)}
                    className="inline-flex items-center justify-center rounded-lg border border-destructive/40 px-2 py-1.5 text-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {form && (
        <GalleryForm
          photo={form.id ? form : null}
          albums={data?.albums || []}
          onClose={() => setForm(null)}
          onSave={save}
        />
      )}

      {bulk && (
        <GalleryBulkUpload
          albums={data?.albums || []}
          onClose={() => setBulk(false)}
          onSave={saveBulk}
        />
      )}
    </div>
  );
}