import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2, UserRound, Pencil } from "lucide-react";
import { api } from "@/lib/session";
import notify from "@/lib/toast";
import SupportAgentForm from "./SupportAgentForm";
import EmptyState from "@/components/EmptyState";

// إدارة فريق الدعم الفني: إنشاء حساب لكل موظف وتحديد اللي يشوفه ويعدله
export default function SupportAgentsPanel() {
  const [items, setItems] = useState([]);
  const [viewFields, setViewFields] = useState([]);
  const [editFields, setEditFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);

  const load = () =>
    api("zadStaff", "supportAgents.list")
      .then((data) => {
        setItems(data.items || []);
        setViewFields(data.view_fields || []);
        setEditFields(data.edit_fields || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const setStatus = async (agent) => {
    try {
      await api("zadStaff", "supportAgents.status", { id: agent.id, status: agent.status === "active" ? "disabled" : "active" });
      await load();
    } catch (err) {
      notify.error("تعذر التحديث", err.message);
    }
  };

  const remove = async (agent) => {
    if (!window.confirm(`حذف حساب «${agent.full_name}»؟`)) return;
    try {
      await api("zadStaff", "supportAgents.delete", { id: agent.id });
      await load();
    } catch (err) {
      notify.error("تعذر الحذف", err.message);
    }
  };

  const closeForm = () => { setCreating(false); setEditing(null); };

  if (loading) return <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-3">
      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      {!creating && !editing && (
        <button
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[11px] font-bold text-primary-foreground"
        >
          <Plus className="h-3.5 w-3.5" /> إضافة موظف دعم فني
        </button>
      )}

      {(creating || editing) && (
        <SupportAgentForm
          agent={editing}
          viewFields={viewFields}
          editFields={editFields}
          onSaved={() => { closeForm(); load(); }}
          onCancel={closeForm}
        />
      )}

      {items.length === 0 ? (
        <EmptyState title="مفيش فريق دعم لسه" description="ضيف أول موظف دعم فني — هيدخل من صفحة الدخول على شات بس." />
      ) : (
        <div className="space-y-2">
          {items.map((agent) => (
            <div key={agent.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card/60 px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <UserRound className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">{agent.full_name}</p>
                  <p className="truncate text-[10px] text-muted-foreground" dir="ltr">{agent.email}</p>
                  <p className="mt-0.5 text-[9px] text-muted-foreground">
                    يشوف: {(agent.support_view || []).length} حقل • يعدّل: {(agent.support_edit || []).length} حقل • ردود سريعة: {(agent.support_quick_replies || []).length}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setStatus(agent)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-bold ${agent.status === "active" ? "border-emerald-500/40 text-emerald-400" : "border-amber-500/40 text-amber-400"}`}
                >
                  {agent.status === "active" ? "شغّال" : "موقوف"}
                </button>
                <button onClick={() => { setCreating(false); setEditing(agent); }} className="rounded-lg border border-border px-2 py-1.5 text-[10px] font-bold hover:bg-muted">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => remove(agent)} className="rounded-lg border border-rose-500/40 px-2 py-1.5 text-rose-400 hover:bg-rose-500/10">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}