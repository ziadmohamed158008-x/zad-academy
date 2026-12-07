import { rows, ok, fail, stripSecret, ensureWallet, normalizeCode } from "./zad.ts";

// الدليل الشامل: بحث عن طالب بالاسم/الكود/التليفون + كشف ملفه بالكامل
export async function handleDirectory({ db, action, p, guard }: any) {
  if (action === "students.search") {
    if (guard("students.view")) return guard("students.view");
    const raw = String(p.q || "").trim();
    if (!raw) return ok({ items: [] });
    const digits = raw.replace(/[^\d]/g, "");
    const safe = raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const clauses: any[] = [{ code: normalizeCode(raw) }];
    if (raw.length >= 2) clauses.push({ full_name: { $regex: safe } });
    if (digits.length >= 4) clauses.push({ contact_phone: { $regex: digits } }, { guardian_phone: { $regex: digits } });
    const found = rows(await db.entities.Student.filter({ $or: clauses }, { sort: "full_name", limit: 20 }));
    return ok({
      items: found.map((s: any) => ({
        id: s.id,
        full_name: s.full_name,
        code: s.code,
        grade: s.grade,
        group: s.group || "",
        study_mode: s.study_mode || "",
        status: s.status || "",
        photo_url: s.photo_url || "",
        points: Number(s.points || 0),
        contact_phone: s.contact_phone || "",
        guardian_phone: s.guardian_phone || "",
      })),
    });
  }

  if (action === "students.file") {
    if (guard("students.view")) return guard("students.view");
    const student = await db.entities.Student.get(p.id);
    if (!student) return fail("الطالب غير موجود");
    const sid = student.id;
    const empty = () => ({ items: [] });

    const [wallet, tx, pointRows, enrollments, progress, attempts, attendance, homework, centerResults, redemptions, orders, notifications, questions, devices, integrity, partners, supp, access, notes, feedback, game, audit, support] =
      await Promise.all([
        ensureWallet(db, sid).catch(() => null),
        db.entities.WalletTransaction.filter({ student_id: sid }, { sort: "-created_date", limit: 60 }).catch(empty),
        db.entities.PointEntry.filter({ student_id: sid }, { sort: "-created_date", limit: 60 }).catch(empty),
        db.entities.Enrollment.filter({ student_id: sid }, { limit: 50 }).catch(empty),
        db.entities.LessonProgress.filter({ student_id: sid }, { limit: 300 }).catch(empty),
        db.entities.ExamAttempt.filter({ student_id: sid }, { sort: "-created_date", limit: 40 }).catch(empty),
        db.entities.Attendance.filter({ student_id: sid }, { sort: "-session_date", limit: 80 }).catch(empty),
        db.entities.HomeworkSubmission.filter({ student_id: sid }, { sort: "-created_date", limit: 40 }).catch(empty),
        db.entities.CenterExamResult.filter({ student_id: sid }, { sort: "-created_date", limit: 40 }).catch(empty),
        db.entities.RewardRedemption.filter({ student_id: sid }, { sort: "-created_date", limit: 40 }).catch(empty),
        db.entities.StoreOrder.filter({ student_id: sid }, { sort: "-created_date", limit: 40 }).catch(empty),
        db.entities.Notification.filter({ student_id: sid }, { sort: "-created_date", limit: 30 }).catch(empty),
        db.entities.StudentQuestion.filter({ student_id: sid }, { sort: "-created_date", limit: 40 }).catch(empty),
        db.entities.StudentDevice.filter({ student_id: sid }, { limit: 20 }).catch(empty),
        db.entities.IntegrityEvent.filter({ student_id: sid }, { sort: "-created_date", limit: 30 }).catch(empty),
        db.entities.StudyPartner.filter({ $or: [{ student_a_id: sid }, { student_b_id: sid }] }, { limit: 10 }).catch(empty),
        db.entities.SuppAccess.filter({ student_id: sid }, { limit: 60 }).catch(empty),
        db.entities.LessonAccess.filter({ student_id: sid }, { limit: 100 }).catch(empty),
        db.entities.Note.filter({ student_id: sid }, { limit: 30 }).catch(empty),
        db.entities.LessonFeedback.filter({ student_id: sid }, { sort: "-created_date", limit: 30 }).catch(empty),
        db.entities.GamePlayer.filter({ student_id: sid }, { limit: 1 }).catch(empty),
        db.entities.AuditLog.filter({ actor_id: sid }, { sort: "-created_date", limit: 60 }).catch(empty),
        db.entities.SupportThread.filter({ subject_type: "student", subject_id: sid }, { sort: "-last_message_at", limit: 10 }).catch(empty),
      ]);

    const enrollmentRows = rows(enrollments);
    const courseIds = [...new Set(enrollmentRows.map((e: any) => e.course_id).filter(Boolean))];
    const courses = courseIds.length
      ? rows(await db.entities.Course.filter({ id: { $in: courseIds } }, { limit: 100 }).catch(empty))
      : [];
    const progressRows = rows(progress);
    const lessonIds = [...new Set(progressRows.map((r: any) => r.lesson_id).filter(Boolean))];
    const lessons = lessonIds.length
      ? rows(await db.entities.Lesson.filter({ id: { $in: lessonIds } }, { limit: 300 }).catch(empty))
      : [];
    const centerRows = rows(centerResults);
    const centerExamIds = [...new Set(centerRows.map((r: any) => r.exam_id).filter(Boolean))];
    const centerExams = centerExamIds.length
      ? rows(await db.entities.CenterExam.filter({ id: { $in: centerExamIds } }, { limit: 200 }).catch(empty))
      : [];

    const attRows = rows(attendance);
    const graded = rows(attempts).filter((a: any) => Number(a.max_score || 0) > 0);
    const summary = {
      wallet_piastres: Number(wallet?.balance_piastres || 0),
      points: Number(student.points || 0),
      xp: Number(student.xp || 0),
      streak_days: Number(student.streak_days || 0),
      courses: enrollmentRows.length,
      lessons_done: progressRows.filter((r: any) => r.completed).length,
      lessons_opened: progressRows.length,
      exams: rows(attempts).length,
      exam_avg: graded.length
        ? Math.round(graded.reduce((s: number, a: any) => s + (Number(a.score || 0) / Number(a.max_score)) * 100, 0) / graded.length)
        : 0,
      attendance_present: attRows.filter((r: any) => r.status === "present" || r.status === "late").length,
      attendance_absent: attRows.filter((r: any) => r.status === "absent").length,
      homework: rows(homework).length,
      rewards: rows(redemptions).filter((r: any) => r.status !== "cancelled").length,
      orders: rows(orders).length,
      unread_notifications: rows(notifications).filter((n: any) => !n.read).length,
      integrity: rows(integrity).length,
      time_spent_seconds: Number(student.time_spent_seconds || 0),
    };

    return ok({
      student: stripSecret(student),
      summary,
      wallet,
      transactions: rows(tx),
      points_entries: rows(pointRows),
      enrollments: enrollmentRows.map((e: any) => ({
        ...e,
        course_title: courses.find((c: any) => c.id === e.course_id)?.title || "",
      })),
      progress: progressRows.map((r: any) => {
        const lesson = lessons.find((l: any) => l.id === r.lesson_id);
        const required = Number(lesson?.required_seconds || 0);
        const watched = Number(r.watched_seconds || 0);
        return {
          ...r,
          lesson_title: lesson?.title || "درس",
          status_label: r.completed ? "مكتمل" : "مفتوح",
          percent: r.completed ? 100 : required > 0 ? Math.min(99, Math.round((watched / required) * 100)) : 0,
        };
      }),
      attempts: rows(attempts),
      attendance: attRows,
      homework: rows(homework),
      center_results: centerRows.map((r: any) => ({
        ...r,
        exam_title: centerExams.find((e: any) => e.id === r.exam_id)?.title || "امتحان سنتر",
      })),
      redemptions: rows(redemptions),
      orders: rows(orders),
      notifications: rows(notifications),
      questions: rows(questions),
      devices: rows(devices),
      integrity: rows(integrity),
      partners: rows(partners),
      supp: rows(supp),
      access: rows(access),
      notes: rows(notes),
      feedback: rows(feedback),
      game: rows(game)[0] || null,
      audit: rows(audit),
      support: rows(support),
    });
  }

  return null;
}