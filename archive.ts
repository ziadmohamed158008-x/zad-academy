// أدوات تصدير بيانات المنصة: تجميع كل السجلات في ملفات CSV + نسخة JSON داخل ملف ZIP
const enc = new TextEncoder();

let CRC_TABLE = null;

function crcTable() {
  if (CRC_TABLE) return CRC_TABLE;
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  CRC_TABLE = table;
  return table;
}

function crc32(bytes) {
  const table = crcTable();
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = table[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function dosStamp(d) {
  const time = ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | (Math.floor(d.getSeconds() / 2) & 31);
  const date = (((d.getFullYear() - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31);
  return { time, date };
}

export function buildZip(files) {
  const { time, date } = dosStamp(new Date());
  const parts = [];
  const central = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = enc.encode(file.name);
    const data = file.data;
    const crc = crc32(data);

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, time, true);
    lv.setUint16(12, date, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);
    parts.push(local, data);

    const cen = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cen.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, time, true);
    cv.setUint16(14, date, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cen.set(nameBytes, 46);
    central.push(cen);

    offset += local.length + data.length;
  }

  const centralSize = central.reduce((sum, c) => sum + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const out = new Uint8Array(offset + centralSize + 22);
  let pos = 0;
  for (const chunk of [...parts, ...central, eocd]) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  return out;
}

function cell(value) {
  if (value === null || value === undefined) return "";
  const raw = typeof value === "object" ? JSON.stringify(value) : String(value);
  return `"${raw.replace(/"/g, '""')}"`;
}

export function toCsv(records) {
  if (!records.length) return "\ufeffلا توجد بيانات في هذه السنة";
  const keys = [];
  const seen = new Set();
  for (const record of records) {
    for (const key of Object.keys(record)) {
      if (key === "password_hash" || key === "token") continue;
      if (!seen.has(key)) {
        seen.add(key);
        keys.push(key);
      }
    }
  }
  const lines = [keys.map(cell).join(",")];
  for (const record of records) lines.push(keys.map((key) => cell(record[key])).join(","));
  return `\ufeff${lines.join("\r\n")}`;
}

export const YEAR_SCOPED = [
  ["attendance", "Attendance"],
  ["wallet_transactions", "WalletTransaction"],
  ["lesson_progress", "LessonProgress"],
  ["exam_attempts", "ExamAttempt"],
  ["homework_submissions", "HomeworkSubmission"],
  ["point_entries", "PointEntry"],
  ["reward_redemptions", "RewardRedemption"],
  ["student_questions", "StudentQuestion"],
  ["lesson_access", "LessonAccess"],
  ["center_exam_results", "CenterExamResult"],
  ["notifications", "Notification"],
  ["ai_messages", "AiMessage"],
  ["grants", "StudentGrant"],
  ["recharge_codes", "RechargeCode"],
  ["audit_logs", "AuditLog"],
];

export const STRUCTURAL = [
  "Student", "Parent", "StaffAccount", "Course", "Unit", "Lesson", "Exam", "Question",
  "Enrollment", "Wallet", "Center", "CenterGroup", "CenterExam", "Reward", "Settings",
  "LessonBoard", "Announcement",
];

export function yearRange(year) {
  const start = new Date(`${year}-01-01T00:00:00.000Z`);
  const end = new Date(`${Number(year) + 1}-01-01T00:00:00.000Z`);
  return { $gte: start.toISOString(), $lt: end.toISOString() };
}

export function safeRecords(records) {
  return records.map((record) => {
    const copy = { ...record };
    delete copy.password_hash;
    delete copy.token;
    return copy;
  });
}