import { getSession } from "@/lib/session";

// تحميل ملف من دالة السيرفر (زي أرشيف السنة) مباشرة للمستخدم
export async function downloadFromFunction(fn, action, payload, filename) {
  const res = await fetch(`/functions/${fn}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: getSession()?.token || "", action, payload }),
  });
  if (!res.ok) throw new Error("تعذر تجهيز الملف، حاول مرة أخرى");
  const type = res.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error || "تعذر تجهيز الملف");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}