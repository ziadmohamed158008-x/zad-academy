import { useState } from "react";
import { Loader2, Save, EyeOff, Eye, GraduationCap, Monitor, Building2 } from "lucide-react";
import TagEditor from "./TagEditor";
import SubjectPresets from "./SubjectPresets";
import { api } from "@/lib/session";
import { TRACKS, subjectPresetsFor } from "@/lib/constants";
import { cn } from "@/lib/utils";

// كارت صف واحد: المسارات المتاحة + مسارات البكالوريا + المواد + نظام الدراسة
export default function GradeProfileCard({ profile, onSaved }) {
  const [draft, setDraft] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const set = (patch) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setMsg("");
  };

  const toggleTrack = (value) => {
    const on = draft.tracks.includes(value);
    const next = on ? draft.tracks.filter((t) => t !== value) : [...draft.tracks, value];
    if (!next.length) {
      setError("لازم مسار واحد على الأقل");
      return;
    }
    setError("");
    set({ tracks: next });
  };

  const save = async () => {
    setSaving(true);
    setError("");
    setMsg("");
    try {
      await api("zadStaff", "grades.profile.save", {
        grade: draft.grade,
        hidden: draft.hidden,
        tracks: draft.tracks,
        bac_tracks: draft.bac_tracks,
        subjects: draft.subjects,
        online: draft.online,
        center: draft.center,
      });
      setMsg("تم الحفظ");
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const dirty = JSON.stringify(draft) !== JSON.stringify(profile);

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="flex items-center gap-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <GraduationCap className="h-4 w-4" />
        </span>
        <p className="min-w-0 flex-1 truncate font-heading text-sm font-extrabold">{profile.grade}</p>
        <button
          type="button"
          onClick={() => set({ hidden: !draft.hidden })}
          className={cn(
            "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold",
            draft.hidden ? "border-amber-500/40 bg-amber-500/10 text-amber-400" : "border-border text-muted-foreground",
          )}
          title="إخفاء الصف من التسجيل"
        >
          {draft.hidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          {draft.hidden ? "مخفي" : "ظاهر"}
        </button>
      </div>

      <div className="mt-3">
        <p className="mb-1.5 text-[10px] font-bold text-muted-foreground">المسارات المتاحة</p>
        <div className="grid grid-cols-2 gap-1.5">
          {TRACKS.map((track) => {
            const on = draft.tracks.includes(track.value);
            return (
              <button
                key={track.value}
                type="button"
                onClick={() => toggleTrack(track.value)}
                className={cn(
                  "rounded-lg border px-2 py-2 text-[11px] font-bold transition",
                  on ? "border-primary bg-primary/15 text-primary" : "border-border bg-background/60 text-muted-foreground",
                )}
              >
                {track.label}
              </button>
            );
          })}
        </div>
      </div>

      {draft.tracks.includes("baccalaureate") && (
        <div className="mt-3">
          <p className="mb-1.5 text-[10px] font-bold text-muted-foreground">مسارات البكالوريا</p>
          <TagEditor items={draft.bac_tracks} onChange={(bac_tracks) => set({ bac_tracks })} placeholder="مسار جديد" />
        </div>
      )}

      <div className="mt-3">
        <p className="mb-1.5 text-[10px] font-bold text-muted-foreground">مواد الصف</p>
        <TagEditor items={draft.subjects} onChange={(subjects) => set({ subjects })} placeholder="اسم المادة" />
        <SubjectPresets subjects={draft.subjects} onChange={(subjects) => set({ subjects })} grade={profile.grade} />
      </div>

      <div className="mt-3">
        <p className="mb-1.5 text-[10px] font-bold text-muted-foreground">نظام الدراسة المتاح</p>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => set({ online: !draft.online })}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-bold",
              draft.online ? "border-primary bg-primary/15 text-primary" : "border-border bg-background/60 text-muted-foreground",
            )}
          >
            <Monitor className="h-3.5 w-3.5" /> أونلاين
          </button>
          <button
            type="button"
            onClick={() => set({ center: !draft.center })}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-bold",
              draft.center ? "border-primary bg-primary/15 text-primary" : "border-border bg-background/60 text-muted-foreground",
            )}
          >
            <Building2 className="h-3.5 w-3.5" /> سنتر
          </button>
        </div>
      </div>

      {error && <p className="mt-2 rounded-lg border border-destructive/40 bg-destructive/10 px-2 py-1.5 text-[10px] font-bold text-destructive">{error}</p>}
      {msg && <p className="mt-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2 py-1.5 text-[10px] font-bold text-emerald-400">{msg}</p>}

      <button
        type="button"
        onClick={save}
        disabled={saving || !dirty}
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-50"
      >
        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} حفظ إعدادات الصف
      </button>
    </div>
  );
}