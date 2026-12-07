import { useEffect, useState } from "react";
import { BookOpen, Download, FileText, Loader2, Search } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";

const TERM_LABEL = { term1: "الترم الأول", term2: "الترم الثاني", all: "كل الترمين" };

export default function PortalLibrary() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("");
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");

  const load = () =>
    api("zadPortal", "library", { category, term, search })
      .then(setData)
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, [category, term, search]);

  if (!data && !error) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!data) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;

  const label = (value) => data.categories.find((c) => c.value === value)?.label || value;

  return (
    <div className="space-y-4">
      <PageHeader title="ZAD DIGITAL LIBRARY" description="كتب وملخصات ومراجعات وبنك أسئلة — كل اللي محتاجه لمذاكرتك" />

      <div className="relative">
        <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن ملف…"
          className="w-full rounded-xl border border-border bg-card/60 py-2.5 pr-9 pl-3 text-sm outline-none focus:border-primary"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setCategory("")} className={`rounded-xl border px-3 py-2 text-[11px] font-bold ${!category ? "border-primary bg-primary/10 text-primary" : "border-border"}`}>الكل</button>
        {data.categories.map((c) => (
          <button key={c.value} onClick={() => setCategory(c.value)} className={`rounded-xl border px-3 py-2 text-[11px] font-bold ${category === c.value ? "border-primary bg-primary/10 text-primary" : "border-border"}`}>{c.label}</button>
        ))}
      </div>

      <div className="flex gap-2">
        <button onClick={() => setTerm("")} className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold ${!term ? "border-accent/50 bg-accent/10 text-accent" : "border-border text-muted-foreground"}`}>كل الترمين</button>
        {data.terms.map((t) => (
          <button key={t.value} onClick={() => setTerm(t.value)} className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold ${term === t.value ? "border-accent/50 bg-accent/10 text-accent" : "border-border text-muted-foreground"}`}>{t.label}</button>
        ))}
      </div>

      {data.items.length === 0 ? (
        <EmptyState title="لا ملفات في القسم ده" description="جرّب تصنيف تاني أو ابحث باسم الملف." />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {data.items.map((item) => {
            const link = item.file_url || item.external_url;
            return (
              <div key={item.id} className="card-hover rounded-2xl border border-border bg-card/60 p-4">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{item.title}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {label(item.category)} • {TERM_LABEL[item.term] || "كل الترمين"}{item.unit ? ` • ${item.unit}` : ""}
                    </p>
                    {item.description && <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">{item.description}</p>}
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">{item.pages ? `${item.pages} صفحة` : ""}</span>
                  {link ? (
                    <a href={link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground">
                      <Download className="h-3.5 w-3.5" /> فتح الملف
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground"><BookOpen className="h-3.5 w-3.5" /> قريبًا</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}