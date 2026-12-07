import { useEffect, useState } from "react";
import { Loader2, Users } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import PortalNotifications from "@/pages/portal/PortalNotifications";
import { api } from "@/lib/session";

export default function ParentNotifications() {
  const [children, setChildren] = useState(null);
  const [childId, setChildId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("zadPortal", "parent_overview")
      .then((res) => {
        const items = res?.children || [];
        setChildren(items);
        setChildId(items[0]?.id || "");
      })
      .catch((err) => setError(err.message));
  }, []);

  if (!children && !error) {
    return <div className="grid place-items-center py-24"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-3">
      <PageHeader title="إشعارات الأبناء" description="تذكير الامتحان والواجب والدرس ورسائل الإدارة" />

      {error && <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>}

      {children?.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
          <Users className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="text-sm font-bold">مفيش أبناء مرتبطين بحسابك</p>
        </div>
      ) : (
        <>
          {children?.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {children.map((child) => (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => setChildId(child.id)}
                  className={`press rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                    childId === child.id ? "border-primary/60 bg-primary/10 text-primary" : "border-border text-muted-foreground"
                  }`}
                >
                  {child.full_name}
                </button>
              ))}
            </div>
          )}
          {childId && <PortalNotifications studentId={childId} title="الإشعارات" description="تذكيرات وتنبيهات ابنك أولًا بأول" />}
        </>
      )}
    </div>
  );
}