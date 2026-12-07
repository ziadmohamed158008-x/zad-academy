import { useCallback, useEffect, useRef, useState } from "react";
import { fetchShared, peek, subscribeKey, isUnderPressure, subscribePressure } from "@/lib/dataStore";

/**
 * هوك قراءة مشتركة: نفس المفتاح = نفس الطلب (كاش + منع تكرار).
 * poll: التحديث الدوري بالمللي ثانية (بيتوقف لما التاب في الخلفية أو وقت الضغط).
 */
export function useShared(key, ttlMs, fetcher, { poll = 0, enabled = true } = {}) {
  const [data, setData] = useState(() => peek(key) ?? null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(() => peek(key) === undefined);
  const fetchRef = useRef(fetcher);
  fetchRef.current = fetcher;

  const run = useCallback(
    async (background = false) => {
      try {
        const value = await fetchShared(key, ttlMs, () => fetchRef.current(), { background });
        if (value !== null && value !== undefined) setData(value);
        setError("");
        return value;
      } catch (err) {
        setError(err?.message || "تعذر تحميل البيانات");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [key, ttlMs],
  );

  useEffect(() => {
    if (!key || !enabled) return undefined;
    let active = true;
    const cached = peek(key);
    if (cached !== undefined) {
      setData(cached);
      setLoading(false);
    }
    run(false).then((value) => {
      if (!active && value) setData(value);
    });
    const off = subscribeKey(key, (value) => setData(value));
    return () => {
      active = false;
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  useEffect(() => {
    if (!poll || !enabled) return undefined;
    let stopped = false;
    const tick = () => {
      if (stopped) return;
      if (document.hidden) return;
      if (isUnderPressure()) return;
      run(true);
    };
    const timer = setInterval(tick, poll);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, poll, enabled]);

  return { data, error, loading, refresh: () => run(false), setData };
}

export { subscribePressure, isUnderPressure };