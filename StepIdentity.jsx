import { UserPlus, Phone } from "lucide-react";
import RegisterField from "./RegisterField";

const input = "w-full rounded-xl border border-border bg-background/70 px-3.5 py-3 text-sm outline-none transition focus:border-primary";

export default function StepIdentity({ form, set }) {
  return (
    <div className="space-y-3">
      <RegisterField label="الاسم ثلاثي" icon={UserPlus}>
        <input
          value={form.full_name}
          onChange={(e) => set({ full_name: e.target.value })}
          placeholder="مثال: محمد أحمد علي"
          className={input}
        />
      </RegisterField>

      <div className="grid gap-3 sm:grid-cols-2">
        <RegisterField label="رقم موبايلك" icon={Phone}>
          <input
            value={form.phone}
            onChange={(e) => set({ phone: e.target.value })}
            placeholder="01xxxxxxxxx"
            dir="ltr"
            inputMode="tel"
            className={`${input} text-left`}
          />
        </RegisterField>

        <RegisterField label="رقم ولي الأمر" icon={Phone}>
          <input
            value={form.guardian_phone}
            onChange={(e) => set({ guardian_phone: e.target.value })}
            placeholder="01xxxxxxxxx"
            dir="ltr"
            inputMode="tel"
            className={`${input} text-left`}
          />
        </RegisterField>
      </div>

      <RegisterField label="اسم ولي الأمر (اختياري)" icon={UserPlus}>
        <input
          value={form.parent_name}
          onChange={(e) => set({ parent_name: e.target.value })}
          placeholder="اسم والدك أو والدتك"
          className={input}
        />
      </RegisterField>
    </div>
  );
}