import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ compact = false }) {
  const [light, setLight] = useState(() => localStorage.getItem("zad_theme") === "light");

  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    localStorage.setItem("zad_theme", light ? "light" : "dark");
  }, [light]);

  return (
    <button
      type="button"
      onClick={() => setLight((v) => !v)}
      title={light ? "الوضع الليلي" : "الوضع الفاتح"}
      aria-label="تبديل الوضع"
      className={`inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2 text-[11px] font-bold transition hover:border-primary/50 hover:text-primary sm:px-4 sm:text-xs ${compact ? "" : ""}`}
    >
      {light ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      <span className="hidden sm:inline">{light ? "ليلي" : "فاتح"}</span>
    </button>
  );
}