import { Lock, Monitor, Building2, CheckCircle2 } from "lucide-react";
import { trackLabel, modeLabel } from "@/lib/constants";
import RegisterField from "./RegisterField";

const input = "w-full rounded-xl border border-border bg-background/70 px-3.5 py-3 text-sm outline-none transition focus:border-primary";

export default function StepAccount({ form, set, confirm, setConfirm }) {
  return (
    <div className="space-y-3">
      <RegisterField label="كلمة المرور" icon={Lock} hint="٦ أحرف على الأقل — هتستخدمها مع كود الطالب بعد القبول">
        <input
          type="password"
          value={form.password}
          onChange={(e) => set({ password: e.target.value })}
          placeholder="••••••"
          className={input}
        />
      </RegisterField>

      <RegisterField label="تأكيد كلمة المرور" icon={Lock}>
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="••••••"
          className={input}
        />
      </RegisterField>

      <div className="rounded-2xl border border-border bg-background/50 p-3.5">
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-primary">
          <CheckCircle2 className="h-3.5 w-3.5" /> ملخص طلبك
        </p>
        <div className="mt-2 space-y-1.5 text-[11px]">
          <p className="flex items-center justify-between"><span className="text-muted-foreground">الاسم</span><span className="font-bold">{form.full_name || "—"}</span></p>
          <p className="flex items-center justify-between"><span className="text-muted-foreground">الصف</span><span className="font-bold">{form.grade || "—"}</span></p>
          {String(form.grade || "").includes("الثانوي") && (
            <p className="flex items-center justify-between">
              <span className="text-muted-foreground">النظام</span>
              <span className="font-bold">
                {trackLabel(form.track)}{form.track === "baccalaureate" && form.bac_track ? ` — ${form.bac_track}` : ""}
              </span>
            </p>
          )}
          <p className="flex items-center justify-between">
            <span className="text-muted-foreground">الدراسة</span>
            <span className="inline-flex items-center gap-1 font-bold">
              {form.study_mode === "center" ? <Building2 className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
              {modeLabel(form.study_mode)}
            </span>
          </p>
          {form.group && (
            <p className="flex items-center justify-between"><span className="text-muted-foreground">المجموعة</span><span className="font-bold">{form.group}</span></p>
          )}
        </div>
      </div>
    </div>
  );
}