import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2, QrCode as QrIcon, Wallet, KeyRound, CheckCircle2, ShieldCheck, Camera, UserRound,
  Star, Flame, Award, BellRing, Percent, ArrowLeft, Gift,
} from "lucide-react";
import MotionToggle from "@/components/motion/MotionToggle";
import PageHeader from "@/components/PageHeader";
import Sticker from "@/components/Sticker";
import { STICKERS } from "@/lib/stickers";
import QrCode from "@/components/QrCode";
import BuddyBadgeStrip from "@/components/buddy/BuddyBadgeStrip";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";
import { api, getSession, updateProfile } from "@/lib/session";
import { uploadAvatar } from "@/lib/upload";
import { money } from "@/lib/format";
import { useShared } from "@/lib/useShared";
import { DASHBOARD_KEY, DASHBOARD_TTL } from "@/lib/portalKeys";

export default function PortalAccount() {
  const session = getSession();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const photoRef = useRef(null);
  const [reminderOn, setReminderOn] = useState(true);
  const [reminderTime, setReminderTime] = useState("18:00");
  const [reminderBusy, setReminderBusy] = useState(false);
  const [reminderDone, setReminderDone] = useState("");

  useEffect(() => {
    if (!data?.student) return;
    setReminderOn(data.student.reminder_enabled !== false);
    setReminderTime(data.student.reminder_time || "18:00");
  }, [data]);

  const saveReminder = async () => {
    setReminderBusy(true);
    setReminderDone("");
    setError("");
    try {
      const res = await api("zadPortal", "account.reminders", { enabled: reminderOn, time: reminderTime });
      setReminderOn(res.enabled);
      setReminderTime(res.time);
      setData((prev) => (prev ? { ...prev, student: { ...prev.student, reminder_enabled: res.enabled, reminder_time: res.time } } : prev));
      setReminderDone(res.enabled ? "تم حفظ تنبيه الاستذكار اليومي" : "تم إيقاف تنبيه الاستذكار");
    } catch (err) {
      setError(err.message);
    } finally {
      setReminderBusy(false);
    }
  };

  const pickPhoto = async (picked) => {
    if (!picked) return;
    if (!String(picked.type || "").startsWith("image/")) {
      setError("اختار صورة من جهازك");
      return;
    }
    setPhotoBusy(true);
    setError("");
    try {
      const photo_url = await uploadAvatar(picked);
      await api("zadPortal", "account.set_photo", { photo_url });
      updateProfile({ photo_url });
      setData((prev) => (prev ? { ...prev, student: { ...prev.student, photo_url } } : prev));
      setDone("تم تحديث صورتك الشخصية");
    } catch (err) {
      setError(err.message);
    } finally {
      setPhotoBusy(false);
      if (photoRef.current) photoRef.current.value = "";
    }
  };

  // نفس بيانات الرئيسية المشتركة — مفيش طلب تاني لنفس الحاجة
  const shared = useShared(DASHBOARD_KEY, DASHBOARD_TTL, () => api("zadPortal", "dashboard"));
  useEffect(() => {
    if (shared.data) setData(shared.data);
    if (shared.error && !shared.data) setError(shared.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shared.data, shared.error]);

  const changePassword = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setDone("");
    try {
      const res = await base44.functions.invoke("zadAuth", {
        action: "change_password",
        token: session?.token || "",
        current,
        next,
      });
      if (!res?.data?.ok) throw new Error(res?.data?.error || "تعذر تغيير كلمة المرور");
      setDone("تم تغيير كلمة المرور بنجاح");
      setCurrent("");
      setNext("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!data) {
    return (
      <div>
        <PageHeader title="حسابي" description="بياناتك وكود الحضور" />
        {error ? (
          <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>
        ) : (
          <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        )}
      </div>
    );
  }

  const { student, wallet } = data;

  return (
    <div>
      <PageHeader title="حسابي" description="بطاقتك وكود QR لتسجيل الحضور والشحن في السنتر" />

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <div className="flex items-center gap-4">
            <div className="relative">
              {student.photo_url || student.avatar_look_url ? (
                <Image src={student.photo_url || student.avatar_look_url} alt={student.full_name} fittingType="fill" className="h-20 w-20 rounded-2xl object-cover ring-2 ring-primary/40" />
              ) : (
                <div className="grid h-20 w-20 place-items-center rounded-2xl bg-primary/10 text-primary"><UserRound className="h-8 w-8" /></div>
              )}
              <label className="absolute -bottom-2 -left-2 grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-border bg-card text-primary shadow">
                {photoBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                <input ref={photoRef} type="file" accept="image/*" className="hidden" disabled={photoBusy} onChange={(e) => pickPhoto(e.target.files?.[0])} />
              </label>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">الاسم</p>
              <p className="truncate font-heading text-xl font-extrabold">{student.full_name}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                صورتك أو الأفاتار اللي تختاره بيظهر كأيقونة حسابك —{" "}
                <Link to="/portal/avatar" className="font-bold text-primary">غيّر شكلك</Link>
              </p>
            </div>
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            <span className="rounded-full bg-primary/15 px-2.5 py-1 font-mono font-bold text-primary" dir="ltr">{student.code}</span>
            <span>{student.grade}</span>
            {student.group && <span>• مجموعة {student.group}</span>}
            <span>• {student.study_mode === "center" ? "سنتر" : "أونلاين"}</span>
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Link to="/portal/points" className="rounded-xl border border-border bg-background/50 p-3 transition hover:border-primary/40">
              <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><Star className="h-3 w-3 text-primary" /> نقاطي</p>
              <p className="mt-1 font-heading text-lg font-extrabold text-primary" dir="ltr">{data.points || 0}</p>
            </Link>
            <Link to="/portal/leaderboard" className="rounded-xl border border-border bg-background/50 p-3 transition hover:border-primary/40">
              <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><Flame className="h-3 w-3 text-amber-400" /> الاستريك</p>
              <p className="mt-1 font-heading text-lg font-extrabold" dir="ltr">{data.streak_days || 0} <span className="text-[10px] font-bold text-muted-foreground">يوم</span></p>
            </Link>
            <Link to="/portal/my-courses" className="rounded-xl border border-border bg-background/50 p-3 transition hover:border-primary/40">
              <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><Percent className="h-3 w-3 text-accent" /> تقدمي</p>
              <p className="mt-1 font-heading text-lg font-extrabold" dir="ltr">{data.percent || 0}%</p>
            </Link>
            <Link to="/portal/certificates" className="rounded-xl border border-border bg-background/50 p-3 transition hover:border-primary/40">
              <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground"><Award className="h-3 w-3 text-amber-400" /> شهاداتي</p>
              <p className="mt-1 font-heading text-lg font-extrabold" dir="ltr">{data.certificates_count || 0}</p>
            </Link>
          </div>

          <BuddyBadgeStrip />

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link to="/portal/wallet" className="rounded-xl border border-border bg-background/50 p-3.5 transition hover:border-primary/40">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><Wallet className="h-3.5 w-3.5 text-accent" /> رصيد المحفظة</p>
              <p className="mt-1 font-heading text-xl font-extrabold text-accent">{money(wallet.balance_piastres)}</p>
            </Link>
            <div className="rounded-xl border border-border bg-background/50 p-3.5">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5 text-primary" /> حالة الحساب</p>
              <p className="mt-1 font-heading text-base font-extrabold text-emerald-400">نشط</p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/5 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold"><BellRing className="h-3.5 w-3.5 text-amber-400" /> تنبيه الاستذكار اليومي</p>
                <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
                  بنبعتلك تذكير كل يوم بوقت المذاكرة وخطة الدرس الجاي.
                </p>
              </div>
              <Sticker src={STICKERS.studyHard} size="h-12 w-12" rotate={-8} float={false} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setReminderOn((v) => !v)}
                className={`rounded-xl border px-3.5 py-2 text-[11px] font-bold transition ${
                  reminderOn ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400" : "border-border bg-background/60 text-muted-foreground"
                }`}
              >
                {reminderOn ? "التنبيه مفعّل" : "التنبيه متوقف"}
              </button>
              <label className="inline-flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-1.5 text-[11px] font-bold">
                وقت التنبيه
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="bg-transparent text-[11px] font-bold text-primary outline-none"
                />
              </label>
              <button
                type="button"
                onClick={saveReminder}
                disabled={reminderBusy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-60"
              >
                {reminderBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />} حفظ
              </button>
            </div>
            {reminderDone && <p className="mt-2 text-[11px] font-bold text-emerald-400">{reminderDone}</p>}
          </div>

          <form onSubmit={changePassword} className="mt-5 rounded-xl border border-border bg-background/50 p-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold"><KeyRound className="h-3.5 w-3.5 text-primary" /> تغيير كلمة المرور</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <input
                type="password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                placeholder="كلمة المرور الحالية"
                required
                className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-xs"
              />
              <input
                type="password"
                value={next}
                onChange={(e) => setNext(e.target.value)}
                placeholder="كلمة المرور الجديدة"
                required
                className="w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-xs"
              />
            </div>
            <button type="submit" disabled={busy} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-60">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />} حفظ
            </button>
            {done && <p className="mt-2 text-[11px] font-bold text-emerald-400">{done}</p>}
            {error && <p className="mt-2 text-[11px] font-bold text-destructive">{error}</p>}
          </form>
        </div>

        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5 text-center">
          <p className="inline-flex items-center gap-2 font-heading text-base font-bold"><QrIcon className="h-4 w-4 text-primary" /> كود الحضور</p>
          <div className="mt-3 flex justify-center">
            <QrCode value={student.code} size={200} />
          </div>
          <p className="mt-3 font-mono text-sm font-bold text-primary" dir="ltr">{student.code}</p>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            اعرض هذا الكود في السنتر لتسجيل الحضور ودفع حصة السنتر أو شحن رصيد المحفظة.
          </p>

          <div className="mt-4 space-y-2 text-right">
            <Link to="/portal/certificates" className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3 py-2.5 text-[11px] font-bold transition hover:border-primary/40">
              <span className="inline-flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-amber-400" /> شهاداتي</span>
              <ArrowLeft className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>
            <Link to="/portal/points" className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3 py-2.5 text-[11px] font-bold transition hover:border-primary/40">
              <span className="inline-flex items-center gap-1.5"><Star className="h-3.5 w-3.5 text-primary" /> نقاطي والمكافآت</span>
              <ArrowLeft className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>
            <Link to="/portal/notifications" className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3 py-2.5 text-[11px] font-bold transition hover:border-primary/40">
              <span className="inline-flex items-center gap-1.5"><BellRing className="h-3.5 w-3.5 text-accent" /> الإشعارات</span>
              <ArrowLeft className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>
            <Link to="/portal/gifts" className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3 py-2.5 text-[11px] font-bold transition hover:border-primary/40">
              <span className="inline-flex items-center gap-1.5"><Gift className="h-3.5 w-3.5 text-accent" /> متجر الهدايا</span>
              <ArrowLeft className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>
          </div>

          <div className="mt-3 text-right">
            <MotionToggle />
          </div>
        </div>
      </div>
    </div>
  );
}