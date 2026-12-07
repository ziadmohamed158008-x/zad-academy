import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Images } from "lucide-react";
import GallerySlider from "@/components/gallery/GallerySlider";

export default function GallerySection({ photos = [] }) {
  if (!photos.length) return null;
  return (
    <section id="gallery" className="mx-auto max-w-7xl px-4 py-16 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className="mb-6 flex flex-wrap items-end justify-between gap-3"
      >
        <div>
          <p className="mb-2 flex items-center gap-2 text-[11px] font-bold tracking-widest text-primary">
            <Images className="h-3.5 w-3.5" /> لقطات من المنصة
          </p>
          <h2 className="text-2xl font-extrabold md:text-4xl">معرض صور ZAD ACADEMY</h2>
          <p className="mt-2 max-w-lg text-xs text-muted-foreground md:text-sm">
            صور أوائل الشامل، وحصص السنتر، وأنشطتنا — شوف اللحظات اللي بتصنع الفرق.
          </p>
        </div>
        <Link
          to="/gallery"
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-extrabold text-primary transition hover:bg-primary/20"
        >
          كل الصور <ArrowLeft className="h-3.5 w-3.5" />
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
      >
        <GallerySlider photos={photos} to="/gallery" />
      </motion.div>
    </section>
  );
}