const stateOf = (student) => student?.attendance?.status || "none";

export const stateLabel = (state) =>
  state === "present" ? "حاضر" : state === "late" ? "متأخر" : state === "absent" ? "غائب" : "لم يُسجل";

/** رسالة كشف الحضور والغياب الجاهزة لإرسالها في جروب واتساب المجموعة. */
export function buildAttendanceGroupMessage({ groupName = "مجموعة", grade = "", date = "", sessionLabel = "", students = [] }) {
  const present = students.filter((s) => ["present", "late"].includes(stateOf(s)));
  const absent = students.filter((s) => stateOf(s) === "absent");
  const pending = students.filter((s) => stateOf(s) === "none");

  const list = (items) =>
    items.length
      ? items.map((s, i) => `${i + 1}. ${s.full_name}${stateOf(s) === "late" ? " (متأخر)" : ""}`).join("\n")
      : "— لا يوجد";

  return [
    `📋 كشف حضور ${groupName}${grade ? ` — ${grade}` : ""}`,
    `🗓️ ${date}${sessionLabel ? ` • ${sessionLabel}` : ""}`,
    "",
    `✅ الحاضرون (${present.length}):`,
    list(present),
    "",
    `❌ الغائبون (${absent.length}):`,
    list(absent),
    "",
    `⚪ لم يُسجل (${pending.length}):`,
    list(pending),
    "",
    `📊 الإجمالي: ${students.length} طالب — حضور ${present.length} / غياب ${absent.length} / لم يُسجل ${pending.length}`,
    "— ZAD ACADEMY",
  ].join("\n");
}