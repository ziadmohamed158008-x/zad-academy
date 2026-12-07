import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import GroupRoster from "@/components/admin/GroupRoster";
import { api } from "@/lib/session";

export default function AdminGroupStudents() {
  const [groups, setGroups] = useState(null);
  const [centers, setCenters] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api("zadStaff", "groups.list", {}), api("zadStaff", "centers.list", {})])
      .then(([groupRes, centerRes]) => {
        const items = groupRes.items || [];
        setGroups(items);
        setCenters(centerRes.items || []);
        if (items.length) setSelectedId(items[0].id);
      })
      .catch((err) => setError(err.message));
  }, []);

  const centerName = (id) => centers.find((c) => c.id === id)?.name || "";
  const selected = (groups || []).find((g) => g.id === selectedId);

  return (
    <div>
      <PageHeader
        title="طلاب المجموعات"
        description="اختار المجموعة المرتبطة، شوف الطلاب اللي فيها، وضيف أو شيل أي طالب"
      />

      {error && <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>}

      {!groups ? (
        <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : groups.length === 0 ? (
        <EmptyState title="لا توجد مجموعات" description="أنشئ مجموعات من صفحة «السناتر والمجموعات» الأول." />
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card/60 p-4">
            <span className="mb-1.5 block text-xs font-bold">المجموعة</span>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded-xl border border-border bg-background/70 px-3 py-2.5 text-sm"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {centerName(g.center_id) ? `${centerName(g.center_id)} — ` : ""}{g.name}{g.grade ? ` (${g.grade})` : ""}
                </option>
              ))}
            </select>
            {selected && (
              <p className="mt-2 text-[11px] text-muted-foreground">
                {[selected.grade, selected.schedule, selected.teacher, selected.capacity ? `${selected.capacity} طالب` : ""].filter(Boolean).join(" • ") || "—"}
              </p>
            )}
          </div>

          {selected && <GroupRoster key={selected.id} group={selected} />}
        </div>
      )}
    </div>
  );
}