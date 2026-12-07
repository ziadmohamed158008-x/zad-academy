import { base44 } from "@/api/base44Client";
import { getSession } from "@/lib/session";

const endpoint = "/functions/zadUpload";

async function post(form) {
  form.append("token", getSession()?.token || "");
  const res = await fetch(endpoint, { method: "POST", body: form });
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  if (!res.ok || !json?.ok) {
    throw new Error(json?.error || "تعذر رفع الملف، حاول مرة أخرى");
  }
  return json.data;
}

// لو الخدمة الوسيطة فشلت، نرفع مباشرة عبر SDK حتى لا يفشل الرفع أبدًا
export async function uploadPublicImage(file) {
  const form = new FormData();
  form.append("action", "public");
  form.append("file", file);
  try {
    const data = await post(form);
    return data.file_url;
  } catch {
    const res = await base44.integrations.Core.UploadPublicFile({ file });
    return res.file_url;
  }
}

export async function uploadAvatar(file) {
  const form = new FormData();
  form.append("action", "avatar");
  form.append("file", file);
  const data = await post(form);
  return data.file_url;
}

export async function uploadPrivateFile(file) {
  const form = new FormData();
  form.append("action", "private");
  form.append("file", file);
  try {
    const data = await post(form);
    return data.file_uri;
  } catch {
    const res = await base44.integrations.Core.UploadPrivateFile({ file });
    return res.file_uri;
  }
}

export async function fileSignedUrl(fileUri) {
  const form = new FormData();
  form.append("action", "signed");
  form.append("file_uri", fileUri);
  try {
    const data = await post(form);
    return data.signed_url;
  } catch {
    const res = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri, expires_in: 300 });
    return res.signed_url;
  }
}