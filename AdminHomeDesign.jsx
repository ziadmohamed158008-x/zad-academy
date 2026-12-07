import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Loader2, Sparkles, ArrowUpLeft, LayoutTemplate } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { HOME_DESIGNS } from "@/lib/homeDesigns";
import { api } from "@/lib/session";
import notify from "@/lib/toast";

function DesignPreview({ design }) {
  return (
    <div
      className="relative h-32 w-full overflow-hidden rounded-xl border border-border"
      style={{ background: `linear-gradient(135deg, ${design.accent}26, ${design.accent2}33)` }}
    >
      {design.pattern === "grid" && (
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: `linear-gradient(to right, ${design.accent}44 1px, transparent 1px), linear-gradient(to bottom, ${design.accent}44 1px, transparent 1px)`,
            backgroundSize: "18px 18px",
          }}
        />
      )}
      <div
        className={
          design.hero === "center"
            ? "relative flex h-full flex-col items-center justify-center gap-1.5 px-4"
            : "relative flex h-full flex-col justify-center gap-1.5 px-4"
        }
      >
        <div className="h-2.5 w-2/3 rounded-full" style={{ background: design.accent }} />
        <div className="h-1.5 w-1/2 rounded-full bg-foreground/25" />
        <div className={`mt-1.5 flex gap-1.5 ${design.hero === "center" ? "justify-center" : ""}`}>
          <div className="h-4 w-14 rounded-full" style={{ background: design.accent }} />
          <div className="h-4 w-10 rounded-full border border-foreground/25" />
        </div>
      </div>
      <div
        className="absolute bottom-2 left-2 h-7 w-7 rounded-lg border border-white/20"
        style={{ background: design.accent2, borderRadius: `${design.radius / 2}px` }}
      />
    </div>
  );
}

export default function AdminHomeDesign() {
  const [preset, setPreset] = useState("classic");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadStaff", "platform.home.get")
      .then((res) => setPreset(res?.preset || "classic"))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const choose = async (design) => {
    setBusy(design.key);
    setError("");
    try {
      await api("zadStaff", "platform.home.activate", { preset: design.key, name: design.name });
      setPreset(design.key);
      notify.success("اتغيّر شكل الصفحة الرئيسية", design.name);
    } catch (err) {
      notify.error("تعذر تغيير الشكل", err.message);
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card/60 p-10 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        بنجهّز أشكال الصفحة الرئيسية…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="شكل الصفحة الرئيسية"
        description="اختار شكل الصفحة اللي الزوار بيشوفوها — ١٢ شكل جاهز (منهم المصري والإسكندراني)، والتغيير بيسري فورًا."
        action={(
          <Link
            to="/"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-xl border border-border px-3.5 py-2 text-xs font-bold transition hover:border-primary/50 hover:text-primary"
          >
            <ArrowUpLeft className="h-4 w-4" />
            معاينة الصفحة
          </Link>
        )}
      />

      {error && <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

      <div className="rounded-2xl border border-border bg-card/40 p-4">
        <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold">
          <LayoutTemplate className="h-4 w-4 text-accent" />
          الأشكال الجاهزة
        </p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {HOME_DESIGNS.map((design) => {
            const active = preset === design.key;
            return (
              <div
                key={design.key}
                className={`rounded-2xl border p-3 transition ${active ? "border-primary/60 bg-primary/5" : "border-border bg-background/40 hover:border-primary/30"}`}
              >
                <DesignPreview design={design} />
                <div className="mt-2.5 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-extrabold">{design.name}</p>
                    <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">{design.desc}</p>
                  </div>
                  {active && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                      <Check className="h-3 w-3" /> شغال
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => choose(design)}
                  disabled={active || !!busy}
                  className={`press mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-bold ${
                    active
                      ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                      : "bg-primary text-primary-foreground disabled:opacity-60"
                  }`}
                >
                  {busy === design.key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : active ? <Check className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                  {active ? "مطبّق دلوقتي" : "استخدم الشكل ده"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}