import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, UserPlus, UserX, ArrowLeft, ArrowRight, GraduationCap, Lock, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Brand from "@/components/Brand";
import StepIdentity from "@/components/register/StepIdentity";
import StepStudy from "@/components/register/StepStudy";
import StepAccount from "@/components/register/StepAccount";
import notify from "@/lib/toast";
import { cn } from "@/lib/utils";

const APPLIED_KEY = "zad_application_phone";

const STEPS = [
  { key: "identity", title: "بياناتك", icon: UserPlus },
  { key: "study", title: "مسارك الدراسي", icon: GraduationCap },
  { key: "account", title: "حسابك", icon: Lock },
];

const emptyForm = {
  full_name: "",
  grade: "",
  track: "general",
  bac_track: "",
  study_mode: "center",
  center_id: "",
  group: "",
  group_id: "",
  phone: "",
  guardian_phone: "",
  parent_name: "",
  password: "",
};

export default function StudentRegister() {
  const navigate = useNavigate();
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirm, setConfirm] = useState("");
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [gone, setGone] = useState(false);
  const [error, setError] = useState("");
  const [bacPick, setBacPick] = useState("");

  useEffect(() => {
    base44.functions
      .invoke("zadAuth", { action: "apply.info" })
      .then((res) => {
        if (res?.data?.ok) setInfo(res.data.data);
        else notify.error("تعذر تحميل البيانات", res?.data?.error);
      })
      .catch((err) => notify.error("تعذر تحميل البيانات", err.message));
  }, []);

  // اللي قدّم طلب قبل كده ميقدرش يفتح صفحة الإنشاء تاني — يتحول على حالة طلبه
  useEffect(() => {
    const savedPhone = localStorage.getItem(APPLIED_KEY);
    if (!savedPhone) return;
    base44.functions
      .invoke("zadAuth", { action: "apply.status", payload: { phone: savedPhone } })
      .then((res) => {
        if (!res?.data?.ok) {
          localStorage.removeItem(APPLIED_KEY);
          return;
        }
        const state = res.data.data.status;
        if (state === "deleted" || state === "not_found") {
          localStorage.removeItem(APPLIED_KEY);
          setGone(true);
          return;
        }
        navigate("/register/pending", { replace: true, state: { phone: savedPhone, name: res.data.data.full_name || "" } });
      })
      .catch(() => localStorage.removeItem(APPLIED_KEY));
  }, [navigate]);

  const groupOptions = useMemo(() => {
    if (!info) return [];
    const groups = (info.center_groups || []).filter(
      (g) => (!form.center_id || g.center_id === form.center_id) && (!form.grade || !g.grade || g.grade === form.grade),
    );
    if (groups.length) return groups.map((g) => ({ value: g.name, label: g.name, id: g.id }));
    return (info.groups || []).map((name) => ({ value: name, label: name, id: "" }));
  }, [info, form.center_id, form.grade]);

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const checkStep = (index) => {
    const name = String(form.full_name || "").trim();
    const phone = String(form.phone || "").replace(/\D/g, "");
    const guardian = String(form.guardian_phone || "").replace(/\D/g, "");

    if (index === 0) {
      if (name.split(/\s+/).filter(Boolean).length < 3) return "اكتب اسمك ثلاثي بالكامل";
      if (phone.length < 10) return "رقم موبايلك مش مظبوط";
      if (guardian.length < 10) return "رقم ولي الأمر مش مظبوط";
      return "";
    }
    if (index === 1) {
      if (!form.grade) return "اختار صفك الدراسي";
      if (String(form.grade).includes("الثانوي") && form.track === "baccalaureate" && !String(form.bac_track || "").trim()) {
        return "اختار مسار البكالوريا";
      }
      if (form.study_mode === "center" && !form.center_id) return "اختار السنتر";
      if (form.study_mode === "center" && groupOptions.length > 0 && !form.group) return "اختار مجموعتك";
      return "";
    }
    if (String(form.password || "").length < 6) return "كلمة المرور ٦ أحرف على الأقل";
    if (form.password !== confirm) return "كلمتا المرور مش متطابقتين";
    return "";
  };

  const next = () => {
    const message = checkStep(step);
    if (message) {
      setError(message);
      return;
    }
    setError("");
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const back = () => {
    setError("");
    setStep((s) => Math.max(0, s - 1));
  };

  const submit = async (event) => {
    event?.preventDefault?.();
    for (let i = 0; i < STEPS.length; i += 1) {
      const message = checkStep(i);
      if (message) {
        setStep(i);
        setError(message);
        return;
      }
    }
    setBusy(true);
    try {
      const res = await base44.functions.invoke("zadAuth", { action: "apply.submit", payload: form });
      const body = res?.data;
      if (!body?.ok) throw new Error(body?.error || "تعذر إرسال الطلب");
      localStorage.setItem(APPLIED_KEY, form.phone.trim());
      notify.success("تم استلام طلبك ✅", "هنراجعه من الإدارة ونبلغك بالكود بعد القبول");
      navigate("/register/pending", { state: { name: form.full_name, phone: form.phone } });
    } catch (err) {
      const message = String(err.message || "");
      if (message.includes("قيد المراجعة")) {
        localStorage.setItem(APPLIED_KEY, form.phone.trim());
        navigate("/register/pending", { state: { phone: form.phone.trim(), name: form.full_name } });
        return;
      }
      notify.error("مشكلة في طلب التسجيل", err.message);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const active = STEPS[step];
  const percent = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div dir="rtl" className="relative min-h-screen overflow-hidden bg-background">
      <div className="aurora absolute inset-0" />
      <div className="grid-lines absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -right-24 top-10 h-64 w-64 animate-float rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 bottom-10 h-56 w-56 animate-float-slow rounded-full bg-accent/20 blur-3xl" />

      <div className="relative mx-auto max-w-2xl px-4 py-8 md:py-12">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4 rotate-180" /> العودة للرئيسية
          </Link>
          <Brand size="sm" />
        </div>

        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="glass rounded-[26px] p-5 md:p-7">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/25">
              <active.icon className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-heading text-xl font-extrabold md:text-2xl">تسجيل طالب جديد</h1>
              <p className="text-[11px] text-muted-foreground">خطوة {step + 1} من {STEPS.length} — {active.title}</p>
            </div>
          </div>

          {gone ? (
            <div className="mt-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-center">
              <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/40">
                <UserX className="h-7 w-7" />
              </span>
              <h2 className="font-heading text-lg font-extrabold text-amber-400">الحساب اتحذف</h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                حسابك اللي أنشأته الإدارة شالته من الأكاديمية 🗑️ — تقدر تنشئ حساب جديد من الأول.
              </p>
              <button
                type="button"
                onClick={() => setGone(false)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110"
              >
                <UserPlus className="h-4 w-4" /> إنشاء حساب جديد
              </button>
              <Link to="/support" className="mt-3 inline-block text-[11px] font-bold text-primary hover:underline">
                لو الحذف حصل بالغلط، كلّم الدعم الفني
              </Link>
            </div>
          ) : (
            <>
              {/* خطوات التسجيل */}
              <div className="mt-5">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-gradient-to-l from-primary to-accent transition-all duration-500" style={{ width: `${percent}%` }} />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-1">
                  {STEPS.map((item, index) => {
                    const done = index < step;
                    const on = index === step;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => { if (index <= step) { setError(""); setStep(index); } }}
                        className={cn(
                          "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-1 py-1 text-[10px] font-bold transition",
                          on ? "text-primary" : done ? "text-emerald-400" : "text-muted-foreground",
                        )}
                      >
                        <span
                          className={cn(
                            "grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[9px]",
                            on ? "border-primary bg-primary text-primary-foreground" : done ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400" : "border-border",
                          )}
                        >
                          {done ? <CheckCircle2 className="h-3 w-3" /> : index + 1}
                        </span>
                        {item.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={submit} className="mt-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.key}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.22 }}
                  >
                    {step === 0 && <StepIdentity form={form} set={set} />}
                    {step === 1 && (
                      <StepStudy
                        form={form}
                        set={set}
                        info={info}
                        groupOptions={groupOptions}
                        bacPick={bacPick}
                        setBacPick={setBacPick}
                      />
                    )}
                    {step === 2 && <StepAccount form={form} set={set} confirm={confirm} setConfirm={setConfirm} />}
                  </motion.div>
                </AnimatePresence>

                {error && <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] font-bold text-destructive">{error}</p>}

                <div className="mt-5 flex gap-2">
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={back}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border px-4 py-3 text-sm font-bold"
                    >
                      <ArrowRight className="h-4 w-4" /> رجوع
                    </button>
                  )}
                  {step < STEPS.length - 1 ? (
                    <button
                      type="button"
                      onClick={next}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground transition hover:brightness-110"
                    >
                      التالي <ArrowLeft className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
                    >
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                      {busy ? "جارٍ إنشاء الطلب..." : "إرسال الطلب"}
                    </button>
                  )}
                </div>

                <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
                  بعد الإرسال هتتحول لصفحة الانتظار لحد ما الإدارة تراجع بياناتك وتقبلها.
                </p>
              </form>
            </>
          )}
        </motion.div>

        <div className="mt-5 text-center">
          <Link to="/login" className="text-xs font-bold text-primary hover:underline">عندك حساب؟ سجّل دخولك</Link>
        </div>
      </div>
    </div>
  );
}