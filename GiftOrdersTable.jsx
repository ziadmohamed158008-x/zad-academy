import { useEffect, useState } from "react";
import { Loader2, Search, Download, ChevronLeft } from "lucide-react";
import { GIFT_STATUS_LABEL, GIFT_STATUS_STYLE } from "@/lib/gifts";
import { api } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";

const FILTERS = [
  ["", "الكل"],
  ["pending", "جديد"],
  ["approved", "موافق"],
  ["preparing", "تجهيز"],
  ["ready", "جاهز"],
  ["delivered", "تم التسليم"],
  ["cancelled", "ملغي"],
];

export default function GiftOrdersTable({ onOpen, onError, reloadKey }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await api("zadStaff", "giftsAdmin.orders", { status, search });
      setItems(res.items);
    } catch (err) {
      onError?.(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status, reloadKey]);

  const searchNow = (e) => {
    e.preventDefault();
    load();
  };

  const exportCsv = () => {
    const head = ["رقم الطلب", "الطالب", "الكود", "الصف", "الهاتف", "الهدية", "النقاط", "التاريخ", "الحالة", "الموظف"];
    const lines = [head.join(",")].concat(
      items.map((o) => [o.order_no || "", o.student_name || "", o.student_code || "", o.student_grade || "", o.student_phone || "", o.reward_title || "", o.cost_points || 0, String(o.created_date || "").slice(0, 10), GIFT_STATUS_LABEL[o.status] || o.status, o.delivered_by || o.processed_by || ""]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")),
    );
    const blob = new Blob([`\ufeff${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gift-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3">
      <form onSubmit={searchNow} className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[180px] flex-1">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="اسم الطالب / الكود / رقم الطلب" className="w-full rounded-xl border border-border bg-background/70 py-2 pr-9 pl-3 text-xs outline-none focus:border-primary" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-border bg-background/70 px-3 py-2 text-xs">
          {FILTERS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <button type="submit" className="press rounded-xl border border-border px-3 py-2 text-xs font-bold">بحث</button>
        <button type="button" onClick={exportCsv} className="press inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-bold"><Download className="h-3.5 w-3.5" /> تصدير</button>
      </form>

      {loading ? (
        <div className="grid place-items-center rounded-2xl border border-border bg-card/40 py-14"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <div className="empty-float mx-auto mb-2 text-4xl">📦</div>
          <p className="text-sm font-bold">مفيش طلبات في الفلتر ده</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[760px] text-right text-[11px]">
            <thead className="bg-muted/50 text-[10px] text-muted-foreground">
              <tr>
                {["رقم الطلب", "الطالب", "الصف", "الهدية", "النقاط", "التاريخ", "الحالة", ""].map((h) => <th key={h} className="px-3 py-2 font-bold">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {items.map((o) => (
                <tr key={o.id} className="border-t border-border hover:bg-muted/30">
                  <td className="px-3 py-2 font-bold" dir="ltr">{o.order_no}</td>
                  <td className="px-3 py-2">
                    <p className="font-bold">{o.student_name}</p>
                    <p className="text-[10px] text-muted-foreground" dir="ltr">{o.student_code}</p>
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{o.student_grade || "—"}</td>
                  <td className="px-3 py-2">{o.reward_title}</td>
                  <td className="px-3 py-2 font-bold" dir="ltr">{o.cost_points}</td>
                  <td className="px-3 py-2 text-muted-foreground" dir="ltr">{fmtDateTime(o.created_date)}</td>
                  <td className="px-3 py-2"><span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${GIFT_STATUS_STYLE[o.status]}`}>{GIFT_STATUS_LABEL[o.status]}</span></td>
                  <td className="px-3 py-2">
                    <button onClick={() => onOpen(o.id)} className="press inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[10px] font-bold">تفاصيل <ChevronLeft className="h-3 w-3" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}