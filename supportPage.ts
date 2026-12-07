// صفحة الدعم الفني: الزائر بيقراها من الرئيسية، والمدير بيعدّل محتواها
import { rows, ok, fail, audit } from "./zad.ts";

const clean = (v: any, max = 500) => String(v ?? "").trim().slice(0, max);

const DEFAULTS = {
  key: "main",
  title: "الدعم الفني",
  intro: "فريق ZAD ACADEMY معاك خطوة بخطوة 📚 لو عندك مشكلة في الدخول، المحفظة، الحضور أو أي حاجة تانية — كلّمنا وهنساعدك فورًا.",
  whatsapp: "01515638311",
  phone: "0129930045",
  email: "",
  hours: "يوميًا من ١٠ ص إلى ١٠ م — ما عدا الجمعة",
  address: "",
  steps: "سجّل دخولك بكود الطالب من بوابة الدخول\nلو نسيت كلمة المرور، كلّمنا على واتساب وهنبعتهالك من جديد\nلو حسابك موقوف بسبب الأجهزة، اطلب تفعيل الحساب من الدعم\nأي مشكلة في المحفظة أو الحضور، ابعتلنا كود الطالب والتفاصيل",
  faqs: [
    { q: "نسيت كود الطالب بتاعي؟", a: "ابعتلنا اسمك ورقم الموبايل اللي سجلت بيه على واتساب وهنبعتلك كودك." },
    { q: "إزاي أشحن محفظتي؟", a: "من صفحة المحفظة في بوابة الطالب، أو اطلب كود شحن من السنتر." },
    { q: "حسابي وقف بسبب الأجهزة؟", a: "الحساب مسموح له بـ ٣ أجهزة. كلّم الدعم أو المساعد الذكي لتفعيل الحساب من جديد." },
  ],
};

const shape = (row: any) => ({
  title: row.title || DEFAULTS.title,
  intro: row.intro || "",
  whatsapp: String(row.whatsapp || "").replace(/\D/g, ""),
  phone: row.phone || "",
  email: row.email || "",
  hours: row.hours || "",
  address: row.address || "",
  steps: row.steps || "",
  faqs: Array.isArray(row.faqs) ? row.faqs.filter((f: any) => f && (f.q || f.a)) : [],
});

export async function getSupportPage(db: any) {
  const found = rows(await db.entities.SupportPage.filter({ key: "main" }, { limit: 1 }))[0];
  return ok({ page: shape(found || DEFAULTS) });
}

export async function handleSupportPageStaff({ db, action, p, isAdmin, actor }: any) {
  if (action !== "supportPage.get" && action !== "supportPage.save") return null;
  if (!isAdmin) return fail("تعديل صفحة الدعم الفني متاح للمدير فقط");
  const found = rows(await db.entities.SupportPage.filter({ key: "main" }, { limit: 1 }))[0];
  if (action === "supportPage.get") return ok({ page: shape(found || DEFAULTS) });

  const data = {
    key: "main",
    title: clean(p.title, 120) || DEFAULTS.title,
    intro: clean(p.intro, 2000),
    whatsapp: String(p.whatsapp || "").replace(/[^\d+]/g, "").slice(0, 20),
    phone: clean(p.phone, 30),
    email: clean(p.email, 120),
    hours: clean(p.hours, 200),
    address: clean(p.address, 300),
    steps: clean(p.steps, 2000),
    faqs: (Array.isArray(p.faqs) ? p.faqs : [])
      .map((f: any) => ({ q: clean(f?.q, 200), a: clean(f?.a, 1000) }))
      .filter((f: any) => f.q || f.a),
  };
  const saved = found
    ? await db.entities.SupportPage.update(found.id, data)
    : await db.entities.SupportPage.create(data);
  await audit(db, actor, "support_page_updated", "SupportPage", saved.id, {});
  return ok({ page: shape(saved) });
}