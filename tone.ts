// لغة المنصة: اختيار اللهجة (عادي / مصري شعبي / إسكندري) + النصوص الشعبية اللي الأدمن بيحرّرها
import { rows, audit } from "./zad.ts";

const ok = (data: any) => ({ ok: true, data });
const fail = (error: string) => ({ ok: false, error });

export const TONE_KEY = "voice";

export const TONE_DIALECTS = [
  { key: "standard", label: "عادي" },
  { key: "masry", label: "مصري شعبي" },
  { key: "eskandrany", label: "إسكندري" },
];

export const TONE_KINDS = ["tip", "alert", "notification"];

const DIALECT_KEYS = TONE_DIALECTS.map((d) => d.key);

export const shapeLine = (l: any) => ({
  id: l.id,
  key: l.key || "",
  label: l.label || "",
  kind: TONE_KINDS.includes(l.kind) ? l.kind : "tip",
  standard: l.standard || "",
  masry: l.masry || "",
  eskandrany: l.eskandrany || "",
  enabled: l.enabled !== false,
  order: Number(l.order || 0),
});

const readConfig = async (db: any) =>
  rows(await db.entities.SiteTone.filter({ key: TONE_KEY }, { limit: 1 }))[0] || null;

// اللهجة الحالية + النصوص المفعّلة — بترجع للزائر والطالب والأدمن
export async function resolveTone(db: any) {
  const cfg = await readConfig(db);
  const list = rows(await db.entities.ToneLine.filter({ enabled: true }, { sort: "order", limit: 500 }));
  return {
    dialect: DIALECT_KEYS.includes(cfg?.dialect) ? cfg.dialect : "masry",
    animations: cfg ? cfg.animations !== false : true,
    lines: list.map(shapeLine),
  };
}

const cleanKey = (value: any) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);

const cleanText = (value: any, max = 600) => String(value || "").slice(0, max);

export async function handleToneStaff({ db, action, p, guard, actor }: any) {
  if (!String(action || "").startsWith("tone.")) return null;

  if (action === "tone.list") {
    const denied = guard("tone");
    if (denied) return denied;
    const cfg = await readConfig(db);
    const lines = rows(await db.entities.ToneLine.filter({}, { sort: "order", limit: 500 })).map(shapeLine);
    return ok({
      dialect: DIALECT_KEYS.includes(cfg?.dialect) ? cfg.dialect : "masry",
      animations: cfg ? cfg.animations !== false : true,
      lines,
      dialects: TONE_DIALECTS,
      kinds: TONE_KINDS,
    });
  }

  if (action === "tone.config") {
    const denied = guard("tone");
    if (denied) return denied;
    const dialect = DIALECT_KEYS.includes(p.dialect) ? p.dialect : "masry";
    const payload = {
      key: TONE_KEY,
      dialect,
      animations: p.animations !== false,
      note: cleanText(p.note, 200),
    };
    const existing = await readConfig(db);
    if (existing) await db.entities.SiteTone.update(existing.id, payload);
    else await db.entities.SiteTone.create(payload);
    await audit(db, actor, "tone_config", "SiteTone", existing?.id || TONE_KEY, { dialect });
    return ok({ dialect, animations: payload.animations });
  }

  if (action === "tone.saveLine") {
    const denied = guard("tone");
    if (denied) return denied;
    const line = p.line || {};
    const key = cleanKey(line.key) || `line_${Date.now().toString(36)}`;
    const payload: any = {
      key,
      label: cleanText(line.label, 90) || key,
      kind: TONE_KINDS.includes(line.kind) ? line.kind : "tip",
      standard: cleanText(line.standard),
      masry: cleanText(line.masry),
      eskandrany: cleanText(line.eskandrany),
      enabled: line.enabled !== false,
      order: Number(line.order || 0),
    };
    if (line.id) {
      await db.entities.ToneLine.update(String(line.id), payload);
      await audit(db, actor, "tone_line_update", "ToneLine", String(line.id), { key });
      return ok({ id: line.id, key });
    }
    const same = rows(await db.entities.ToneLine.filter({ key }, { limit: 1 }))[0];
    if (same) {
      await db.entities.ToneLine.update(same.id, payload);
      return ok({ id: same.id, key });
    }
    const created = await db.entities.ToneLine.create(payload);
    await audit(db, actor, "tone_line_create", "ToneLine", created.id, { key });
    return ok({ id: created.id, key });
  }

  if (action === "tone.deleteLine") {
    const denied = guard("tone");
    if (denied) return denied;
    if (!p.id) return fail("السطر غير موجود");
    await db.entities.ToneLine.delete(String(p.id));
    await audit(db, actor, "tone_line_delete", "ToneLine", String(p.id), {});
    return ok({ deleted: true });
  }

  // تحميل النصوص الشعبية الجاهزة اللي في المنصة (اللي مش موجودة بالفعل بس)
  if (action === "tone.seed") {
    const denied = guard("tone");
    if (denied) return denied;
    const incoming = Array.isArray(p.lines) ? p.lines.slice(0, 300) : [];
    if (!incoming.length) return fail("مفيش نصوص جاهزة");
    const existing = rows(await db.entities.ToneLine.filter({}, { limit: 500 })).map((l: any) => l.key);
    const fresh = incoming
      .map((line: any, index: number) => ({
        key: cleanKey(line.key),
        label: cleanText(line.label, 90) || cleanKey(line.key),
        kind: TONE_KINDS.includes(line.kind) ? line.kind : "tip",
        standard: cleanText(line.standard),
        masry: cleanText(line.masry),
        eskandrany: cleanText(line.eskandrany),
        enabled: true,
        order: Number(line.order ?? index),
      }))
      .filter((line: any) => line.key && !existing.includes(line.key));
    if (!fresh.length) return ok({ created: 0 });
    await db.entities.ToneLine.bulkCreate(fresh);
    await audit(db, actor, "tone_seed", "ToneLine", "", { count: fresh.length });
    return ok({ created: fresh.length });
  }

  return fail("إجراء غير معروف");
}