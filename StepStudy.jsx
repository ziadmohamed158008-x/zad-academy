import { useEffect } from "react";
import { GraduationCap, MapPin, Users, Monitor, Building2, Check } from "lucide-react";
import { BAC_TRACKS, TRACKS } from "@/lib/constants";
import RegisterField from "./RegisterField";
import { cn } from "@/lib/utils";

const input = "w-full rounded-xl border border-border bg-background/70 px-3.5 py-3 text-sm outline-none transition focus:border-primary";

export default function StepStudy({ form, set, info, groupOptions, bacPick, setBacPick }) {
  const isSecondary = String(form.grade || "").includes("الثانوي");
  // إعدادات الصف من الإدارة: المسارات ومسارات البكالوريا ونظام الدراسة المتاح
  const profile = (info?.grade_profiles || []).find((p) => p.grade === form.grade);
  const trackOptions = profile ? TRACKS.filter((t) => (profile.tracks || []).includes(t.value)) : TRACKS;
  const bacTracks = profile?.bac_tracks?.length ? profile.bac_tracks : BAC_TRACKS;
  const showTracks = isSecondary && trackOptions.length > 1;
  const modes = [
    { value: "online", label: "أونلاين", icon: Monitor },
    { value: "center", label: "سنتر", icon: Building2 },
  ].filter((m) => (m.value === "online" ? profile?.online !== false : profile?.center !== false));

  // لو الصف فيه مسار واحد بس أو نظام دراسة واحد بس، بنظبط الاختيار تلقائيًا
  useEffect(() => {
    if (!profile) return;
    if (isSecondary && profile.tracks.length === 1 && form.track !== profile.tracks[0]) {
      set({ track: profile.tracks[0], bac_track: profile.tracks[0] === "baccalaureate" ? form.bac_track : "" });
    }
    if (profile.center === false && form.study_mode === "center") {
      set({ study_mode: "online", center_id: "", group: "", group_id: "" });
    }
    if (profile.online === false && profile.center !== false && form.study_mode === "online") {
      set({ study_mode: "center" });
    }
  }, [profile, isSecondary, form.track, form.study_mode]);

  return (
    <div className="space-y-4">
      <RegisterField label="الصف الدراسي" icon={GraduationCap}>
        <select
          value={form.grade}
          onChange={(e) => set({ grade: e.target.value, group: "", group_id: "", bac_track: "", track: "general" })}
          className={input}
        >
          <option value="">اختار صفك</option>
          {(info?.grades || []).map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      </RegisterField>

      {showTracks && (
        <div>
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold">
            <GraduationCap className="h-3.5 w-3.5 text-accent" /> نظام الثانوية
          </span>
          <div className="grid grid-cols-2 gap-2">
            {trackOptions.map((track) => {
              const on = form.track === track.value;
              return (
                <button
                  key={track.value}
                  type="button"
                  onClick={() => {
                    set({ track: track.value, bac_track: track.value === "baccalaureate" ? form.bac_track : "" });
                    if (track.value !== "baccalaureate") setBacPick("");
                  }}
                  className={cn(
                    "relative flex flex-col items-start gap-1 rounded-xl border px-3.5 py-3 text-right transition",
                    on ? "border-primary bg-primary/15" : "border-border bg-background/70 hover:border-primary/40",
                  )}
                >
                  <span className={cn("font-heading text-sm font-extrabold", on ? "text-primary" : "")}>{track.label}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {track.value === "baccalaureate" ? "مسارات متخصصة حسب مجالك" : "الثانوية بنظامها العام"}
                  </span>
                  {on && (
                    <span className="absolute left-2 top-2 grid h-4 w-4 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showTracks && form.track === "baccalaureate" && (
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-3">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-primary">
            <GraduationCap className="h-3.5 w-3.5" /> اختار مسار البكالوريا
          </span>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {bacTracks.map((track) => {
              const on = bacPick === track;
              return (
                <button
                  key={track}
                  type="button"
                  onClick={() => {
                    setBacPick(track);
                    set({ bac_track: track });
                  }}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-right text-[11px] font-bold transition",
                    on ? "border-primary bg-primary/20 text-primary" : "border-border bg-background/70 text-muted-foreground hover:border-primary/40",
                  )}
                >
                  {track}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setBacPick("__other");
                set({ bac_track: "" });
              }}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-right text-[11px] font-bold transition",
                bacPick === "__other" ? "border-primary bg-primary/20 text-primary" : "border-border bg-background/70 text-muted-foreground hover:border-primary/40",
              )}
            >
              مسار تاني — هكتبه بنفسي
            </button>
          </div>
          {bacPick === "__other" && (
            <input
              value={form.bac_track}
              onChange={(e) => set({ bac_track: e.target.value })}
              placeholder="اكتب مسارك بالتفصيل"
              className={`${input} mt-2`}
            />
          )}
        </div>
      )}

      <div>
        <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold">
          <GraduationCap className="h-3.5 w-3.5 text-accent" /> نظام الدراسة
        </span>
        <div className="grid grid-cols-2 gap-2">
          {modes.map((mode) => (
            <button
              key={mode.value}
              type="button"
              onClick={() => set({ study_mode: mode.value, center_id: "", group: "", group_id: "" })}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition",
                form.study_mode === mode.value
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border bg-background/70 text-muted-foreground hover:border-primary/40",
              )}
            >
              <mode.icon className="h-4 w-4" /> {mode.label}
            </button>
          ))}
        </div>
      </div>

      {form.study_mode === "center" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <RegisterField label="السنتر المتاح" icon={MapPin}>
            <select
              value={form.center_id}
              onChange={(e) => set({ center_id: e.target.value, group: "", group_id: "" })}
              className={input}
            >
              <option value="">اختار السنتر</option>
              {(info?.centers || []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </RegisterField>

          <RegisterField label="المجموعة" icon={Users}>
            <select
              value={form.group}
              onChange={(e) => {
                const picked = groupOptions.find((g) => g.value === e.target.value);
                set({ group: e.target.value, group_id: picked?.id || "" });
              }}
              className={input}
            >
              <option value="">اختار مجموعتك</option>
              {groupOptions.map((g) => (
                <option key={`${g.id}-${g.value}`} value={g.value}>{g.label}</option>
              ))}
            </select>
          </RegisterField>
        </div>
      ) : (
        <RegisterField label="المجموعة الأونلاين (اختياري)" icon={Users}>
          <select
            value={form.group}
            onChange={(e) => set({ group: e.target.value, group_id: "" })}
            className={input}
          >
            <option value="">من غير مجموعة</option>
            {(info?.groups || []).map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </RegisterField>
      )}
    </div>
  );
}