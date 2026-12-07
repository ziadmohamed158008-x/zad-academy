import { rows, ok, fail, audit } from "./zad.ts";

/* ============================ سجل مميزات المنصة ============================ */

const F = (key, name, category, icon, path, description) => ({ key, name, category, icon, path, description });

export const FEATURE_CATALOG = [
  F("portal_home", "الصفحة الرئيسية للطالب", "الطلاب", "Home", "/portal", "ملخص رحلة الطالب الدراسية"),
  F("account", "حسابي وبياناتي", "الطلاب", "UserRound", "/portal/account", "بيانات الطالب وصورته وكلمة المرور"),
  F("devices", "أجهزتي", "الطلاب", "MonitorSmartphone", "/portal/devices", "الأجهزة المسموح لها بالدخول"),
  F("certificates", "شهاداتي", "الطلاب", "Award", "/portal/certificates", "شهادات إتمام الكورسات"),

  F("courses", "كل الكورسات", "التعلم", "BookOpen", "/portal/courses", "استعراض الكورسات المتاحة"),
  F("my_courses", "كورساتي", "التعلم", "GraduationCap", "/portal/my-courses", "الكورسات المشترك فيها الطالب"),
  F("lessons", "الدروس والفيديوهات", "التعلم", "PlayCircle", "/portal/lesson", "مشاهدة الدروس وتتبع التقدم"),
  F("curriculum", "منهجي", "التعلم", "BookOpenCheck", "/portal/curriculum", "محتوى المنهج الدراسي"),
  F("online_lessons", "دروس أونلاين مسجلة", "التعلم", "Video", "/portal/online", "دروس أونلاين مسجلة"),
  F("supplementary", "الدروس التكميلية", "التعلم", "Video", "/portal/supplementary", "دروس تكميلية للمراجعة"),
  F("library", "مكتبة ZAD", "التعلم", "Library", "/portal/library", "ملفات وكتب ومذكرات"),
  F("notes", "مذكرتي", "التعلم", "NotebookPen", "/portal/notes", "ملاحظات الطالب الشخصية"),
  F("boards", "سبورات الحصص", "التعلم", "Presentation", "/portal/boards", "سبورات وشرح الحصص"),
  F("catalog", "كتالوج المنصة", "التعلم", "Film", "/portal/catalog", "فيديوهات تعريفية ومراجعات"),

  F("exams", "الامتحانات", "الامتحانات والواجبات", "Trophy", "/portal/exams", "دخول الامتحانات الإلكترونية"),
  F("results", "الدرجات والنتائج", "الامتحانات والواجبات", "BarChart3", "/portal/results", "نتائج الامتحانات والتحليل"),
  F("homework", "الواجبات", "الامتحانات والواجبات", "ClipboardList", "/portal/homework", "واجبات الفيديو والسنتر"),
  F("integrity", "حماية الامتحانات", "الامتحانات والواجبات", "ShieldAlert", "/admin/captures", "رصد التصوير وتسجيل الشاشة"),

  F("attendance", "الحضور والغياب", "الحضور والسناتر", "QrCode", "/admin/attendance", "تسجيل الحضور بكود QR"),
  F("sessions", "الحصص والمواعيد", "الحضور والسناتر", "CalendarCheck", "/portal/sessions", "جدول الحصص القادمة"),
  F("groups", "جروبي", "الحضور والسناتر", "Users", "/portal/groups", "مجموعة الطالب في السنتر"),
  F("centers", "السناتر", "الحضور والسناتر", "Building2", "/admin/centers", "إدارة السناتر والفروع"),
  F("center_groups", "المجموعات", "الحضور والسناتر", "Users", "/admin/groups", "مجموعات السنتر وسعتها"),
  F("applications", "طلبات التسجيل", "الحضور والسناتر", "UserPlus", "/admin/applications", "مراجعة طلبات الطلاب الجدد"),
  F("registration", "تسجيل الطلاب الجدد", "الحضور والسناتر", "UserPlus", "/register", "استمارة التسجيل للزوار"),

  F("wallet", "المحفظة", "المالية", "Wallet", "/portal/wallet", "رصيد الطالب ومعاملاته"),
  F("recharge_codes", "أكواد الشحن", "المالية", "Ticket", "/admin/codes", "توليد وإدارة أكواد الشحن"),
  F("center_payments", "مدفوعات السنتر", "المالية", "Wallet", "/admin/recharge", "شحن وتحصيل المدفوعات"),
  F("store_orders", "طلبات المتجر", "المالية", "Store", "/admin/store", "تسليم ومتابعة طلبات الكتب"),

  F("points", "ZAD POINTS", "النقاط والمكافآت", "Star", "/portal/points", "نقاط الطالب ومستوياته"),
  F("rewards", "المكافآت", "النقاط والمكافآت", "Gift", "/portal/play/rewards", "استبدال النقاط بمكافآت"),
  F("leaderboard", "الترتيب", "النقاط والمكافآت", "Trophy", "/portal/leaderboard", "ترتيب الطلاب بالنقاط"),

  F("play", "ZAD PLAY", "ZAD PLAY", "Gamepad2", "/portal/play", "اللعبة التعليمية الرئيسية"),
  F("play_stages", "مراحل PLAY", "ZAD PLAY", "Layers", "/portal/play/levels", "مراحل اللعب لكل مادة"),
  F("play_leaderboard", "ترتيب PLAY", "ZAD PLAY", "Medal", "/portal/play/leaderboard", "ترتيب لاعبي PLAY"),
  F("play_profile", "ملف اللاعب", "ZAD PLAY", "UserRound", "/portal/play/profile", "إنجازات اللاعب"),
  F("avatar", "شخصية ZAD", "ZAD PLAY", "Sparkles", "/portal/avatar", "متجر وتخصيص شخصية الطالب"),
  F("study_buddy", "Study Buddy", "ZAD PLAY", "Flame", "/portal/study-buddy", "صديق المذاكرة والأيام المتتالية"),

  F("store", "ZAD STORE", "ZAD STORE", "ShoppingBag", "/portal/store", "شراء الكتب والمذكرات"),

  F("notifications", "الإشعارات", "التواصل والدعم", "Bell", "/portal/notifications", "مركز إشعارات الطالب"),
  F("announcements", "الإعلانات", "التواصل والدعم", "Megaphone", "/portal/announcements", "إعلانات الإدارة"),
  F("support", "الدعم الفني", "التواصل والدعم", "LifeBuoy", "/support", "طلبات المساعدة والمحادثة"),
  F("questions", "اسأل المستر", "التواصل والدعم", "MessageCircleQuestion", "/portal/questions", "أسئلة الطلاب للمدرس"),
  F("gallery", "معرض الصور", "التواصل والدعم", "Images", "/gallery", "صور وأنشطة الأكاديمية"),
  F("feedback", "التقييمات والمقترحات", "التواصل والدعم", "Star", "/admin/feedback", "تقييمات الطلاب واقتراحاتهم"),

  F("tone", "لغة المنصة", "المحتوى", "Languages", "/admin/tone", "لهجة ونصوص المنصة"),
  F("pages", "صفحاتنا وجروبي", "المحتوى", "Link2", "/admin/pages", "روابط الصفحات والمجموعات"),
  F("schedules", "مواعيدنا", "المحتوى", "CalendarDays", "/schedules", "جدول المواعيد المنشور"),
  F("live", "ZAD LIVE", "المحتوى", "Radio", "/portal/live", "البث المباشر للحصص"),
  F("notifications_center", "مركز الإشعارات الذكي", "المحتوى", "BellRing", "/admin/notify", "إشعارات مرتبطة بالأحداث"),

  F("students", "إدارة الطلاب", "الإدارة والأمان", "Users", "/admin/students", "ملفات الطلاب وإدارتها"),
  F("staff", "المدرسون والمساعدون", "الإدارة والأمان", "UserCog", "/admin/assistants", "حسابات المساعدين وصلاحياتهم"),
  F("audit", "سجل التدقيق", "الإدارة والأمان", "ScrollText", "/admin/audit", "كل العمليات الإدارية"),
  F("reports", "التقارير والتحليلات", "الإدارة والأمان", "BarChart3", "/admin", "إحصائيات المنصة الحقيقية"),
  F("feature_manager", "مركز المميزات", "الإدارة والأمان", "SlidersHorizontal", "/admin/features", "تفعيل وإيقاف كل مميزات المنصة"),
  F("theme_studio", "استوديو الثيمات", "الإدارة والأمان", "Palette", "/admin/theme", "تصميم شكل المنصة بالكامل"),
  F("system_control", "التحكم في النظام", "الإدارة والأمان", "ShieldCheck", "/admin/system", "الصيانة والتسجيل ورسائل التنبيه"),
  F("data_reset", "مسح البيانات", "الإدارة والأمان", "Trash2", "/admin/data-reset", "أدوات تصفير البيانات"),
];

export const FEATURE_CATEGORIES = [
  "الطلاب", "التعلم", "الامتحانات والواجبات", "الحضور والسناتر", "المالية",
  "النقاط والمكافآت", "ZAD PLAY", "ZAD STORE", "التواصل والدعم", "المحتوى", "الإدارة والأمان",
];

export const PROTECTED_FEATURES = ["feature_manager", "theme_studio", "system_control"];

/* ================================ الثيمات ================================ */

const T = (key, name, mode, colors, extra = {}) => ({
  key,
  name,
  mode,
  primary: colors.primary,
  secondary: colors.secondary,
  background: colors.background,
  card: colors.card,
  foreground: colors.foreground,
  muted: colors.muted,
  border: colors.border,
  sidebar: colors.sidebar,
  success: colors.success || "#22C55E",
  warning: colors.warning || "#F59E0B",
  danger: colors.danger || "#EF4444",
  radius: 0.85,
  font: "tajawal",
  animation: "normal",
  ...extra,
});

export const THEME_PRESETS = [
  T("zad_navy", "ZAD Navy", "dark", {
    primary: "#3B82F6", secondary: "#1E293B", background: "#0B1220", card: "#111C31",
    foreground: "#E8EEF9", muted: "#93A4C0", border: "#26334D", sidebar: "#0E1729",
  }, { is_default: true, is_active: true }),
  T("zad_royal", "ZAD Royal", "dark", {
    primary: "#4F7DFF", secondary: "#22305A", background: "#0A1128", card: "#111B3C",
    foreground: "#EAF0FF", muted: "#9AA9CE", border: "#243461", sidebar: "#0C1530",
  }),
  T("zad_gold", "ZAD Gold", "dark", {
    primary: "#D4A537", secondary: "#22303F", background: "#0C1420", card: "#14202F",
    foreground: "#F3F1E8", muted: "#A79E86", border: "#2A3948", sidebar: "#0E1A26",
    success: "#3FBF7F", warning: "#E9B949", danger: "#E05B5B",
  }),
  T("zad_midnight", "ZAD Midnight", "dark", {
    primary: "#6D8BFF", secondary: "#1B2033", background: "#07090F", card: "#0E1220",
    foreground: "#E6E9F5", muted: "#8A93AD", border: "#1E2437", sidebar: "#0A0D17",
  }),
  T("zad_dark", "ZAD Dark", "dark", {
    primary: "#38BDF8", secondary: "#1F2937", background: "#0F1115", card: "#171A21",
    foreground: "#EDEFF4", muted: "#9BA3B4", border: "#262B36", sidebar: "#13161C",
  }),
  T("zad_light", "ZAD Light", "light", {
    primary: "#1D4ED8", secondary: "#E8EDF7", background: "#F7F9FC", card: "#FFFFFF",
    foreground: "#101B33", muted: "#5C6B85", border: "#DCE3EE", sidebar: "#FFFFFF",
  }),
  T("zad_purple", "ZAD Purple", "dark", {
    primary: "#8B5CF6", secondary: "#2A2140", background: "#0D0A17", card: "#171029",
    foreground: "#F0EAFB", muted: "#A79BC4", border: "#2B2145", sidebar: "#110C1F",
  }),
  T("zad_custom", "ZAD Custom", "dark", {
    primary: "#2F6FED", secondary: "#1E293B", background: "#0B1220", card: "#111C31",
    foreground: "#E8EEF9", muted: "#93A4C0", border: "#26334D", sidebar: "#0E1729",
  }),
];

/* ============================ إعدادات النظام ============================ */

export const DEFAULT_SYSTEM = {
  maintenance_mode: false,
  maintenance_message: "المنصة تحت صيانة سريعة، هنرجع أحسن من الأول 💙",
  maintenance_until: "",
  registration_enabled: true,
  student_login_enabled: true,
  staff_only: false,
  rate_limit_enabled: true,
  rate_limit_seconds: 30,
  rate_limit_title: "استنى ٣٠ ثانية يا بطل",
  rate_limit_message: "المنصة مشغولة شوية من كتر الاستخدام. استنى ثواني بسيطة واضغط زرار التحديث وهترجع تكمل عادي.",
  announcement_bar: "",
  note: "",
};

export const PUBLIC_SYSTEM_KEYS = [
  "maintenance_mode", "maintenance_message", "maintenance_until",
  "registration_enabled", "student_login_enabled", "staff_only",
  "rate_limit_enabled", "rate_limit_seconds", "rate_limit_title", "rate_limit_message", "announcement_bar",
];

const publicConfig = (config) => {
  const out = {};
  for (const key of PUBLIC_SYSTEM_KEYS) out[key] = config[key];
  return out;
};

/* ============================== التهيئة ============================== */

export async function ensurePlatformSeed(db) {
  const features = rows(await db.entities.PlatformFeature.filter({}, { limit: 300 }));
  if (!features.length) {
    await db.entities.PlatformFeature.bulkCreate(
      FEATURE_CATALOG.map((item, index) => ({
        ...item,
        status: "active",
        audience: ["student", "parent"],
        grades: [],
        tracks: [],
        order: index + 1,
      })),
    );
  }

  const themes = rows(await db.entities.PlatformTheme.filter({}, { limit: 100 }));
  if (!themes.length) {
    await db.entities.PlatformTheme.bulkCreate(
      THEME_PRESETS.map((theme) => ({ ...theme, is_active: !!theme.is_active })),
    );
  }

  const config = rows(await db.entities.PlatformConfig.filter({ key: "system" }, { limit: 1 }));
  if (!config.length) {
    await db.entities.PlatformConfig.create({ key: "system", ...DEFAULT_SYSTEM });
  }
}

export async function getSystemConfig(db) {
  const found = rows(await db.entities.PlatformConfig.filter({ key: "system" }, { limit: 1 }));
  return { ...DEFAULT_SYSTEM, ...(found[0] || {}) };
}

export async function bootstrapPlatform(db) {
  await ensurePlatformSeed(db);
  const [features, themes, config] = await Promise.all([
    db.entities.PlatformFeature.filter({}, { sort: "order", limit: 300 }),
    db.entities.PlatformTheme.filter({}, { limit: 100 }),
    getSystemConfig(db),
  ]);
  const themeRows = rows(themes);
  const theme = themeRows.find((item) => item.is_active) || themeRows.find((item) => item.is_default) || themeRows[0] || null;
  const today = new Date().toISOString().slice(0, 10);
  const list = rows(features).map((item) => ({
    key: item.key,
    name: item.name,
    path: item.path || "",
    category: item.category || "",
    status: item.expires_at && String(item.expires_at).slice(0, 10) < today ? "disabled" : (item.status || "active"),
    audience: item.audience || [],
    grades: item.grades || [],
    tracks: item.tracks || [],
  }));
  return ok({ theme, config: publicConfig(config), features: list });
}

/* ========================= معالجة أوامر مركز التحكم ========================= */

const FEATURE_FIELDS = [
  "name", "description", "category", "icon", "path", "status", "note",
  "settings_json", "activated_at", "expires_at", "updated_by",
];

const THEME_FIELDS = [
  "name", "mode", "primary", "secondary", "background", "card", "foreground", "muted",
  "border", "sidebar", "success", "warning", "danger", "radius", "font", "animation",
  "logo_url", "login_bg_url", "home_bg_url", "note", "updated_by",
];

export async function handlePlatformAdmin({ db, action, p, actor, isAdmin }) {
  if (!String(action || "").startsWith("platform.")) return null;
  if (!isAdmin) return fail("مركز التحكم متاح للمدير العام فقط");

  /* ---------------------------- المميزات ---------------------------- */
  if (action === "platform.features.list") {
    await ensurePlatformSeed(db);
    const [features, presets] = await Promise.all([
      db.entities.PlatformFeature.filter({}, { limit: 300 }),
      db.entities.FeaturePreset.filter({}, { sort: "-created_date", limit: 50 }),
    ]);
    const items = rows(features).sort((a, b) => (a.order || 0) - (b.order || 0));
    return ok({ items, presets: rows(presets), categories: FEATURE_CATEGORIES });
  }

  if (action === "platform.features.save") {
    const target = p.id
      ? await db.entities.PlatformFeature.get(p.id).catch(() => null)
      : rows(await db.entities.PlatformFeature.filter({ key: p.key }, { limit: 1 }))[0];
    if (!target) return fail("الميزة غير موجودة");
    if (PROTECTED_FEATURES.includes(target.key) && p.status && p.status !== "active") {
      return fail("مينفعش تقفل مركز التحكم نفسه");
    }
    const data: any = {};
    for (const field of FEATURE_FIELDS) if (p[field] !== undefined) data[field] = p[field];
    for (const field of ["audience", "grades", "tracks", "groups"]) {
      if (Array.isArray(p[field])) data[field] = p[field].map((item) => String(item)).filter(Boolean);
    }
    if (p.order !== undefined) data.order = Number(p.order) || 0;
    data.updated_by = actor?.name || "admin";
    const saved = await db.entities.PlatformFeature.update(target.id, data);
    await audit(db, actor, "feature_updated", "PlatformFeature", target.id, { key: target.key, status: data.status });
    return ok({ feature: saved });
  }

  if (action === "platform.features.bulk") {
    const keys = Array.isArray(p.keys) ? p.keys.filter((key) => !PROTECTED_FEATURES.includes(key)) : [];
    if (!keys.length) return fail("اختار ميزة واحدة على الأقل");
    const patch: any = {};
    if (p.status) patch.status = p.status;
    patch.updated_by = actor?.name || "admin";
    await db.entities.PlatformFeature.updateMany({ key: { $in: keys } }, { $set: patch });
    await audit(db, actor, "features_bulk", "PlatformFeature", "", { keys, status: p.status });
    return ok({ updated: keys.length });
  }

  if (action === "platform.features.reset") {
    await db.entities.PlatformFeature.updateMany({}, { $set: { status: "active" } });
    await audit(db, actor, "features_reset", "PlatformFeature", "", {});
    return ok({ reset: true });
  }

  /* ----------------------------- Presets ----------------------------- */
  if (action === "platform.presets.save") {
    const name = String(p.name || "").trim();
    if (!name) return fail("اكتب اسم المجموعة");
    const features = rows(await db.entities.PlatformFeature.filter({}, { limit: 300 }));
    const state = features.map((item) => ({
      key: item.key,
      status: item.status,
      audience: item.audience || [],
      grades: item.grades || [],
      order: item.order || 0,
    }));
    const saved = await db.entities.FeaturePreset.create({
      key: `preset_${Date.now()}`,
      name,
      state_json: JSON.stringify(state),
      note: String(p.note || ""),
    });
    await audit(db, actor, "feature_preset_saved", "FeaturePreset", saved.id, { name });
    return ok({ preset: saved });
  }

  if (action === "platform.presets.apply") {
    const preset = await db.entities.FeaturePreset.get(p.id).catch(() => null);
    if (!preset) return fail("المجموعة غير موجودة");
    let state: any[] = [];
    try {
      state = JSON.parse(preset.state_json || "[]");
    } catch {
      return fail("بيانات المجموعة غير صالحة");
    }
    const features = rows(await db.entities.PlatformFeature.filter({}, { limit: 300 }));
    const byKey = new Map(features.map((item) => [item.key, item]));
    const updates = [];
    for (const entry of state) {
      const feature = byKey.get(entry.key);
      if (!feature) continue;
      if (PROTECTED_FEATURES.includes(entry.key) && entry.status !== "active") continue;
      updates.push({
        id: feature.id,
        status: entry.status || "active",
        audience: entry.audience || [],
        grades: entry.grades || [],
        order: entry.order || 0,
      });
    }
    if (updates.length) await db.entities.PlatformFeature.bulkUpdate(updates);
    await audit(db, actor, "feature_preset_applied", "FeaturePreset", preset.id, { name: preset.name });
    return ok({ applied: updates.length });
  }

  if (action === "platform.presets.delete") {
    await db.entities.FeaturePreset.delete(p.id);
    await audit(db, actor, "feature_preset_deleted", "FeaturePreset", p.id, {});
    return ok({ deleted: true });
  }

  /* ------------------------------ الثيمات ------------------------------ */
  if (action === "platform.theme.list") {
    await ensurePlatformSeed(db);
    const items = rows(await db.entities.PlatformTheme.filter({}, { limit: 100 }));
    return ok({ items, fonts: ["tajawal", "cairo", "almarai"] });
  }

  if (action === "platform.theme.save") {
    const data: any = {};
    for (const field of THEME_FIELDS) if (p[field] !== undefined) data[field] = p[field];
    if (p.radius !== undefined) data.radius = Number(p.radius) || 0.85;
    data.updated_by = actor?.name || "admin";
    let saved;
    if (p.id) {
      saved = await db.entities.PlatformTheme.update(p.id, data);
    } else {
      saved = await db.entities.PlatformTheme.create({
        ...THEME_PRESETS[7],
        ...data,
        key: `theme_${Date.now()}`,
        is_active: false,
      });
    }
    await audit(db, actor, "theme_saved", "PlatformTheme", saved.id, { name: saved.name });
    return ok({ theme: saved });
  }

  if (action === "platform.theme.activate") {
    const target = await db.entities.PlatformTheme.get(p.id).catch(() => null);
    if (!target) return fail("الثيم غير موجود");
    await db.entities.PlatformTheme.updateMany({ is_active: true }, { $set: { is_active: false } });
    await db.entities.PlatformTheme.update(target.id, { is_active: true });
    await audit(db, actor, "theme_activated", "PlatformTheme", target.id, { name: target.name });
    return ok({ theme: { ...target, is_active: true } });
  }

  if (action === "platform.theme.duplicate") {
    const target = await db.entities.PlatformTheme.get(p.id).catch(() => null);
    if (!target) return fail("الثيم غير موجود");
    const copy: any = { ...target };
    delete copy.id;
    delete copy.created_date;
    delete copy.updated_date;
    delete copy.created_by_id;
    const saved = await db.entities.PlatformTheme.create({
      ...copy,
      key: `theme_${Date.now()}`,
      name: `${target.name} (نسخة)`,
      is_active: false,
      is_default: false,
    });
    return ok({ theme: saved });
  }

  if (action === "platform.theme.delete") {
    const target = await db.entities.PlatformTheme.get(p.id).catch(() => null);
    if (!target) return fail("الثيم غير موجود");
    if (target.is_active) return fail("الثيم شغال دلوقتي — فعّل ثيم تاني الأول");
    if (target.is_default) return fail("الثيم الأساسي مينفعش يتمسح");
    await db.entities.PlatformTheme.delete(target.id);
    await audit(db, actor, "theme_deleted", "PlatformTheme", target.id, { name: target.name });
    return ok({ deleted: true });
  }

  if (action === "platform.theme.reset") {
    const items = rows(await db.entities.PlatformTheme.filter({}, { limit: 100 }));
    const base = items.find((item) => item.key === "zad_navy");
    if (!base) return fail("الثيم الأساسي غير موجود");
    await db.entities.PlatformTheme.updateMany({ is_active: true }, { $set: { is_active: false } });
    await db.entities.PlatformTheme.update(base.id, { is_active: true });
    await audit(db, actor, "theme_reset", "PlatformTheme", base.id, {});
    return ok({ theme: { ...base, is_active: true } });
  }

  /* ------------------------------ النظام ------------------------------ */
  if (action === "platform.system.get") {
    const config = await getSystemConfig(db);
    return ok({ config });
  }

  if (action === "platform.system.save") {
    const found = rows(await db.entities.PlatformConfig.filter({ key: "system" }, { limit: 1 }));
    const data: any = {};
    for (const field of ["maintenance_mode", "registration_enabled", "student_login_enabled", "staff_only", "rate_limit_enabled"]) {
      if (p[field] !== undefined) data[field] = !!p[field];
    }
    for (const field of ["maintenance_message", "maintenance_until", "rate_limit_title", "rate_limit_message", "announcement_bar", "note"]) {
      if (p[field] !== undefined) data[field] = String(p[field]);
    }
    if (p.rate_limit_seconds !== undefined) data.rate_limit_seconds = Math.min(600, Math.max(5, Number(p.rate_limit_seconds) || 30));
    let saved;
    if (found.length) {
      saved = await db.entities.PlatformConfig.update(found[0].id, data);
    } else {
      saved = await db.entities.PlatformConfig.create({ key: "system", ...DEFAULT_SYSTEM, ...data });
    }
    await audit(db, actor, "system_settings_saved", "PlatformConfig", saved.id, {});
    return ok({ config: { ...DEFAULT_SYSTEM, ...saved } });
  }

  return null;
}

/* ==================== فرض حالة الميزة على السيرفر ==================== */

export async function isFeatureActive(db, key) {
  const found = rows(await db.entities.PlatformFeature.filter({ key }, { limit: 1 }));
  if (!found.length) return true;
  const feature = found[0];
  if (feature.status && feature.status !== "active") return false;
  if (feature.expires_at && String(feature.expires_at).slice(0, 10) < new Date().toISOString().slice(0, 10)) return false;
  return true;
}