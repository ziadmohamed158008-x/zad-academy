// لهجات المنصة: عادي / مصري شعبي / إسكندري — والنصوص الجاهزة اللي بتظهر لحد ما الأدمن يعدّلها
export const DIALECTS = [
  { key: "standard", label: "عادي", emoji: "📘", hint: "كلام مفهوم ورسمي شوية" },
  { key: "masry", label: "مصري شعبي", emoji: "🇪🇬", hint: "كلام الشارع المصري" },
  { key: "eskandrany", label: "إسكندري", emoji: "🌊", hint: "بحري ودمّه خفيف" },
];

export const KINDS = [
  { key: "tip", label: "نصيحة", tone: "text-primary" },
  { key: "alert", label: "تنبيه", tone: "text-amber-400" },
  { key: "notification", label: "إشعار", tone: "text-emerald-400" },
];

export const DEFAULT_LINES = [
  {
    key: "tip_study", kind: "tip", label: "المذاكرة اليومية",
    standard: "المذاكرة القليلة كل يوم أفضل من مراجعة ليلة الامتحان.",
    masry: "شوية مذاكرة كل يوم أحسن من حرق دم ليلة الامتحان 😅",
    eskandrany: "شويّة على شويّة يا بيه، أحسن من ليلة العقل فيها ينام خالص",
  },
  {
    key: "tip_photos", kind: "tip", label: "صور المعرض",
    standard: "شاركنا صورك من الحصص والرحلات لنشرها في المعرض.",
    masry: "لو معاك صور حلوة من الحصة أو الرحلة ابعتها لنا وننزلها في المعرض 📸",
    eskandrany: "هات الصور يا معلم، اللي معاه لقطة حلوة يبعتها قبل ما الحكاية تفوت",
  },
  {
    key: "tip_review", kind: "tip", label: "مراجعة أول ما توصل",
    standard: "راجع الدرس بعد الحصة مباشرة لتثبيت المعلومة.",
    masry: "راجع اللي خدته أول ما توصل البيت، دماغك بتكون لسه سخنة 🔥",
    eskandrany: "أول ما تروّح افتكر الحصة كده كده، ومتنساش فيديو المنصة",
  },
  {
    key: "tip_baccalaureate", kind: "tip", label: "اختيار مسار البكالوريا",
    standard: "اختر مسار البكالوريا بهدوء من البداية.",
    masry: "لو ثانوي بكالوريا اختار مسارك صح من الأول ومتستعجلش خالص",
    eskandrany: "اختار مسارك بهدوء يا بطل، إحنا مش مستعجلين على حاجة",
  },
  {
    key: "tip_sleep", kind: "tip", label: "النوم قبل الامتحان",
    standard: "النوم الكافي يحسّن الحفظ والتركيز.",
    masry: "نام بدري… المخ اللي نايم بيحفظ أحسن من اللي سهران 😴",
    eskandrany: "نوم بدري يا صاحبي، ده أهم من ساعة مذاكرة زيادة",
  },
  {
    key: "tip_center", kind: "tip", label: "حضور السنتر",
    standard: "التزم بمواعيد الحصص في السنتر.",
    masry: "متتأخرش على الحصة، المدرس مستنيك والكلام بدأ أصلاً ⏰",
    eskandrany: "الحصة بتستناك يا معلم، متتأخرش عشان متفوّتش حاجة",
  },
  {
    key: "alert_screenshot", kind: "alert", label: "تنبيه التصوير",
    standard: "يمنع تصوير محتوى المنصة أو تسجيله.",
    masry: "المنصة بتراقب التصوير — بلاش لقطات شاشة، خليك جدع 😎",
    eskandrany: "بلاش تصوير يا معلّم، كل حاجة عندنا بتتسجل",
  },
  {
    key: "alert_copy", kind: "alert", label: "تنبيه النسخ",
    standard: "يمنع نسخ محتوى الدروس والأسئلة.",
    masry: "متحاولش تنسخ الكلام، ذاكر بدماغك أحلى بكتير",
    eskandrany: "النسخ مش هيفيدك، افهم بنفسك أحسن لك ولدرجاتك",
  },
  {
    key: "alert_leave_exam", kind: "alert", label: "الخروج من الامتحان",
    standard: "الخروج من شاشة الامتحان يُسجَّل ضدك.",
    masry: "الخروج من الامتحان بيتسجل — ركّز معانا للآخر",
    eskandrany: "قعد في الامتحان يا بيه، الخروج بيتسجل عندنا",
  },
  {
    key: "alert_play", kind: "alert", label: "قواعد ZAD PLAY",
    standard: "الغش في اللعبة يلغي النقاط.",
    masry: "لو حاولت تغش في PLAY هنوقف نقاطك، العب بضمير 😉",
    eskandrany: "اللعب النضيف بس يا معلم، الغش بيوقف النقاط",
  },
  {
    key: "notif_gallery_new", kind: "notification", label: "صور جديدة في المعرض",
    standard: "تم إضافة صور جديدة إلى المعرض.",
    masry: "نزلنا صور جديدة في المعرض — بص عليها 😍",
    eskandrany: "صور جديدة نزلت المعرض يا جدع، اتفضل شوف",
  },
  {
    key: "notif_gallery_saved", kind: "notification", label: "تم رفع الصور",
    standard: "تم حفظ الصور في المعرض بنجاح.",
    masry: "تمام! الصور بقت في المعرض وممكن تنزلها في أي ألبوم",
    eskandrany: "دايرة تمام يا معلم، الصور نزلت المعرض",
  },
  {
    key: "notif_points", kind: "notification", label: "زيادة النقاط",
    standard: "تمت إضافة نقاط جديدة إلى حسابك.",
    masry: "نقاطك زادت! كمّل كده وهتطلع الأول 🏆",
    eskandrany: "نقاطك طلعت يا بطل، كمّل على كده وهتبقى نجم",
  },
  {
    key: "notif_exam", kind: "notification", label: "امتحان قريب",
    standard: "لديك امتحان قريب، راجع دروسك.",
    masry: "امتحانك قرّب، خد لفة سريعة على الدروس 📚",
    eskandrany: "الامتحان قرّب يا معلم، راجع بسرعة بسرعة",
  },
  {
    key: "notif_library", kind: "notification", label: "ملفات جديدة في المكتبة",
    standard: "تمت إضافة ملفات جديدة إلى المكتبة.",
    masry: "المكتبة فيها ملفات جديدة تنزلها وتذاكر منها",
    eskandrany: "المكتبة اتجددت، خد اللي يعجبك منها",
  },
];

export const toneDialect = (key) => DIALECTS.find((d) => d.key === key) || DIALECTS[1];

// النص باللهجة المختارة، ولو مش متكتب يرجع للمصري
export function lineText(line, dialect = "masry") {
  if (!line) return "";
  return String(line[dialect] || line.masry || line.standard || "");
}

export function toneLines(tone) {
  return tone?.lines?.length ? tone.lines : DEFAULT_LINES;
}

export function pickLine(tone, kind, index = 0) {
  const list = toneLines(tone).filter((line) => (line.kind || "tip") === kind);
  if (!list.length) return null;
  return list[Math.abs(index) % list.length];
}