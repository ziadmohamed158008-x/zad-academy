import { useRef, useState } from "react";
import { Loader2, UploadCloud, X, Check, AlertTriangle } from "lucide-react";
import { uploadPublicImage } from "@/lib/upload";
import notify from "@/lib/toast";
import { cn } from "@/lib/utils";

const AUDIENCES = [
  { key: "visitor", label: "الزائر" },
  { key: "student", label: "الطالب" },
  { key: "parent", label: "ولي الأمر" },
];

/** رفع صور كتير مرة واحدة لنفس الألبوم — مفيش حد أقصى لعدد الصور في الألبوم */
export default function GalleryBulkUpload({ albums = [], onClose, onSave }) {
  const [album, setAlbum] = useState("أوائل الشامل");
  const [audience, setAudience] = useState(["visitor", "student", "parent"]);
  const [status, setStatus] = useState("published");
  const [featured, setFeatured] = useState(false);
  const [prefix, setPrefix] = useState("");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const inputRef = useRef(null);

  const addFiles = (list) => {
    const picked = Array.from(list || []).filter((file) => String(file.type || "").startsWith("image/"));
    if (!picked.length) {
      notify.warning("اختار صور بس", "الملفات اللي مش صور مش هتترفع");
      return;
    }
    setFiles((prev) => [
      ...prev,
      ...picked.map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        preview: URL.createObjectURL(file),
        url: "",
        state: "wait",
      })),
    ]);
  };

  const toggleAudience = (key) => {
    setAudience((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));
  };

  const remove = (id) => setFiles((prev) => prev.filter((item) => item.id !== id));

  const submit = async () => {
    if (!files.length) {
      notify.error("اختار الصور الأول");
      return;
    }
    if (!audience.length) {
      notify.error("اختار مين يشوف الصور");
      return;
    }
    setBusy(true);
    setDone(0);
    const photos = [];
    try {
      for (let index = 0; index < files.length; index += 1) {
        const item = files[index];
        setFiles((prev) => prev.map((f) => (f.id === item.id ? { ...f, state: "up" } : f)));
        try {
          const url = item.url || (await uploadPublicImage(item.file));
          setFiles((prev) => prev.map((f) => (f.id === item.id ? { ...f, url, state: "ok" } : f)));
          photos.push({
            image_url: url,
            title: prefix.trim() ? `${prefix.trim()} ${index + 1}` : "",
            album: album.trim(),
            audience,
            status,
            featured,
            order: index,
          });
        } catch {
          setFiles((prev) => prev.map((f) => (f.id === item.id ? { ...f, state: "fail" } : f)));
        }
        setDone(index + 1);
      }
      if (!photos.length) throw new Error("مفيش صورة اترفعت");
      await onSave(photos);
      notify.success("تمام! الصور بقت في المعرض", `${photos.length} صورة نزلت في ألبوم «${album.trim() || "بدون ألبوم"}»`);
      onClose?.();
    } catch (err) {
      notify.error("الرفع وقف", err.message);
    } finally {
      setBusy(false);
    }
  };

  const ready = files.filter((item) => item.state === "ok").length;

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-background/85 p-3 backdrop-blur">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-4 md:p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-extrabold">رفع صور كتير مرة واحدة</h2>
            <p className="text-[11px] text-muted-foreground">اختار كل الصور اللي عايزها — تنزل كلها في نفس الألبوم</p>
          </div>
          <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg border border-border">
            <X className="h-4 w-4" />
          </button>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-3 flex w-full flex-col items-center gap-1 rounded-2xl border border-dashed border-primary/40 bg-primary/5 px-4 py-6 text-primary transition hover:bg-primary/10"
        >
          <UploadCloud className="h-7 w-7 animate-float" />
          <span className="text-sm font-extrabold">اضغط واختار الصور</span>
          <span className="text-[10px] font-bold text-muted-foreground">ممكن تختار ١٠، ٥٠، ١٠٠… كلهم مرة واحدة</span>
        </button>

        {files.length > 0 && (
          <div className="mt-3">
            <div className="mb-2 flex items-center justify-between text-[11px] font-bold">
              <span>{files.length} صورة مختارة • {ready} اترفعت</span>
              <button type="button" onClick={() => setFiles([])} className="text-destructive">امسح الكل</button>
            </div>
            <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
              {files.map((item, index) => (
                <div
                  key={item.id}
                  className="play-question-in relative aspect-square overflow-hidden rounded-xl border border-border bg-background/60"
                  style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
                >
                  <img src={item.url || item.preview} alt="" className="h-full w-full object-cover" />
                  {item.state === "up" && (
                    <div className="absolute inset-0 grid place-items-center bg-background/70">
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    </div>
                  )}
                  {item.state === "ok" && (
                    <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                  {item.state === "fail" && (
                    <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-destructive text-white">
                      <AlertTriangle className="h-3 w-3" />
                    </span>
                  )}
                  {!busy && (
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="absolute left-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-black/60 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold">الألبوم</span>
            <input
              value={album}
              onChange={(event) => setAlbum(event.target.value)}
              list="gallery-bulk-albums"
              className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
            />
            <datalist id="gallery-bulk-albums">
              {albums.map((name) => <option key={name} value={name} />)}
            </datalist>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold">اسم الصور (اختياري)</span>
            <input
              value={prefix}
              onChange={(event) => setPrefix(event.target.value)}
              placeholder="مثال: أوائل الشامل 2026"
              className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
            />
          </label>
        </div>

        <div className="mt-3">
          <span className="mb-1.5 block text-[11px] font-bold">مين يشوف الصور؟</span>
          <div className="flex flex-wrap gap-1.5">
            {AUDIENCES.map((item) => {
              const on = audience.includes(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleAudience(item.key)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-[11px] font-bold transition",
                    on ? "border-primary bg-primary/15 text-primary" : "border-border bg-background/60 text-muted-foreground",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <label className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-xs font-bold">
            <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} className="h-4 w-4 accent-primary" />
            تظهر في سلايدر الرئيسية
          </label>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
          >
            <option value="published">منشورة على طول</option>
            <option value="draft">مسودة (مش ظاهرة)</option>
          </select>
        </div>

        {busy && (
          <div className="mt-3">
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${files.length ? (done / files.length) * 100 : 0}%` }} />
            </div>
            <p className="mt-1 text-center text-[11px] font-bold text-muted-foreground">بترفع… {done} من {files.length}</p>
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={submit}
            disabled={busy || !files.length}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-extrabold text-primary-foreground disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />} ارفع {files.length || ""} صورة
          </button>
          <button type="button" onClick={onClose} disabled={busy} className="rounded-xl border border-border px-4 py-3 text-sm font-bold">
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}