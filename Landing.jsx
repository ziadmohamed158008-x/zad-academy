import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Image } from "@/components/ui/image";
import InstallApp from "@/components/InstallApp";
import ThemeToggle from "@/components/ThemeToggle";
import WhatsAppFab from "@/components/WhatsAppFab";
import LiveChatFab from "@/components/support/LiveChatFab";
import PublicCourses from "@/components/landing/PublicCourses";
import PublicCatalog from "@/components/landing/PublicCatalog";
import QuickSlider from "@/components/landing/QuickSlider";
import StickerWall from "@/components/landing/StickerWall";
import GallerySection from "@/components/landing/GallerySection";
import SocialSection from "@/components/landing/SocialSection";
import { resolveDesign, designStyle } from "@/lib/homeDesigns";
import ToneNote from "@/components/ToneNote";
import Sticker from "@/components/Sticker";
import { STICKERS, HERO_STICKER } from "@/lib/stickers";
import { platformMeta } from "@/lib/socialLinks";
import { base44 } from "@/api/base44Client";
import notify from "@/lib/toast";
import {
  GraduationCap, BookOpen, Video, Wallet, QrCode, ShieldCheck,
  ArrowLeft, CheckCircle2, Users, Trophy, Clock, Languages, CalendarDays, UserPlus, LifeBuoy, Images,
} from "lucide-react";

const LOGO = "https://media.base44.com/images/public/6adda6e62e91393b5358edf9/291dc4380_file_00000000aab8821082b6ab462f8e9f7a1.png";
const TEACHER = "https://media.base44.com/images/public/6adda6e62e91393b5358edf9/955b57ad7_teacher-khaled.png";

const features = [
  { icon: Video, title: "محاضرات مصوّرة محمية", text: "مشاهدة آمنة بعلامة مائية تحمل كود الطالب، ومتابعة دقيقة لنسبة المشاهدة." },
  { icon: BookOpen, title: "كورسات ووحدات ودروس", text: "منهج مرتب من الكورس إلى الوحدة إلى الدرس، وشروط فتح لكل درس: الدرس السابق أو امتحان أو واجب." },
  { icon: Trophy, title: "امتحانات وواجبات", text: "امتحانات أونلاين بالتصحيح الفوري، وواجبات فيديو بمتابعة إكمال المشاهدة." },
  { icon: Wallet, title: "محفظة إلكترونية", text: "شحن بكود آمن، شراء الكورسات من الرصيد، وعرض كل الحركات بشفافية." },
  { icon: QrCode, title: "حضور السنتر بـ QR", text: "كاميرا الجهاز تقرأ كود الطالب لتسجيل الحضور ودفع الحصة نقدًا أو من المحفظة." },
  { icon: Users, title: "متابعة ولي الأمر", text: "ولي الأمر يرى تقدّم أبنائه ودرجاتهم وحضورهم، ويصله إشعار واتساب بالدرجة." },
];

const grades = [
  "الصف الأول الثانوي",
  "الصف الثاني الثانوي",
  "الصف الثالث الثانوي",
  "الصف الثاني الثانوي بكالوريا",
  "الصف الثالث الثانوي بكالوريا",
  "الصف الثالث الإعدادي",
];

const steps = [
  { n: "01", t: "استلم كود الطالب", d: "يتولّد كودك تلقائيًا بصيغة ZAD-00000 عند التسجيل في الأكاديمية." },
  { n: "02", t: "ادخل بمنصتك", d: "سجّل الدخول بالكود وكلمة المرور، وشاهد محاضراتك وواجباتك." },
  { n: "03", t: "تابع تقدّمك", d: "دائرة تقدّم أسبوعية، درجاتك، ورصيد محفظتك في مكان واحد." },
];

const tickerItems = [
  "شرح مبسّط", "امتحانات فورية", "حضور بالـ QR", "محفظة إلكترونية",
  "مكتبة ZAD", "كتالوج فيديو", "واجبات فيديو", "متابعة ولي الأمر",
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

export default function Landing() {
  const navigate = useNavigate();
  const [home, setHome] = useState(null);
  const [loading, setLoading] = useState(true);
  // الشكل اللي الأدمن اختاره من صفحة «شكل الصفحة الرئيسية»
  const design = resolveDesign(home?.design?.preset);

  useEffect(() => {
    base44.functions
      .invoke("zadAuth", { action: "public.home" })
      .then((res) => {
        if (res?.data?.ok) setHome(res.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const buyCourse = (course) => {
    notify.warning("لازم تسجل دخولك الأول", `كورس «${course.title}» متاح للطلاب المسجلين — سجّل دخولك واشتريه من محفظتك.`);
    setTimeout(() => navigate("/login"), 1300);
  };

  return (
    <div dir="rtl" style={designStyle(design)} className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
          <Link to="/" className="flex items-center gap-2.5">
            <motion.span whileHover={{ rotate: -6, scale: 1.06 }} className="inline-flex">
              <Image src={LOGO} alt="ZAD ACADEMY" className="h-10 w-10 rounded-xl ring-1 ring-white/10" fittingType="fit" />
            </motion.span>
            <div className="hidden sm:block">
              <p className="font-heading text-sm font-extrabold leading-tight">ZAD ACADEMY</p>
              <p className="text-[10px] text-muted-foreground">مستر خالد أبو العنين</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              to="/schedules"
              className="hidden items-center gap-1.5 rounded-full border border-border px-3 py-2 text-[11px] font-bold transition hover:border-primary/50 hover:text-primary sm:inline-flex sm:px-4 sm:text-xs"
            >
              <CalendarDays className="h-3.5 w-3.5" />
              مواعيدنا
            </Link>
            <Link
              to="/support"
              className="hidden items-center gap-1.5 rounded-full border border-border px-3 py-2 text-[11px] font-bold transition hover:border-primary/50 hover:text-primary sm:inline-flex sm:px-4 sm:text-xs"
            >
              <LifeBuoy className="h-3.5 w-3.5" />
              الدعم الفني
            </Link>
            <Link
              to="/gallery"
              className="hidden items-center gap-1.5 rounded-full border border-border px-3 py-2 text-[11px] font-bold transition hover:border-primary/50 hover:text-primary sm:inline-flex sm:px-4 sm:text-xs"
            >
              <Images className="h-3.5 w-3.5" />
              معرض الصور
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-2 text-[11px] font-bold text-primary transition hover:bg-primary/20 sm:px-4 sm:text-xs"
            >
              <UserPlus className="h-3.5 w-3.5" />
              طالب جديد
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition hover:brightness-110 sm:px-5 sm:py-2.5 sm:text-sm"
            >
              تسجيل الدخول
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        {design.pattern === "aurora" && <div className="aurora absolute inset-0" />}
        {design.pattern === "grid" && <div className="grid-lines absolute inset-0 opacity-70" />}
        {design.pattern === "aurora" && <div className="grid-lines absolute inset-0 opacity-30" />}
        <motion.div
          aria-hidden
          animate={{ x: [0, 46, 0], y: [0, -34, 0], opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -left-28 -top-24 h-72 w-72 rounded-full bg-primary/25 blur-[110px]"
        />
        <motion.div
          aria-hidden
          animate={{ x: [0, -36, 0], y: [0, 28, 0], opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-24 top-32 h-64 w-64 rounded-full bg-accent/25 blur-[110px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-10 md:pb-24 md:pt-16">
          <div
            className={
              design.hero === "center"
                ? "mx-auto flex max-w-3xl flex-col items-center gap-10 text-center"
                : design.hero === "bold"
                  ? "flex flex-col gap-8"
                  : "grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]"
            }
          >
            <div className={design.hero === "center" ? "flex w-full flex-col items-center" : "w-full"}>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-[11px] font-semibold text-primary"
              >
                <motion.span animate={{ rotate: [0, 8, -8, 0] }} transition={{ duration: 3.5, repeat: Infinity }}>
                  <GraduationCap className="h-3.5 w-3.5" />
                </motion.span>
                منصة تعليمية متكاملة — أونلاين وسنتر
              </motion.div>

              <motion.h1
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } }}
                className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-3xl font-extrabold leading-[1.25] sm:text-4xl md:text-6xl"
              >
                {[
                  { text: "طريقك" },
                  { text: "لإتقان" },
                  { text: "اللغة", gradient: true },
                  { text: "الإنجليزية", gradient: true },
                  { text: "يبدأ من هنا" },
                ].map((word) => (
                  <motion.span
                    key={word.text}
                    variants={{ hidden: { opacity: 0, y: 22, filter: "blur(6px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)" } }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className={word.gradient ? "bg-clip-text text-transparent" : undefined}
                    style={word.gradient ? { backgroundImage: `linear-gradient(100deg, ${design.accent}, ${design.accent2})` } : undefined}
                  >
                    {word.text}
                  </motion.span>
                ))}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.45 }}
                className={`mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base ${design.hero === "center" ? "mx-auto" : ""}`}
              >
                ZAD ACADEMY مع مستر <span className="font-bold text-foreground">خالد أبو العنين</span> — شرح مبسّط،
                امتحانات وواجبات فيديو، متابعة دقيقة لتقدّم كل طالب، ومحفظة وحضور سنتر بالـ QR.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.55 }}
                className={`mt-7 flex flex-wrap items-center gap-2.5 ${design.hero === "center" ? "justify-center" : ""}`}
              >
                <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-xs font-bold text-primary-foreground shadow-[0_18px_40px_-18px_hsl(217_91%_60%/0.9)] transition hover:brightness-110 sm:text-sm"
                  >
                    <UserPlus className="h-4 w-4" />
                    طالب جديد — سجّل بياناتك
                  </Link>
                </motion.div>
                <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-xs font-bold transition hover:border-primary/50 hover:text-primary sm:text-sm"
                  >
                    <GraduationCap className="h-4 w-4" />
                    عندك حساب؟ ادخل
                  </Link>
                </motion.div>
                <InstallApp />
              </motion.div>

              <motion.div
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.7 } } }}
                className={`mt-8 grid max-w-md grid-cols-3 gap-2.5 ${design.hero === "center" ? "mx-auto" : ""}`}
              >
                {[
                  { v: loading ? "—" : home?.courses?.length ?? 0, k: "كورس متاح" },
                  { v: loading ? "—" : home?.catalog?.length ?? 0, k: "فيديو في الكتالوج" },
                  { v: "سنتر+أونلاين", k: "مسارين مع بعض" },
                ].map((s) => (
                  <motion.div
                    key={s.k}
                    variants={fadeUp}
                    transition={{ duration: 0.5 }}
                    className="rounded-2xl border border-border/70 bg-background/50 px-2.5 py-2.5 text-center"
                  >
                    <p className="font-heading text-sm font-extrabold text-primary md:text-base">{s.v}</p>
                    <p className="mt-0.5 text-[9px] leading-tight text-muted-foreground">{s.k}</p>
                  </motion.div>
                ))}
              </motion.div>

              <div className={`mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[11px] text-muted-foreground sm:text-xs ${design.hero === "center" ? "justify-center" : ""}`}>
                {[
                  { icon: ShieldCheck, t: "محتوى محمي بعلامة مائية" },
                  { icon: Clock, t: "متابعة نسبة المشاهدة" },
                  { icon: Languages, t: "واجهة عربية بالكامل" },
                ].map((i) => (
                  <div key={i.t} className="flex items-center gap-1.5">
                    <i.icon className="h-4 w-4 text-accent" />
                    {i.t}
                  </div>
                ))}
              </div>
            </div>

            {/* Teacher card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, rotate: 1.5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className={`relative mx-auto w-full ${design.hero === "split" ? "max-w-sm" : "max-w-md"}`}
            >
              <motion.span
                aria-hidden
                animate={{ rotate: 360 }}
                transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
                className="pointer-events-none absolute -inset-4 rounded-[36px] border border-dashed border-primary/25"
              />
              <div className="glass relative overflow-hidden rounded-[28px] p-4 shadow-[0_40px_120px_-50px_hsl(217_91%_50%/0.85)]">
                <div className="relative overflow-hidden rounded-2xl ring-1 ring-primary/30">
                  <Image src={home?.settings?.teacher_photo_url || TEACHER} alt="المدرس" className="aspect-square w-full" fittingType="fill" focalPointY={0.32} />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3">
                    <p className="font-heading text-base font-extrabold text-white">{home?.settings?.teacher_name || "مستر خالد أبو العنين"}</p>
                    <p className="text-[10px] text-white/70">مدرّس اللغة الإنجليزية — ZAD ACADEMY</p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    { k: "فيديو محمي", v: "100%" },
                    { k: "متابعة", v: "أسبوعية" },
                    { k: "سنتر + أونلاين", v: "معًا" },
                  ].map((s, i) => (
                    <motion.div
                      key={s.k}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 + i * 0.1, duration: 0.4 }}
                      className="rounded-xl border border-border/70 bg-background/40 px-1.5 py-2"
                    >
                      <p className="font-heading text-xs font-extrabold">{s.v}</p>
                      <p className="mt-0.5 text-[9px] text-muted-foreground">{s.k}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-border/70 bg-background/40 py-2">
                  <Image src={LOGO} alt="ZAD ACADEMY" className="h-6 w-6 rounded-md" fittingType="fit" />
                  <span className="font-heading text-[10px] font-bold tracking-[0.25em] text-muted-foreground">ZAD ACADEMY</span>
                </div>
              </div>

              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -right-3 top-10 hidden items-center gap-1.5 rounded-2xl border border-border bg-card/90 px-2.5 py-1.5 text-[10px] font-bold shadow-lg backdrop-blur sm:flex"
              >
                <Trophy className="h-3.5 w-3.5 text-amber-400" /> امتحانات فورية
              </motion.div>
              <motion.div
                animate={{ y: [0, 9, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -left-3 bottom-16 hidden items-center gap-1.5 rounded-2xl border border-border bg-card/90 px-2.5 py-1.5 text-[10px] font-bold shadow-lg backdrop-blur sm:flex"
              >
                <QrCode className="h-3.5 w-3.5 text-accent" /> حضور بالـ QR
              </motion.div>

              <div className="pointer-events-none absolute -left-10 -top-10 hidden sm:block">
                <Sticker src={HERO_STICKER} size="h-24 w-24" rotate={-8} duration={7} />
              </div>
              <div className="pointer-events-none absolute -bottom-7 -right-8 hidden sm:block">
                <Sticker src={STICKERS.logo} size="h-16 w-16" rotate={7} />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* شريط متحرك */}
      <div className="relative overflow-hidden border-b border-border/60 bg-card/40 py-2.5">
        <div className="flex w-max animate-marquee items-center gap-6 whitespace-nowrap">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <span key={`${item}-${i}`} className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary/70" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* استيكرات ZAD */}
      <StickerWall />

      {/* كلام المنصة الشعبي: نصيحة / تنبيه / إشعار */}
      <div className="mx-auto max-w-7xl px-4 pt-6">
        <ToneNote />
      </div>

      {/* سلايدر الكتالوج والمساعدة والدعم */}
      <QuickSlider />

      {/* Install */}
      <section className="border-y border-border/60 bg-card/30">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-4 py-9 md:flex-row md:items-center md:justify-between"
        >
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-widest text-primary">على موبايلك</p>
            <h2 className="font-heading text-xl font-extrabold md:text-2xl">نزّل المنصة كتطبيق على شاشتك الرئيسية</h2>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-muted-foreground">
              أيقونة واحدة تفتح لك المنصة مباشرة — بدون تحميل من المتاجر، وبدون مساحة تخزين إضافية.
            </p>
          </div>
          <InstallApp />
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p className="mb-2.5 text-[11px] font-bold tracking-widest text-primary">منصة واحدة لكل شيء</p>
          <h2 className="text-2xl font-extrabold md:text-4xl">كل ما يحتاجه الطالب في مكان واحد</h2>
          <p className="mt-3 text-sm text-muted-foreground md:text-base">
            من مشاهدة المحاضرة إلى الامتحان والواجب، ومن محفظتك إلى حضور السنتر — كل شيء مربوط ببعضه.
          </p>
        </motion.div>

        <div className="mt-9 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.45, delay: i * 0.05 }}
              whileHover={{ y: -5 }}
              className={`card-hover rounded-2xl p-5 ${design.cards === "glass" ? "glass" : design.cards === "outline" ? "border border-border bg-transparent" : "border border-border bg-card"}`}
            >
              <motion.div
                whileHover={{ rotate: -8, scale: 1.08 }}
                className="mb-3.5 grid h-10 w-10 place-items-center rounded-xl bg-primary/12 text-primary ring-1 ring-primary/20"
              >
                <f.icon className="h-5 w-5" />
              </motion.div>
              <h3 className="font-heading text-sm font-bold md:text-base">{f.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* الكورسات المتاحة */}
      <PublicCourses courses={home?.courses} loading={loading} onBuy={buyCourse} />

      {/* معرض صور المنصة */}
      <GallerySection photos={home?.gallery || []} />

      {/* Grades */}
      <section id="grades" className="border-y border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45 }}
            className="flex flex-wrap items-end justify-between gap-3"
          >
            <h2 className="text-xl font-extrabold md:text-3xl">الصفوف الدراسية</h2>
            <p className="text-xs text-muted-foreground md:text-sm">محتوى مخصص لكل صف — أونلاين أو في السنتر</p>
          </motion.div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {grades.map((g, i) => (
              <motion.div
                key={g}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
                whileHover={{ y: -4 }}
                className="card-hover rounded-2xl border border-border bg-background/60 p-4"
              >
                <GraduationCap className="mb-2.5 h-5 w-5 text-accent" />
                <p className="font-heading text-sm font-bold">{g}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">شرح • تدريبات • امتحانات</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* كتالوج المنصة */}
      <PublicCatalog items={home?.catalog} loading={loading} />

      {/* How */}
      <section id="how" className="mx-auto max-w-7xl px-4 py-16 md:py-24">
        <motion.h2
          initial={{ opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45 }}
          className="text-2xl font-extrabold md:text-4xl"
        >
          كيف تبدأ؟
        </motion.h2>
        <div className="mt-8 grid gap-3.5 md:grid-cols-3">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className="relative rounded-2xl border border-border bg-card/40 p-5"
            >
              <span className="font-heading text-3xl font-extrabold text-primary/25">{s.n}</span>
              <h3 className="mt-2 font-heading text-base font-bold">{s.t}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-[28px] border border-primary/25 bg-gradient-to-br from-primary/15 via-card to-accent/10 p-7 text-center md:p-14"
        >
          <div className="aurora absolute inset-0 opacity-70" />
          <div className="pointer-events-none absolute -right-6 -top-8 hidden md:block">
            <Sticker src={STICKERS.tawfiq} size="h-24 w-24" rotate={-6} />
          </div>
          <div className="pointer-events-none absolute -bottom-8 -left-6 hidden md:block">
            <Sticker src={STICKERS.books} size="h-20 w-20" rotate={8} duration={7} />
          </div>
          <motion.div
            aria-hidden
            animate={{ scale: [1, 1.25, 1], opacity: [0.35, 0.6, 0.35] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 rounded-full bg-primary/25 blur-3xl"
          />
          <div className="relative">
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="mx-auto mb-5 w-fit">
              <Image src={LOGO} alt="ZAD ACADEMY" className="h-14 w-14 rounded-2xl ring-1 ring-white/10" fittingType="fit" />
            </motion.div>
            <h2 className="text-2xl font-extrabold md:text-4xl">جاهز تبدأ رحلتك مع ZAD ACADEMY؟</h2>
            <p className="mx-auto mt-3 max-w-lg text-xs text-muted-foreground md:text-sm">
              الطلاب وأولياء الأمور يدخلون بكود الطالب، وفريق الإدارة له بوابة خاصة.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-xs font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:brightness-110 sm:text-sm"
              >
                <UserPlus className="h-4 w-4" />
                طالب جديد؟ سجّل بياناتك
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-xs font-bold transition hover:border-primary/50 hover:text-primary sm:text-sm"
              >
                الدخول إلى المنصة
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <InstallApp />
            </div>
          </div>
        </motion.div>
      </section>

      {/* صفحاتنا على السوشيال ميديا */}
      <SocialSection links={home?.social || []} />

      <footer className="border-t border-border/60 bg-card/30">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 md:flex-row">
          <div className="flex items-center gap-2.5">
            <Image src={LOGO} alt="ZAD ACADEMY" className="h-9 w-9 rounded-lg" fittingType="fit" />
            <div>
              <p className="font-heading text-xs font-extrabold">ZAD ACADEMY</p>
              <p className="text-[10px] text-muted-foreground">مستر خالد أبو العنين</p>
            </div>
          </div>
          {home?.social?.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {home.social.map((link) => {
                const meta = platformMeta(link.platform);
                const Icon = meta.icon;
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    title={link.label || meta.label}
                    aria-label={link.label || meta.label}
                    className={`grid h-9 w-9 place-items-center rounded-xl border border-border bg-background/60 transition hover:-translate-y-0.5 hover:border-primary/40 ${meta.tone}`}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          )}
          <p className="text-center text-[10px] text-muted-foreground">
            © {new Date().getFullYear()} ZAD ACADEMY — جميع الحقوق محفوظة
          </p>
          <div className="flex items-center gap-4">
            <Link to="/gallery" className="text-[11px] font-bold text-muted-foreground hover:text-foreground">معرض الصور</Link>
            <Link to="/schedules" className="text-[11px] font-bold text-muted-foreground hover:text-foreground">مواعيدنا</Link>
            <Link to="/support" className="text-[11px] font-bold text-muted-foreground hover:text-foreground">الدعم الفني</Link>
            <Link to="/login" className="text-[11px] font-bold text-primary hover:underline">بوابة الدخول</Link>
          </div>
        </div>
      </footer>

      <WhatsAppFab />
      <LiveChatFab />
    </div>
  );
}