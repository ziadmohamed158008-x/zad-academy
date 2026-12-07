import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Hourglass, CheckCircle2, XCircle, ShieldCheck, Loader2, Search, ArrowLeft, LifeBuoy, Copy, UserX, UserPlus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import notify from "@/lib/toast";

const APPLIED_KEY = "zad_application_phone";
const POLL_MS = 20000;

export default function StudentPending() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialPhone = location.state?.phone || localStorage.getItem(APPLIED_KEY) || "";
  const [phone, setPhone] = useState(initialPhone);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [checked, setChecked] = useState(false);
  const timer = useRef(null);

  const check = async (silent = false) => {
    if (!phone || String(phone).replace(/\D/g, "").length < 8) return;
    if (!silent) setBusy(true);
    try {
      const res = await base44.functions.invoke("zadAuth", { action: "apply.status", payload: { phone } });
      const body = res?.data;
      if (!body?.ok) throw new Error(body?.error || "تعذر قراءة حالة الطلب");
      if (body.data.status === "not_found" && !initialPhone) {
        if (!silent) notify.warning("مفيش طلب بالرقم ده", "اتأكد من رقم الموبايل اللي قدمت بيه");
      }
      setResult(body.data);
      if (body.data.status !== "not_found") localStorage.setItem(APPLIED_KEY, phone);
      if (body.data.status === "approved") notify.success("تم قبول حسابك 🎉", `كود الطالب: ${body.data.student_code}`);
      else if (body.data.status === "deleted") notify.error("الحساب اتشال من الأكاديمية", "تقدر تنشئ حساب جديد");
      else if (body.data.status === "rejected") notify.error("تم رفض إنشاء الحساب", body.data.review_note || "تواصل مع الدعم الفني");
    } catch (err) {
      if (!silent) {
        notify.error("مفيش طلب بالرقم ده", err.message);
        setResult(null);
      }
    } finally {
      setChecked(true);
      if (!silent) setBusy(false);
    }
  };

  useEffect(() => {
    if (initialPhone) localStorage.setItem(APPLIED_KEY, initialPhone);
  }, [initialPhone]);

  // أول ما الصفحة تفتح بنتحقق تلقائيًا، وبنفضل نتابع لحد ما القرار يبان
  useEffect(() => {
    if (!phone) return;
    check(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!phone) return;
    const state = result?.status;
    if (state === "approved" || state === "rejected" || state === "deleted" || state === "not_found") return;
    timer.current = setInterval(() => check(true), POLL_MS);
    return () => clearInterval(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phone, result?.status]);

  // الحساب اللي الإدارة حذفته (أو الطلب اللي اتشال) بيظهر للطالب إنه اتشال
  const gone = result?.status === "deleted" || (result?.status === "not_found" && !!initialPhone);
  const status = gone ? "deleted" : result?.status || "pending";
  const name = result?.full_name || location.state?.name || "";

  const changePhone = () => {
    localStorage.removeItem(APPLIED_KEY);
    setResult(null);
    setPhone("");
    setChecked(false);
  };

  const startOver = () => {
    localStorage.removeItem(APPLIED_KEY);
    navigate("/register", { replace: true });
  };

  return (
    <div dir="rtl" className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-4 py-10">
      <div className="aurora absolute inset-0" />
      <div className="grid-lines absolute inset-0 opacity-40" />

      <div className="relative w-full max-w-lg">
        <motion.div
          key={status}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass rounded-[28px] p-6 text-center md:p-8"
        >
          {status === "approved" ? (
            <>
              <div className="relative mx-auto mb-5 grid h-24 w-24 place-items-center">
                <span className="absolute inset-0 rounded-full bg-emerald-500/15" />
                <span className="relative grid h-16 w-16 place-items-center rounded-full bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/40">
                  <CheckCircle2 className="h-8 w-8" />
                </span>
              </div>
              <h1 className="font-heading text-2xl font-extrabold text-emerald-400">حسابك اتقبل 🎉</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {name ? `أهلاً ${name}، ` : ""}تم قبول طلبك وإنشاء حسابك في ZAD ACADEMY ✅
              </p>
              <div className="mt-5 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3">
                <p className="text-[11px] font-bold text-emerald-400">كود الطالب بتاعك</p>
                <p className="mt-1 font-mono text-xl font-extrabold tracking-widest text-emerald-300">{result?.student_code}</p>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                كلمة المرور هي اللي اخترتها وقت التسجيل — ولو الإدارة بعتتلك كلمة مرور جديدة على واتساب استخدمها.
              </p>
              <Link
                to="/login"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110"
              >
                سجّل دخولك الآن
              </Link>
              <div className="mt-4 flex items-center justify-center gap-4 text-[11px] font-bold">
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(result?.student_code || "");
                    notify.success("تم نسخ الكود");
                  }}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  <Copy className="h-3.5 w-3.5" /> انسخ الكود
                </button>
                <Link to="/support" className="inline-flex items-center gap-1 text-primary hover:underline">
                  <LifeBuoy className="h-3.5 w-3.5" /> الدعم الفني
                </Link>
              </div>
            </>
          ) : status === "rejected" ? (
            <>
              <div className="relative mx-auto mb-5 grid h-24 w-24 place-items-center">
                <span className="absolute inset-0 rounded-full bg-rose-500/15" />
                <span className="relative grid h-16 w-16 place-items-center rounded-full bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40">
                  <XCircle className="h-8 w-8" />
                </span>
              </div>
              <h1 className="font-heading text-2xl font-extrabold text-rose-400">تم رفض إنشاء الحساب</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {name ? `أهلاً ${name}، ` : ""}الإدارة راجعت طلبك ومقدرتش تقبله في الوقت الحالي 🙏
              </p>
              {result?.review_note && (
                <p className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-[11px] font-bold leading-relaxed text-rose-300">
                  {result.review_note}
                </p>
              )}
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                لو في بيانات غلط أو عندك استفسار، كلّم الدعم الفني وهنساعدك تعيد التسجيل صح.
              </p>
              <Link
                to="/support"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110"
              >
                <LifeBuoy className="h-4 w-4" /> كلّم الدعم الفني
              </Link>
            </>
          ) : status === "deleted" ? (
            <>
              <div className="relative mx-auto mb-5 grid h-24 w-24 place-items-center">
                <span className="absolute inset-0 rounded-full bg-amber-500/15" />
                <span className="relative grid h-16 w-16 place-items-center rounded-full bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/40">
                  <UserX className="h-8 w-8" />
                </span>
              </div>
              <h1 className="font-heading text-2xl font-extrabold text-amber-400">الحساب اتحذف</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {name ? `أهلاً ${name}، ` : ""}حسابك اللي أنشأته الإدارة شالته من الأكاديمية 🗑️
                <br />
                تقدر تنشئ حساب جديد من الأول في أي وقت.
              </p>
              <p className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-[11px] font-bold leading-relaxed text-amber-300">
                لو مش فاهم السبب أو الحذف حصل بالغلط، كلّم الدعم الفني قبل ما تعيد التسجيل.
              </p>
              <button
                onClick={startOver}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110"
              >
                <UserPlus className="h-4 w-4" /> إنشاء حساب جديد
              </button>
              <div className="mt-4 flex items-center justify-center gap-4 text-[11px] font-bold">
                <Link to="/support" className="inline-flex items-center gap-1 text-primary hover:underline">
                  <LifeBuoy className="h-3.5 w-3.5" /> الدعم الفني
                </Link>
                <Link to="/login" className="text-muted-foreground hover:text-foreground">بوابة الدخول</Link>
              </div>
            </>
          ) : (
            <>
              <div className="relative mx-auto mb-5 grid h-24 w-24 place-items-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-primary/15" />
                <span className="absolute inset-2 rounded-full border-2 border-dashed border-primary/40 animate-spin-slow" />
                <span className="relative grid h-16 w-16 place-items-center rounded-full bg-primary/15 text-primary ring-1 ring-primary/30">
                  <Hourglass className="h-7 w-7 animate-pulse" />
                </span>
              </div>
              <h1 className="font-heading text-2xl font-extrabold">تم حفظ بياناتك ✅</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {name ? `أهلاً ${name}، ` : ""}طلبك وصل للإدارة وهيتم المراجعة عليه في أقرب وقت ⏳
                <br />
                الصفحة دي بتتحدث لوحدها — أول ما يتم القبول هتلاقي كودك هنا.
              </p>

              <div className="mt-5 grid gap-2 text-right">
                {[
                  { icon: CheckCircle2, text: "استلمنا بياناتك واسمك وصفك ومجموعتك" },
                  { icon: ShieldCheck, text: "الإدارة بتراجع الطلب للتأكد من البيانات" },
                  { icon: Hourglass, text: "بعد القبول بيظهر كود الطالب هنا وفي الإشعارات" },
                ].map((step, i) => (
                  <motion.div
                    key={step.text}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-background/50 px-3 py-2.5"
                  >
                    <step.icon className="h-4 w-4 shrink-0 text-accent" />
                    <span className="text-[11px] leading-relaxed text-muted-foreground">{step.text}</span>
                  </motion.div>
                ))}
              </div>
            </>
          )}

          <div className="mt-6 rounded-2xl border border-border bg-background/50 p-3.5">
            <p className="mb-2 text-[11px] font-bold">متابعة حالة الطلب برقم الموبايل</p>
            <div className="flex gap-2">
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01xxxxxxxxx"
                dir="ltr"
                inputMode="tel"
                className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-left text-sm outline-none transition focus:border-primary"
              />
              <button
                onClick={() => check(false)}
                disabled={busy || String(phone).replace(/\D/g, "").length < 8}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                تحقق
              </button>
            </div>
            {checked && result?.status === "pending" && (
              <p className="mt-2 text-[10px] text-amber-400">لسه قيد المراجعة ⏳ — الصفحة بتتحدث تلقائيًا كل ٢٠ ثانية.</p>
            )}
            {phone && (
              <button onClick={changePhone} className="mt-2 text-[10px] font-bold text-muted-foreground hover:text-foreground">
                تقديم برقم مختلف
              </button>
            )}
          </div>

          <div className="mt-5 flex items-center justify-center gap-4 text-[11px] font-bold">
            <Link to="/" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-3.5 w-3.5 rotate-180" /> الرئيسية
            </Link>
            <Link to="/support" className="inline-flex items-center gap-1 text-primary hover:underline">
              <LifeBuoy className="h-3.5 w-3.5" /> الدعم الفني
            </Link>
            <Link to="/login" className="text-primary hover:underline">بوابة الدخول</Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}