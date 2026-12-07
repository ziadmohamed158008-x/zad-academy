import GradeProfileCard from "./GradeProfileCard";
import { profileFor } from "@/lib/grades";
import EmptyState from "@/components/EmptyState";

// شبكة إعدادات المسارات والمواد لكل صف
export default function GradeTracksPanel({ items, profiles, onReload }) {
  if (!items.length) {
    return <EmptyState title="مفيش صفوف" description="ضيف صفوف من تبويب الصفوف الأول." />;
  }
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <GradeProfileCard key={item.name} profile={profileFor(profiles, item.name)} onSaved={onReload} />
      ))}
    </div>
  );
}