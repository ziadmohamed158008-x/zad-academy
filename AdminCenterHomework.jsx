import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import CenterHomeworkEditor from "@/components/admin/CenterHomeworkEditor";
import CenterHomeworkList from "@/components/admin/CenterHomeworkList";
import CenterHomeworkMarker from "@/components/admin/CenterHomeworkMarker";
import CenterHomeworkTable from "@/components/admin/CenterHomeworkTable";
import { api } from "@/lib/session";

export default function AdminCenterHomework() {
  const [items, setItems] = useState(null);
  const [activeId, setActiveId] = useState("");
  const [form, setForm] = useState(null);
  const [records, setRecords] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    const res = await api("zadStaff", "chw.list");
    const list = res.items || [];
    setItems(list);
    setActiveId((cur) => (cur && list.some((i) => i.id === cur) ? cur : list[0]?.id || ""));
    return list;
  };

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  const loadRecords = async (id) => {
    if (!id) {
      setRecords([]);
      return;
    }
    setRecords(null);
    try {
      const res = await api("zadStaff", "chw.records", { homework_id: id });
      setRecords(res.items || []);
    } catch (err) {
      setError(err.message);
      setRecords([]);
    }
  };

  useEffect(() => {
    loadRecords(activeId);
  }, [activeId]);

  const active = (items || []).find((i) => i.id === activeId) || null;

  const save = async (data) => {
    const res = await api("zadStaff", "chw.save", data);
    setForm(null);
    setNotice(`تم حفظ واجب «${res.homework.title}»`);
    await load();
    setActiveId(res.homework.id);
  };

  const remove = async (item) => {
    if (!window.confirm(`حذف واجب «${item.title}» وكل تسجيلاته؟`)) return;
    try {
      await api("zadStaff", "chw.delete", { id: item.id });
      setNotice("تم حذف الواجب");
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="واجب السنتر"
        description="أضف واجب السنتر، سجّل مين حل ومين لأ بالاسم أو الكود أو QR، وابعت رسالة واتساب لولي الأمر"
      />

      {error && (
        <p className="mb-3 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">{error}</p>
      )}
      {notice && (
        <p className="mb-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400">{notice}</p>
      )}

      {form && <CenterHomeworkEditor value={form === "new" ? null : form} onSave={save} onCancel={() => setForm(null)} />}

      {items === null ? (
        <div className="grid place-items-center py-16 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <>
          <CenterHomeworkList
            items={items}
            activeId={activeId}
            onSelect={setActiveId}
            onEdit={(h) => setForm(h)}
            onDelete={remove}
            onNew={() => setForm("new")}
          />

          {active && (
            <>
              <CenterHomeworkMarker homework={active} onSaved={() => { loadRecords(active.id); load().catch(() => {}); }} />
              {records === null ? (
                <div className="grid place-items-center py-10 text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              ) : (
                <CenterHomeworkTable
                  homework={active}
                  records={records}
                  onChanged={() => { loadRecords(active.id); load().catch(() => {}); }}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}