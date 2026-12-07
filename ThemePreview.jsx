/**
 * معاينة مباشرة للثيم قبل النشر — بتقرأ ألوان المسودة نفسها.
 */
export default function ThemePreview({ theme }) {
  if (!theme) return null;
  const style = {
    background: theme.background,
    color: theme.foreground,
    borderColor: theme.border,
    borderRadius: `${Number(theme.radius || 0.85) * 1.6}rem`,
  };
  const cardStyle = {
    background: theme.card,
    borderColor: theme.border,
    color: theme.foreground,
    borderRadius: `${Number(theme.radius || 0.85) * 1.2}rem`,
  };
  const navItem = {
    background: `${theme.primary}22`,
    color: theme.primary,
    borderRadius: `${Number(theme.radius || 0.85) * 0.9}rem`,
  };

  return (
    <div className="overflow-hidden border" style={style}>
      <div className="flex gap-2 p-3">
        <aside className="hidden w-28 shrink-0 space-y-1.5 sm:block" style={{ background: theme.sidebar, borderRadius: 12, padding: 10 }}>
          <div className="h-3 w-14 rounded" style={{ background: theme.primary }} />
          <div className="h-2 w-20 rounded opacity-40" style={{ background: theme.foreground }} />
          <div className="mt-3 space-y-1.5">
            <div className="px-2 py-1.5 text-[9px] font-bold" style={navItem}>الرئيسية</div>
            <div className="h-2 w-16 rounded opacity-30" style={{ background: theme.foreground }} />
            <div className="h-2 w-20 rounded opacity-30" style={{ background: theme.foreground }} />
            <div className="h-2 w-14 rounded opacity-30" style={{ background: theme.foreground }} />
          </div>
        </aside>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center justify-between rounded-lg px-3 py-2" style={{ background: theme.sidebar, border: `1px solid ${theme.border}` }}>
            <span className="text-[10px] font-bold">ZAD ACADEMY</span>
            <span className="rounded-full px-2 py-0.5 text-[9px] font-bold" style={{ background: `${theme.primary}22`, color: theme.primary }}>طالب</span>
          </div>

          <div className="border p-3" style={cardStyle}>
            <p className="text-[11px] font-extrabold">أهلاً بيك في رحلتك 💙</p>
            <p className="mt-1 text-[9px] opacity-60">دي معاينة حقيقية للثيم قبل ما تنشره على المنصة.</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-lg px-2 py-1 text-[9px] font-bold" style={{ background: theme.primary, color: "#fff" }}>ابدأ الدرس</span>
              <span className="rounded-lg border px-2 py-1 text-[9px] font-bold" style={{ borderColor: theme.border }}>تفاصيل</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <div className="rounded-lg p-2 text-center text-[9px] font-bold" style={{ background: `${theme.success}22`, color: theme.success }}>مكتمل</div>
            <div className="rounded-lg p-2 text-center text-[9px] font-bold" style={{ background: `${theme.warning}22`, color: theme.warning }}>قيد الانتظار</div>
            <div className="rounded-lg p-2 text-center text-[9px] font-bold" style={{ background: `${theme.danger}22`, color: theme.danger }}>متأخر</div>
          </div>
        </div>
      </div>
    </div>
  );
}