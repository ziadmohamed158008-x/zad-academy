import { useState } from "react";
import { Loader2, Save, X, ImagePlus } from "lucide-react";
import { GIFT_CATEGORIES } from "@/lib/gifts";
import { uploadPublicImage } from "@/lib/upload";

const EMPTY = {
  title: "", description: "", image_url: "", category: "custom", cost_points: 100,
  stock: "", max_per_student: 1, pickup_location: "", status: "active", hidden: false, redeem_paused: false,
};

export default function GiftForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState({ ...EMPTY, ...(initial || {}) });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      set("image_url", await uploadPublicImage(file));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (!form.title.trim()) { setError("اسم الهدية مطلوب"); return; }
    if (Number(form.cost_points) < 1) { setError("عدد النقاط لازم يكون ١ على الأقل"); return; }
    setBusy(true);
    setError("");
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="reveal mx-auto mt-6 w-full max-w-lg rounded-3xl border border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-heading text-lg font-extrabold">{initial?.id ? "تعديل هدية" : "إضافة هدية جديدة"}</h3>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><X className="h-4 w-4" /></button>
        </div>

        {error && <p className="mb-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] font-bold text-destructive">{error}</p>}

        <div className="space-y-2.5">
          <Field label="اسم الهدية"><input value={form.title} onChange={(e) => set("title", e.target.value)} className={inputCls} placeholder="مثال: كتاب English Grammar" /></Field>
          <Field label="وصف مختصر"><textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={2} className={inputCls} /></Field>

          <Field label="صورة الهدية">
            <div className="flex items-center gap-2">
              {form.image_url ? <img src={form.image_url} alt="" className="h-14 w-14 rounded-xl object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-xl border border-dashed border-border text-muted-foreground"><ImagePlus className="h-5 w-5" /></span>}
              <label className="press inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-[11px] font-bold">
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />} رفع صورة
                <input type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
              </label>
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-2">
            <Field label="الفئة">
              <select value={form.category} onChange={(e) => set("category", e.target.value)} className={inputCls}>
                {GIFT_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>)}
              </select>
            </Field>
            <Field label="عدد النقاط"><input type="number" min={1} value={form.cost_points} onChange={(e) => set("cost_points", e.target.value)} className={inputCls} dir="ltr" /></Field>
            <Field label="الكمية (فاضي = غير محدود)"><input type="number" min={0} value={form.stock ?? ""} onChange={(e) => set("stock", e.target.value)} className={inputCls} dir="ltr" /></Field>
            <Field label="الحد لكل طالب"><input type="number" min={0} value={form.max_per_student} onChange={(e) => set("max_per_student", e.target.value)} className={inputCls} dir="ltr" /></Field>
          </div>

          <Field label="مكان الاستلام"><input value={form.pickup_location} onChange={(e) => set("pickup_location", e.target.value)} className={inputCls} placeholder="سنتر ZAD ACADEMY — سموحة" /></Field>

          <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-bold">
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={!!form.hidden} onChange={(e) => set("hidden", e.target.checked)} /> إخفاء من المتجر</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={!!form.redeem_paused} onChange={(e) => set("redeem_paused", e.target.checked)} /> إيقاف الاستبدال</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={form.status === "active"} onChange={(e) => set("status", e.target.checked ? "active" : "inactive")} /> مفعّلة</label>
          </div>
        </div>

        <button onClick={submit} disabled={busy} className="press mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ الهدية
        </button>
      </div>
    </div>
  );
}

const inputCls = "w-full rounded-xl border border-border bg-background/70 px-3 py-2 text-sm outline-none focus:border-primary";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-bold text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}