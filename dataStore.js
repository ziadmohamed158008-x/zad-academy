import { isRateLimitError, reportRateLimit } from "@/lib/rateLimit";

/**
 * مخزن بيانات مركزي لكل المنصة.
 * - كاش مشترك: نفس البيانات تتحمّل مرة واحدة وتُستخدم من كل المكونات.
 * - منع تكرار الطلبات: لو نفس الطلب شغّال، الباقي بيستنى نفس النتيجة (dedupe).
 * - تبريد تلقائي: أول ما نضرب حد القراءة، كل التحديثات الخلفية بتقف شوية
 *   (Exponential Backoff) والبيانات القديمة تفضل معروضة بدل ما الصفحة تفضل تطلب.
 * - إبطال الكاش بعد أي عملية كتابة عشان البيانات تفضل صح.
 */

const cache = new Map(); // key -> { value, exp }
const inflight = new Map(); // key -> Promise
const keyListeners = new Map(); // key -> Set(fn)
const pressureListeners = new Set();

let pressureUntil = 0;
let pressureHits = 0;
let active = 0;

const MAX_BACKGROUND = 3;

const now = () => Date.now();

export const isUnderPressure = () => now() < pressureUntil;
export const pressureSecondsLeft = () => Math.max(0, Math.ceil((pressureUntil - now()) / 1000));

function emitPressure() {
  pressureListeners.forEach((fn) => {
    try {
      fn(isUnderPressure());
    } catch {
      // تجاهل أخطاء المستمعين
    }
  });
}

export function subscribePressure(fn) {
  pressureListeners.add(fn);
  return () => pressureListeners.delete(fn);
}

/** تبريد تصاعدي: 15 ثانية ثم 30 ثم 60 (بحد أقصى دقيقة) */
export function enterPressure() {
  pressureHits += 1;
  const seconds = Math.min(60, 15 * pressureHits);
  pressureUntil = Math.max(pressureUntil, now() + seconds * 1000);
  emitPressure();
  setTimeout(() => {
    if (!isUnderPressure()) {
      pressureHits = 0;
      emitPressure();
    }
  }, seconds * 1000);
}

export function peek(key) {
  const hit = cache.get(key);
  if (!hit) return undefined;
  if (hit.exp <= now()) {
    cache.delete(key);
    return undefined;
  }
  return hit.value;
}

export function setCache(key, value, ttlMs) {
  cache.set(key, { value, exp: now() + Math.max(0, ttlMs) });
  const listeners = keyListeners.get(key);
  if (listeners) listeners.forEach((fn) => fn(value));
  return value;
}

/** إبطال الكاش بمفتاح كامل أو ببداية المفتاح */
export function invalidate(prefix = "") {
  [...cache.keys()].forEach((key) => {
    if (!prefix || key === prefix || key.startsWith(prefix)) cache.delete(key);
  });
}

export function subscribeKey(key, fn) {
  if (!keyListeners.has(key)) keyListeners.set(key, new Set());
  keyListeners.get(key).add(fn);
  return () => {
    const set = keyListeners.get(key);
    if (!set) return;
    set.delete(fn);
    if (!set.size) keyListeners.delete(key);
  };
}

/**
 * قراءة مشتركة: من الكاش لو موجود، وإلا طلب واحد بس لكل المكونات.
 * background=true معناها تحديث خلفي — بيتوقف وقت الضغط ويرجّع آخر نسخة موجودة.
 */
export async function fetchShared(key, ttlMs, fetcher, { background = false, force = false } = {}) {
  const hit = peek(key);
  if (hit !== undefined && !force) return hit;

  const running = inflight.get(key);
  if (running) return running;

  if (background && isUnderPressure()) {
    const stale = cache.get(key);
    return stale ? stale.value : null;
  }

  // طابور بسيط: التحديثات الخلفية بتستنى لما الطلبات المهمة تخلص
  if (background && active >= MAX_BACKGROUND) {
    const stale = cache.get(key);
    return stale ? stale.value : null;
  }

  const task = (async () => {
    active += 1;
    try {
      const value = await fetcher();
      setCache(key, value, ttlMs);
      return value;
    } catch (error) {
      if (isRateLimitError(error)) {
        enterPressure();
        reportRateLimit();
      }
      throw error;
    } finally {
      active = Math.max(0, active - 1);
      inflight.delete(key);
    }
  })();

  inflight.set(key, task);
  return task;
}

// أي حد للقراءة في أي مكان في المنصة بيدخل النظام في وضع التبريد فورًا،
// فكل التحديثات الخلفية بتقف لحد ما الحد يعدي بدل ما تفضل تطلب وتفشل
if (typeof window !== "undefined") {
  window.addEventListener("zad:rate-limit", () => enterPressure());
}