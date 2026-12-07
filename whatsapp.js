export function waLink(phone, message) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  const intl =
    digits.startsWith("249") || digits.startsWith("20")
      ? digits
      : digits.startsWith("0")
      ? `20${digits.slice(1)}`
      : `20${digits}`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(phone, message) {
  const link = waLink(phone, message);
  if (!link) return false;
  const win = window.open(link, "_blank", "noopener,noreferrer");
  if (!win) window.location.href = link;
  return true;
}

export function centerHomeworkMessage({ student, homework, date, solved }) {
  const lines = [
    "السلام عليكم ورحمة الله 🌟",
    "أهلاً بحضرتك من ZAD ACADEMY — أكاديمية مستر خالد أبو العنين 📚",
    "",
  ];
  if (solved) {
    lines.push(`ابنك/ابنتك ${student}` , `سلّم واجب السنتر «${homework}» بتاريخ ${date} ✅`, "", "شكرًا لمتابعتك 💙");
  } else {
    lines.push(`ابنك/ابنتك ${student}`, `لسه ما سلّمش واجب السنتر «${homework}» بتاريخ ${date} ❌`, "", "برجاء متابعته وتسليمه في أقرب وقت 🙏");
  }
  return lines.join("\n");
}

export function attendanceMessage({ student, status, label, date, amount }) {
  const lines = [
    "السلام عليكم ورحمة الله 🌟",
    "أهلاً بحضرتك من ZAD ACADEMY — أكاديمية مستر خالد أبو العنين 📚",
    "",
  ];
  const name = student || "الطالب";
  const session = label || "الحصة";
  if (status === "absent") {
    lines.push(`بنحيط حضرتك إن ${name} كان غايب عن «${session}» بتاريخ ${date} ❌`, "", "برجاء المتابعة، ونتمنى نشوفه في الحصة الجاية 🙏");
  } else if (status === "late") {
    lines.push(`ابنك/ابنتك ${name} وصل متأخر لحصة «${session}» بتاريخ ${date} ⏰`, "", "شكرًا لمتابعتك 💙");
  } else {
    lines.push(`ابنك/ابنتك ${name} حضر/حضرت حصة «${session}» بتاريخ ${date} ✅`);
    if (Number(amount || 0) > 0) lines.push(`تم سداد ${Number(amount) / 100} جنيه قيمة الحصة 💳`);
    lines.push("", "شكرًا لمتابعتك 💙");
  }
  return lines.join("\n");
}

export function resultMessage({ student, examTitle, score, maxScore }) {
  return [
    "السلام عليكم ورحمة الله 🌟",
    "أهلاً بحضرتك من ZAD ACADEMY — أكاديمية مستر خالد أبو العنين 📚",
    "",
    `ابنك/ابنتك ${student || "الطالب"} حصل/حصلت في «${examTitle}» على ${score} من ${maxScore} 🎯`,
    "",
    "تحياتنا، ونتمنى له/لها دوام التوفيق 💙",
  ].join("\n");
}