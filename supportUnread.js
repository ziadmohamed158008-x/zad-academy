import { chatUnread } from "@/lib/supportChat";
import { fetchShared, isUnderPressure, peek, subscribeKey } from "@/lib/dataStore";

// مستمع واحد لرسائل الدعم: طلب واحد كل دقيقة بيتشارك فيه العدّاد والتنبيه
// (بدل ما كل مكوّن يعمل طلبه الخاص) وبيتوقف لما التاب يكون في الخلفية أو وقت الضغط
const KEY = "support:unread";
const TTL = 60000;
const EVERY = 60000;

const listeners = new Set();
let timer = null;
let inFlight = false;

function broadcast(value) {
  listeners.forEach((fn) => {
    try {
      fn(value);
    } catch {
      // تجاهل أخطاء المستمعين
    }
  });
}

async function poll(force = false) {
  if (typeof document !== "undefined" && document.hidden && !force) return;
  if (inFlight) return;
  inFlight = true;
  try {
    const value = await fetchShared(KEY, TTL, () => chatUnread(), { background: !force });
    if (value) broadcast(value);
  } catch {
    // فشل مؤقت — نحاول في الدورة الجاية
  } finally {
    inFlight = false;
  }
}

export function refreshSupportUnread() {
  return poll(true);
}

export function subscribeSupportUnread(fn) {
  listeners.add(fn);
  const cached = peek(KEY);
  if (cached) fn(cached);
  const offKey = subscribeKey(KEY, (value) => fn(value));
  if (!timer) {
    poll();
    timer = setInterval(() => {
      if (isUnderPressure()) return;
      poll();
    }, EVERY);
  }
  return () => {
    listeners.delete(fn);
    offKey();
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}