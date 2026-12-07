import { useEffect, useState } from "react";
import { Loader2, MonitorSmartphone, ShieldAlert, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import { fmtDateTime } from "@/lib/format";

export default function PortalDevices() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "devices")
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const { items = [], limit = 3 } = data;

  return (
    <div>
      <PageHeader
        title="أجهزتي"
        description={`الحساب مسموح له بـ ${limit} أجهزة كحد أقصى — وده بيحمي حسابك من المشاركة`}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <p className="text-[11px] text-muted-foreground">الأجهزة المستخدمة</p>
          <p className="mt-1 font-heading text-2xl font-extrabold">{items.length} / {limit}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card/60 p-4 sm:col-span-2">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
            <ShieldAlert className="h-3.5 w-3.5" /> مهم
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            لو سجّلت الدخول من جهاز رابع، الحساب يتوقف تلقائيًا. التفعيل بيتم من الإدارة أو المساعد الذكي،
            وعند التفعيل بيتم مسح الأجهزة القديمة وتسجيل الأجهزة من جديد.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="لسه مفيش أجهزة مسجلة" description="أول ما تسجّل دخول من جهاز، هيظهر هنا باسمه." />
      ) : (
        <div className="space-y-2">
          {items.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card/60 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
                  <MonitorSmartphone className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{d.label || "جهاز"}</p>
                  <p className="text-[10px] text-muted-foreground">
                    آخر استخدام: {d.last_seen ? fmtDateTime(d.last_seen) : "—"}
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                <ShieldCheck className="h-3 w-3" /> مفعّل
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}