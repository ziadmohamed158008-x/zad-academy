import { useEffect, useState } from "react";
import { Plus, Loader2, UserCog, Ban, CheckCircle2, Pencil, Eye, Trash2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import { api } from "@/lib/session";
import { PERMISSION_LABELS } from "@/lib/constants";
import { STAFF_PAGES, pageLabel } from "@/lib/staffPages";

const blank = { full_name: "", email: "", password: "", permissions: [], allowed_pages: [], status: "active" };

export default function AdminAssistants() {
  const [items, setItems] = useState([]);
  const [catalog, setCatalog] = useState(Object.keys(PERMISSION_LABELS));
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await api("zadStaff", "assistants.list", {});
      setItems(res.items);
      if (res.permissions_catalog?.length) setCatalog(res.permissions_catalog);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const togglePage = (key) => {
    setForm((f) => ({
      ...f,
      allowed_pages: (f.allowed_pages || []).includes(key)
        ? f.allowed_pages.filter((p) => p !== key)
        : [...(f.allowed_pages || []), key],
    }));
  };

  const togglePermission = (perm) => {
    setForm((f) => ({
      ...f,
      permissions: f.permissions.includes(perm)
        ? f.permissions.filter((p) => p !== perm)
        : [...f.permissions, perm],
    }));
  };

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      await api("zadStaff", "assistants.save", form);
      setForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleStatus = async (item) => {
    const next = item.status === "active" ? "disabled" : "active";
    if (!window.confirm(next === "disabled" ? "إيقاف حساب المساعد؟" : "تنشيط الحساب؟")) return;
    try {
      await api("zadStaff", "assistants.status", { id: item.id, status: next });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeAssistant = async (item) => {
    if (!window.confirm(`حذف المساعد ${item.full_name} نهائيًا؟`)) return;
    try {
      await api("zadStaff", "assistants.delete", { id: item.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="المساعدون والصلاحيات"
        description="كل مساعد يملك الصلاحيات المحددة فقط — لا صلاحيات تلقائية"
        action={
          <button onClick={() => setForm({ ...blank })} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> مساعد جديد
          </button>
        }
      />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-16"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="لا يوجد مساعدون" description="أضف مساعدًا وحدد صلاحياته بدقة." />
      ) : (
        <div className="space-y-2">
          {items.map((a) => (
            <div key={a.id} className="rounded-2xl border border-border bg-card/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-2 font-heading text-base font-bold"><UserCog className="h-4 w-4 text-accent" /> {a.full_name}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground" dir="ltr">{a.email}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {(a.permissions || []).length === 0 ? (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">بدون صلاحيات</span>
                    ) : (
                      a.permissions.map((p) => (
                        <span key={p} className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">{PERMISSION_LABELS[p] || p}</span>
                      ))
                    )}
                  </div>
                  <p className="mt-1.5 text-[10px] text-muted-foreground">
                    الصفحات: {(a.allowed_pages || []).length ? (a.allowed_pages || []).map(pageLabel).join(" • ") : "بدون صفحات"}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setViewing(a)} title="عرض" className="grid h-8 w-8 place-items-center rounded-lg border border-border hover:bg-muted"><Eye className="h-3.5 w-3.5" /></button>
                  <button onClick={() => setForm({ ...a, password: "" })} title="تعديل" className="grid h-8 w-8 place-items-center rounded-lg border border-border hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => toggleStatus(a)} title={a.status === "active" ? "إيقاف" : "تنشيط"} className={`grid h-8 w-8 place-items-center rounded-lg border border-border hover:bg-muted ${a.status === "active" ? "text-rose-400" : "text-emerald-400"}`}>
                    {a.status === "active" ? <Ban className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                  </button>
                  <button onClick={() => removeAssistant(a)} title="حذف نهائي" className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-400 hover:bg-rose-500/10"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="بيانات المساعد">
        {viewing && (
          <div className="space-y-3 text-sm">
            <div>
              <p className="font-heading text-base font-bold">{viewing.full_name}</p>
              <p className="mt-1 text-[11px] text-muted-foreground" dir="ltr">{viewing.email}</p>
            </div>
            <p className="text-xs">
              الحالة:{" "}
              <span className={viewing.status === "active" ? "font-bold text-emerald-400" : "font-bold text-rose-400"}>
                {viewing.status === "active" ? "نشط" : "موقوف"}
              </span>
            </p>
            <div>
              <p className="mb-1.5 text-xs font-bold">الصلاحيات</p>
              <div className="flex flex-wrap gap-1">
                {(viewing.permissions || []).length === 0 ? (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">بدون صلاحيات</span>
                ) : viewing.permissions.map((perm) => (
                  <span key={perm} className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">{PERMISSION_LABELS[perm] || perm}</span>
                ))}
              </div>
            </div>
            {viewing.created_date && (
              <p className="text-[11px] text-muted-foreground">أُضيف في {viewing.created_date.slice(0, 10)}</p>
            )}
          </div>
        )}
      </Modal>

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? "تعديل المساعد" : "مساعد جديد"}>
        {form && (
          <div className="space-y-3">
            <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="الاسم" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="البريد الإلكتروني للدخول" dir="ltr" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-left text-sm" />
            <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={form.id ? "كلمة مرور جديدة (اختياري)" : "كلمة المرور"} type="text" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />

            <div>
              <p className="mb-2 text-xs font-bold">الصلاحيات</p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {catalog.map((perm) => (
                  <label key={perm} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-[11px] font-semibold">
                    <input type="checkbox" checked={form.permissions?.includes(perm)} onChange={() => togglePermission(perm)} />
                    {PERMISSION_LABELS[perm] || perm}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-bold">الصفحات المسموحة</p>
                <button
                  onClick={() => setForm({ ...form, allowed_pages: form.allowed_pages?.length ? [] : STAFF_PAGES.map((page) => page.key) })}
                  className="text-[10px] font-bold text-primary"
                >
                  {form.allowed_pages?.length ? "إلغاء الكل" : "تحديد الكل"}
                </button>
              </div>
              <div className="grid max-h-56 gap-1.5 overflow-y-auto pe-1 sm:grid-cols-2">
                {STAFF_PAGES.map((page) => (
                  <label key={page.key} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-[11px] font-semibold">
                    <input type="checkbox" checked={(form.allowed_pages || []).includes(page.key)} onChange={() => togglePage(page.key)} />
                    {page.label}
                  </label>
                ))}
              </div>
              <p className="mt-1.5 text-[10px] text-muted-foreground">أي صفحة مش محددة مش هتظهر للمساعد في القائمة.</p>
            </div>

            <button onClick={save} disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} حفظ
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}