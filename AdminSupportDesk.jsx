import { useState } from "react";
import { MessagesSquare, Headphones, Zap } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SupportInbox from "@/components/admin/support/SupportInbox";
import SupportAgentsPanel from "@/components/admin/support/SupportAgentsPanel";
import QuickReplyLibrary from "@/components/admin/support/QuickReplyLibrary";
import SupportStats from "@/components/admin/support/SupportStats";
import { cn } from "@/lib/utils";

// الدعم الفني المباشر: محادثات المنصة + فريق الدعم
export default function AdminSupportDesk() {
  const [tab, setTab] = useState("chats");

  return (
    <div>
      <PageHeader
        title="الدعم الفني المباشر"
        description="شات مباشر بين أي حد في المنصة وفريق الدعم — ترد على المحادثات وتضيف موظفين بصلاحيات محددة"
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { key: "chats", label: "المحادثات", icon: MessagesSquare },
          { key: "replies", label: "الردود السريعة", icon: Zap },
          { key: "team", label: "فريق الدعم", icon: Headphones },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[11px] font-bold",
              tab === item.key ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground",
            )}
          >
            <item.icon className="h-3.5 w-3.5" /> {item.label}
          </button>
        ))}
      </div>

      {tab === "chats" ? (
        <>
          <SupportStats />
          <SupportInbox />
        </>
      ) : tab === "replies" ? (
        <QuickReplyLibrary />
      ) : (
        <SupportAgentsPanel />
      )}
    </div>
  );
}