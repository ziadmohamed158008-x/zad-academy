// معرض صور المنصة: الأدمن بيرفع الصور ويختار مين يشوفها، والزائر/الطالب/ولي الأمر بيشوفوا المسموح لهم
import { rows, audit } from "./zad.ts";
import { resolveTone } from "./tone.ts";

const ok = (data: any) => ({ ok: true, data });
const fail = (error: string) => ({ ok: false, error });

export const GALLERY_AUDIENCES = [
  { key: "visitor", label: "الزائر" },
  { key: "student", label: "الطالب" },
  { key: "parent", label: "ولي الأمر" },
];

export const GALLERY_ALBUMS = ["أوائل الشامل", "داخل السنتر", "أنشطة ومحاضرات", "رحلات ومعسكرات"];

const AUDIENCE_KEYS = GALLERY_AUDIENCES.map((a) => a.key);

export function cleanAudience(raw: any) {
  const list = Array.isArray(raw) ? raw : [];
  const valid = Array.from(new Set(list.map((v) => String(v || "").trim()).filter((v) => AUDIENCE_KEYS.includes(v))));
  return valid.length ? valid : AUDIENCE_KEYS;
}

const visibleFor = (role: string) =>
  role === "student" ? ["visitor", "student"] : role === "parent" ? ["visitor", "parent"] : ["visitor"];

const shape = (p: any) => ({
  id: p.id,
  title: p.title || "",
  caption: p.caption || "",
  image_url: p.image_url || "",
  album: p.album || "",
  audience: cleanAudience(p.audience),
  featured: !!p.featured,
  order: Number(p.order || 0),
  status: p.status === "published" ? "published" : "draft",
  created_date: p.created_date || "",
});

const sortPhotos = (list: any[]) =>
  list.sort(
    (a, b) => Number(!!b.featured) - Number(!!a.featured) || Number(a.order || 0) - Number(b.order || 0) ||
      new Date(b.created_date || 0).getTime() - new Date(a.created_date || 0).getTime(),
  );

// قايمة الصور المنشورة اللي الدور ده مسموح له يشوفها
export async function galleryList(db: any, role = "visitor") {
  const photos = rows(await db.entities.GalleryPhoto.filter({ status: "published" }, { sort: "order", limit: 1000 }));
  const allowed = visibleFor(role);
  return sortPhotos(
    photos
      .map(shape)
      .filter((p: any) => !p.audience.length || p.audience.some((a: string) => allowed.includes(a))),
  );
}

export async function publicGallery(db: any, role = "visitor") {
  const photos = await galleryList(db, role);
  const albums = Array.from(new Set(photos.map((p: any) => p.album).filter(Boolean)));
  const tone = await resolveTone(db).catch(() => ({ dialect: "masry", animations: true, lines: [] }));
  return ok({
    photos,
    featured: photos.filter((p: any) => p.featured),
    albums,
    albums_all: GALLERY_ALBUMS,
    role,
    tone,
  });
}

export async function handleGalleryStaff({ db, action, p, guard, actor }: any) {
  if (!String(action || "").startsWith("gallery.")) return null;

  if (action === "gallery.list") {
    const denied = guard("gallery");
    if (denied) return denied;
    const query: any = {};
    if (p.status) query.status = String(p.status);
    if (p.album) query.album = String(p.album);
    if (p.search) {
      const q = String(p.search).trim();
      query.$or = [{ title: { $regex: q } }, { album: { $regex: q } }];
    }
    const list = rows(await db.entities.GalleryPhoto.filter(query, { sort: "order", limit: 1000 })).map(shape);
    const photos = sortPhotos(list);
    return ok({
      photos,
      albums: GALLERY_ALBUMS,
      audiences: GALLERY_AUDIENCES,
      counts: {
        all: photos.length,
        published: photos.filter((x: any) => x.status === "published").length,
        draft: photos.filter((x: any) => x.status !== "published").length,
        featured: photos.filter((x: any) => x.featured).length,
      },
    });
  }

  if (action === "gallery.save") {
    const denied = guard("gallery");
    if (denied) return denied;
    const data = p.photo || {};
    const image_url = String(data.image_url || "").trim();
    if (!image_url) return fail("ارفع الصورة الأول");
    const payload: any = {
      title: String(data.title || "").slice(0, 160),
      caption: String(data.caption || "").slice(0, 600),
      image_url,
      album: String(data.album || "").slice(0, 80),
      audience: cleanAudience(data.audience),
      featured: !!data.featured,
      order: Number(data.order || 0),
      status: data.status === "published" ? "published" : "draft",
    };
    if (data.id) {
      await db.entities.GalleryPhoto.update(data.id, payload);
      await audit(db, actor, "gallery_update", "GalleryPhoto", data.id, { title: payload.title });
      return ok({ id: data.id });
    }
    payload.uploaded_by = actor?.name || "";
    const created = await db.entities.GalleryPhoto.create(payload);
    await audit(db, actor, "gallery_create", "GalleryPhoto", created.id, { title: payload.title });
    return ok({ id: created.id });
  }

  // رفع صور كتير مرة واحدة (مفيش حد أقصى لعدد صور الألبوم)
  if (action === "gallery.bulk") {
    const denied = guard("gallery");
    if (denied) return denied;
    const incoming = Array.isArray(p.photos) ? p.photos.slice(0, 300) : [];
    const payloads = incoming
      .map((data: any, index: number) => ({
        title: String(data.title || "").slice(0, 160),
        caption: String(data.caption || "").slice(0, 600),
        image_url: String(data.image_url || "").trim(),
        album: String(data.album || "").slice(0, 80),
        audience: cleanAudience(data.audience),
        featured: !!data.featured,
        order: Number(data.order ?? index),
        status: data.status === "published" ? "published" : "draft",
        uploaded_by: actor?.name || "",
      }))
      .filter((item: any) => item.image_url);
    if (!payloads.length) return fail("مفيش صور مرفوعة");
    await db.entities.GalleryPhoto.bulkCreate(payloads);
    await audit(db, actor, "gallery_bulk", "GalleryPhoto", "", { count: payloads.length, album: payloads[0].album });
    return ok({ count: payloads.length });
  }

  if (action === "gallery.delete") {
    const denied = guard("gallery");
    if (denied) return denied;
    if (!p.id) return fail("الصورة غير موجودة");
    await db.entities.GalleryPhoto.delete(String(p.id));
    await audit(db, actor, "gallery_delete", "GalleryPhoto", String(p.id), {});
    return ok({ deleted: true });
  }

  if (action === "gallery.toggle") {
    const denied = guard("gallery");
    if (denied) return denied;
    if (!p.id) return fail("الصورة غير موجودة");
    const next = p.status === "published" ? "published" : "draft";
    await db.entities.GalleryPhoto.update(String(p.id), { status: next });
    return ok({ status: next });
  }

  return fail("إجراء غير معروف");
}