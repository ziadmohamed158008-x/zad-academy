import { useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Trash2, MapPin, Phone, Building2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import CenterGroups from "./CenterGroups";
import { api } from "@/lib/session";

const blank = { name: "", address: "", phone: "", notes: "", status: "active" };

export default function AdminCenters() {
  const [centers, setCenters] = useState(null);
  const [form, setForm] = useState(null);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    api("zadStaff", "centers.list")
      .then((res) => setCenters(res.items))
      .catch((err) => setError(err.message));
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "centers.save", form);
      setForm(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (center) => {
    if (!window.confirm(`حذف سنتر "${center.name}" وكل مجموعاته؟`)) return;
    try {
      await api("zadStaff", "centers.delete", { id: center.id });
      if (selected === center.id) setSelected(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="السناتر والمجموعات"
        description="أضف السناتر، ثم أنشئ المجموعات داخل كل سنتر واخترها مباشرة عند تسجيل الطالب"
        action={
          <button onClick={() => setForm({ ...blank })} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> سنتر جديد
          </button>
        }
      />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {!centers ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      ) : centers.length === 0 ? (
        <EmptyState title="لا سناتر بعد" description="ابدأ بإضافة أول سنتر ثم أضف المجموعات بداخله." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {centers.map((c) => (
            <div key={c.id} className="rounded-2xl border border-border bg-card/60 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-2 font-heading text-base font-bold">
                    <Building2 className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate">{c.name}</span>
                  </p>
                  <div className="mt-1.5 space-y-1 text-[11px] text-muted-foreground">
                    {c.address && <p className="inline-flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {c.address}</p>}
                    {c.phone && <p className="inline-flex items-center gap-1.5" dir="ltr"><Phone className="h-3 w-3" /> {c.phone}</p>}
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button onClick={() => setForm({ ...blank, ...c })} className="grid h-8 w-8 place-items-center rounded-lg border border-border"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => remove(c)} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>

              <button
                onClick={() => setSelected(selected === c.id ? null : c.id)}
                className={`mt-3 w-full rounded-xl border px-3 py-2 text-[11px] font-bold transition ${selected === c.id ? "border-primary/50 bg-primary/10 text-primary" : "border-border bg-background/50"}`}
              >
                {selected === c.id ? "إخفاء المجموعات" : "إدارة المجموعات"}
              </button>

              {selected === c.id && <CenterGroups centerId={c.id} />}
            </div>
          ))}
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? "تعديل السنتر" : "سنتر جديد"}>
        {form && (
          <div className="space-y-3">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="اسم السنتر" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="العنوان" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} dir="ltr" inputMode="tel" placeholder="01012345678" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-left text-sm" />
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="ملاحظات" className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs">
              <option value="active">نشط</option>
              <option value="inactive">موقوف</option>
            </select>
            <button onClick={save} disabled={saving || !form.name} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} حفظ السنتر
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}