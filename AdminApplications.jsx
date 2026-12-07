import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Loader2, UserPlus, CheckCircle2, XCircle, Phone, MapPin, GraduationCap,
  MessageCircle, RefreshCw, Users,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/session";
import notify from "@/lib/toast";
import { openWhatsApp } from "@/lib/whatsapp";
import { fmtDateTime } from "@/lib/format";

const TABS = [
  { value: "pending", label: "قيد المراجعة" },
  { value: "all", label: "كل الطلبات" },
];

const STATUS = {
  pending: { label: "قيد المراجعة", cls: "bg-amber-500/15 text-amber-400 border-amber-500/40" },
  approved: { label: "مقبول", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/40" },
  rejected: { label: "مرفوض", cls: "bg-rose-500/15 text-rose-400 border-rose-500/40" },
};

export default function AdminApplications() {
  const [tab, setTab] = useState("pending");
  const [items, setItems] = useState(null);
  const [notes, setNotes] = useState({});
  const [passwords, setPasswords] = useState({});
  const [busyId, setBusyId] = useState("");
  const [approved, setApproved] = useState({});

  const load = async (which = tab) => {
    setItems(null);
    try {
      const data = await api("zadStaff", "applications.list", { status: which === "all" ? "" : "pending" });
      setItems(data.items || []);
    } catch (err) {
      notify.error("تعذر تحميل الطلبات", err.message);
      setItems([]);
    }
  };

  useEffect(() => {
    load(tab);
  }, [tab]);

  const approve = async (app) => {
    setBusyId(app.id);
    try {
      const data = await api("zadStaff", "applications.approve", {
        id: app.id,
        note: notes[app.id] || "",
        password: passwords[app.id] || "",
      });
      notify.success(`تم قبول ${app.full_name} ✅`, `كود الطالب: ${data.student.code} — ابعتله على واتساب`);
      setApproved((prev) => ({
        ...prev,
        [app.id]: { code: data.student.code, password: data.password || "", phone: app.phone, name: app.full_name },
      }));
      await load(tab);
    } catch (err) {
      notify.error("تعذر قبول الطلب", err.message);
    } finally {
      setBusyId("");
    }
  };

  const reject = async (app) => {
    setBusyId(app.id);
    try {
      await api("zadStaff", "applications.reject", { id: app.id, note: notes[app.id] || "" });
      notify.warning("تم رفض الطلب", `${app.full_name} مش هيتعمل له حساب`);
      await load(tab);
    } catch (err) {
      notify.error("تعذر رفض الطلب", err.message);
    } finally {
      setBusyId("");
    }
  };

  const sendWhatsApp = (app) => {
    const code = approved[app.id]?.code || app.student_code;
    const password = approved[app.id]?.password;
    openWhatsApp(
      app.phone,
      [
        "السلام عليكم 🌟",
        "تم قبول طلب انضمامك لأكاديمية ZAD ACADEMY ✅",
        "",
        `كود الطالب: ${code}`,
        `كلمة المرور: ${password || "اللي اخترتها وقت التسجيل"}`,
        "",
        "تقدر تسجل دخولك من:",
        "https://zadacademy.base44.app/login",
        "",
        "أهلاً بيك 💙",
      ].join("\n"),
    );
  };

  return (
    <div>
      <PageHeader
        title="طلبات تسجيل الطلاب"
        description="راجع بيانات الطالب الجديد واقبله أو ارفضه — القبول بينشئ الحساب ويولّد كود الطالب"
        action={
          <button onClick={() => load(tab)} className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-[11px] font-bold text-muted-foreground hover:text-foreground">
            <RefreshCw className="h-3.5 w-3.5" /> تحديث
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.value}
            onClick={() => setTab(item.value)}
            className={`rounded-xl border px-4 py-2 text-[11px] font-bold ${
              tab === item.value ? "border-primary bg-primary/10 text-primary" : "border-border bg-card/50 text-muted-foreground"
            }`}
          >
            {item.label}
            {item.value === "pending" && items ? ` (${items.length})` : ""}
          </button>
        ))}
      </div>

      {items === null ? (
        <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="لا طلبات هنا حاليًا" description="أول ما طالب جديد يبعت بياناته هتلاقي الطلب هنا للمراجعة." />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {items.map((app) => {
            const badge = STATUS[app.status] || STATUS.pending;
            const code = approved[app.id]?.code || app.student_code;
            return (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="rounded-2xl border border-border bg-card/60 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-heading text-base font-bold">{app.full_name}</p>
                    <p className="text-[10px] text-muted-foreground">{fmtDateTime(app.created_date)}</p>
                  </div>
                  <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${badge.cls}`}>{badge.label}</span>
                </div>

                <div className="mt-3 grid gap-1.5 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground"><GraduationCap className="h-3.5 w-3.5 text-accent" /> {app.grade}</span>
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground"><Users className="h-3.5 w-3.5 text-accent" /> مجموعة {app.group || "—"}</span>
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground"><MapPin className="h-3.5 w-3.5 text-accent" /> {app.center_name || "أونلاين"}</span>
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground" dir="ltr"><Phone className="h-3.5 w-3.5 text-accent" /> {app.phone} • {app.guardian_phone}</span>
                </div>

                {app.status === "pending" && (
                  <>
                    <input
                      value={notes[app.id] || ""}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [app.id]: e.target.value }))}
                      placeholder="ملاحظة للمراجعة (اختياري)"
                      className="mt-3 w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-[11px] outline-none focus:border-primary"
                    />
                    <input
                      value={passwords[app.id] || ""}
                      onChange={(e) => setPasswords((prev) => ({ ...prev, [app.id]: e.target.value }))}
                      placeholder="كلمة مرور الطالب للواتساب (فاضي = تتولد تلقائيًا)"
                      className="mt-2 w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-[11px] outline-none focus:border-primary"
                    />
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => approve(app)}
                        disabled={busyId === app.id}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2 text-[11px] font-bold text-white disabled:opacity-60"
                      >
                        {busyId === app.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />} قبول
                      </button>
                      <button
                        onClick={() => reject(app)}
                        disabled={busyId === app.id}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-500 py-2 text-[11px] font-bold text-white disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" /> رفض
                      </button>
                    </div>
                  </>
                )}

                {code && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2">
                    <span className="text-[11px] font-bold text-emerald-400">
                      كود الطالب: <span className="font-mono tracking-wider">{code}</span>
                    </span>
                    <button onClick={() => sendWhatsApp(app)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[10px] font-bold text-white">
                      <MessageCircle className="h-3 w-3" /> إرسال واتساب
                    </button>
                  </div>
                )}

                {app.review_note && app.status !== "pending" && (
                  <p className="mt-2 rounded-lg bg-muted/40 px-2.5 py-1.5 text-[10px] text-muted-foreground">ملاحظة: {app.review_note}</p>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      <p className="mt-4 flex items-center gap-1.5 text-[10px] text-muted-foreground">
        <UserPlus className="h-3.5 w-3.5" /> القبول بينشئ حساب الطالب بمحفظته فورًا، والرفض مابيعملش أي حساب.
      </p>
    </div>
  );
}