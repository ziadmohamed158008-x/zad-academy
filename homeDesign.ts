// شكل الصفحة الرئيسية: المدير بيختار تصميم من ١٠ تصاميم جاهزة، والزائر بيشوف المختار
import { rows, ok, fail, audit } from "./zad.ts";

export const HOME_DESIGNS = [
  "classic", "midnight", "ocean", "sunset", "royal",
  "minimal", "neon", "sand", "forest", "candy", "masry", "eskandrany",
];

export const DEFAULT_HOME_DESIGN = "classic";

const clean = (value: any, max = 120) => String(value ?? "").trim().slice(0, max);

async function activeRecord(db: any) {
  return rows(await db.entities.HomeDesign.filter({ key: "home" }, { limit: 1 }))[0] || null;
}

export async function activeHomeDesign(db: any) {
  const record = await activeRecord(db);
  const preset = record && HOME_DESIGNS.includes(record.preset) ? record.preset : DEFAULT_HOME_DESIGN;
  return { preset };
}

export async function handleHomeDesign({ db, action, p, isAdmin, actor }: any) {
  if (!String(action || "").startsWith("platform.home.")) return null;

  if (action === "platform.home.get") {
    const record = await activeRecord(db);
    const preset = record && HOME_DESIGNS.includes(record.preset) ? record.preset : DEFAULT_HOME_DESIGN;
    return ok({ preset, designs: HOME_DESIGNS, updated_at: record?.updated_date || "" });
  }

  if (action === "platform.home.activate") {
    if (!isAdmin) return fail("تغيير شكل الصفحة الرئيسية متاح للمدير فقط");
    const preset = clean(p.preset, 40);
    if (!HOME_DESIGNS.includes(preset)) return fail("التصميم المطلوب غير موجود");
    const record = await activeRecord(db);
    const data = {
      key: "home",
      preset,
      name: clean(p.name, 80) || preset,
      is_active: true,
      note: clean(p.note, 300),
    };
    const saved = record
      ? await db.entities.HomeDesign.update(record.id, data)
      : await db.entities.HomeDesign.create(data);
    await audit(db, actor, "home_design_changed", "HomeDesign", saved.id, { preset });
    return ok({ preset, id: saved.id });
  }

  return null;
}