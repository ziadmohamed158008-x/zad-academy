// صفحة الإدارة: مين الطالب اللي حاول يصوّر أو يسجّل الشاشة، وكان بيصوّر إيه
import { CAPTURE_KINDS } from "./captureWatch.ts";

const ok = (data: any) => ({ ok: true, data });
const fail = (error: string) => ({ ok: false, error });

// «النهاردة» بتوقيت القاهرة — عشان السجلات اللي بعد نص الليل تتحسب صح
const cairoDay = (value: any) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
  } catch {
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  }
};

const isToday = (iso: string) => {
  if (!iso) return false;
  return cairoDay(iso) === cairoDay(new Date());
};

export async function handleCaptureAdmin({ db, action, p, guard, isAdmin }: any) {
  if (!String(action || "").startsWith("captures.")) return null;

  if (action === "captures.list") {
    const denied = guard("students.view");
    if (denied) return denied;

    const query: any = { source: "capture" };
    if (p.since) query.at = { $gte: String(p.since) };
    if (p.student_id) query.student_id = String(p.student_id);

    const page = await db.entities.IntegrityEvent.filter(query, { sort: "-created_date", limit: 500 });
    const items = page?.items || page || [];

    const events = items.map((e: any) => ({
      id: e.id,
      at: e.at || e.created_date,
      code: e.code || "",
      label: e.label || CAPTURE_KINDS[e.code]?.label || "محاولة تصوير",
      weight: Number(e.weight || 0),
      page: e.page || "",
      context: e.stage_title || "",
      detail: e.detail || "",
      student_id: e.student_id || "",
      student_name: e.student_name || "",
      student_code: e.student_code || "",
      grade: e.grade || "",
      group: e.group || "",
    }));

    const search = String(p.search || "").trim();
    const filtered = search
      ? events.filter((e: any) => `${e.student_name} ${e.student_code} ${e.grade} ${e.group}`.includes(search))
      : events;

    const map: Record<string, any> = {};
    for (const e of filtered) {
      const key = e.student_id || e.student_code || "unknown";
      if (!map[key]) {
        map[key] = {
          student_id: e.student_id,
          full_name: e.student_name || "طالب",
          code: e.student_code,
          grade: e.grade,
          group: e.group,
          count: 0,
          today: 0,
          kinds: {},
          last_at: "",
          last_page: "",
          last_context: "",
          last_device: "",
          events: [],
        };
      }
      const row = map[key];
      row.count += 1;
      if (isToday(e.at)) row.today += 1;
      row.kinds[e.code] = (row.kinds[e.code] || 0) + 1;
      if (!row.last_at || new Date(e.at).getTime() > new Date(row.last_at).getTime()) {
        row.last_at = e.at;
        row.last_page = e.page;
        row.last_context = e.context;
        row.last_device = String(e.detail || "").split(" | ")[1] || "";
      }
      if (row.events.length < 10) row.events.push(e);
    }

    const students = Object.values(map)
      .map((row: any) => ({
        ...row,
        kind_list: Object.keys(row.kinds).map((code) => ({
          code,
          label: CAPTURE_KINDS[code]?.label || code,
          count: row.kinds[code],
        })),
      }))
      .sort((a: any, b: any) => b.today - a.today || b.count - a.count);

    return ok({
      students,
      totals: {
        students: students.length,
        events: events.length,
        today_events: events.filter((e: any) => isToday(e.at)).length,
        today_students: students.filter((s: any) => s.today > 0).length,
      },
    });
  }

  if (action === "captures.clear") {
    if (!isAdmin) return fail("مسح السجلات متاح للمدير فقط");
    const query: any = { source: "capture" };
    if (p.student_id) query.student_id = String(p.student_id);
    else if (!p.all) return fail("حدد الطالب المطلوب");
    await db.entities.IntegrityEvent.deleteMany(query);
    return ok({ cleared: true });
  }

  return fail("إجراء غير معروف");
}