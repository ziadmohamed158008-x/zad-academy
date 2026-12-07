import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { isRateLimitError, reportRateLimit } from "@/lib/rateLimit";

const EMPTY = {
  theme: null,
  config: {},
  features: [],
  featureOn: () => true,
  pathEnabled: () => true,
  refresh: () => {},
};

const PlatformContext = createContext(EMPTY);

export const usePlatform = () => useContext(PlatformContext) || EMPTY;

/* --------------------------- تحويل الألوان --------------------------- */

export function hexToHsl(hex) {
  const clean = String(hex || "").replace("#", "").trim();
  if (clean.length !== 6) return null;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  if ([r, g, b].some((v) => Number.isNaN(v))) return null;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

const readableOn = (hex) => {
  const clean = String(hex || "").replace("#", "");
  if (clean.length !== 6) return "0 0% 100%";
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.62 ? "222 47% 8%" : "0 0% 100%";
};

const FONTS = {
  tajawal: "Tajawal",
  cairo: "Cairo",
  almarai: "Almarai",
};

const ANIM = { fast: "0.25s", normal: "0.4s", slow: "0.7s" };

export function applyTheme(theme) {
  if (!theme || typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("light", theme.mode === "light");
  const set = (name, value) => {
    if (value) root.style.setProperty(name, value);
  };
  const hsl = (color) => hexToHsl(color);

  set("--background", hsl(theme.background));
  set("--foreground", hsl(theme.foreground));
  set("--card", hsl(theme.card));
  set("--card-foreground", hsl(theme.foreground));
  set("--popover", hsl(theme.card));
  set("--popover-foreground", hsl(theme.foreground));
  set("--primary", hsl(theme.primary));
  set("--primary-foreground", readableOn(theme.primary));
  set("--secondary", hsl(theme.secondary));
  set("--secondary-foreground", hsl(theme.foreground));
  set("--muted", hsl(theme.secondary));
  set("--muted-foreground", hsl(theme.muted));
  set("--accent", hsl(theme.secondary));
  set("--accent-foreground", hsl(theme.foreground));
  set("--border", hsl(theme.border));
  set("--input", hsl(theme.border));
  set("--ring", hsl(theme.primary));
  set("--destructive", hsl(theme.danger));
  set("--destructive-foreground", readableOn(theme.danger));
  set("--sidebar-background", hsl(theme.sidebar));
  set("--sidebar-foreground", hsl(theme.foreground));
  set("--sidebar-primary", hsl(theme.primary));
  set("--sidebar-primary-foreground", readableOn(theme.primary));
  set("--sidebar-accent", hsl(theme.secondary));
  set("--sidebar-accent-foreground", hsl(theme.foreground));
  set("--sidebar-border", hsl(theme.border));

  const family = FONTS[theme.font] || "Tajawal";
  const stack = `'${family}', 'Tajawal', ui-sans-serif, system-ui, sans-serif`;
  set("--font-heading", stack);
  set("--font-body", stack);
  set("--font-display", stack);
  set("--radius", `${Number(theme.radius || 0.85)}rem`);
  set("--zad-anim-duration", ANIM[theme.animation] || ANIM.normal);
}

/* ------------------------------ المزوّد ------------------------------ */

export function PlatformProvider({ children }) {
  const [theme, setTheme] = useState(null);
  const [config, setConfig] = useState({});
  const [features, setFeatures] = useState([]);

  const refresh = useCallback(async () => {
    try {
      const res = await base44.functions.invoke("zadAuth", { action: "platform.bootstrap" });
      const data = res?.data?.data;
      if (!data) return;
      setTheme(data.theme || null);
      setConfig(data.config || {});
      setFeatures(Array.isArray(data.features) ? data.features : []);
    } catch (err) {
      if (isRateLimitError(err)) reportRateLimit();
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (theme) applyTheme(theme);
  }, [theme]);

  const value = useMemo(() => {
    const map = new Map(features.map((item) => [item.key, item]));
    const rules = features
      .filter((item) => item.path)
      .sort((a, b) => String(b.path).length - String(a.path).length);

    const featureOn = (key) => {
      const feature = map.get(key);
      if (!feature) return true;
      return feature.status === "active";
    };

    const pathEnabled = (path) => {
      if (!path) return true;
      const rule = rules.find((item) => path === item.path || path.startsWith(`${item.path}/`));
      if (!rule) return true;
      return rule.status === "active";
    };

    return { theme, config, features, featureOn, pathEnabled, refresh };
  }, [theme, config, features, refresh]);

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}