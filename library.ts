// مكتبة ZAD الرقمية — كتب وملخصات ومراجعات وبنك أسئلة
import { rows, ok, fail, audit } from "./zad.ts";

export const LIBRARY_CATEGORIES = [
  { value: "book", label: "كتب PDF" },
  { value: "summary", label: "ملخصات الدروس" },
  { value: "final_review", label: "مراجعات نهائية" },
  { value: "past_exam", label: "امتحانات سنوات سابقة" },
  { value: "question_bank", label: "بنك أسئلة" },
  { value: "teacher_file", label: "ملفات المدرس" },
  { value: "worksheet", label: "أوراق عمل" },
];

export const LIBRARY_TERMS = [
  { value: "term1", label: "الترم الأول" },
  { value: "term2", label: "الترم الثاني" },
  { value: "all", label: "كل الترمين" },
];

function clean(data) {
  return {
    title: data.title,
    description: data.description || "",
    category: LIBRARY_CATEGORIES.some((c) => c.value === data.category) ? data.category : "book",
    grade: data.grade || "",
    term: ["term1", "term2", "all"].includes(data.term) ? data.term : "all",
    unit: data.unit || "",
    file_url: data.file_url || "",
    external_url: data.external_url || "",
    cover_url: data.cover_url || "",
    pages: Math.max(0, Math.round(Number(data.pages || 0))),
    order: Number(data.order || 0),
    status: data.status === "draft" ? "draft" : "published",
  };
}

export async function listLibrary(db, p = {}) {
  const query = { status: "published" };
  if (p.grade) query.grade = { $in: [p.grade, "all", ""] };
  if (p.category) query.category = p.category;
  if (p.term) query.term = { $in: [p.term, "all", ""] };
  if (p.search) query.title = { $regex: String(p.search).trim() };
  const items = rows(await db.entities.LibraryItem.filter(query, { sort: "order", limit: 200 }));
  return items.sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
}

export async function handleLibraryAdmin({ db, action, p, guard, actor }) {
  const name = String(action || "");
  if (!name.startsWith("library.")) return null;

  if (name === "library.list") {
    const items = rows(await db.entities.LibraryItem.filter({}, { sort: "order", limit: 300 }));
    return ok({ items, categories: LIBRARY_CATEGORIES, terms: LIBRARY_TERMS });
  }

  const denied = guard("courses");
  if (denied) return denied;

  if (name === "library.save") {
    if (!p.title) return fail("عنوان الملف مطلوب");
    const data = clean(p);
    const saved = p.id
      ? await db.entities.LibraryItem.update(p.id, data)
      : await db.entities.LibraryItem.create({ ...data, created_by: actor?.name || "" });
    await audit(db, actor, p.id ? "library_updated" : "library_created", "LibraryItem", saved.id, { title: data.title });
    return ok({ item: saved });
  }

  if (name === "library.delete") {
    await db.entities.LibraryItem.delete(p.id);
    await audit(db, actor, "library_deleted", "LibraryItem", p.id, {});
    return ok({ deleted: true });
  }

  return null;
}