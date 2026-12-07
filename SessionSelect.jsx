import React from "react";

// قائمة اختيار حصة من حصص السنتر (المحمّلة من صفحة الحصص)
export default function SessionSelect({ items, value, onChange, groupId = "", placeholder = "بدون حصة محددة", className = "" }) {
  const list = groupId ? (items || []).filter((s) => s.group_id === groupId) : (items || []);
  return (
    <select
      value={value || ""}
      onChange={(e) => onChange(e.target.value, list.find((s) => s.id === e.target.value) || null)}
      className={className || "w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs"}
    >
      <option value="">{placeholder}</option>
      {list.map((s) => (
        <option key={s.id} value={s.id}>{s.label}</option>
      ))}
    </select>
  );
}