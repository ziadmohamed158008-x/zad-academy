import { useEffect, useState } from "react";
import { Loader2, Clock3, Info } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ReminderPlanCard from "@/components/admin/reminders/ReminderPlanCard";
import GroupMessageTemplates from "@/components/admin/reminders/GroupMessageTemplates";
import { api } from "@/lib/session";
import notify from "@/lib/toast";

export default function AdminReminders() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    api("zadStaff", "reminders.get")
      .then((res) => setData(res))
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const save = async (kind, form) => {
    setBusy(`save-${kind}`);
    setError("");
    try {
      await api("zadStaff", "reminders.save", { kind, ...form });
      notify.success("اتحفظ التذكير", "هيتبعت تلقائي في الميعاد اللي حددته");
      await load();
    } catch (err) {
      setError(err.message);
      notify.error("تعذر الحفظ", err.message);
    } finally {
      setBusy("");
    }
  };

  const sendNow = async (kind) => {
    setBusy(`send-${kind}`);
    setError("");
    try {
      const res = await api("zadStaff", "reminders.send_now", { kind });
      notify.success("اتبعت التذكير", `وصل لـ ${res.sent || 0} طالب`);
      await load();
    } catch (err) {
      setError(err.message);
      notify.error("تعذر الإرسال", err.message);
    } finally {
      setBusy("");
    }
  };

  if (!data && !error) {
    return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="التذكيرات التلقائية"
        description="حدد ميعاد تذكير الطلاب وأولياء الأمور بالامتحان والواجب والدرس — بيوصل في صفحة الإشعارات"
        action={
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[11px] font-bold text-muted-foreground">
            <Clock3 className="h-3.5 w-3.5" /> توقيت القاهرة {data?.now?.time || ""}
          </span>
        }
      />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      <div className="rounded-2xl border border-primary/25 bg-primary/5 p-3">
        <p className="flex items-start gap-2 text-[11px] leading-6 text-muted-foreground">
          <Info className="mt-1 h-3.5 w-3.5 shrink-0 text-primary" />
          الإرسال بيتم تلقائي مرة واحدة في اليوم في الميعاد المحدد، وأولياء الأمور بيشوفوا نفس التذكير في صفحة إشعارات ابنهم.
          مفيش تكرار لنفس التذكير في نفس اليوم.
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        {(data?.plans || []).map((plan) => (
          <ReminderPlanCard key={plan.kind} plan={plan} busy={busy} onSave={save} onSendNow={sendNow} />
        ))}
      </div>

      <GroupMessageTemplates />
    </div>
  );
}