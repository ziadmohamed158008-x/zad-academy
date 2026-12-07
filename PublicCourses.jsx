import { motion } from "framer-motion";
import { GraduationCap, BookOpen, ShoppingCart, Loader2, Eye } from "lucide-react";
import { Image } from "@/components/ui/image";
import { money } from "@/lib/format";

export default function PublicCourses({ courses, loading, onBuy }) {
  return (
    <section id="courses" className="relative border-y border-border/60 bg-card/30">
      <div className="mx-auto max-w-7xl px-4 py-14 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-[11px] font-bold tracking-widest text-primary">الكورسات المتاحة</p>
            <h2 className="text-2xl font-extrabold md:text-4xl">اختار كورسك وشوف المنهج</h2>
            <p className="mt-2 text-xs text-muted-foreground md:text-sm">الكورسات معروضة للاستعراض — الشراء متاح بعد تسجيل الدخول بحساب الطالب.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-[10px] font-bold text-primary">
            <Eye className="h-3.5 w-3.5" /> عرض فقط للزوار
          </span>
        </div>

        {loading ? (
          <div className="grid place-items-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : !courses?.length ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-background/40 px-5 py-12 text-center">
            <BookOpen className="mx-auto mb-2 h-7 w-7 text-muted-foreground" />
            <p className="font-heading text-sm font-bold">الكورسات هتنزل قريبًا</p>
            <p className="mt-1 text-[11px] text-muted-foreground">أول ما يتم نشر كورس جديد هيظهر هنا.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, i) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.05 }}
                className="card-hover flex flex-col overflow-hidden rounded-2xl border border-border bg-background/60"
              >
                <div className="relative aspect-video bg-muted">
                  {course.cover_url ? (
                    <Image src={course.cover_url} alt={course.title} className="h-full w-full" fittingType="fill" />
                  ) : (
                    <div className="aurora grid h-full place-items-center">
                      <BookOpen className="h-8 w-8 text-primary/70" />
                    </div>
                  )}
                  <span className="absolute end-2 top-2 inline-flex items-center gap-1 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-bold text-primary backdrop-blur">
                    <GraduationCap className="h-3 w-3" /> {course.grade}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="font-heading text-sm font-bold md:text-base">{course.title}</p>
                  {course.description && <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">{course.description}</p>}
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="font-bold text-accent">{Number(course.price_piastres) > 0 ? money(course.price_piastres) : "مجاني"}</span>
                    <span className="text-muted-foreground">{course.lessons} درس</span>
                  </div>
                  <button
                    onClick={() => onBuy(course)}
                    className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5 text-[11px] font-bold text-primary-foreground transition hover:brightness-110"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" /> شراء
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}