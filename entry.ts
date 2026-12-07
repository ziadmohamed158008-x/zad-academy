import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { loadSession, loadProfile, ok, fail } from "../../shared/zad.ts";

const MAX_PUBLIC = 20 * 1024 * 1024;
const MAX_PRIVATE = 25 * 1024 * 1024;

export default async function (req) {
  try {
    const form = await req.formData();
    const token = String(form.get("token") || "");
    const action = String(form.get("action") || "");
    if (!token) return fail("انتهت الجلسة، سجّل الدخول مرة أخرى");

    const base44 = createClientFromRequest(req);
    const db = base44.asServiceRole;
    const session = await loadSession(db, token);
    if (!session) return fail("انتهت الجلسة، سجّل الدخول مرة أخرى");
    const me = await loadProfile(db, session);
    if (!me) return fail("الحساب غير متاح");
    const isStaff = me.role === "admin" || me.role === "assistant";
    const isStudent = me.role === "student";

    if (action === "public") {
      if (!isStaff) return fail("غير مصرح");
      const file = form.get("file");
      if (!(file instanceof File)) return fail("لم يتم اختيار صورة");
      if (file.size > MAX_PUBLIC) return fail("حجم الصورة كبير جدًا (الحد الأقصى ٨ ميجابايت)");
      if (!String(file.type || "").startsWith("image/")) return fail("الملف يجب أن يكون صورة");
      const res = await db.integrations.Core.UploadPublicFile({ file });
      return ok({ file_url: res.file_url });
    }

    if (action === "avatar") {
      if (!isStaff && !isStudent) return fail("غير مصرح");
      const file = form.get("file");
      if (!(file instanceof File)) return fail("لم يتم اختيار صورة");
      if (!String(file.type || "").startsWith("image/")) return fail("الملف يجب أن يكون صورة");
      if (file.size > 2 * 1024 * 1024) return fail("الصورة كبيرة جدًا (الحد الأقصى ٢ ميجابايت)");
      const res = await db.integrations.Core.UploadPublicFile({ file });
      return ok({ file_url: res.file_url });
    }

    if (action === "private") {
      if (!isStaff && !isStudent) return fail("غير مصرح");
      const file = form.get("file");
      if (!(file instanceof File)) return fail("لم يتم اختيار ملف");
      if (file.size > MAX_PRIVATE) return fail("حجم الملف كبير جدًا (الحد الأقصى ١٠ ميجابايت)");
      const res = await db.integrations.Core.UploadPrivateFile({ file });
      return ok({ file_uri: res.file_uri });
    }

    if (action === "signed") {
      if (!isStaff && !isStudent) return fail("غير مصرح");
      const file_uri = String(form.get("file_uri") || "");
      if (!file_uri.startsWith("mp/private/")) return fail("ملف غير صالح");
      const res = await db.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 300 });
      return ok({ signed_url: res.signed_url });
    }

    return fail("إجراء غير معروف");
  } catch (error) {
    return fail(error?.message || "حدث خطأ غير متوقع");
  }
}