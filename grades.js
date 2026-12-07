import { BAC_TRACKS, TRACKS } from "@/lib/constants";

const ALL_TRACKS = TRACKS.map((t) => t.value);

// إعدادات الصف الجاية من السيرفر — لو مفيش إعدادات بنرجع الافتراضي
export function profileFor(profiles, grade) {
  const found = (profiles || []).find((p) => p.grade === grade);
  const tracks = Array.isArray(found?.tracks) && found.tracks.length
    ? found.tracks.filter((t) => ALL_TRACKS.includes(t))
    : ALL_TRACKS;
  return {
    grade,
    hidden: !!found?.hidden,
    tracks: tracks.length ? tracks : ALL_TRACKS,
    bac_tracks: Array.isArray(found?.bac_tracks) && found.bac_tracks.length ? found.bac_tracks : BAC_TRACKS,
    subjects: Array.isArray(found?.subjects) ? found.subjects : [],
    online: found?.online !== false,
    center: found?.center !== false,
  };
}