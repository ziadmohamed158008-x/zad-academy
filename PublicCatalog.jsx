import { useState } from "react";
import { motion } from "framer-motion";
import { Film, Play, Loader2 } from "lucide-react";
import Modal from "@/components/Modal";
import CatalogPlayer from "@/components/catalog/CatalogPlayer";
import CatalogCard from "@/components/catalog/CatalogCard";

export default function PublicCatalog({ items, loading }) {
  const [active, setActive] = useState(null);

  return (
    <section id="catalog" className="mx-auto max-w-7xl px-4 py-14 md:py-20">
      <div className="max-w-2xl">
        <p className="mb-2 text-[11px] font-bold tracking-widest text-primary">كتالوج المنصة</p>
        <h2 className="text-2xl font-extrabold md:text-4xl">شوف المنصة من جوه</h2>
        <p className="mt-3 text-sm text-muted-foreground md:text-base">فيديوهات تعريفية وشرح لطريقة المذاكرة والحصص والامتحانات داخل ZAD ACADEMY.</p>
      </div>

      {loading ? (
        <div className="grid place-items-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : !items?.length ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card/30 px-5 py-12 text-center">
          <Film className="mx-auto mb-2 h-7 w-7 text-muted-foreground" />
          <p className="font-heading text-sm font-bold">الكتالوج فاضي حاليًا</p>
          <p className="mt-1 text-[11px] text-muted-foreground">قريبًا هتلاقي هنا فيديوهات التعريف بالمنصة والكورسات.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
            >
              <CatalogCard item={item} onOpen={setActive} />
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={!!active} onClose={() => setActive(null)} title={active?.title} description={active?.summary} wide>
        {active && (
          <div className="space-y-3">
            {active.video_url ? (
              <CatalogPlayer item={active} />
            ) : (
              <p className="rounded-xl border border-border bg-background/60 p-4 text-sm leading-relaxed text-muted-foreground">
                {active.summary || "لا يوجد محتوى مرئي لهذا العنصر."}
              </p>
            )}
            <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Play className="h-3.5 w-3.5 text-accent" /> للاستفادة الكاملة سجّل دخولك على المنصة.
            </p>
          </div>
        )}
      </Modal>
    </section>
  );
}