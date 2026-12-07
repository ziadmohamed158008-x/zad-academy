// طلبات تسجيل الطلاب الجدد: الطالب بيقدّم من الصفحة الرئيسية، والإدارة بتقبل أو ترفض
import {
  rows, ok, fail, audit, ensureWallet, generateStudentCode, randomChars,
  hashPassword, normalizePhone, todayISO, notify, platformSettings,
} from "./zad.ts";
import { galleryList } from "./gallery.ts";
import { loadGradeProfiles, profileFor } from "./grades.ts";
import { publicSocial } from "./social.ts";
import { activeHomeDesign } from "./homeDesign.ts";

const clean = (v: any) => String(v ?? "").trim();
const digits = (v: any) => String(v ?? "").replace(/\D/g, "");
const wordCount = (v: any) => clean(v).split(/\s+/).filter(Boolean).length;

/* --------------------------- الصفحة الرئيسية (زوار) --------------------------- */
export async function publicHome(db: any) {
  const [courses, catalog, lessons, settingsPage] = await Promise.all([
    rows(await db.entities.Course.filter({ status: "published" }, { sort: "order", limit: 30 })),
    rows(await db.entities.CatalogItem.filter({ status: "published" }, { limit: 40 })),
    rows(await db.entities.Lesson.filter({ status: "published" }, { limit: 600 })),
    db.entities.Settings.filter({ key: "platform" }, { limit: 1 }),
  ]);
  const settings = rows(settingsPage)[0] || null;
  const gallery = await galleryList(db, "visitor");
  return ok({
    gallery: gallery.slice(0, 12),
    social: await publicSocial(db),
    design: await activeHomeDesign(db),
    settings: settings
      ? {
          platform_name: settings.platform_name || "",
          teacher_name: settings.teacher_name || "",
          teacher_photo_url: settings.teacher_photo_url || "",
          welcome_message: settings.welcome_message || "",
          academic_year: settings.academic_year || "",
        }
      : null,
    courses: courses.map((c: any) => ({
      id: c.id,
      title: c.title,
      grade: c.grade,
      description: c.description || "",
      cover_url: c.cover_url || "",
      price_piastres: Number(c.price_piastres || 0),
      lessons: lessons.filter((l: any) => l.course_id === c.id).length,
    })),
    catalog: catalog
      .slice()
      .sort((a: any, b: any) => Number(!!b.pinned) - Number(!!a.pinned) || Number(a.order || 0) - Number(b.order || 0))
      .slice(0, 12)
      .map((i: any) => ({
        id: i.id,
        title: i.title,
        summary: i.summary || "",
        video_url: i.video_url || "",
        cover_url: i.cover_url || "",
        category: i.category || "other",
        pinned: !!i.pinned,
      })),
  });
}

/* --------------------------- تقديم طلب جديد --------------------------- */
export async function applicationInfo(db: any) {
  const [centers, centerGroups, settings, profiles] = await Promise.all([
    rows(await db.entities.Center.filter({ status: "active" }, { sort: "name", limit: 50 })),
    rows(await db.entities.CenterGroup.filter({ status: "active" }, { sort: "name", limit: 200 })),
    platformSettings(db),
    loadGradeProfiles(db),
  ]);
  const gradeNames = Array.isArray(settings?.grades) && settings.grades.length
    ? settings.grades
    : ["الصف الأول الثانوي", "الصف الثاني الثانوي", "الصف الثالث الثانوي"];
  // الصفوف المخفية من الإدارة مش بتظهر في التسجيل
  const visibleGrades = gradeNames.map((name: string) => profileFor(profiles, name)).filter((g: any) => !g.hidden);
  return ok({
    grades: visibleGrades.map((g: any) => g.grade),
    grade_profiles: visibleGrades.map((g: any) => ({
      grade: g.grade,
      tracks: g.tracks,
      bac_tracks: g.bac_tracks,
      subjects: g.subjects,
      online: g.online,
      center: g.center,
    })),
    groups: Array.isArray(settings?.groups) ? settings.groups : [],
    centers: centers.map((c: any) => ({ id: c.id, name: c.name, address: c.address || "" })),
    center_groups: centerGroups.map((g: any) => ({
      id: g.id,
      name: g.name,
      grade: g.grade || "",
      center_id: g.center_id || "",
    })),
  });
}

export async function submitApplication(db: any, p: any) {
  const fullName = clean(p.full_name);
  const grade = clean(p.grade);
  const group = clean(p.group);
  const centerId = clean(p.center_id);
  const phone = normalizePhone(p.phone);
  const guardian = normalizePhone(p.guardian_phone);
  const password = String(p.password || "");
  const studyMode = p.study_mode === "center" ? "center" : "online";

  if (wordCount(fullName) < 3) return fail("اكتب اسمك ثلاثي بالكامل");
  if (!grade) return fail("اختار صفك الدراسي");
  if (studyMode === "center") {
    if (!group) return fail("اختار مجموعتك");
    if (!centerId) return fail("اختار السنتر المتاح");
  }
  if (digits(phone).length < 8) return fail("رقم موبايلك غير صحيح");
  if (digits(guardian).length < 8) return fail("رقم ولي الأمر غير صحيح");
  if (password.length < 6) return fail("كلمة المرور لازم ٦ أحرف على الأقل");

  const existingStudent = rows(
    await db.entities.Student.filter({ $or: [{ contact_phone: phone }, { guardian_phone: guardian }] }, { limit: 1 }),
  )[0];
  if (existingStudent) return fail("عندك حساب بالفعل في الأكاديمية — سجّل دخولك بكود الطالب");

  const pending = rows(
    await db.entities.StudentApplication.filter({ phone, status: "pending" }, { limit: 1 }),
  )[0];
  if (pending) return fail("عندك طلب قيد المراجعة بالفعل — استنى رد الإدارة");

  let centerName = "";
  let realCenterId = centerId;
  if (studyMode === "online" || centerId === "online" || centerId === "none") {
    realCenterId = "";
    centerName = "أونلاين";
  } else {
    const center = await db.entities.Center.get(centerId).catch(() => null);
    if (!center) return fail("السنتر غير متاح");
    centerName = center.name || "";
  }
  let groupId = clean(p.group_id);
  if (groupId) {
    const found = await db.entities.CenterGroup.get(groupId).catch(() => null);
    if (!found || found.center_id !== realCenterId) groupId = "";
  }

  const track = p.track === "baccalaureate" ? "baccalaureate" : "general";
  const bacTrack = track === "baccalaureate" ? clean(p.bac_track).slice(0, 80) : "";
  if (track === "baccalaureate" && !bacTrack) return fail("اختار أو اكتب مسار البكالوريا");
  const created = await db.entities.StudentApplication.create({
    full_name: fullName,
    grade,
    track,
    bac_track: bacTrack,
    study_mode: studyMode,
    group,
    group_id: groupId,
    center_id: realCenterId,
    center_name: centerName,
    phone,
    guardian_phone: guardian,
    parent_name: clean(p.parent_name),
    password_hash: await hashPassword(password),
    status: "pending",
  });
  await audit(db, { type: "visitor", id: created.id, name: fullName }, "application_submitted", "StudentApplication", created.id, {
    grade,
    center: centerName,
    group,
  });
  return ok({ id: created.id });
}

export async function applicationStatus(db: any, p: any) {
  const phone = normalizePhone(p.phone);
  if (digits(phone).length < 8) return fail("اكتب رقم الموبايل اللي قدمت بيه");
  const items = rows(
    await db.entities.StudentApplication.filter({ phone }, { sort: "-created_date", limit: 3 }),
  );
  if (!items.length) return ok({ status: "not_found", full_name: "", student_code: "", review_note: "", created_date: "" });
  const app = items[0];
  let status = app.status;
  // لو الإدارة حذفت حساب الطالب بعد القبول، بنقول للطالب إن الحساب اتشال
  if (status === "approved") {
    const keys: any[] = [];
    if (app.student_id) keys.push({ id: app.student_id });
    if (app.student_code) keys.push({ code: app.student_code });
    const student = keys.length ? rows(await db.entities.Student.filter({ $or: keys }, { limit: 1 }))[0] : null;
    if (!student) status = "deleted";
  }
  return ok({
    status,
    full_name: app.full_name,
    student_code: status === "approved" ? app.student_code || "" : "",
    review_note: app.review_note || "",
    created_date: app.created_date,
  });
}

/* --------------------------- الإدارة: قبول أو رفض --------------------------- */
export async function handleApplicationsStaff({ db, action, p, guard, actor }: any) {
  if (!String(action || "").startsWith("applications.")) return null;

  if (action === "applications.list") {
    if (guard("students.view")) return guard("students.view");
    const query: any = {};
    if (p.status) query.status = p.status;
    if (p.search) {
      const q = clean(p.search);
      query.$or = [{ full_name: { $regex: q } }, { phone: { $regex: q } }, { guardian_phone: { $regex: q } }];
    }
    const items = rows(await db.entities.StudentApplication.filter(query, { sort: "-created_date", limit: 200 }))
      .map(({ password_hash, ...rest }: any) => rest);
    const pendingCount = items.filter((a: any) => a.status === "pending").length;
    return ok({ items, pending: pendingCount });
  }

  if (action === "applications.approve") {
    if (guard("students.edit")) return guard("students.edit");
    const app = await db.entities.StudentApplication.get(p.id);
    if (!app) return fail("الطلب غير موجود");
    if (app.status === "approved") return fail("تم قبول الطلب ده بالفعل");

    let code = null;
    for (let i = 0; i < 8; i++) {
      const candidate = generateStudentCode();
      const exists = await db.entities.Student.filter({ code: candidate }, { limit: 1 });
      if (rows(exists).length === 0) { code = candidate; break; }
    }
    if (!code) return fail("تعذر توليد كود فريد، حاول مرة أخرى");

    // كلمة المرور اللي تتبعت للطالب على واتساب (المدير يكتبها، أو تتولد تلقائيًا)
    const password = clean(p.password) || randomChars(7);
    if (password.length < 6) return fail("كلمة المرور لازم ٦ أحرف على الأقل");

    const student = await db.entities.Student.create({
      full_name: app.full_name,
      code,
      password_hash: await hashPassword(password),
      grade: app.grade,
      track: app.track === "baccalaureate" ? "baccalaureate" : "general",
      bac_track: app.bac_track || "",
      group: app.group || "",
      group_id: app.group_id || "",
      center_id: app.center_id || "",
      study_mode: app.study_mode || (app.center_id ? "center" : "online"),
      guardian_phone: app.guardian_phone || "",
      parent_name: app.parent_name || "",
      contact_phone: app.phone || "",
      status: "active",
      notes: "تم القبول من طلب تسجيل جديد",
      enrollment_date: todayISO(),
    });
    await ensureWallet(db, student.id);

    const updated = await db.entities.StudentApplication.update(app.id, {
      status: "approved",
      student_id: student.id,
      student_code: code,
      reviewed_by: actor?.name || "",
      reviewed_at: new Date().toISOString(),
      review_note: clean(p.note),
    });
    await notify(
      db, student.id, "welcome", "أهلاً بك في ZAD ACADEMY 🎉",
      `تم قبول طلبك — كود الطالب بتاعك ${code} وكلمة المرور ${password}. تقدر تسجل دخولك دلوقتي.`,
      "/portal",
    );
    await audit(db, actor, "application_approved", "Student", student.id, { code, name: app.full_name });
    return ok({ application: updated, student: { id: student.id, code, full_name: student.full_name }, password });
  }

  if (action === "applications.reject") {
    if (guard("students.edit")) return guard("students.edit");
    const app = await db.entities.StudentApplication.get(p.id);
    if (!app) return fail("الطلب غير موجود");
    if (app.status === "approved") return fail("الطلب ده اتقبل بالفعل، مينفعش يترفض");
    const updated = await db.entities.StudentApplication.update(app.id, {
      status: "rejected",
      review_note: clean(p.note),
      reviewed_by: actor?.name || "",
      reviewed_at: new Date().toISOString(),
    });
    await audit(db, actor, "application_rejected", "StudentApplication", app.id, { name: app.full_name });
    return ok({ application: updated });
  }

  return fail("إجراء غير معروف");
}