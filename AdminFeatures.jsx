import { useEffect, useMemo, useState } from "react";
import { Ban, CheckCircle2, EyeOff, Loader2, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import FeatureRow from "@/components/admin/features/FeatureRow";
import FeatureEditor from "@/components/admin/features/FeatureEditor";
import FeaturePresets from "@/components/admin/features/FeaturePresets";
import { api } from "@/lib/session";
import notify from "@/lib/toast";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  { value: "all", label: "الكل" },
  { value: "active", label: "مفعّلة" },
  { value: "disabled", label: "موقوفة" },
  { value: "hidden", label: "مخفية" },
];

export default function AdminFeatures() {
  const [data, setData] = useState({ items: [], presets: [], categories: [] });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showPresets, setShowPresets] = useState(false);

  const load = async () => {
    setError("");
    try {
      const res = await api("zadStaff", "platform.features.list");
      setData({ items: res.items || [], presets: res.presets || [], categories: res.categories || [] });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const patchItem = (id, patch) => {
    setData((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const setStatus = async (feature, status) => {
    setBusy(true);
    patchItem(feature.id, { status });
    try {
      await api("zadStaff", "platform.features.save", { id: feature.id, status });
    } catch (err) {
      patchItem(feature.id, { status: feature.status });
      notify.error("تعذر تغيير حالة الميزة", err.message);
    } finally {
      setBusy(false);
    }
  };

  const bulk = async (status) => {
    if (!selected.length) return;
    setBusy(true);
    try {
      await api("zadStaff", "platform.features.bulk", { keys: selected, status });
      notify.success("اتحدثت المميزات المختارة", `${selected.length} ميزة`);
      setSelected([]);
      await load();
    } catch (err) {
      notify.error("تعذر تنفيذ العملية", err.message);
    } finally {
      setBusy(false);
    }
  };

  const resetAll = async () => {
    setBusy(true);
    try {
      await api("zadStaff", "platform.features.reset");
      notify.success("كل المميزات رجعت مفعّلة");
      await load();
    } catch (err) {
      notify.error("تعذر إعادة الضبط", err.message);
    } finally {
      setBusy(false);
    }
  };

  const saveFeature = async (payload) => {
    setBusy(true);
    try {
      await api("zadStaff", "platform.features.save", payload);
      notify.success("اتحفظ تخصيص الميزة");
      setEditing(null);
      await load();
    } catch (err) {
      notify.error("تعذر الحفظ", err.message);
    } finally {
      setBusy(false);
    }
  };

  const savePreset = async (name) => {
    setBusy(true);
    try {
      await api("zadStaff", "platform.presets.save", { name });
      notify.success("اتحفظت المجموعة", name);
      await load();
    } catch (err) {
      notify.error("تعذر حفظ المجموعة", err.message);
    } finally {
      setBusy(false);
    }
  };

  const applyPreset = async (id) => {
    setBusy(true);
    try {
      await api("zadStaff", "platform.presets.apply", { id });
      notify.success("اترجعت المجموعة");
      await load();
    } catch (err) {
      notify.error("تعذر استرجاع المجموعة", err.message);
    } finally {
      setBusy(false);
    }
  };

  const deletePreset = async (id) => {
    setBusy(true);
    try {
      await api("zadStaff", "platform.presets.delete", { id });
      await load();
    } catch (err) {
      notify.error("تعذر مسح المجموعة", err.message);
    } finally {
      setBusy(false);
    }
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return data.items.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!term) return true;
      return `${item.name} ${item.key} ${item.path || ""} ${item.description || ""}`.toLowerCase().includes(term);
    });
  }, [data.items, search, category, statusFilter]);

  const groups = useMemo(() => {
    const order = data.categories.length ? data.categories : [...new Set(filtered.map((item) => item.category))];
    return order
      .map((name) => ({ name, items: filtered.filter((item) => item.category === name) }))
      .filter((group) => group.items.length);
  }, [filtered, data.categories]);

  const counts = useMemo(() => ({
    total: data.items.length,
    active: data.items.filter((item) => item.status === "active").length,
    disabled: data.items.filter((item) => item.status === "disabled").length,
    hidden: data.items.filter((item) => item.status === "hidden").length,
  }), [data.items]);

  const toggleSelected = (key, on) => {
    setSelected((current) => (on ? [...new Set([...current, key])] : current.filter((item) => item !== key)));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="مركز المميزات"
        description="كل وظيفة في المنصة مسجلة هنا — فعّلها أو أوقفها أو خصصها، والحالة بتتفرض على الواجهة والعمليات."
        action={(
          <button
            type="button"
            onClick={resetAll}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-bold disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" />
            تفعيل الكل
          </button>
        )}
      />

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={SlidersHorizontal} label="إجمالي المميزات" value={counts.total} />
        <StatCard icon={CheckCircle2} label="مفعّلة" value={counts.active} tone="success" />
        <StatCard icon={Ban} label="موقوفة" value={counts.disabled} tone="danger" />
        <StatCard icon={EyeOff} label="مخفية" value={counts.hidden} tone="warning" />
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث عن أي ميزة بالاسم أو الكود…"
              className="w-full rounded-xl border border-border bg-background py-2 pr-9 pl-3 text-sm"
            />
          </div>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="all">كل التصنيفات</option>
            {data.categories.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <button
            type="button"
            onClick={() => setShowPresets((value) => !value)}
            className="rounded-xl border border-border px-3 py-2 text-xs font-bold"
          >
            المجموعات المحفوظة
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setStatusFilter(item.value)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11px] font-bold transition",
                statusFilter === item.value
                  ? "border-primary/50 bg-primary/15 text-primary"
                  : "border-border text-muted-foreground hover:bg-muted",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {showPresets && (
          <div className="mt-4">
            <FeaturePresets
              presets={data.presets}
              onSave={savePreset}
              onApply={applyPreset}
              onDelete={deletePreset}
              busy={busy}
            />
          </div>
        )}
      </div>

      {selected.length > 0 && (
        <div className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/40 bg-primary/10 px-4 py-3 backdrop-blur">
          <p className="text-sm font-bold text-primary">اتختارت {selected.length} ميزة</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => bulk("active")} disabled={busy} className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-bold text-emerald-400 disabled:opacity-40">تفعيل</button>
            <button type="button" onClick={() => bulk("disabled")} disabled={busy} className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-[11px] font-bold text-rose-400 disabled:opacity-40">إيقاف</button>
            <button type="button" onClick={() => bulk("hidden")} disabled={busy} className="rounded-lg border border-slate-500/40 bg-slate-500/15 px-3 py-1.5 text-[11px] font-bold text-slate-300 disabled:opacity-40">إخفاء</button>
            <button type="button" onClick={() => setSelected([])} className="rounded-lg border border-border px-3 py-1.5 text-[11px] font-bold">إلغاء</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card/60 p-10 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          بنجهّز سجل المميزات…
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <section key={group.name}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="font-heading text-sm font-extrabold">{group.name}</h2>
                <span className="text-[11px] text-muted-foreground">{group.items.length} ميزة</span>
              </div>
              <div className="space-y-2">
                {group.items.map((feature) => (
                  <FeatureRow
                    key={feature.id}
                    feature={feature}
                    checked={selected.includes(feature.key)}
                    onCheck={(on) => toggleSelected(feature.key, on)}
                    onStatus={(status) => setStatus(feature, status)}
                    onEdit={() => setEditing(feature)}
                    busy={busy}
                  />
                ))}
              </div>
            </section>
          ))}
          {!groups.length && (
            <p className="rounded-2xl border border-border bg-card/60 p-8 text-center text-sm text-muted-foreground">
              مفيش مميزات مطابقة للبحث
            </p>
          )}
        </div>
      )}

      <FeatureEditor
        feature={editing}
        open={!!editing}
        onClose={() => setEditing(null)}
        onSave={saveFeature}
        saving={busy}
      />
    </div>
  );
}