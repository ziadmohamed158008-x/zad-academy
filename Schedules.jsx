import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Loader2, ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Brand from "@/components/Brand";
import EmptyState from "@/components/EmptyState";
import { Image } from "@/components/ui/image";
import WhatsAppFab from "@/components/WhatsAppFab";
import ToneNote from "@/components/ToneNote";

export default function Schedules() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [grade, setGrade] = useState("all");

  useEffect(() => {
    base44.functions
      .invoke("zadAuth", { action: "schedules.list" })
      .then((res) => setItems(res?.data?.data?.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const grades = [...new Set(items.map((s) => s.grade).filter(Boolean))];
  const shown = grade === "all" ? items : items.filter((s) => s.grade === grade);

  return (
    <div dir="rtl" className="min-h-screen bg-background pb-24">
      <div className="aurora h-48 absolute inset-x-0 top-0 opacity-60" />

      <header className="relative border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/"><Brand /></Link>
          <Link to="/login" className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
            الدخول <ArrowRight className="h-3.5 w-3.5 rotate-180" />
          </Link>
        </div>
      </header>

      <main className="relative mx-auto max-w-5xl px-4 py-8">
        <ToneNote className="mb-5" />
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-primary/15 text-primary">
            <CalendarDays className="h-6 w-6" />
          </div>
          <h1 className="font-heading text-2xl font-extrabold md:text-3xl">مواعيدنا</h1>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground md:text-sm">
            كل مواعيد حصص السنتر والمجموعات لكل صف — اختار صفك وشوف جدولك 📅
          </p>
        </div>

        {loading ? (
          <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : items.length === 0 ? (
          <EmptyState title="المواعيد هتنزل قريب" description="المستر لسه بيجهز الجدول، تابعنا هنا." />
        ) : (
          <>
            {grades.length > 0 && (
              <div className="mb-5 flex flex-wrap justify-center gap-2">
                <button
                  onClick={() => setGrade("all")}
                  className={`rounded-full border px-3.5 py-1.5 text-[11px] font-bold ${grade === "all" ? "border-primary/50 bg-primary/15 text-primary" : "border-border"}`}
                >
                  كل الصفوف
                </button>
                {grades.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGrade(g)}
                    className={`rounded-full border px-3.5 py-1.5 text-[11px] font-bold ${grade === g ? "border-primary/50 bg-primary/15 text-primary" : "border-border"}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {shown.map((s) => (
                <div key={s.id} className="overflow-hidden rounded-2xl border border-border bg-card/60">
                  {s.image_url && (
                    <Image src={s.image_url} alt={s.title} className="max-h-96 w-full" fittingType="fit" />
                  )}
                  <div className="p-4">
                    <p className="font-heading text-sm font-extrabold">{s.title}</p>
                    {s.grade && <p className="mt-1 text-[11px] font-semibold text-primary">{s.grade}</p>}
                    {s.note && <p className="mt-2 whitespace-pre-line text-[11px] leading-relaxed text-muted-foreground">{s.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      <WhatsAppFab />
    </div>
  );
}