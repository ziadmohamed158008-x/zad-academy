// إشعارات على حسب حالة الطالب: حصة قريبة، رصيد مش كفاية، امتحان مستنيه — مرة واحدة في اليوم
import { rows, todayISO, notify, ensureWallet, platformSettings } from "./zad.ts";
import { resolveTone } from "./tone.ts";

const DAY_NAMES = ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"];

const dateOf = (iso: any) => new Date(`${String(iso || "").slice(0, 10)}T00:00:00`);

const dayName = (iso: any) => {
  const d = dateOf(iso);
  return Number.isNaN(d.getTime()) ? "" : DAY_NAMES[d.getDay()];
};

const daysAway = (from: any, to: any) =>
  Math.round((dateOf(to).getTime() - dateOf(from).getTime()) / 86400000);

const money = (piastres: any) => Math.round(Number(piastres || 0) / 100);

const pick = (pack: any, dialect: string) => pack?.[dialect] || pack?.masry || pack?.standard || "";

const SESSION = (session: any, away: number) => {
  const when = `${dayName(session.session_date)}${session.start_time ? ` الساعة ${session.start_time}` : ""}`;
  return {
    title: {
      standard: away <= 0 ? "حصتك النهاردة" : `فاضل ${away} يوم على حصتك`,
      masry: away <= 0 ? "حصتك النهاردة يا بطل 📚" : `فاضل ${away} ${away === 1 ? "يوم" : "أيام"} على حصتك 📚`,
      eskandrany: away <= 0 ? "النهاردة حصتك يا معلم 📚" : `فاضل ${away} ${away === 1 ? "يوم" : "أيام"} على حصتك يا معلم 📚`,
    },
    body: {
      standard: `حصة «${session.title}» يوم ${when}.`,
      masry: `«${session.title}» يوم ${when} — جهّز كشكولك ومتتأخرش`,
      eskandrany: `«${session.title}» يوم ${when} يا معلم، متنساهاش وجهّز حالك`,
    },
  };
};

const WALLET = (balance: number, price: number) => ({
  title: {
    standard: "رصيد المحفظة لا يكفي حصة السنتر",
    masry: "خد بالك من محفظتك 👛",
    eskandrany: "المحفظة محتاجة شحن يا بطل 👛",
  },
  body: {
    standard: `رصيدك ${money(balance)} جنيه، وحصة السنتر بـ${money(price)} جنيه.`,
    masry: `رصيدك ${money(balance)} جنيه بس، والحصة بـ${money(price)} — اشحن من صفحة المحفظة قبل ما تيجي`,
    eskandrany: `رصيدك ${money(balance)} جنيه، والحصة بـ${money(price)} — اشحن قبل الحصة`,
  },
});

const EXAM = (exam: any) => ({
  title: {
    standard: "لديك امتحان متاح",
    masry: "امتحان مستنيك 📝",
    eskandrany: "امتحان جديد مستنيك يا معلم 📝",
  },
  body: {
    standard: `امتحان «${exam.title}» متاح على المنصة.`,
    masry: `«${exam.title}» متاح على المنصة — ادخل حلّه وانت مركز`,
    eskandrany: `«${exam.title}» نزل، ادخل قيس نفسك`,
  },
});

// حاجز في الذاكرة: التذكيرات بتتحسب مرة واحدة في اليوم للطالب
// (كانت بتعمل ٥ استعلامات مع كل فتحة للصفحة الرئيسية)
const CHECKED = new Map();

export async function runStudentReminders(db: any, student: any) {
  if (!student?.id || student.reminder_enabled === false) return [];
  const today = todayISO();
  const stamp = `${student.id}|${today}`;
  if (CHECKED.get(stamp)) return [];
  CHECKED.set(stamp, true);
  if (CHECKED.size > 2000) CHECKED.clear();

  // إشعار واحد بالمجموعة في اليوم — مش كل شوية
  const recent = rows(
    await db.entities.Notification.filter({ student_id: student.id, kind: "reminder" }, { sort: "-created_date", limit: 6 }),
  );
  if (recent.some((n: any) => String(n.created_date || "").slice(0, 10) === today)) return [];

  const tone = await resolveTone(db).catch(() => ({ dialect: "masry" }));
  const dialect = tone?.dialect || "masry";
  const created: any[] = [];

  const send = async (pack: any, link: string) => {
    const title = pick(pack.title, dialect);
    const body = pick(pack.body, dialect);
    if (!title) return;
    await notify(db, student.id, "reminder", title, body, link);
    created.push({ title, body, link });
  };

  // حصة السنتر القريبة (تذكير قبلها بـ٣ أيام)
  const sessionQuery = student.group_id
    ? { group_id: student.group_id }
    : student.group
      ? { group_name: student.group }
      : null;
  if (sessionQuery) {
    const upcoming = rows(
      await db.entities.CenterSession.filter(
        { ...sessionQuery, session_date: { $gte: today } },
        { sort: "session_date", limit: 5 },
      ),
    );
    const next = upcoming[0];
    if (next?.session_date) {
      const away = daysAway(today, next.session_date);
      if (away <= 3) await send(SESSION(next, away), "/portal/sessions");
    }
  }

  // رصيد المحفظة مش كفاية لحصة السنتر
  if (student.study_mode === "center") {
    const settings = await platformSettings(db);
    const price = Math.round(Number(settings?.center_session_price_piastres || 0));
    if (price > 0) {
      const wallet = await ensureWallet(db, student.id).catch(() => null);
      const balance = Number(wallet?.balance_piastres || 0);
      if (balance < price) await send(WALLET(balance, price), "/portal/wallet");
    }
  }

  // امتحان منشور لسه مدخلهوش
  const exams = rows(
    await db.entities.Exam.filter({ status: "published", grade: student.grade }, { sort: "-created_date", limit: 10 }),
  );
  if (exams.length) {
    const attempts = rows(await db.entities.ExamAttempt.filter({ student_id: student.id }, { limit: 200 }));
    const done = new Set(attempts.map((a: any) => a.exam_id));
    const waiting = exams.find((e: any) => !done.has(e.id));
    if (waiting) await send(EXAM(waiting), "/portal/exams");
  }

  return created;
}