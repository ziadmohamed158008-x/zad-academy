import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Film, LifeBuoy, CalendarDays, UserPlus, GraduationCap, MessagesSquare, BookOpen } from "lucide-react";

const AUTOPLAY = 5500;

const slides = [
  {
    key: "courses",
    icon: BookOpen,
    chip: "الكورسات",
    title: "كورسات المنهج كاملة",
    text: "كورسات مرتبة بالصف والوحدة، كل درس بفيديو وتقييم نجوم من الطلبة — اعرف محتوى كل كورس قبل ما تشترك.",
    cta: "شوف الكورسات",
    to: "#courses",
    tone: "text-primary",
    ring: "ring-primary/30",
    glow: "from-primary/25 via-transparent to-accent/10",
  },
  {
    key: "catalog",
    icon: Film,
    chip: "كتالوج المنصة",
    title: "اتفرج على الكتالوج",
    text: "فيديوهات تعريفية عن الكورسات والسنتر والامتحانات — كل حاجة نزلت على المنصة في مكان واحد.",
    cta: "شوف الكتالوج",
    to: "#catalog",
    tone: "text-primary",
    ring: "ring-primary/30",
    glow: "from-primary/25 via-transparent to-accent/10",
  },
  {
    key: "support",
    icon: LifeBuoy,
    chip: "الدعم الفني",
    title: "حد معاك لو حصلت مشكلة",
    text: "مشكلة في الدخول أو المحفظة أو الحضور؟ كلّم الدعم الفني على واتساب وهنساعدك فورًا.",
    cta: "كلّم الدعم",
    to: "/support",
    tone: "text-emerald-400",
    ring: "ring-emerald-500/30",
    glow: "from-emerald-500/20 via-transparent to-primary/10",
  },
  {
    key: "help",
    icon: MessagesSquare,
    chip: "المساعدة",
    title: "أسئلة شائعة وإجابات سريعة",
    text: "خطوات الدخول، نسيت كلمة المرور، الأجهزة، الشحن بالكود — كل الإجابات جاهزة.",
    cta: "افتح المساعدة",
    to: "/support",
    tone: "text-accent",
    ring: "ring-accent/30",
    glow: "from-accent/20 via-transparent to-primary/10",
  },
  {
    key: "schedules",
    icon: CalendarDays,
    chip: "مواعيدنا",
    title: "مواعيد الحصص والمجموعات",
    text: "اعرف مواعيد مجموعتك وسنترك قبل ما تحجز — محدّثة على طول.",
    cta: "شوف المواعيد",
    to: "/schedules",
    tone: "text-violet-400",
    ring: "ring-violet-500/30",
    glow: "from-violet-500/20 via-transparent to-primary/10",
  },
  {
    key: "register",
    icon: UserPlus,
    chip: "طالب جديد",
    title: "سجّل بياناتك في دقيقة",
    text: "املأ بياناتك والإدارة تراجع الطلب وتديك كود الطالب — وتدخل المنصة على طول.",
    cta: "إنشاء حساب",
    to: "/register",
    tone: "text-primary",
    ring: "ring-primary/30",
    glow: "from-primary/25 via-transparent to-violet-500/10",
  },
  {
    key: "login",
    icon: GraduationCap,
    chip: "بوابة الدخول",
    title: "عندك حساب؟ خش على طول",
    text: "الطلاب وأولياء الأمور يدخلون بكود الطالب، وفريق الإدارة له بوابة خاصة.",
    cta: "تسجيل الدخول",
    to: "/login",
    tone: "text-sky-400",
    ring: "ring-sky-500/30",
    glow: "from-sky-500/20 via-transparent to-primary/10",
  },
];

export default function QuickSlider() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const slide = slides[index];

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setDir(1);
      setIndex((prev) => (prev + 1) % slides.length);
    }, AUTOPLAY);
    return () => clearInterval(timer);
  }, [paused]);

  const go = (next) => {
    const target = (next + slides.length) % slides.length;
    setDir(target > index ? 1 : -1);
    setIndex(target);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:py-14">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold tracking-[0.28em] text-primary">استكشف المنصة</p>
          <h2 className="mt-1.5 font-heading text-xl font-extrabold md:text-3xl">كل حاجة محتاجها في مكان واحد</h2>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="me-1 font-heading text-xs font-bold text-muted-foreground" dir="ltr">
            {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
          <button
            onClick={() => go(index - 1)}
            aria-label="السابق"
            className="grid h-9 w-9 place-items-center rounded-full border border-border bg-background/60 text-muted-foreground transition hover:border-primary/50 hover:text-primary"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => go(index + 1)}
            aria-label="التالي"
            className="grid h-9 w-9 place-items-center rounded-full border border-border bg-background/60 text-muted-foreground transition hover:border-primary/50 hover:text-primary"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative overflow-hidden rounded-[30px] border border-border bg-card/50 shadow-[0_40px_120px_-70px_hsl(217_91%_50%/0.9)]"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={`${slide.key}-bg`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className={`pointer-events-none absolute inset-0 bg-gradient-to-bl ${slide.glow}`}
          />
        </AnimatePresence>
        <div className="pointer-events-none absolute -left-24 -top-24 h-56 w-56 rounded-full bg-primary/20 blur-[90px] animate-float-slow" />

        <div className="absolute inset-x-0 top-0 h-[3px] bg-border/40">
          <motion.div
            key={`${slide.key}-bar`}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: AUTOPLAY / 1000, ease: "linear" }}
            className="h-full bg-primary"
          />
        </div>

        <div className="relative grid items-center gap-6 p-5 pt-7 md:grid-cols-[1.15fr_0.85fr] md:p-8 md:pt-9">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide.key}
              initial={{ opacity: 0, x: dir * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -dir * 28 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.12}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) go(index + 1);
                else if (info.offset.x > 60) go(index - 1);
              }}
              className="cursor-grab active:cursor-grabbing"
            >
              <span className={`inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-3 py-1 text-[10px] font-bold ${slide.tone}`}>
                <slide.icon className="h-3.5 w-3.5" />
                {slide.chip}
              </span>
              <h3 className="mt-3 font-heading text-xl font-extrabold leading-tight md:text-3xl">{slide.title}</h3>
              <p className="mt-2 max-w-lg text-xs leading-relaxed text-muted-foreground md:text-sm">{slide.text}</p>
              {slide.to.startsWith("#") ? (
                <a href={slide.to} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-[11px] font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:brightness-110 md:text-xs">
                  {slide.cta}
                  <ChevronLeft className="h-3.5 w-3.5" />
                </a>
              ) : (
                <Link to={slide.to} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-[11px] font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:brightness-110 md:text-xs">
                  {slide.cta}
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Link>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="relative hidden md:block">
            <div className="relative grid aspect-[5/4] place-items-center overflow-hidden rounded-3xl border border-border/70 bg-background/40">
              <span className="pointer-events-none absolute select-none font-heading text-[120px] font-extrabold leading-none text-foreground/[0.05]" dir="ltr">
                {String(index + 1).padStart(2, "0")}
              </span>
              <motion.span
                aria-hidden
                animate={{ rotate: 360 }}
                transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                className={`pointer-events-none absolute h-40 w-40 rounded-full border border-dashed ${slide.ring}`}
              />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide.key}
                  initial={{ scale: 0.7, opacity: 0, rotate: -12 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.7, opacity: 0, rotate: 12 }}
                  transition={{ duration: 0.35 }}
                  className={`grid h-20 w-20 place-items-center rounded-[26px] bg-card ring-1 ${slide.ring} ${slide.tone}`}
                >
                  <slide.icon className="h-9 w-9" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="relative flex gap-2 overflow-x-auto border-t border-border/60 px-4 py-3 md:px-6">
          {slides.map((item, i) => (
            <button
              key={item.key}
              onClick={() => go(i)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold transition ${
                i === index
                  ? "border-primary/50 bg-primary/12 text-primary"
                  : "border-border bg-background/40 text-muted-foreground hover:border-primary/30 hover:text-foreground"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{item.chip}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}