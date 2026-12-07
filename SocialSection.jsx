import { motion } from "framer-motion";
import { ArrowUpLeft } from "lucide-react";
import { platformMeta } from "@/lib/socialLinks";

// صفحاتنا على السوشيال ميديا — بتظهر في الصفحة الرئيسية بالروابط اللي الأدمن ضافها
export default function SocialSection({ links }) {
  if (!links || links.length === 0) return null;

  return (
    <section id="social" className="mx-auto max-w-7xl px-4 pb-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <p className="mb-2.5 text-[11px] font-bold tracking-widest text-primary">تابعنا أول بأول</p>
        <h2 className="text-2xl font-extrabold md:text-4xl">صفحاتنا على السوشيال ميديا</h2>
        <p className="mx-auto mt-3 max-w-lg text-xs text-muted-foreground md:text-sm">
          كل جديد في ZAD ACADEMY — حصص، امتحانات، ومراجعات — بتنزل على صفحاتنا أول بأول.
        </p>
      </motion.div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((link, index) => {
          const meta = platformMeta(link.platform);
          const Icon = meta.icon;
          return (
            <motion.a
              key={link.id || `${link.platform}-${index}`}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              whileHover={{ y: -4 }}
              className="card-hover group flex items-center gap-3 rounded-2xl border border-border bg-card/50 p-4"
            >
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-background/70 ${meta.tone}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-heading text-sm font-extrabold">{link.label || meta.label}</span>
                <span className="mt-0.5 block truncate text-[11px] text-muted-foreground" dir="ltr">{link.url}</span>
              </span>
              <ArrowUpLeft className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:text-primary" />
            </motion.a>
          );
        })}
      </div>
    </section>
  );
}