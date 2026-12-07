import { useEffect, useState } from "react";
import { Loader2, Save, Plus, Trash2, Headphones } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { api } from "@/lib/session";
import notify from "@/lib/toast";

const EMPTY = {
  title: "الدعم الفني",
  intro: "",
  whatsapp: "",
  phone: "",
  email: "",
  hours: "",
  address: "",
  steps: "",
  faqs: [],
};

export default function AdminSupport() {
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("zadStaff", "supportPage.get")
      .then((data) => setForm({ ...EMPTY, ...(data.page || {}) }))
      .catch((err) => {
        notify.error("تعذر تحميل صفحة الدعم", err.message);
        setForm(EMPTY);
      });
  }, []);

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const save = async () => {
    setBusy(true);
    try {
      const data = await api("zadStaff", "supportPage.save", form);
      setForm({ ...EMPTY, ...(data.page || {}) });
      notify.success("تم حفظ صفحة الدعم الفني ✅", "التعديلات ظهرت على الصفحة الرئيسية");
    } catch (err) {
      notify.error("تعذر الحفظ", err.message);
    } finally {
      setBusy(false);
    }
  };

  const setFaq = (index, patch) => {
    const faqs = (form.faqs || []).map((f, i) => (i === index ? { ...f, ...patch } : f));
    set({ faqs });
  };

  if (!form) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="صفحة الدعم الفني"
        description="المحتوى اللي بيظهر للزوار في صفحة الدعم — أرقام التواصل، الخطوات، والأسئلة المتكررة"
        action={
          <button
            onClick={save}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} حفظ
          </button>
        }
      />

      <div className="space-y-3 rounded-2xl border border-border bg-card/60 p-4">
        <Field label="عنوان الصفحة">
          <input value={form.title} onChange={(e) => set({ title: e.target.value })} className={inputCls} />
        </Field>

        <Field label="كلمة الترحيب والشرح">
          <textarea value={form.intro} onChange={(e) => set({ intro: e.target.value })} rows={3} className={inputCls} />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="رقم واتساب الدعم">
            <input value={form.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} dir="ltr" inputMode="tel" className={`${inputCls} text-left`} />
          </Field>
          <Field label="رقم التليفون">
            <input value={form.phone} onChange={(e) => set({ phone: e.target.value })} dir="ltr" inputMode="tel" className={`${inputCls} text-left`} />
          </Field>
          <Field label="البريد الإلكتروني (اختياري)">
            <input value={form.email} onChange={(e) => set({ email: e.target.value })} dir="ltr" className={`${inputCls} text-left`} />
          </Field>
          <Field label="مواعيد العمل">
            <input value={form.hours} onChange={(e) => set({ hours: e.target.value })} className={inputCls} />
          </Field>
        </div>

        <Field label="العنوان (اختياري)">
          <input value={form.address} onChange={(e) => set({ address: e.target.value })} className={inputCls} />
        </Field>

        <Field label="خطوات حل المشكلة (كل خطوة في سطر)">
          <textarea value={form.steps} onChange={(e) => set({ steps: e.target.value })} rows={4} className={inputCls} />
        </Field>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-bold">الأسئلة المتكررة</span>
            <button
              onClick={() => set({ faqs: [...(form.faqs || []), { q: "", a: "" }] })}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[10px] font-bold text-muted-foreground hover:text-foreground"
            >
              <Plus className="h-3 w-3" /> سؤال جديد
            </button>
          </div>
          <div className="grid gap-2">
            {(form.faqs || []).map((faq, index) => (
              <div key={index} className="rounded-xl border border-border/70 bg-background/50 p-2.5">
                <div className="flex items-center gap-2">
                  <input
                    value={faq.q || ""}
                    onChange={(e) => setFaq(index, { q: e.target.value })}
                    placeholder="السؤال"
                    className={`${inputCls} font-bold`}
                  />
                  <button
                    onClick={() => set({ faqs: form.faqs.filter((_, i) => i !== index) })}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-rose-500/40 text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  value={faq.a || ""}
                  onChange={(e) => setFaq(index, { a: e.target.value })}
                  placeholder="الإجابة"
                  rows={2}
                  className={`${inputCls} mt-2`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-foreground">
        <Headphones className="h-3.5 w-3.5" /> الصفحة تظهر للزوار على /support ومن رابط «الدعم الفني» في الرئيسية.
      </p>
    </div>
  );
}

const inputCls = "w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-[11px] outline-none transition focus:border-primary";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold">{label}</span>
      {children}
    </label>
  );
}