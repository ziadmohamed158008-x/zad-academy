import { useEffect, useState } from "react";
import { NavLink, Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, LogOut, Sun, Moon, ChevronLeft, Star } from "lucide-react";
import Brand from "@/components/Brand";
import ToneNote from "@/components/ToneNote";
import NotificationsBell from "@/components/NotificationsBell";
import NotificationsWatcher from "@/components/NotificationsWatcher";
import SupportUnreadBadge from "@/components/support/SupportUnreadBadge";
import SupportMessageToast from "@/components/support/SupportMessageToast";
import WhatsAppFab from "@/components/WhatsAppFab";
import LiveChatFab from "@/components/support/LiveChatFab";
import PointsBurst from "@/components/PointsBurst";
import { getSession, logout } from "@/lib/session";
import AccountBadge from "@/components/AccountBadge";
import PageErrorBoundary from "@/components/PageErrorBoundary";
import { usePlatform } from "@/lib/platform";
import { PowerOff } from "lucide-react";

export default function AppShell({ nav, subtitle }) {
  const [session, setSession] = useState(getSession);
  const navigate = useNavigate();
  const location = useLocation();
  const { pathEnabled } = usePlatform();
  // الميزة لو متوقفة من مركز التحكم بتختفي من القوائم وبتتقفل صفحتها كمان
  const allowedNav = nav.filter((item) => pathEnabled(item.to));
  const blocked = (session?.role === "student" || session?.role === "parent") && !pathEnabled(location.pathname);

  useEffect(() => {
    const sync = () => setSession(getSession());
    window.addEventListener("zad:profile", sync);
    return () => window.removeEventListener("zad:profile", sync);
  }, []);
  const [open, setOpen] = useState(false);
  const [light, setLight] = useState(() => localStorage.getItem("zad_theme") === "light");

  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    localStorage.setItem("zad_theme", light ? "light" : "dark");
  }, [light]);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const roleLabel =
    session?.role === "admin" ? "مدير الأكاديمية"
      : session?.role === "assistant" ? "مساعد إداري"
        : session?.role === "parent" ? "ولي أمر"
          : "طالب";

  const accountHref = session?.role === "student" ? "/portal/account" : null;

  const links = allowedNav.map((item) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      onClick={() => setOpen(false)}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
          isActive
            ? "bg-primary/15 text-primary ring-1 ring-primary/30"
            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
        }`
      }
    >
      {item.icon && <item.icon className="h-4.5 w-4.5 shrink-0" style={{ width: 18, height: 18 }} />}
      <span className="truncate">{item.label}</span>
    </NavLink>
  ));

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-[1600px]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-l border-border bg-card/40 p-4 lg:flex">
          <div className="flex items-center justify-between gap-2 px-1 py-2">
            <Brand showTeacher />
            <div className="flex items-center gap-1.5">
              <SupportUnreadBadge />
              <NotificationsBell />
            </div>
          </div>
          <p className="mb-3 mt-4 px-2 text-[11px] font-bold tracking-widest text-muted-foreground">{subtitle}</p>
          <nav className="flex-1 space-y-1 overflow-y-auto">{links}</nav>
          <div className="mt-3 rounded-2xl border border-border bg-background/60 p-3">
            <div className="flex items-center gap-2.5">
              <AccountBadge profile={session?.profile} to={accountHref} size={38} />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{session?.profile?.full_name || session?.profile?.email}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{roleLabel}</p>
                {session?.role === "student" && (
                  <Link to="/portal/points" className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-400">
                    <Star className="h-3 w-3" /> {Number(session?.profile?.points || 0)} نقطة
                  </Link>
                )}
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => setLight((v) => !v)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border py-1.5 text-[11px] font-semibold transition hover:bg-muted"
              >
                {light ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                {light ? "ليلي" : "نهاري"}
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border py-1.5 text-[11px] font-semibold text-destructive transition hover:bg-destructive/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                خروج
              </button>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile top bar */}
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/85 px-4 py-3 backdrop-blur-xl lg:hidden">
            <button
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-border"
              aria-label="فتح القائمة"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              {session?.role === "student" && (
                <Link
                  to="/portal/points"
                  title="رصيد نقاطك"
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-400"
                >
                  <Star className="h-3.5 w-3.5" />
                  {Number(session?.profile?.points || 0)}
                </Link>
              )}
              <SupportUnreadBadge />
              <NotificationsBell />
            <button
              onClick={() => setLight((v) => !v)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-border"
              aria-label="تبديل المظهر"
            >
              {light ? <Moon className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} /> : <Sun className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />}
            </button>
            <AccountBadge profile={session?.profile} to={accountHref} size={38} />
            </div>
          </header>

          <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
            <ToneNote className="mb-5" />
            <PageErrorBoundary>
              <div key={location.pathname} className="page-enter">
                {blocked ? (
                  <div className="mx-auto max-w-md rounded-3xl border border-border bg-card/70 p-8 text-center">
                    <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-500/15 text-amber-400">
                      <PowerOff className="h-8 w-8" />
                    </div>
                    <h2 className="mt-4 font-heading text-xl font-extrabold">القسم ده متوقف حاليًا</h2>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      الإدارة وقفت القسم ده مؤقتًا. تقدر ترجع للصفحة الرئيسية وتكمل باقي أقسام المنصة عادي.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate("/portal")}
                      className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground"
                    >
                      رجوع للرئيسية
                    </button>
                  </div>
                ) : (
                  <Outlet />
                )}
              </div>
            </PageErrorBoundary>
          </main>
        </div>
      </div>

      <NotificationsWatcher />
      {session?.role !== "admin" && session?.role !== "assistant" && <WhatsAppFab />}
      <LiveChatFab />
      <PointsBurst />
      <SupportMessageToast />

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-80 max-w-[86%] flex-col border-l border-border bg-card p-4">
            <div className="mb-4 flex items-center justify-between">
              <Brand size="sm" />
              <button onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg border border-border">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mb-3 flex items-center gap-2.5 rounded-xl border border-border bg-background/60 p-2.5">
              <AccountBadge profile={session?.profile} to={accountHref} size={38} />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{session?.profile?.full_name || session?.profile?.email}</p>
                <p className="text-[10px] text-muted-foreground">{roleLabel}</p>
              </div>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto">{links}</nav>
            <button
              onClick={handleLogout}
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-bold text-destructive"
            >
              <LogOut className="h-4 w-4" />
              تسجيل الخروج
            </button>
          </div>
        </div>
      )}
    </div>
  );
}