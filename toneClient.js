// كلام المنصة الشعبي: بنحمّل لهجة المنصة والنصوص مرة واحدة ونوزّعها على كل الصفحات
import { useEffect, useState } from "react";
import { api } from "@/lib/session";
import { lineText, toneLines } from "@/lib/tone";

let cache = null;
let pending = null;
const listeners = new Set();

function publish(tone) {
  cache = tone;
  listeners.forEach((fn) => fn(tone));
}

export function loadTone() {
  if (cache) return Promise.resolve(cache);
  if (pending) return pending;
  pending = api("zadAuth", "tone.public")
    .then((tone) => {
      if (tone?.dialect) publish(tone);
      return tone;
    })
    .catch(() => null)
    .finally(() => {
      pending = null;
    });
  return pending;
}

export function refreshTone() {
  cache = null;
  return loadTone();
}

// كلام عشوائي باللهجة المختارة — بيرجع النص جاهز للعرض
export function randomLine(tone, kinds = null) {
  const dialect = tone?.dialect || "masry";
  const all = toneLines(tone).filter((line) => lineText(line, dialect));
  const pool = kinds ? all.filter((line) => kinds.includes(line.kind || "tip")) : all;
  const list = pool.length ? pool : all;
  if (!list.length) return null;
  const line = list[Math.floor(Math.random() * list.length)];
  return {
    line,
    dialect,
    kind: line.kind || "tip",
    label: line.label || "",
    text: lineText(line, dialect),
  };
}

export function useTone() {
  const [tone, setTone] = useState(cache);

  useEffect(() => {
    if (cache) {
      setTone(cache);
      return undefined;
    }
    listeners.add(setTone);
    loadTone().then((next) => next && setTone(next));
    return () => listeners.delete(setTone);
  }, []);

  return tone;
}