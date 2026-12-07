import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GraduationCap, Users, ShieldCheck, Loader2, ArrowRight, AlertCircle } from "lucide-react";
import Brand from "@/components/Brand";
import { login, homeForRole } from "@/lib/session";
import { deviceInfo } from "@/lib/device";
import notify from "@/lib/toast";

const allModes = [
  { id: "student", label: "طالب", icon: GraduationCap },
  { id: "parent", label: "ولي أمر", icon: Users },
  { id: "staff", label: "إدارة", icon: ShieldCheck },
];

export default function PortalLogin() {
  const navigate = useNavigate();
  const staffVisible = new URLSearchParams(window.location.search).get("staff") === "1";
  const modes = staffVisible ? allModes : allModes.filter((m) => m.id !== "staff");
  const [mode, setMode] = useState(new URLSearchParams(window.location.search).get("staff") === "1" ? "staff" : "student");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      let session;
      if (mode === "student") session = await login({ mode: "student", code, password, ...deviceInfo() });
      else if (mode === "parent") session = await login({ mode: "parent", phone, code });
      else session = await login({ mode: "staff", email, password: staffPassword });
      navigate(homeForRole(session.role), { replace: true });
    } catch (err) {
      notify.error("تعذر تسجيل الدخول", err.message || "بيانات الدخول غير صحيحة");
      setError(err.message || "تعذر تسجيل الدخول");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="relative min-h-screen overflow-hidden bg-background">
      <div className="aurora absolute inset-0" />
      <div className="grid-lines absolute inset-0 opacity-40" />

      <div className="relative mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-12">
        <Link to="/" className="mb-8 self-center">
          <Brand size="lg" showTeacher />
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass rounded-[26px] p-6 shadow-[0_40px_120px_-60px_hsl(217_91%_50%/0.9)] md:p-8"
        >
          <h1 className="text-center font-heading text-2xl font-extrabold">تسجيل الدخول</h1>
          <p className="mt-1.5 text-center text-sm text-muted-foreground">اختر نوع حسابك ثم أدخل بياناتك</p>

          <div className={`mt-6 grid gap-2 rounded-xl bg-background/60 p-1.5 ${modes.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => { setMode(m.id); setError(""); }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                  mode === m.id ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <m.icon className="h-4 w-4" />
                {m.label}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode !== "staff" && (
              <div>
                <label className="mb-1.5 block text-xs font-bold">كود الطالب</label>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="ZAD-39474"
                  dir="ltr"
                  className="w-full rounded-xl border border-border bg-background/70 px-4 py-3 text-left font-mono text-sm outline-none transition focus:border-primary"
                  required
                />
              </div>
            )}

            {mode === "student" && (
              <div>
                <label className="mb-1.5 block text-xs font-bold">كلمة المرور</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background/70 px-4 py-3 text-sm outline-none transition focus:border-primary"
                  required
                />
              </div>
            )}

            {mode === "parent" && (
              <div>
                <label className="mb-1.5 block text-xs font-bold">رقم هاتف ولي الأمر</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01012345678"
                  dir="ltr"
                  inputMode="tel"
                  className="w-full rounded-xl border border-border bg-background/70 px-4 py-3 text-left text-sm outline-none transition focus:border-primary"
                  required
                />
              </div>
            )}

            {mode === "staff" && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-bold">البريد الإلكتروني</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    dir="ltr"
                    className="w-full rounded-xl border border-border bg-background/70 px-4 py-3 text-left text-sm outline-none transition focus:border-primary"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold">كلمة المرور</label>
                  <input
                    type="password"
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background/70 px-4 py-3 text-sm outline-none transition focus:border-primary"
                    required
                  />
                </div>
              </>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4 rotate-180" />}
              {loading ? "جارٍ التحقق..." : "دخول"}
            </button>
          </form>

          {mode === "parent" && (
            <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
              الدخول برقم هاتف ولي الأمر المسجل لدى الأكاديمية مع كود الطالب.
            </p>
          )}

          {mode === "student" && (
            <div className="mt-4 rounded-xl border border-primary/25 bg-primary/5 px-3.5 py-2.5 text-center text-[11px] leading-relaxed text-muted-foreground">
              ⚠️ حساب الطالب بيتفعّل على <span className="font-bold text-foreground">٣ أجهزة مختلفة</span> كحد أقصى.
              لو دخلت من جهاز رابع الحساب يتوقف تلقائيًا لحد ما الإدارة أو المساعد الذكي يفعّله من جديد.
            </div>
          )}
        </motion.div>

        <div className="mt-6 flex items-center justify-center gap-4 text-xs font-semibold">
          <Link to="/" className="text-muted-foreground hover:text-foreground">العودة للصفحة الرئيسية</Link>
          <Link to="/register" className="text-primary hover:underline">طالب جديد؟ سجّل بياناتك</Link>
        </div>
      </div>
    </div>
  );
}