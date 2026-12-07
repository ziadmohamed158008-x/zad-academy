import {
  Wallet, Star, BookOpen, PlayCircle, Trophy, CalendarCheck, ClipboardList, Building2,
  Gift, ShoppingBag, HelpCircle, Bell, Smartphone, ShieldAlert, Users, Video, KeyRound,
  StickyNote, MessageSquareHeart, Gamepad2, History, Headphones,
} from "lucide-react";
import FileSection from "@/components/admin/directory/FileSection";
import StudentFileHeader from "@/components/admin/directory/StudentFileHeader";
import { money, fmtDate } from "@/lib/format";
import { statusLabel } from "@/lib/constants";

const date = (value) => (value ? fmtDate(value) : "—");

export default function StudentFile({ data }) {
  const { student, summary } = data;

  const sections = [
    {
      title: "المحفظة والمعاملات", icon: Wallet, items: data.transactions,
      columns: [
        { label: "التاريخ", get: (r) => date(r.created_date) },
        { label: "النوع", get: (r) => (r.direction === "out" || Number(r.amount_piastres) < 0 ? "خصم" : "إيداع") },
        { label: "المبلغ", get: (r) => money(Math.abs(Number(r.amount_piastres || 0))) },
        { label: "الرصيد بعدها", get: (r) => money(r.balance_after || 0) },
        { label: "السبب", get: (r) => r.reason || r.note || "—" },
        { label: "بواسطة", get: (r) => r.actor || r.method || "—" },
      ],
    },
    {
      title: "سجل النقاط", icon: Star, items: data.points_entries,
      columns: [
        { label: "التاريخ", get: (r) => date(r.created_date) },
        { label: "النقاط", get: (r) => `${Number(r.amount || 0) > 0 ? "+" : ""}${Number(r.amount || 0)}` },
        { label: "النوع", get: (r) => r.kind || "—" },
        { label: "السبب", get: (r) => r.reason || "—" },
        { label: "بواسطة", get: (r) => r.actor || "النظام" },
      ],
    },
    {
      title: "الكورسات المشترك فيها", icon: BookOpen, items: data.enrollments,
      columns: [
        { label: "الكورس", get: (r) => r.course_title || "—" },
        { label: "الحالة", get: (r) => statusLabel(r.status) },
        { label: "تاريخ الاشتراك", get: (r) => date(r.created_date) },
      ],
    },
    {
      title: "الدروس ومشاهدتها", icon: PlayCircle, items: data.progress,
      columns: [
        { label: "الدرس", get: (r) => r.lesson_title || "—" },
        { label: "الحالة", get: (r) => r.status_label },
        { label: "النسبة", get: (r) => `${r.percent}%` },
        { label: "ثواني المشاهدة", get: (r) => Number(r.watched_seconds || 0) },
        { label: "آخر تحديث", get: (r) => date(r.updated_date || r.created_date) },
      ],
    },
    {
      title: "الامتحانات والمحاولات", icon: Trophy, items: data.attempts,
      columns: [
        { label: "الامتحان", get: (r) => r.exam_title || "—" },
        { label: "الدرجة", get: (r) => `${Number(r.score || 0)} / ${Number(r.max_score || 0)}` },
        { label: "الحالة", get: (r) => statusLabel(r.status) },
        { label: "التاريخ", get: (r) => date(r.submitted_at || r.created_date) },
      ],
    },
    {
      title: "الحضور والغياب", icon: CalendarCheck, items: data.attendance,
      columns: [
        { label: "التاريخ", get: (r) => date(r.session_date) },
        { label: "الحصة", get: (r) => r.session_title || r.session_label || "—" },
        { label: "الحالة", get: (r) => statusLabel(r.status) },
        { label: "المدفوع", get: (r) => money(r.amount_piastres || 0) },
        { label: "طريقة الدفع", get: (r) => (r.payment_method === "wallet" ? "محفظة" : r.payment_method === "cash" ? "نقدي" : "—") },
      ],
    },
    {
      title: "واجبات الفيديو", icon: ClipboardList, items: data.homework,
      columns: [
        { label: "الحصة/الدرس", get: (r) => r.session_title || r.lesson_title || r.lesson_id || "—" },
        { label: "الحالة", get: (r) => statusLabel(r.status) },
        { label: "الدرجة", get: (r) => Number(r.score || 0) },
        { label: "التاريخ", get: (r) => date(r.reviewed_at || r.created_date) },
      ],
    },
    {
      title: "درجات امتحانات السنتر", icon: Building2, items: data.center_results,
      columns: [
        { label: "الامتحان", get: (r) => r.exam_title },
        { label: "الدرجة", get: (r) => `${Number(r.score || 0)} / ${Number(r.max_score || 0)}` },
        { label: "الحصة", get: (r) => r.session_no || "—" },
        { label: "التاريخ", get: (r) => date(r.created_date) },
      ],
    },
    {
      title: "الهدايا المستلمة", icon: Gift, items: data.redemptions,
      columns: [
        { label: "الهدية", get: (r) => r.reward_title || "—" },
        { label: "التكلفة", get: (r) => `${Number(r.cost_points || 0)} نقطة` },
        { label: "الحالة", get: (r) => statusLabel(r.status) },
        { label: "رقم الطلب", get: (r) => r.order_no || "—" },
        { label: "التاريخ", get: (r) => date(r.created_date) },
      ],
    },
    {
      title: "طلبات المتجر", icon: ShoppingBag, items: data.orders,
      columns: [
        { label: "الكتاب", get: (r) => r.book_title || "—" },
        { label: "السعر", get: (r) => money(r.price_piastres || 0) },
        { label: "الحالة", get: (r) => statusLabel(r.status) },
        { label: "الاستلام", get: (r) => (r.delivered_at ? date(r.delivered_at) : "—") },
      ],
    },
    {
      title: "أسئلة الطالب", icon: HelpCircle, items: data.questions,
      columns: [
        { label: "السؤال", get: (r) => (r.question || "").slice(0, 70) },
        { label: "الحالة", get: (r) => statusLabel(r.status) },
        { label: "رد بواسطة", get: (r) => r.answered_by || "—" },
        { label: "التاريخ", get: (r) => date(r.created_date) },
      ],
    },
    {
      title: "الإشعارات", icon: Bell, items: data.notifications,
      columns: [
        { label: "العنوان", get: (r) => r.title || "—" },
        { label: "مقروء", get: (r) => (r.read ? "تم" : "لا") },
        { label: "التاريخ", get: (r) => date(r.created_date) },
      ],
    },
    {
      title: "الأجهزة المستخدمة", icon: Smartphone, items: data.devices,
      columns: [
        { label: "الجهاز", get: (r) => r.label || r.device_id || "—" },
        { label: "الحالة", get: (r) => statusLabel(r.status) },
        { label: "آخر ظهور", get: (r) => date(r.last_seen) },
      ],
    },
    {
      title: "ملاحظات النزاهة", icon: ShieldAlert, items: data.integrity,
      columns: [
        { label: "النوع", get: (r) => r.label || r.code || r.source || "—" },
        { label: "التفاصيل", get: (r) => (r.detail || "").slice(0, 60) || "—" },
        { label: "الوقت", get: (r) => date(r.at || r.created_date) },
      ],
    },
    {
      title: "Study Buddy", icon: Users, items: data.partners,
      columns: [
        { label: "الشريك", get: (r) => (r.student_a_id === student.id ? r.student_b_name : r.student_a_name) || "—" },
        { label: "الحالة", get: (r) => statusLabel(r.status) },
        { label: "السلسلة", get: (r) => `${Number(r.streak_days || 0)} يوم` },
        { label: "الهدف اليومي", get: (r) => Number(r.daily_goal || 0) },
      ],
    },
    {
      title: "الدروس التكميلية", icon: Video, items: data.supp,
      columns: [
        { label: "الدرس", get: (r) => r.supp_title || "—" },
        { label: "الحالة", get: (r) => (r.completed ? "مكتمل" : statusLabel(r.status)) },
        { label: "المشاهدات", get: (r) => Number(r.views || 0) },
        { label: "التاريخ", get: (r) => date(r.created_date) },
      ],
    },
    {
      title: "دروس مفتوحة يدويًا", icon: KeyRound, items: data.access,
      columns: [
        { label: "الدرس", get: (r) => r.lesson_title || "—" },
        { label: "المصدر", get: (r) => (r.source === "attendance" ? "حضور" : r.source === "admin" ? "إدارة" : r.source || "—") },
        { label: "الحالة", get: (r) => statusLabel(r.status) },
      ],
    },
    {
      title: "ملاحظات الإدارة", icon: StickyNote, items: data.notes,
      columns: [
        { label: "العنوان", get: (r) => r.title || "—" },
        { label: "النص", get: (r) => (r.body || "").slice(0, 70) || "—" },
        { label: "التاريخ", get: (r) => date(r.created_date) },
      ],
    },
    {
      title: "تقييمات واقتراحات", icon: MessageSquareHeart, items: data.feedback,
      columns: [
        { label: "العنصر", get: (r) => r.target_title || r.target_type || "—" },
        { label: "النجوم", get: (r) => `${Number(r.stars || 0)}/5` },
        { label: "التعليق", get: (r) => (r.comment || "").slice(0, 60) || "—" },
        { label: "التاريخ", get: (r) => date(r.created_date) },
      ],
    },
    {
      title: "ZAD PLAY", icon: Gamepad2, items: data.game ? [data.game] : [],
      columns: [
        { label: "إجمالي XP", get: (r) => Number(r.total_xp || 0) },
        { label: "مراحل مكتملة", get: (r) => Number(r.stages_completed || 0) },
        { label: "صح", get: (r) => Number(r.correct_answers || 0) },
        { label: "غلط", get: (r) => Number(r.wrong_answers || 0) },
        { label: "أفضل سلسلة", get: (r) => Number(r.best_streak || 0) },
      ],
    },
    {
      title: "سجل النشاط", icon: History, items: data.audit,
      columns: [
        { label: "الإجراء", get: (r) => r.action || "—" },
        { label: "التفاصيل", get: (r) => (r.meta ? String(r.meta).slice(0, 60) : "—") },
        { label: "الوقت", get: (r) => date(r.created_date) },
      ],
    },
    {
      title: "محادثات الدعم الفني", icon: Headphones, items: data.support,
      columns: [
        { label: "آخر رسالة", get: (r) => (r.last_message || "").slice(0, 60) || "—" },
        { label: "الحالة", get: (r) => statusLabel(r.status) },
        { label: "الموظف", get: (r) => r.agent_name || "—" },
        { label: "التاريخ", get: (r) => date(r.last_message_at || r.created_date) },
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <StudentFileHeader student={student} summary={summary} />
      <div className="grid gap-4 xl:grid-cols-2">
        {sections.map((s) => (
          <FileSection key={s.title} title={s.title} icon={s.icon} columns={s.columns} items={s.items} />
        ))}
      </div>
    </div>
  );
}