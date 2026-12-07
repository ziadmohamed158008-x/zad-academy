// رصد محاولات تصوير أو تسجيل شاشة المنصة (اسكرين شوت / اسكرين ريكورد)
// العميل بيبعت الإشارة، والخادم هو اللي بيسجلها باسم الطالب وبكل التفاصيل.

export const CAPTURE_KINDS: Record<string, { label: string; weight: number }> = {
  screenshot_print: { label: "ضغط زر PrintScreen", weight: 20 },
  screenshot_shortcut: { label: "اختصار تصوير الشاشة", weight: 20 },
  snipping_tool: { label: "أداة القصاصة (Win+Shift+S)", weight: 22 },
  mac_screenshot: { label: "تصوير شاشة Mac (Cmd+Shift+3/4/5)", weight: 22 },
  screen_record: { label: "اختصار تسجيل الشاشة", weight: 26 },
  display_capture: { label: "محاولة تسجيل الشاشة من المتصفح", weight: 26 },
  print_page: { label: "طباعة الصفحة (Ctrl+P)", weight: 16 },
  devtools_open: { label: "فتح أدوات المطوّر", weight: 16 },
  screenshot_focus: { label: "خروج من الشاشة أثناء الحل (تصوير محتمل)", weight: 14 },
  clipboard_tool: { label: "محاولة نسخ محتوى الشاشة", weight: 10 },
};

export function captureKind(code: string) {
  const key = String(code || "");
  return CAPTURE_KINDS[key] ? key : "screenshot_print";
}

// بيحفظ المحاولة ومعه «كان بيصوّر إيه» (الصفحة/الدرس/الامتحان)
export async function logCapture(db: any, student: any, p: any) {
  const code = captureKind(p.code);
  const def = CAPTURE_KINDS[code] || CAPTURE_KINDS.screenshot_print;
  const context = String(p.context || "").slice(0, 160);
  const detail = [
    String(p.detail || "").slice(0, 140),
    String(p.device || "").slice(0, 220),
  ].filter(Boolean).join(" | ");
  try {
    await db.entities.IntegrityEvent.create({
      source: "capture",
      student_id: student?.id || "",
      student_name: student?.full_name || "",
      student_code: student?.code || "",
      grade: student?.grade || "",
      group: student?.group || "",
      code,
      label: def.label,
      weight: def.weight,
      stage_title: context,
      page: String(p.page || "").slice(0, 120),
      detail: detail.slice(0, 300),
      at: new Date().toISOString(),
    });
    return true;
  } catch (e) {
    return false;
  }
}