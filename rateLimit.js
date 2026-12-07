const RATE_RE = /(^|\D)(429|rate.?limit|too many requests|limit exceeded)(\D|$)/i;

export function isRateLimitError(error) {
  if (!error) return false;
  const text = `${error.message || ""} ${error.code || ""} ${error.status || ""}`;
  return RATE_RE.test(text);
}

// أي عملية بتضرب حد القراءة بتفتح رسالة المنصة الودية بدل خطأ خام
export function reportRateLimit(detail) {
  try {
    window.dispatchEvent(new CustomEvent("zad:rate-limit", { detail }));
  } catch {
    // ignore
  }
}