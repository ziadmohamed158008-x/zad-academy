import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { uploadPublicImage } from "@/lib/upload";
import { GRADES } from "@/lib/constants";

const CATEGORIES = [
  { value: "book", label: "كتاب" },
  { value: "booklet", label: "بوكليت" },
  { value: "revision", label: "مراجعة" },
  { value: "other", label: "أخرى" },
];

export default function StoreBookForm({ value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const set = (patch) => onChange({ ...value, ...patch });

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPublicImage(file);
      set({ cover_url: url });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <label className="block sm:col-span-2">
        <span className="mb-1 block text-[10px] font-bold">عنوان الكتاب *</span>
        <input value={value.title || ""} onChange={(e) => set({ title: e.target.value })} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
      </label>
      <label className="block">
        <span className="mb-1 block text-[10px] font-bold">المؤلف / المستر</span>
        <input value={value.author || ""} onChange={(e) => set({ author: e.target.value })} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
      </label>
      <label className="block">
        <span className="mb-1 block text-[10px] font-bold">السعر (جنيه) *</span>
        <input
          type="number"
          min="0"
          value={value.price_piastres ? String(Number(value.price_piastres) / 100) : ""}
          onChange={(e) => set({ price_piastres: Math.round(Number(e.target.value || 0) * 100) })}
          className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-[10px] font-bold">الكمية المتاحة</span>
        <input type="number" min="0" value={value.stock ?? ""} onChange={(e) => set({ stock: Number(e.target.value || 0) })} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
      </label>
      <label className="block">
        <span className="mb-1 block text-[10px] font-bold">الصف</span>
        <select value={value.grade || ""} onChange={(e) => set({ grade: e.target.value })} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
          <option value="">كل الصفوف</option>
          {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-[10px] font-bold">النوع</span>
        <select value={value.category || "book"} onChange={(e) => set({ category: e.target.value })} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-[10px] font-bold">الحالة</span>
        <select value={value.status || "available"} onChange={(e) => set({ status: e.target.value })} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs">
          <option value="available">معروض في المتجر</option>
          <option value="hidden">مخفي</option>
        </select>
      </label>
      <label className="block sm:col-span-2">
        <span className="mb-1 block text-[10px] font-bold">الوصف</span>
        <textarea rows={3} value={value.description || ""} onChange={(e) => set({ description: e.target.value })} className="w-full rounded-lg border border-border bg-background/70 px-2.5 py-2 text-xs" />
      </label>
      <div className="sm:col-span-2">
        <span className="mb-1 block text-[10px] font-bold">صورة الغلاف</span>
        <div className="flex items-center gap-2">
          <input value={value.cover_url || ""} onChange={(e) => set({ cover_url: e.target.value })} dir="ltr" placeholder="https://…" className="flex-1 rounded-lg border border-border bg-background/70 px-2.5 py-2 text-[11px]" />
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-[11px] font-bold text-muted-foreground">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} رفع
            <input type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
          </label>
        </div>
      </div>
    </div>
  );
}