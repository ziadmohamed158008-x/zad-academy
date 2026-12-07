import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import NotifyComposer from "@/components/admin/notify/NotifyComposer";
import CheatAlerts from "@/components/admin/notify/CheatAlerts";
import { api } from "@/lib/session";
import { toast } from "sonner";

export default function AdminNotify() {
  const [audience, setAudience] = useState(null);
  const [students, setStudents] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadStaff", "notify.audience").then(setAudience).catch((err) => setError(err.message));
  }, []);

  const findStudents = async (q) => {
    try {
      const res = await api("zadStaff", "buddy.students", { q });
      setStudents(res.items || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const send = async (form) => {
    setBusy(true);
    setError("");
    try {
      const res = await api("zadStaff", "notify.send", form);
      toast.success(`تم إرسال الإشعار لـ ${res.recipients ?? res.sent ?? 0} طالب`);
      return true;
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="لوحة الإشعارات" description="ابعت إشعارات بنصوص جاهزة، وتابع محاولات الغش بالتحذير وإيقاف الحساب" />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      {!audience ? (
        <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <NotifyComposer audience={audience} students={students} busy={busy} onSend={send} onFindStudents={findStudents} />
          <CheatAlerts />
        </div>
      )}
    </div>
  );
}