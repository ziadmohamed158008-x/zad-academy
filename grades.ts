// إعدادات كل صف دراسي: المسارات المتاحة، مسارات البكالوريا، المواد، ونظام الدراسة
import { rows } from "./zad.ts";

export const ALL_TRACKS = ["general", "baccalaureate"];

export const DEFAULT_BAC_TRACKS = [
  "مسار الطب وعلوم الحياة",
  "مسار الهندسة وعلوم الحاسب",
  "مسار الأعمال",
  "مسار الآداب والفنون",
];

const clean = (v: any) => String(v ?? "").trim();
const list = (v: any, max = 30) =>
  Array.isArray(v) ? [...new Set(v.map(clean).filter(Boolean))].slice(0, max) : [];

export function normalizeProfile(raw: any, fallbackGrade = "") {
  const grade = clean(raw?.grade) || fallbackGrade;
  const tracks = list(raw?.tracks, 2).filter((t: string) => ALL_TRACKS.includes(t));
  const bacTracks = list(raw?.bac_tracks, 12);
  return {
    grade,
    order: Number(raw?.order) || 0,
    hidden: !!raw?.hidden,
    tracks: tracks.length ? tracks : [...ALL_TRACKS],
    bac_tracks: bacTracks.length ? bacTracks : [...DEFAULT_BAC_TRACKS],
    subjects: list(raw?.subjects, 30),
    online: raw?.online !== false,
    center: raw?.center !== false,
    note: clean(raw?.note),
  };
}

export async function loadGradeProfiles(db: any) {
  return rows(await db.entities.GradeProfile.filter({}, { limit: 200 })).map((p: any) => normalizeProfile(p));
}

export function profileFor(profiles: any[], grade: string) {
  const found = (profiles || []).find((p: any) => p.grade === grade);
  return normalizeProfile(found || {}, grade);
}

export async function saveGradeProfile(db: any, grade: string, patch: any) {
  const data = normalizeProfile({ ...patch, grade });
  const found = rows(await db.entities.GradeProfile.filter({ grade }, { limit: 1 }))[0];
  if (found) return await db.entities.GradeProfile.update(found.id, data);
  return await db.entities.GradeProfile.create(data);
}