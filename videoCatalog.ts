// كتالوج المنصة — فيديوهات ونصوص تعريفية ينشرها المستر
import { rows, ok, fail, audit } from "./zad.ts";

const clean = (v, max = 600) => String(v || "").trim().slice(0, max);
const CATEGORIES = ["intro", "courses", "center", "exams", "other"];

export async function handleVideoCatalogStaff({ db, action, p, guard, actor }) {
  if (!String(action || "").startsWith("vcatalog.")) return null;
  if (guard("courses")) return guard("courses");

  if (action === "vcatalog.list") {
    return ok({ items: rows(await db.entities.CatalogItem.filter({}, { sort: "order", limit: 200 })) });
  }

  if (action === "vcatalog.save") {
    const title = clean(p.title, 160);
    if (!title) return fail("اكتب عنوان الفيديو");
    if (!clean(p.video_url, 800) && !clean(p.summary, 6000)) return fail("حط رابط فيديو أو نص توضيحي");
    const data = {
      title,
      summary: clean(p.summary, 6000),
      video_url: clean(p.video_url, 800),
      cover_url: clean(p.cover_url, 800),
      category: CATEGORIES.includes(p.category) ? p.category : "intro",
      grade: clean(p.grade, 80),
      order: Number(p.order || 0),
      pinned: !!p.pinned,
      status: p.status === "draft" ? "draft" : "published",
    };
    const saved = p.id
      ? await db.entities.CatalogItem.update(p.id, data)
      : await db.entities.CatalogItem.create(data);
    await audit(db, actor, p.id ? "catalog_updated" : "catalog_created", "CatalogItem", saved.id, { title });
    return ok({ item: saved });
  }

  if (action === "vcatalog.delete") {
    if (!p.id) return fail("العنصر غير موجود");
    await db.entities.CatalogItem.delete(p.id);
    await audit(db, actor, "catalog_deleted", "CatalogItem", p.id, {});
    return ok({ deleted: true });
  }

  return null;
}

export async function handleVideoCatalogStudent({ db, action, student }) {
  if (action !== "vcatalog") return null;
  const all = rows(await db.entities.CatalogItem.filter({ status: "published" }, { sort: "order", limit: 200 }));
  const items = all.filter((i) => !i.grade || i.grade === "all" || i.grade === student.grade);
  return ok({ items, grade: student.grade || "" });
}