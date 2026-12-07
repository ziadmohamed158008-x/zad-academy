import { useEffect, useState } from "react";
import { Gift, Plus, Loader2, Star, Pencil, Trash2, EyeOff, PauseCircle } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import GiftForm from "@/components/admin/gifts/GiftForm";
import GiftOrdersTable from "@/components/admin/gifts/GiftOrdersTable";
import GiftOrderPanel from "@/components/admin/gifts/GiftOrderPanel";
import { GIFT_STATUS_LABEL } from "@/lib/gifts";
import { categoryLabel, categoryEmoji } from "@/lib/gifts";
import { SkeletonGrid } from "@/components/motion/Skeleton";
import { api } from "@/lib/session";

export default function AdminGifts() {
  const [tab, setTab] = useState("orders");
  const [stats, setStats] = useState(null);
  const [rewards, setRewards] = useState([]);
  const [form, setForm] = useState(null);
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setError("");
    try {
      const [s, r] = await Promise.all([
        api("zadStaff", "giftsAdmin.stats"),
        api("zadStaff", "giftsAdmin.list"),
      ]);
      setStats(s);
      setRewards(r.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (payload) => {
    await api("zadStaff", "giftsAdmin.save", payload);
    await load();
  };

  const remove = async (reward) => {
    if (!window.confirm(`حذف «${reward.title}» نهائيًا؟`)) return;
    try {
      await api("zadStaff", "giftsAdmin.delete", { id: reward.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const CARDS = [
    { key: "pending", label: "طلبات جديدة", tone: "text-amber-300" },
    { key: "ready", label: "جاهزة للاستلام", tone: "text-emerald-300" },
    { key: "delivered", label: "تم تسليمها", tone: "text-primary" },
    { key: "cancelled", label: "ملغية", tone: "text-rose-300" },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="ZAD GIFT MANAGEMENT"
        description="إدارة الهدايا وطلبات الاستبدال والتسليم"
        action={<button onClick={() => setForm({})} className="press inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground"><Plus className="h-4 w-4" /> هدية جديدة</button>}
        sticker={null}
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {CARDS.map((c) => (
          <div key={c.key} className="rounded-2xl border border-border bg-card/60 p-3.5">
            <p className="text-[11px] text-muted-foreground">{c.label}</p>
            <p className={`mt-1 font-heading text-2xl font-extrabold ${c.tone}`} dir="ltr">{stats ? stats[c.key] : "—"}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-1 rounded-xl border border-border bg-card/40 p-1">
        {[["orders", "طلبات الهدايا"], ["products", "الهدايا"]].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`press flex-1 rounded-lg py-2 text-xs font-bold transition ${tab === key ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "orders" ? (
        <GiftOrdersTable onOpen={setOrderId} onError={setError} reloadKey={stats?.total} />
      ) : loading ? (
        <SkeletonGrid count={4} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rewards.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-border p-8 text-center">
              <div className="empty-float mx-auto mb-2 text-4xl">🎁</div>
              <p className="text-sm font-bold">مفيش هدايا بعد</p>
              <p className="mt-1 text-[11px] text-muted-foreground">ابدأ بإضافة أول هدية للطلاب.</p>
            </div>
          )}
          {rewards.map((r) => (
            <div key={r.id} className="lift overflow-hidden rounded-2xl border border-border bg-card/60">
              <div className="relative h-28 bg-muted">
                {r.image_url ? <img src={r.image_url} alt={r.title} className="h-28 w-full object-cover" /> : <div className="grid h-28 place-items-center text-3xl">{categoryEmoji(r.category)}</div>}
                {r.hidden && <span className="absolute right-2 top-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-bold"><EyeOff className="inline h-3 w-3" /> مخفية</span>}
                {r.redeem_paused && <span className="absolute left-2 top-2 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-bold"><PauseCircle className="inline h-3 w-3" /> موقوفة</span>}
              </div>
              <div className="p-3">
                <p className="text-sm font-bold">{r.title}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{categoryLabel(r.category)} · <span dir="ltr">{r.stock === null || r.stock === undefined ? "∞" : r.stock} متاح</span></p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-accent" dir="ltr"><Star className="h-3 w-3" /> {r.cost_points}</p>
                <div className="mt-2 flex gap-1.5">
                  <button onClick={() => setForm(r)} className="press inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-border py-1.5 text-[11px] font-bold"><Pencil className="h-3 w-3" /> تعديل</button>
                  <button onClick={() => remove(r)} className="press grid h-8 w-9 place-items-center rounded-lg border border-border text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {stats && (
        <p className="rounded-xl border border-border bg-card/40 px-3 py-2 text-[11px] text-muted-foreground">
          إجمالي النقاط المستبدلة: <b className="text-foreground" dir="ltr">{stats.points_spent}</b> · طلبات قيد التجهيز: <b className="text-foreground" dir="ltr">{stats.preparing}</b>
        </p>
      )}

      {form && <GiftForm initial={form.id ? form : null} onClose={() => setForm(null)} onSave={save} />}
      {orderId && <GiftOrderPanel id={orderId} onClose={() => setOrderId("")} onChanged={load} />}
    </div>
  );
}