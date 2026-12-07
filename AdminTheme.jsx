import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Loader2, Palette, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ThemePreview from "@/components/admin/theme/ThemePreview";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/session";
import notify from "@/lib/toast";
import { usePlatform } from "@/lib/platform";
import { cn } from "@/lib/utils";

const COLORS = [
  { key: "primary", label: "اللون الأساسي" },
  { key: "secondary", label: "اللون الثانوي" },
  { key: "background", label: "الخلفية" },
  { key: "card", label: "البطاقات" },
  { key: "foreground", label: "لون النص" },
  { key: "muted", label: "النص الخافت" },
  { key: "border", label: "الحدود" },
  { key: "sidebar", label: "القائمة الجانبية" },
  { key: "success", label: "النجاح" },
  { key: "warning", label: "التحذير" },
  { key: "danger", label: "الخطأ" },
];

const FONTS = [
  { value: "tajawal", label: "Tajawal" },
  { value: "cairo", label: "Cairo" },
  { value: "almarai", label: "Almarai" },
];

const ANIMATIONS = [
  { value: "fast", label: "سريع" },
  { value: "normal", label: "عادي" },
  { value: "slow", label: "هادئ" },
];

const blankTheme = {
  name: "ثيم جديد", mode: "dark", primary: "#3B82F6", secondary: "#1E293B",
  background: "#0B1220", card: "#111C31", foreground: "#E8EEF9", muted: "#93A4C0",
  border: "#26334D", sidebar: "#0E1729", success: "#22C55E", warning: "#F59E0B",
  danger: "#EF4444", radius: 0.85, font: "tajawal", animation: "normal",
};

export default function AdminTheme() {
  const { refresh } = usePlatform();
  const [items, setItems] = useState([]);
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    try {
      const res = await api("zadStaff", "platform.theme.list");
      const list = res.items || [];
      setItems(list);
      setDraft((current) => {
        if (current?.id) return list.find((item) => item.id === current.id) || list.find((item) => item.is_active) || list[0] || null;
        return list.find((item) => item.is_active) || list[0] || null;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const set = (key) => (event) => {
    const value = event?.target ? event.target.value : event;
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    try {
      const res = await api("zadStaff", "platform.theme.save", draft);
      notify.success("اتحفظ الثيم", draft.name);
      await load();
      if (res?.theme?.id) setDraft(res.theme);
    } catch (err) {
      notify.error("تعذر حفظ الثيم", err.message);
    } finally {
      setBusy(false);
    }
  };

  const activate = async (id) => {
    setBusy(true);
    try {
      await api("zadStaff", "platform.theme.activate", { id });
      notify.success("الثيم بقى شغال على المنصة");
      await load();
      await refresh();
    } catch (err) {
      notify.error("تعذر تفعيل الثيم", err.message);
    } finally {
      setBusy(false);
    }
  };

  const duplicate = async (id) => {
    setBusy(true);
    try {
      await api("zadStaff", "platform.theme.duplicate", { id });
      notify.success("اتعملت نسخة من الثيم");
      await load();
    } catch (err) {
      notify.error("تعذر النسخ", err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    setBusy(true);
    try {
      await api("zadStaff", "platform.theme.delete", { id });
      notify.success("اتمسح الثيم");
      await load();
    } catch (err) {
      notify.error("تعذر المسح", err.message);
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setBusy(true);
    try {
      await api("zadStaff", "platform.theme.reset");
      notify.success("رجّعنا ثيم ZAD Navy الأساسي");
      await load();
      await refresh();
    } catch (err) {
      notify.error("تعذر الاسترجاع", err.message);
    } finally {
      setBusy(false);
    }
  };

  const activeId = useMemo(() => items.find((item) => item.is_active)?.id, [items]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card/60 p-10 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        بنجهّز استوديو الثيمات…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="استوديو الثيمات"
        description="غيّر شكل المنصة بالكامل: الألوان والخط والحواف وسرعة الحركة — مع معاينة مباشرة قبل النشر."
        action={(
          <div className="flex gap-2">
            <Button variant="outline" onClick={reset} disabled={busy}>
              <RotateCcw className="ml-2 h-4 w-4" />
              استعادة الأساسي
            </Button>
            <Button onClick={() => setDraft({ ...blankTheme })} disabled={busy}>
              <Plus className="ml-2 h-4 w-4" />
              ثيم جديد
            </Button>
          </div>
        )}
      />

      {error && <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <div className="space-y-2">
          {items.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => setDraft(theme)}
              className={cn(
                "w-full rounded-2xl border p-3 text-right transition",
                draft?.id === theme.id ? "border-primary/60 bg-primary/5" : "border-border bg-card/60 hover:border-primary/30",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">{theme.name}</span>
                {theme.is_active && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                    <Check className="h-3 w-3" /> شغال
                  </span>
                )}
              </div>
              <div className="mt-2 flex gap-1">
                {[theme.primary, theme.secondary, theme.background, theme.card, theme.foreground].map((color, index) => (
                  <span key={`${theme.id}-${index}`} className="h-5 flex-1 rounded" style={{ background: color }} />
                ))}
              </div>
            </button>
          ))}
        </div>

        {draft && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card/60 p-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <label className="mb-1 block text-xs font-bold text-muted-foreground">اسم الثيم</label>
                  <input
                    value={draft.name || ""}
                    onChange={set("name")}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={save} disabled={busy || !draft.name?.trim()}>
                    {busy ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Save className="ml-2 h-4 w-4" />}
                    حفظ
                  </Button>
                  {draft.id && (
                    <Button variant="outline" onClick={() => activate(draft.id)} disabled={busy || draft.is_active}>
                      <Palette className="ml-2 h-4 w-4" />
                      تفعيل
                    </Button>
                  )}
                  {draft.id && (
                    <Button variant="outline" onClick={() => duplicate(draft.id)} disabled={busy}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  )}
                  {draft.id && !draft.is_active && !draft.is_default && (
                    <Button variant="outline" onClick={() => remove(draft.id)} disabled={busy} className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  { value: "dark", label: "داكن" },
                  { value: "light", label: "فاتح" },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setDraft((current) => ({ ...current, mode: item.value }))}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[11px] font-bold",
                      draft.mode === item.value ? "border-primary/50 bg-primary/15 text-primary" : "border-border text-muted-foreground",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {COLORS.map((color) => (
                  <div key={color.key} className="flex items-center gap-2 rounded-xl border border-border bg-background/50 p-2">
                    <input
                      type="color"
                      value={draft[color.key] || "#000000"}
                      onChange={set(color.key)}
                      className="h-9 w-9 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold">{color.label}</p>
                      <input
                        value={draft[color.key] || ""}
                        onChange={set(color.key)}
                        dir="ltr"
                        className="w-full bg-transparent text-[10px] text-muted-foreground outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-muted-foreground">الخط العربي</label>
                  <select
                    value={draft.font || "tajawal"}
                    onChange={set("font")}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                  >
                    {FONTS.map((font) => <option key={font.value} value={font.value}>{font.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-muted-foreground">سرعة الأنيميشن</label>
                  <select
                    value={draft.animation || "normal"}
                    onChange={set("animation")}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
                  >
                    {ANIMATIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-muted-foreground">
                    استدارة الحواف — {Number(draft.radius || 0.85).toFixed(2)}
                  </label>
                  <input
                    type="range"
                    min="0.2"
                    max="1.6"
                    step="0.05"
                    value={Number(draft.radius || 0.85)}
                    onChange={(event) => setDraft((current) => ({ ...current, radius: Number(event.target.value) }))}
                    className="w-full accent-primary"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card/60 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-heading text-sm font-extrabold">معاينة مباشرة</h3>
                {activeId && draft.id === activeId && <span className="text-[11px] text-emerald-400">الثيم ده شغال دلوقتي</span>}
              </div>
              <ThemePreview theme={draft} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}