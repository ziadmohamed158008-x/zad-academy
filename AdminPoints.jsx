import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Plus, Star, Gift, Trophy, Trash2, Check, X, Flame, History } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import PointsControlPanel from "@/components/admin/PointsControlPanel";
import PointsLevels from "@/components/admin/PointsLevels";
import PointsAchievements from "@/components/admin/PointsAchievements";
import { api } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";

const emptyForm = { id: "", title: "", description: "", cost_points: 50, status: "active" };

export default function AdminPoints() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState("");

  const load = () => api("zadStaff", "points.control", {}).then(setData).catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "rewards.save", form);
      setOpen(false);
      setForm(emptyForm);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (reward) => {
    if (!window.confirm(`حذف مكافأة «${reward.title}»؟`)) return;
    setBusy(reward.id);
    try {
      await api("zadStaff", "rewards.delete", { id: reward.id });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const decide = async (redemption, status) => {
    setBusy(redemption.id);
    try {
      await api("zadStaff", "redemption.status", { id: redemption.id, status });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  if (!data && !error) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!data) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;

  const pending = data.redemptions.filter((r) => r.status === "pending");

  return (
    <div className="space-y-4">
      <PageHeader
        title="النقاط والمكافآت"
        description="حدد نقاط الدروس والامتحانات والمكافآت القابلة للاستبدال"
        action={
          <button onClick={() => { setForm(emptyForm); setOpen(true); }} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> مكافأة جديدة
          </button>
        }
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <PointsControlPanel data={data} onChange={load} />

      <div className="grid gap-4 lg:grid-cols-2">
        <PointsLevels items={data.levels || []} onChange={load} />
        <PointsAchievements items={data.achievements || []} onChange={load} />
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><History className="h-4 w-4 text-primary" /> سجل النقاط ({data.entries.length})</p>
        {data.entries.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">لا حركات نقاط بعد.</p>
        ) : (
          <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
            {data.entries.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2 text-[11px]">
                <div className="min-w-0">
                  <p className="truncate font-bold">{entry.student_name || "طالب"} — {entry.reason || entry.kind}</p>
                  <p className="text-[10px] text-muted-foreground">بواسطة {entry.actor || "النظام"} • {fmtDateTime(entry.created_date)}</p>
                </div>
                <span className={`shrink-0 font-bold ${entry.amount >= 0 ? "text-emerald-400" : "text-rose-400"}`} dir="ltr">
                  {entry.amount >= 0 ? `+${entry.amount}` : entry.amount}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><Gift className="h-4 w-4 text-accent" /> المكافآت ({data.rewards.length})</p>
        {data.rewards.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">أضف مكافأة ليستبدلها الطلاب بنقاطهم (مثل: حصة مجانية، كتاب، خصم على كورس).</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {data.rewards.map((r) => (
              <div key={r.id} className="rounded-xl border border-border bg-background/50 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold">{r.title}</p>
                    {r.description && <p className="mt-1 text-[11px] text-muted-foreground">{r.description}</p>}
                  </div>
                  <span className="shrink-0 rounded-full bg-accent/15 px-2 py-1 text-[10px] font-bold text-accent" dir="ltr">{r.cost_points}</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <span className={`text-[10px] font-bold ${r.status === "active" ? "text-emerald-400" : "text-muted-foreground"}`}>{r.status === "active" ? "متاحة" : "موقوفة"}</span>
                  <button onClick={() => { setForm({ ...emptyForm, ...r }); setOpen(true); }} className="mr-auto text-[11px] font-bold text-primary">تعديل</button>
                  <button onClick={() => remove(r)} disabled={busy === r.id} className="inline-flex items-center gap-1 text-[11px] font-bold text-destructive disabled:opacity-60">
                    <Trash2 className="h-3.5 w-3.5" /> حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><Star className="h-4 w-4 text-primary" /> طلبات الاستبدال {pending.length > 0 && <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-400">{pending.length} جديد</span>}</p>
        {data.redemptions.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">لا طلبات استبدال بعد.</p>
        ) : (
          <div className="space-y-2">
            {data.redemptions.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold">{r.student_name} — {r.reward_title}</p>
                  <p className="text-[10px] text-muted-foreground" dir="ltr">{r.student_code} • {r.cost_points} pts • {fmtDateTime(r.created_date)}</p>
                </div>
                {r.status === "pending" ? (
                  <div className="flex items-center gap-2">
                    <button onClick={() => decide(r, "fulfilled")} disabled={busy === r.id} className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-bold text-emerald-400 disabled:opacity-60">
                      <Check className="h-3.5 w-3.5" /> تنفيذ
                    </button>
                    <button onClick={() => decide(r, "rejected")} disabled={busy === r.id} className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-bold text-rose-400 disabled:opacity-60">
                      <X className="h-3.5 w-3.5" /> رفض وإرجاع النقاط
                    </button>
                  </div>
                ) : (
                  <span className={`text-[11px] font-bold ${r.status === "fulfilled" ? "text-emerald-400" : "text-rose-400"}`}>
                    {r.status === "fulfilled" ? "تم التنفيذ" : "مرفوض"}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold"><Trophy className="h-4 w-4 text-accent" /> أفضل الطلاب بالنقاط</p>
        {data.top.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">لا طلاب بعد.</p>
        ) : (
          <div className="space-y-1.5">
            {data.top.map((s, i) => (
              <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/50 px-3 py-2 text-[11px]">
                <span className="flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-muted text-[10px] font-bold" dir="ltr">{i + 1}</span>
                  {s.full_name}
                  <span className="font-mono text-[10px] text-muted-foreground" dir="ltr">{s.code}</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-amber-400"><Flame className="h-3 w-3" /> <span dir="ltr">{s.streak_days}</span></span>
                  <span className="font-bold text-primary" dir="ltr">{s.points}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={form.id ? "تعديل مكافأة" : "مكافأة جديدة"}
        description="اكتب اسم المكافأة وعدد النقاط المطلوبة لاستبدالها"
        footer={
          <>
            <button onClick={() => setOpen(false)} className="rounded-xl border border-border px-4 py-2 text-xs font-bold">إلغاء</button>
            <button onClick={save} disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60">
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} حفظ
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-bold">اسم المكافأة</span>
            <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" placeholder="حصة سنتر مجانية" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold">الوصف</span>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold">النقاط المطلوبة</span>
              <input type="number" min="1" value={form.cost_points} onChange={(e) => setForm((f) => ({ ...f, cost_points: Number(e.target.value || 0) }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm" dir="ltr" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold">الحالة</span>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="w-full rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-sm">
                <option value="active">متاحة</option>
                <option value="inactive">موقوفة</option>
              </select>
            </label>
          </div>
        </div>
      </Modal>
    </div>
  );
}