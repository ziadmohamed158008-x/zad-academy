import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Headphones } from "lucide-react";
import Brand from "@/components/Brand";
import SupportInbox from "@/components/admin/support/SupportInbox";
import AgentAvailability from "@/components/admin/support/AgentAvailability";
import { getSession, logout } from "@/lib/session";

// صفحة فريق الدعم الفني: شات بس — مفيش أي وصول لباقي لوحة الإدارة
export default function SupportDesk() {
  const navigate = useNavigate();
  const [session, setSession] = useState(getSession);

  useEffect(() => {
    const sync = () => setSession(getSession());
    window.addEventListener("zad:profile", sync);
    return () => window.removeEventListener("zad:profile", sync);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login?staff=1", { replace: true });
  };

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Brand size="sm" />
            <span className="hidden items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary sm:inline-flex">
              <Headphones className="h-3 w-3" /> فريق الدعم الفني
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="max-w-[140px] truncate text-[11px] font-bold">{session?.profile?.full_name || "موظف دعم"}</span>
            <AgentAvailability />
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[10px] font-bold text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-3.5 w-3.5" /> خروج
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5">
        <div className="page-enter">
          <SupportInbox />
        </div>
      </main>
    </div>
  );
}