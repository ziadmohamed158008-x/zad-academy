import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { api } from "@/lib/session";
import notify from "@/lib/toast";
import { cn } from "@/lib/utils";

// فورم إضافة/تعديل موظف دعم فني: بياناته + البيانات اللي يشوفها ويعدلها + ردوده السريعة
export default function SupportAgentForm({ agent, viewFields, editFields, onSaved, onCancel }) {
  const [form, setForm] = useState({
    id: agent?.id || "",
    full_name: agent?.full_name || "",
    email: agent?.email || "",
    phone: agent?.phone || "",
    password: "",
    status: agent?.status || "active",
    support_view: agent?.support_view || viewFields.map((f) => f.key),
    support_edit: agent?.support_edit || [],
    quick_replies: (agent?.support_quick_replies || []).join("\n"),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const toggle = (key, field) => {
    const list = form[field];
    set({ [field]: list.includes(key) ? list.filter((k) => k !== key) : [...list, key] });
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "supportAgents.save", {
        id: form.id || undefined,
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        password: form.password || undefined,
        status: form.status,
        support_view: form.support_view,
        support_edit: form.support_edit,
        support_quick_replies: form.quick_replies.split("\n").map((line) => line.trim()).filter(Boolean),
      });
      notify.success(form.id ? "تم تحديث حساب الدعم ✅" : "تم إنشاء حساب الدعم ✅", "الموظف يقدر يدخل من صفحة الدخول ويستقبل المحادثات");
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="اسم الموظف (اللي هيظهر في الشات)">
          <input value={form.full_name} onChange={(e) => set({ full_name: e.target.value })} placeholder="مثال: زياد" className={inputCls} />
        </Field>
        <Field label="البريد الإلكتروني (للدخول)">
          <input value={form.email} onChange={(e) => set({ email: e.target.value })} dir="ltr" className={`${inputCls} text-left`} />
        </Field>
        <Field label={form.id ? "كلمة مرور جديدة (اختياري)" : "كلمة المرور"}>
          <input value={form.password} onChange={(e) => set({ password: e.target.value })} type="password" dir="ltr" className={`${inputCls} text-left`} />
        </Field>
        <Field label="رقم التواصل (اختياري)">
          <input value={form.phone} onChange={(e) => set({ phone: e.target.value })} dir="ltr" inputMode="tel" className={`${inputCls} text-left`} />
        </Field>
      </div>

      <div className="mt-3">
        <p className="mb-1.5 text-[10px] font-bold text-muted-foreground">بيانات اللي بيكلمه يقدر يشوفها</p>
        <div className="flex flex-wrap gap-1.5">
          {viewFields.map((field) => (
            <Chip key={field.key} active={form.support_view.includes(field.key)} onClick={() => toggle(field.key, "support_view")} label={field.label} />
          ))}
        </div>
      </div>

      <div className="mt-3">
        <p className="mb-1.5 text-[10px] font-bold text-muted-foreground">بيانات يقدر يعدّلها في حساب الطالب</p>
        <div className="flex flex-wrap gap-1.5">
          {editFields.map((field) => (
            <Chip key={field.key} active={form.support_edit.includes(field.key)} onClick={() => toggle(field.key, "support_edit")} label={field.label} />
          ))}
        </div>
      </div>

      <div className="mt-3">
        <Field label="ردود سريعة (كل رد في سطر) — أول رد ترحيبي بيتكتب تلقائي باسمه">
          <textarea
            value={form.quick_replies}
            onChange={(e) => set({ quick_replies: e.target.value })}
            rows={4}
            placeholder={"لحظة واحدة بتراجع بياناتك 🙏\nالمشكلة اتحلت ✅ جرّب تاني وقولي النتيجة."}
            className={inputCls}
          />
        </Field>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => set({ status: form.status === "active" ? "disabled" : "active" })}
          className={cn(
            "rounded-lg border px-3 py-1.5 text-[10px] font-bold",
            form.status === "active" ? "border-emerald-500/40 text-emerald-400" : "border-amber-500/40 text-amber-400",
          )}
        >
          {form.status === "active" ? "الحساب شغّال" : "الحساب موقوف"}
        </button>
        <div className="flex gap-2">
          {onCancel && (
            <button type="button" onClick={onCancel} className="rounded-xl border border-border px-3 py-2 text-[11px] font-bold hover:bg-muted">
              إلغاء
            </button>
          )}
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {form.id ? "حفظ التعديلات" : "إنشاء الحساب"}
          </button>
        </div>
      </div>

      {error && <p className="mt-2 rounded-lg border border-destructive/40 bg-destructive/10 px-2.5 py-1.5 text-[10px] font-bold text-destructive">{error}</p>}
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

function Chip({ active, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-lg border px-2 py-1 text-[10px] font-bold transition",
        active ? "border-primary bg-primary/15 text-primary" : "border-border bg-background/60 text-muted-foreground",
      )}
    >
      {label}
    </button>
  );
}