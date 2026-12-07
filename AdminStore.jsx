import { useCallback, useEffect, useState } from "react";
import { BookOpen, Loader2, Pencil, Plus, Trash2, Ticket, Receipt, QrCode, BarChart3 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Modal from "@/components/Modal";
import StoreBookForm from "@/components/admin/StoreBookForm";
import StoreCodesPanel from "@/components/admin/StoreCodesPanel";
import StoreOrdersPanel from "@/components/admin/StoreOrdersPanel";
import StoreDelivery from "@/components/admin/StoreDelivery";
import StoreStats from "@/components/admin/store/StoreStats";
import { api } from "@/lib/session";
import { money } from "@/lib/format";

const TABS = [
  { value: "stats", label: "الإحصائيات", icon: BarChart3 },
  { value: "books", label: "الكتب", icon: BookOpen },
  { value: "codes", label: "أكواد الشراء", icon: Ticket },
  { value: "orders", label: "الطلبات", icon: Receipt },
  { value: "delivery", label: "التسليم بالـ QR", icon: QrCode },
];

const blank = { title: "", author: "", description: "", price_piastres: 0, cover_url: "", stock: 0, grade: "", category: "book", status: "available" };

export default function AdminStore() {
  const [tab, setTab] = useState("books");
  const [books, setBooks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      const [b, o] = await Promise.all([api("zadStaff", "store.books"), api("zadStaff", "store.orders", {})]);
      setBooks(b.items);
      setOrders(o.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await api("zadStaff", "store.book_save", editing);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (book) => {
    if (!window.confirm(`حذف «${book.title}» وكل أكواده؟`)) return;
    try {
      await api("zadStaff", "store.book_delete", { id: book.id });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="ZAD STORE"
        description="كتب الأكاديمية: البيع والحجز، أكواد الشراء، والطلبات والتسليم"
        action={
          <button onClick={() => setEditing({ ...blank })} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
            <Plus className="h-4 w-4" /> كتاب جديد
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.value}
            onClick={() => setTab(item.value)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-[11px] font-bold ${
              tab === item.value ? "border-primary bg-primary/10 text-primary" : "border-border bg-card/50 text-muted-foreground"
            }`}
          >
            <item.icon className="h-4 w-4" /> {item.label}
          </button>
        ))}
      </div>

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      {loading ? (
        <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : tab === "books" ? (
        books.length === 0 ? (
          <EmptyState title="لا كتب في المتجر" description="ابدأ بإضافة أول كتاب وأكواد الشراء بتاعته." />
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {books.map((b) => (
              <div key={b.id} className="rounded-2xl border border-border bg-card/60 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-heading text-sm font-bold">{b.title}</p>
                    <p className="text-[10px] text-muted-foreground">{b.grade || "كل الصفوف"} • {b.status === "available" ? "معروض" : "مخفي"}</p>
                    <p className="mt-1 text-[11px] font-bold text-accent">{money(b.price_piastres)} • متاح {b.stock} • أكواد {b.unused_codes}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => setEditing({ ...b })} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground"><Pencil className="h-3.5 w-3.5" /></button>
                    <button onClick={() => remove(b)} className="grid h-8 w-8 place-items-center rounded-lg border border-rose-500/40 text-rose-400"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : tab === "stats" ? (
        <StoreStats />
      ) : tab === "codes" ? (
        <StoreCodesPanel books={books} onError={setError} />
      ) : tab === "orders" ? (
        <StoreOrdersPanel orders={orders} reload={load} onError={setError} />
      ) : (
        <StoreDelivery onError={setError} reload={load} />
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? "تعديل الكتاب" : "كتاب جديد"}
        wide
        footer={
          <>
            <button onClick={() => setEditing(null)} className="rounded-xl border border-border px-4 py-2 text-xs font-bold text-muted-foreground">إلغاء</button>
            <button onClick={save} disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60">
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} حفظ
            </button>
          </>
        }
      >
        {editing && <StoreBookForm value={editing} onChange={setEditing} />}
      </Modal>
    </div>
  );
}