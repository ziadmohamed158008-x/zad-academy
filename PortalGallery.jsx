import { useEffect, useMemo, useState } from "react";
import { Loader2, Images, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { getSession } from "@/lib/session";
import PageHeader from "@/components/PageHeader";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import GalleryLightbox from "@/components/gallery/GalleryLightbox";
import ToneRibbon from "@/components/ToneRibbon";
import { cn } from "@/lib/utils";

/** معرض صور المنصة للطالب وولي الأمر — حسب ما الأدمن سمح به */
export default function PortalGallery() {
  const role = getSession()?.role;
  const [data, setData] = useState(null);
  const [album, setAlbum] = useState("");
  const [open, setOpen] = useState(-1);
  const [error, setError] = useState("");

  const load = () => {
    setError("");
    base44.functions
      .invoke("zadAuth", { action: "gallery.public", token: getSession()?.token || "" })
      .then((res) => setData(res?.data?.data || { photos: [], albums: [] }))
      .catch((err) => setError(err.message));
  };

  useEffect(load, []);

  const photos = data?.photos || [];
  const albums = data?.albums || [];
  const shown = useMemo(() => (album ? photos.filter((p) => p.album === album) : photos), [photos, album]);

  return (
    <div>
      <PageHeader
        title="معرض صور المنصة"
        description={role === "parent" ? "صور أوائل الشامل وأنشطة المنصة" : "صور أوائل الشامل وحصص السنتر وأنشطتنا"}
        action={
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold"
          >
            <RefreshCw className="h-3.5 w-3.5" /> تحديث
          </button>
        }
      />

      <div className="mb-4 grid gap-2 sm:grid-cols-2">
        <ToneRibbon tone={data?.tone} kind="tip" />
        <ToneRibbon tone={data?.tone} kind="notification" />
      </div>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-bold text-destructive">{error}</p>}

      {!data ? (
        <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : photos.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card/60 px-5 py-16 text-center">
          <Images className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-heading text-base font-extrabold">المعرض لسه فاضي</p>
          <p className="mt-1 text-[11px] text-muted-foreground">الصور هتظهر هنا أول ما الإدارة تنشرها.</p>
        </div>
      ) : (
        <>
          {albums.length > 1 && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setAlbum("")}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[11px] font-bold transition",
                  album === "" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/40",
                )}
              >
                الكل ({photos.length})
              </button>
              {albums.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setAlbum(name)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-[11px] font-bold transition",
                    album === name ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/40",
                  )}
                >
                  {name} ({photos.filter((p) => p.album === name).length})
                </button>
              ))}
            </div>
          )}
          <GalleryGrid photos={shown} onOpen={setOpen} />
          <GalleryLightbox photos={shown} index={open} onClose={() => setOpen(-1)} onChange={setOpen} />
        </>
      )}
    </div>
  );
}