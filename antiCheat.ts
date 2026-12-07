// مكافحة الغش في ZAD ACADEMY — منطق مشترك بين ZAD PLAY والامتحانات.
// كل الحسابات هنا على الخادم فقط، والعميل مجرد بيسجّل إشارات.

export const SIGNALS: Record<string, { label: string; weight: number }> = {
  question_timeout: { label: "تجاوز وقت السؤال", weight: 20 },
  too_fast: { label: "إجابة أسرع من الطبيعي", weight: 12 },
  duplicate_answer: { label: "محاولات إرسال متكررة", weight: 8 },
  invalid_session: { label: "جلسة غير صحيحة للمحاولة", weight: 45 },
  attempt_overtime: { label: "تجاوز وقت المحاولة", weight: 25 },
  incomplete_attempt: { label: "إنهاء المحاولة قبل الإجابة", weight: 10 },
  duplicate_reward: { label: "محاولة سحب مكافأة المستوى مرة أخرى", weight: 45 },
  tab_hidden: { label: "الخروج من شاشة السؤال", weight: 6 },
  window_blur: { label: "فقدان تركيز النافذة", weight: 4 },
  copy_attempt: { label: "محاولة نسخ نص السؤال", weight: 12 },
  print_attempt: { label: "محاولة تصوير/طباعة الشاشة", weight: 15 },
  devtools_suspect: { label: "استخدام أدوات المتصفح", weight: 18 },
  exam_leave: { label: "الخروج من شاشة الامتحان", weight: 8 },
  exam_fast_submit: { label: "تسليم الامتحان بسرعة غير طبيعية", weight: 15 },
  out_of_order: { label: "إجابة خارج ترتيب الأسئلة", weight: 6 },
  unknown_attempt: { label: "طلب لمحاولة غير تابعة للطالب", weight: 50 },
};

export function makeSignal(code: string, detail = "") {
  const def = SIGNALS[code] || { label: code, weight: 0 };
  return {
    code,
    label: def.label,
    weight: def.weight,
    detail: String(detail || "").slice(0, 280),
    at: new Date().toISOString(),
  };
}

export function riskOf(log: any[] = []) {
  return (Array.isArray(log) ? log : []).reduce((sum, item) => sum + Number(item?.weight || 0), 0);
}

export function severityOf(risk: number) {
  if (risk >= 70) return "high";
  if (risk >= 40) return "medium";
  return "low";
}

export function uid(prefix = "s") {
  try {
    return `${prefix}_${crypto.randomUUID()}`;
  } catch (e) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  }
}

function hashSeed(value: string) {
  let h = 2166136261;
  const text = String(value || "");
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// خلط ثابت لكل محاولة: نفس المحاولة = نفس الترتيب (الطالب لو عمل Refresh مش بيغيّر حاجة)
export function seededShuffle<T>(list: T[], seed: string): T[] {
  const arr = Array.isArray(list) ? [...list] : [];
  const rand = mulberry32(hashSeed(seed));
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function attemptContext(attempt: any, student: any, stage: any) {
  return {
    student_id: student?.id || "",
    student_name: student?.full_name || "",
    student_code: student?.code || "",
    grade: student?.grade || "",
    group: student?.group || "",
    attempt_id: attempt?.id || "",
    stage_id: attempt?.stage_id || stage?.id || "",
    stage_title: attempt?.stage_title || stage?.title || "",
    subject: attempt?.subject || stage?.subject || "",
    level: attempt?.level || stage?.level || "",
  };
}

export async function logEvent(db: any, source: string, ctx: any, signal: any) {
  try {
    await db.entities.IntegrityEvent.create({
      source,
      ...ctx,
      code: signal.code,
      label: signal.label,
      weight: signal.weight,
      detail: signal.detail,
      at: signal.at,
    });
  } catch (e) {
    // التسجيل ما يكسرش العملية الأساسية
  }
}

// سجل مراجعة واحد لكل محاولة — التحديث مش إنشاء جديد لو موجود
export async function raiseFlag(
  db: any,
  source: string,
  ctx: any,
  signals: any[],
  extra: any = {},
) {
  const list = (Array.isArray(signals) ? signals : []).filter(Boolean);
  const risk = riskOf(list);
  const evidence = list
    .slice(-12)
    .map((s) => `${s.label}${s.detail ? ` (${s.detail})` : ""}`)
    .join(" • ")
    .slice(0, 900);
  const payload = {
    source,
    ...ctx,
    risk_score: risk,
    severity: severityOf(risk),
    signals: list.slice(-20),
    evidence,
    question_count: Number(extra.question_count || 0),
    correct_count: Number(extra.correct_count || 0),
    percent: Number(extra.percent || 0),
    pending_xp: Number(extra.pending_xp || 0),
    reward_frozen: !!extra.reward_frozen,
  };
  try {
    if (ctx.attempt_id) {
      const existing = (await db.entities.IntegrityFlag.filter(
        { attempt_id: ctx.attempt_id, status: "pending" },
        { limit: 1 },
      )).items?.[0] || null;
      if (existing) {
        const seen = new Set();
        const merged = [...(existing.signals || []), ...payload.signals]
          .filter((s: any) => {
            const key = `${s?.code}|${s?.at || ""}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .slice(-20);
        return await db.entities.IntegrityFlag.update(existing.id, {
          ...payload,
          signals: merged,
          risk_score: riskOf(merged),
          severity: severityOf(riskOf(merged)),
        });
      }
    }
    return await db.entities.IntegrityFlag.create(payload);
  } catch (e) {
    return null;
  }
}