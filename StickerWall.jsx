import { motion } from "framer-motion";
import Sticker from "@/components/Sticker";
import { ROW_ONE, ROW_TWO } from "@/lib/stickers";

function Row({ items, reverse, size }) {
  const list = [...items, ...items];
  return (
    <div className="relative overflow-hidden">
      <div
        className="flex w-max animate-marquee items-center gap-4 sm:gap-7"
        style={reverse ? { animationDirection: "reverse" } : undefined}
      >
        {list.map((s, i) => (
          <Sticker key={`${s.src}-${i}`} src={s.src} size={size} rotate={s.r} float={false} />
        ))}
      </div>
    </div>
  );
}

export default function StickerWall() {
  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-card/50 via-background to-card/30 py-10 md:py-12">
      <div className="aurora absolute inset-0 opacity-60" />
      <div className="relative mx-auto max-w-7xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="mb-6 flex flex-wrap items-end justify-between gap-3"
        >
          <div>
            <p className="text-[11px] font-bold tracking-widest text-primary">استيكرات ZAD</p>
            <h2 className="mt-1 font-heading text-xl font-extrabold md:text-2xl">طاقة إيجابية في كل صفحة</h2>
          </div>
          <p className="text-xs text-muted-foreground">همسة تحفيز قبل كل درس 💛</p>
        </motion.div>

        <div className="space-y-1 sm:space-y-2">
          <Row items={ROW_ONE} size="h-16 w-16 sm:h-20 sm:w-20" />
          <Row items={ROW_TWO} reverse size="h-14 w-14 sm:h-16 sm:w-16" />
        </div>
      </div>
    </section>
  );
}