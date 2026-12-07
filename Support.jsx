import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft, Loader2, Headphones, MessageCircle, Phone, Mail, Clock, MapPin,
  CheckCircle2, HelpCircle, ChevronDown,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { openWhatsApp } from "@/lib/whatsapp";
import ToneNote from "@/components/ToneNote";
import LiveChatWidget from "@/components/support/LiveChatWidget";

export default function Support() {
  const [page, setPage] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    base44.functions
      .invoke("zadAuth", { action: "support.page" })
      .then((res) => {
        if (res?.data?.ok) setPage(res.data.data.page);
        else setError(res?.data?.error || "تعذر تحميل صفحة الدعم");
      })
      .catch((err) => setError(err.message));
  }, []);

  const steps = String(page?.steps || "").split("\n").map((s) => s.trim()).filter(Boolean);

  return (
    <div dir="rtl" className="relative min-h-screen overflow-hidden bg-background">
      <div className="aurora absolute inset-0" />
      <div className="grid-lines absolute inset-0 opacity-40" />

      <div className="relative mx-auto max-w-3xl px-4 py-8 md:py-12">
        <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4 rotate-180" /> العودة للرئيسية
        </Link>

        <ToneNote className="mb-5" />

        {/* شات الدعم المباشر — متاح للزوار ولأي حد في المنصة */}
        <div className="mb-5">
          <LiveChatWidget heightClass="max-h-[40vh]" />
        </div>

        {!page ? (
          <div className="grid place-items-center py-24">
            {error ? (
              <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-bold text-destructive">{error}</p>
            ) : (
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            )}
          </div>
        ) : (
          <>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-[26px] p-5 md:p-7">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/25">
                  <Headphones className="h-6 w-6" />
                </span>
                <div>
                  <h1 className="font-heading text-2xl font-extrabold">{page.title || "الدعم الفني"}</h1>
                  <p className="text-[11px] text-muted-foreground">ZAD ACADEMY — إحنا معاك في أي وقت</p>
                </div>
              </div>

              {page.intro && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{page.intro}</p>}

              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {page.whatsapp && (
                  <button
                    onClick={() => openWhatsApp(page.whatsapp, "السلام عليكم، محتاج مساعدة من دعم ZAD ACADEMY 🙏")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-xs font-bold text-white transition hover:brightness-110"
                  >
                    <MessageCircle className="h-4 w-4" /> واتساب الدعم
                  </button>
                )}
                {page.phone && (
                  <a
                    href={`tel:${String(page.phone).replace(/[^\d+]/g, "")}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 py-3 text-xs font-bold text-primary transition hover:bg-primary/20"
                  >
                    <Phone className="h-4 w-4" /> اتصل بينا
                  </a>
                )}
              </div>

              <div className="mt-4 grid gap-2 text-[11px]">
                {page.hours && (
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground"><Clock className="h-3.5 w-3.5 text-accent" /> {page.hours}</span>
                )}
                {page.address && (
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground"><MapPin className="h-3.5 w-3.5 text-accent" /> {page.address}</span>
                )}
                {page.email && (
                  <a href={`mailto:${page.email}`} className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary" dir="ltr">
                    <Mail className="h-3.5 w-3.5 text-accent" /> {page.email}
                  </a>
                )}
              </div>
            </motion.div>

            {steps.length > 0 && (
              <div className="mt-4 rounded-2xl border border-border bg-card/60 p-4">
                <p className="mb-2.5 flex items-center gap-1.5 font-heading text-sm font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> إزاي تتحل مشكلتك بسرعة
                </p>
                <div className="grid gap-2">
                  {steps.map((step, i) => (
                    <div key={i} className="flex items-start gap-2 rounded-xl border border-border/70 bg-background/50 px-3 py-2.5">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-[10px] font-bold text-primary">{i + 1}</span>
                      <span className="text-[11px] leading-relaxed text-muted-foreground">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {page.faqs?.length > 0 && (
              <div className="mt-4 rounded-2xl border border-border bg-card/60 p-4">
                <p className="mb-2.5 flex items-center gap-1.5 font-heading text-sm font-bold">
                  <HelpCircle className="h-4 w-4 text-accent" /> أسئلة متكررة
                </p>
                <div className="grid gap-2">
                  {page.faqs.map((faq, i) => (
                    <details key={i} className="group rounded-xl border border-border/70 bg-background/50 px-3 py-2.5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-bold">
                        {faq.q}
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition group-open:rotate-180" />
                      </summary>
                      <p className="mt-2 whitespace-pre-line text-[11px] leading-relaxed text-muted-foreground">{faq.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex items-center justify-center gap-4 text-[11px] font-bold">
              <Link to="/register" className="text-muted-foreground hover:text-foreground">طالب جديد</Link>
              <Link to="/login" className="text-primary hover:underline">بوابة الدخول</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}