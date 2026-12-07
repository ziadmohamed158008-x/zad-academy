import { rows, ok, fail, audit } from "./zad.ts";

export const SOCIAL_PLATFORMS = [
  { key: "facebook", label: "فيسبوك" },
  { key: "instagram", label: "إنستجرام" },
  { key: "tiktok", label: "تيك توك" },
  { key: "youtube", label: "يوتيوب" },
  { key: "x", label: "X (تويتر)" },
  { key: "whatsapp", label: "واتساب" },
  { key: "telegram", label: "تليجرام" },
  { key: "linkedin", label: "لينكدإن" },
  { key: "snapchat", label: "سناب شات" },
  { key: "website", label: "موقع / رابط آخر" },
];

const KEYS = SOCIAL_PLATFORMS.map((p) => p.key);

// تحويل الرقم أو النص لرابط جاهز للفتح
export function resolveSocialUrl(platform, raw) {
  const value = String(raw || "").trim();
  if (!value) return "";
  if (platform === "whatsapp") {
    const digits = value.replace(/\D/g, "");
    if (digits.length >= 8) return `https://wa.me/${digits}`;
  }
  if (/^https?:\/\//i.test(value)) return value;
  if (/^[\w.-]+\.[a-z]{2,}/i.test(value)) return `https://${value}`;
  return value;
}

function shape(item) {
  return {
    id: item.id,
    platform: item.platform || "website",
    label: item.label || "",
    url: resolveSocialUrl(item.platform, item.url),
    raw_url: item.url || "",
    order: Number(item.order || 0),
    status: item.status || "active",
  };
}

// الروابط الظاهرة للناس في الفوتر والصفحة الرئيسية
export async function publicSocial(db) {
  const items = rows(await db.entities.SocialLink.filter({ status: "active" }, { sort: "order", limit: 30 }));
  return items.map(shape);
}

export async function handleSocialStaff({ db, action, p, isAdmin, actor }) {
  if (!String(action || "").startsWith("social.")) return null;
  if (!isAdmin) return fail("إدارة روابط السوشيال ميديا متاحة للمدير فقط");

  if (action === "social.list") {
    const items = rows(await db.entities.SocialLink.filter({}, { sort: "order", limit: 100 }));
    return ok({ items: items.map(shape), platforms: SOCIAL_PLATFORMS });
  }

  if (action === "social.save") {
    const platform = KEYS.includes(p.platform) ? p.platform : "website";
    const url = String(p.url || "").trim();
    if (!url) return fail("اكتب رابط الحساب أو رقم الواتساب");
    const data = {
      platform,
      label: String(p.label || "").trim(),
      url,
      order: Number(p.order || 0),
      status: p.status === "hidden" ? "hidden" : "active",
      note: String(p.note || "").trim(),
    };
    const saved = p.id
      ? await db.entities.SocialLink.update(p.id, data)
      : await db.entities.SocialLink.create(data);
    await audit(db, actor, p.id ? "social_link_updated" : "social_link_created", "SocialLink", saved.id, { platform, url });
    return ok({ item: shape(saved) });
  }

  if (action === "social.delete") {
    await db.entities.SocialLink.delete(p.id);
    await audit(db, actor, "social_link_deleted", "SocialLink", p.id, {});
    return ok({ deleted: true });
  }

  return fail("إجراء غير معروف");
}