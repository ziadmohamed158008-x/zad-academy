import { Printer } from "lucide-react";
import { qrImageUrl, printStudentCard } from "@/pages/admin/StudentCard";

export default function StudentQr({ student }) {
  if (!student) return null;
  return (
    <div className="space-y-4 text-center">
      <div className="mx-auto w-fit rounded-2xl bg-white p-3">
        <img src={qrImageUrl(student.code, 280)} alt={`QR ${student.code}`} className="h-56 w-56" />
      </div>
      <div>
        <p className="font-heading text-base font-bold">{student.full_name}</p>
        <p className="mt-1 font-mono text-sm font-bold text-primary" dir="ltr">{student.code}</p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {student.grade}{student.group ? ` • ${student.group}` : ""}
        </p>
      </div>
      <button
        onClick={() => printStudentCard(student)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground"
      >
        <Printer className="h-4 w-4" /> طباعة الكارت
      </button>
      <p className="text-[10px] text-muted-foreground">امسح الكود بحضور السنتر أو الدفع من المحفظة</p>
    </div>
  );
}