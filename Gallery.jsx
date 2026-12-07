import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Images, Loader2, LogIn, UserPlus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Brand from "@/components/Brand";
import ThemeToggle from "@/components/ThemeToggle";
import GallerySlider from "@/components/gallery/GallerySlider";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import GalleryLightbox from "@/components/gallery/GalleryLightbox";
import ToneRibbon from "@/components/ToneRibbon";
import { cn } from "@/lib/utils";

/**
 * معرض صور المنصة للزائر — الصور اللي الأدمن ناشرها ومسموح للزوار يشوفوها.
 */
export default function Gallery() {
  const [data, setData] = useState(null);
  const [album, setAlbum] = useState("");
  const [open, setOpen] = useState(-1);

  useEffect(() => {
    base44.functions
      .invoke("zadAuth", { action: "gallery.public" })
      .then((res) => setData(res?.data?.data || { photos: [], albums: [] }))
      .catch(() => setData({ photos: [], albums: [] }));
  }, []);

  const photos = data?.photos || [];
  const albums = data?.albums || [];
  const shown = useMemo(() => (album ? photos.filter((p) => p.album === album) : photos), [photos, album]);
  const featured = photos.filter((p) => p.featured);

  return (
    <div dir="rtl" className="relative min-h-screen overflow-hidden bg-background">
      <div className="aurora pointer-events-none absolute inset-0" />
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />

      <header className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5">
        <Link to="/"><Brand size="sm" /></Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-2 text-[11px] font-bold text-primary transition hover:bg-primary/20"
          >
            <UserPlus className="h-3.5 w-3.5" /> طالب جديد
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition hover:brightness-110"
          >
            <LogIn className="h-3.5 w-3.5" /> دخول
          </Link>
        </div>
      </header>

      <div className="relative mx-auto max-w-7xl px-4 pb-16">
        <Link to="/" className="mb-5 inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4 rotate-180" /> العودة للرئيسية
        </Link>

        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/25">
            <Images className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-heading text-2xl font-extrabold md:text-3xl">معرض صور ZAD ACADEMY</h1>
            <p className="text-[11px] text-muted-foreground">أوائل الشامل، حصص السنتر، وأنشطة المنصة</p>
          </div>
        </div>

        <div className="mb-5 grid gap-2 sm:grid-cols-2">
          <ToneRibbon tone={data?.tone} kind="tip" />
          <ToneRibbon tone={data?.tone} kind="alert" />
        </div>

        {!data ? (
          <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : photos.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card/60 px-5 py-16 text-center">
            <Images className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-3 font-heading text-base font-extrabold">المعرض لسه فاضي</p>
            <p className="mt-1 text-[11px] text-muted-foreground">الصور الجديدة هتظهر هنا أول ما الإدارة تنشرها.</p>
          </div>
        ) : (
          <>
            {featured.length > 0 && (
              <div className="mb-7">
                <GallerySlider photos={featured} to="/gallery" moreLabel="لقطات أكتر" />
              </div>
            )}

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
    </div>
  );
}