export const GRADES = [
  "الصف الأول الثانوي",
  "الصف الثاني الثانوي",
  "الصف الثالث الثانوي",
  "الصف الثاني الثانوي بكالوريا",
  "الصف الثالث الثانوي بكالوريا",
  "الصف الثالث الإعدادي",
];

export const TRACKS = [
  { value: "general", label: "الثانوي العام" },
  { value: "baccalaureate", label: "البكالوريا" },
];

// مسارات نظام البكالوريا — الطالب يختار واحد منهم أو يكتب مساره بنفسه
export const BAC_TRACKS = [
  "مسار الطب وعلوم الحياة",
  "مسار الهندسة وعلوم الحاسب",
  "مسار الأعمال",
  "مسار الآداب والفنون",
];

// قائمة المواد الجاهزة لكل صف — ضغطة واحدة تضيف المواد في إعدادات الصف
export const SUBJECT_PRESETS = {
  "الصف الأول الثانوي": ["اللغة الإنجليزية", "القواعد Grammar", "الكلمات Vocabulary", "القراءة Reading", "الاستماع Listening", "الكتابة Writing"],
  "الصف الثاني الثانوي": ["اللغة الإنجليزية", "القواعد Grammar", "الكلمات Vocabulary", "القراءة Reading", "الاستماع Listening", "الكتابة Writing", "المحادثة Speaking"],
  "الصف الثالث الثانوي": ["اللغة الإنجليزية", "القواعد Grammar", "قطع الفهم Reading", "الترجمة Translation", "التعبير Writing", "المراجعة النهائية"],
  "الصف الثاني الثانوي بكالوريا": ["اللغة الإنجليزية", "الأدب Literature", "الكتابة الأكاديمية", "الاستماع Listening", "المحادثة Speaking"],
  "الصف الثالث الثانوي بكالوريا": ["اللغة الإنجليزية", "الأدب Literature", "الكتابة الأكاديمية", "الاستماع Listening", "المحادثة Speaking"],
  "الصف الثالث الإعدادي": ["اللغة الإنجليزية", "القواعد Grammar", "الكلمات Vocabulary", "القراءة Reading"],
};

export const DEFAULT_SUBJECTS = ["اللغة الإنجليزية", "القواعد Grammar", "الكلمات Vocabulary", "القراءة Reading", "الاستماع Listening", "الكتابة Writing"];

export const subjectPresetsFor = (grade) => SUBJECT_PRESETS[grade] || DEFAULT_SUBJECTS;

export const trackLabel = (value) =>
  TRACKS.find((t) => t.value === value)?.label || TRACKS[0].label;

export const STUDY_MODES = [
  { value: "online", label: "أونلاين" },
  { value: "center", label: "سنتر" },
];

export const STUDENT_STATUS = [
  { value: "active", label: "نشط" },
  { value: "disabled", label: "موقوف" },
  { value: "suspended", label: "موقوف تلقائيًا (أجهزة)" },
  { value: "archived", label: "مؤرشف" },
];

export const PERMISSION_LABELS = {
  "students.view": "عرض الطلاب",
  "students.edit": "إضافة وتعديل الطلاب",
  attendance: "إدارة الحضور",
  homework: "مراجعة الواجبات",
  results: "الامتحانات والدرجات",
  announcements: "نشر الإعلانات",
  courses: "إدارة الكورسات",
  codes: "توليد أكواد الشحن",
  reports: "التقارير",
  play: "ZAD PLAY",
};

export const statusLabel = (value) =>
  STUDENT_STATUS.find((s) => s.value === value)?.label || value || "—";

export const modeLabel = (value) =>
  STUDY_MODES.find((s) => s.value === value)?.label || value || "—";