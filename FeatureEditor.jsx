import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import Modal from "@/components/Modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ROLES = [
  { value: "student", label: "طلاب" },
  { value: "parent", label: "أولياء أمور" },
  { value: "assistant", label: "مساعدين" },
  { value: "admin", label: "إدارة" },
];

const TRACKS = [
  { value: "general", label: "عامة" },
  { value: "baccalaureate", label: "بكالوريا" },
];

const STATUSES = [
  { value: "active", label: "مفعّلة" },
  { value: "disabled", label: "موقوفة" },
  { value: "hidden", label: "مخفية" },
];

const emptyForm = {
  name: "", description: "", status: "active", audience: [], tracks: [],
  grades: "", expires_at: "", order: 0, note: "",
};

export default function FeatureEditor({ feature, open, onClose, onSave, saving }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!open || !feature) return;
    setForm({
      name: feature.name || "",
      description: feature.description || "",
      status: feature.status || "active",
      audience: feature.audience || [],
      tracks: feature.tracks || [],
      grades: (feature.grades || []).join(", "),
      expires_at: feature.expires_at ? String(feature.expires_at).slice(0, 10) : "",
      order: feature.order || 0,
      note: feature.note || "",
    });
  }, [open, feature]);

  const toggle = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: current[field].includes(value)
        ? current[field].filter((item) => item !== value)
        : [...current[field], value],
    }));
  };

  const submit = () => {
    onSave({
      id: feature?.id,
      name: form.name.trim(),
      description: form.description,
      status: form.status,
      audience: form.audience,
      tracks: form.tracks,
      grades: form.grades.split(",").map((item) => item.trim()).filter(Boolean),
      expires_at: form.expires_at,
      order: Number(form.order) || 0,
      note: form.note,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تخصيص الميزة"
      description={feature?.key}
      wide
      footer={(
        <>
          <Button variant="outline" onClick={onClose}>إلغاء</Button>
          <Button onClick={submit} disabled={saving || !form.name.trim()}>
            {saving ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Save className="ml-2 h-4 w-4" />}
            حفظ التخصيص
          </Button>
        </>
      )}
    >
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-bold text-muted-foreground">اسم الميزة</label>
          <input
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-muted-foreground">الوصف</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-muted-foreground">الحالة</label>
            <select
              value={form.status}
              onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            >
              {STATUSES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-muted-foreground">ترتيب الظهور</label>
            <input
              type="number"
              value={form.order}
              onChange={(event) => setForm((current) => ({ ...current, order: event.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-muted-foreground">الجمهور المستهدف</label>
          <div className="flex flex-wrap gap-2">
            {ROLES.map((role) => (
              <button
                key={role.value}
                type="button"
                onClick={() => toggle("audience", role.value)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-bold transition",
                  form.audience.includes(role.value)
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border text-muted-foreground hover:bg-muted",
                )}
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-muted-foreground">المسارات</label>
          <div className="flex flex-wrap gap-2">
            {TRACKS.map((track) => (
              <button
                key={track.value}
                type="button"
                onClick={() => toggle("tracks", track.value)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-bold transition",
                  form.tracks.includes(track.value)
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border text-muted-foreground hover:bg-muted",
                )}
              >
                {track.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-muted-foreground">الصفوف (بينهم فاصلة)</label>
            <input
              value={form.grades}
              onChange={(event) => setForm((current) => ({ ...current, grades: event.target.value }))}
              placeholder="مثال: الثالث الإعدادي, الأول الثانوي"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-muted-foreground">تاريخ انتهاء التفعيل</label>
            <input
              type="date"
              value={form.expires_at}
              onChange={(event) => setForm((current) => ({ ...current, expires_at: event.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-muted-foreground">ملاحظات الإدارة</label>
          <textarea
            rows={2}
            value={form.note}
            onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>
    </Modal>
  );
}