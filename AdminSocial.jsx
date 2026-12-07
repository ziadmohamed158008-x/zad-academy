import { useEffect, useState } from "react";
import { Link2, Plus, Loader2, Trash2, Pencil, ExternalLink, Save, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { SOCIAL_PLATFORMS, platformMeta } from "@/lib/socialLinks";

const blank = { platform: "facebook", label: "", url: "", order: 0, status: "active" };

// صفحة روابط المنصة على السوشيال ميديا — بتظهر في فوتر الصفحة الرئيسية
export default function AdminSocial() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api("zadStaff", "social.list", {});
      setItems(res.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await api("zadStaff", "social.save", form);
      setForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`حذف رابط ${platformMeta(item.platform).label}؟`)) return;
    try {
      await api("zadStaff", "social.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="السوشيال ميديا"
        description="روابط المنصة على فيسبوك وإنستجرام وتيك توك وغيرها — بتظهر للزوار في فوتر الصفحة الرئيسية."
        action={
          <button
            onClick={() => setForm({ ...blank, order: items.length })}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground"
          >
            <Plus className="h-4 w-4" />
            إضافة رابط
          </button>
        }
      />

      {error && <p className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs font-bold text-destructive">{error}</p>}

      {form && (
        <div className="mb-5 rounded-2xl border border-primary/30 bg-card/70 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-extrabold">{form.id ? "تعديل الرابط" : "رابط جديد"}</p>
            <button onClick={() => setForm(null)} className="grid h-8 w-8 place-items-center rounded-lg border border-border">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold text-muted-foreground">المنصة</span>
              <select
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p.key} value={p.key}>{p.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold text-muted-foreground">اسم يظهر في الفوتر (اختياري)</span>
              <input
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="مثال: صفحتنا على فيسبوك"
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-[11px] font-bold text-muted-foreground">
                {form.platform === "whatsapp" ? "رقم الواتساب أو رابط wa.me" : "الرابط"}
              </span>
              <input
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder={form.platform === "whatsapp" ? "01012345678" : "https://facebook.com/zadacademy"}
                dir="ltr"
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold text-muted-foreground">الترتيب</span>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold text-muted-foreground">الحالة</span>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
              >
                <option value="active">ظاهر للزوار</option>
                <option value="hidden">مخفي</option>
              </select>
            </label>
          </div>
          <button
            onClick={save}
            disabled={busy || !form.url.trim()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            حفظ الرابط
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid place-items-center rounded-2xl border border-border bg-card/50 py-16">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Link2}
          title="مفيش روابط لسه"
          description="ضيف روابط صفحات المنصة عشان الزوار يوصلوك عليها من الفوتر."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => {
            const meta = platformMeta(item.platform);
            const Icon = meta.icon;
            return (
              <div key={item.id} className="rounded-2xl border border-border bg-card/60 p-4">
                <div className="flex items-start gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-background ${meta.tone}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold">{item.label || meta.label}</p>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      dir="ltr"
                      className="mt-0.5 block truncate text-[11px] text-muted-foreground hover:text-primary"
                    >
                      {item.url}
                    </a>
                    <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${item.status === "active" ? "bg-emerald-500/15 text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                      {item.status === "active" ? "ظاهر للزوار" : "مخفي"}
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold hover:bg-muted"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> فتح
                  </a>
                  <button
                    onClick={() => setForm({ ...item, raw_url: undefined })}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold hover:bg-muted"
                  >
                    <Pencil className="h-3.5 w-3.5" /> تعديل
                  </button>
                  <button
                    onClick={() => remove(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/40 px-2.5 py-1.5 text-[11px] font-bold text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> حذف
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}