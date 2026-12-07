import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Award, Printer, GraduationCap, ArrowLeft, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import Sticker from "@/components/Sticker";
import { STICKERS } from "@/lib/stickers";
import { api } from "@/lib/session";
import { fmtDate } from "@/lib/format";
import { openCertificate } from "@/lib/certificatePrint";

export default function PortalCertificates() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "certificates")
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>;
  if (!data) return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const { items, in_progress: inProgress, student } = data;
  const print = (cert) => {
    const ok = openCertificate({ cert, student });
    if (!ok) setError("المتصفح منع فتح نافذة الطباعة — اسمح بالنوافذ المنبثقة وجرب تاني");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="شهاداتي"
        description="شهادات إتمام الكورسات — اطبعها أو احتفظ بها PDF"
        sticker={STICKERS.bravo}
        action={
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2.5 text-xs font-bold">
            <Award className="h-4 w-4 text-primary" /> {items.length} شهادة
          </span>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          title="لسه مفيش شهادات"
          description="أكمل كل دروس أي كورس وبتاخد شهادة إتمام باسمك تقدر تطبعها."
          action={
            <Link to="/portal/my-courses" className="rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground">
              كورساتي
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((cert) => (
            <div key={cert.course_id} className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-accent/10 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-bold text-primary"><GraduationCap className="h-3.5 w-3.5" /> شهادة إتمام</p>
                  <p className="mt-1.5 font-heading text-lg font-extrabold">{cert.course_title}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{cert.grade} • {cert.lessons} درس مكتمل</p>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                    <span className="rounded-full bg-background/60 px-2 py-0.5 font-mono" dir="ltr">{cert.serial}</span>
                    <span>{cert.completed_at ? fmtDate(cert.completed_at) : ""}</span>
                  </p>
                </div>
                <Sticker src={STICKERS.bravo} size="h-16 w-16" rotate={8} float={false} />
              </div>
              <button onClick={() => print(cert)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground">
                <Printer className="h-3.5 w-3.5" /> طباعة / تحميل PDF
              </button>
            </div>
          ))}
        </div>
      )}

      {inProgress.length > 0 && (
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <p className="inline-flex items-center gap-2 font-heading text-base font-bold"><ShieldCheck className="h-4 w-4 text-accent" /> قريب من الشهادة</p>
          <div className="mt-3 space-y-2">
            {inProgress.map((c) => (
              <div key={c.id} className="rounded-xl border border-border bg-background/50 p-3">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span>{c.title}</span>
                  <span className="text-muted-foreground" dir="ltr">{c.completed}/{c.lessons}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${c.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
          <Link to="/portal/my-courses" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">
            كمّل دروسك <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}