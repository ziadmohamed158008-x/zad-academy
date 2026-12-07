// ZAD STORE: كتب وأدوات بيشتريها أو يحجزها الطالب، بكود شراء بيتولّد من الإدارة
import { rows, ok, fail, audit, notify, normalizeCode, ensureWallet, moveWallet } from "./zad.ts";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const rand = (n: number) =>
  Array.from({ length: n }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");
const makeCode = () => `ZAD-${rand(4)}-${rand(4)}`;

const STATUS_LABEL: Record<string, string> = {
  awaiting_code: "بانتظار كود الشراء",
  confirmed: "تم تأكيد الدفع",
  ready: "جاهز للاستلام",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

const words = (value: unknown) => String(value || "").trim().split(/\s+/).filter(Boolean).length;
const digits = (value: unknown) => String(value || "").replace(/\D/g, "");

/* ---------------------------- الإدارة والمساعدون ---------------------------- */
export async function handleStoreStaff({ db, action, p, guard, actor }: any) {
  if (!String(action || "").startsWith("store.")) return null;
  const denied = guard(String(action).includes("code") ? "codes" : "students.view");
  if (denied) return denied;

  if (action === "store.books") {
    const books = rows(await db.entities.StoreBook.filter({}, { sort: "order", limit: 200 }));
    const codes = rows(await db.entities.StoreCode.filter({}, { limit: 2000 }));
    return ok({
      items: books.map((b: any) => ({
        ...b,
        unused_codes: codes.filter((c: any) => c.book_id === b.id && c.status === "unused").length,
      })),
    });
  }

  if (action === "store.book_save") {
    const title = String(p.title || "").trim();
    if (!title) return fail("عنوان الكتاب مطلوب");
    const data = {
      title,
      author: p.author || "",
      description: p.description || "",
      price_piastres: Math.max(0, Math.round(Number(p.price_piastres || 0))),
      cover_url: p.cover_url || "",
      stock: Math.max(0, Math.round(Number(p.stock || 0))),
      grade: p.grade || "",
      category: p.category || "book",
      status: p.status || "available",
      order: Number(p.order || 0),
    };
    const saved = p.id
      ? await db.entities.StoreBook.update(p.id, data)
      : await db.entities.StoreBook.create(data);
    await audit(db, actor, p.id ? "store_book_updated" : "store_book_created", "StoreBook", saved.id, { title });
    return ok({ book: saved });
  }

  if (action === "store.book_delete") {
    await db.entities.StoreCode.deleteMany({ book_id: p.id });
    await db.entities.StoreBook.delete(p.id);
    await audit(db, actor, "store_book_deleted", "StoreBook", p.id, {});
    return ok({ deleted: true });
  }

  if (action === "store.codes") {
    const query: any = {};
    if (p.book_id) query.book_id = p.book_id;
    const items = rows(await db.entities.StoreCode.filter(query, { sort: "-created_date", limit: 300 }));
    return ok({ items });
  }

  if (action === "store.codes_generate") {
    const book = await db.entities.StoreBook.get(p.book_id);
    if (!book) return fail("الكتاب غير موجود");
    const count = Math.min(200, Math.max(1, Math.round(Number(p.count || 10))));
    const payload = Array.from({ length: count }, () => ({
      code: makeCode(),
      book_id: book.id,
      book_title: book.title,
      status: "unused",
      note: p.note || "",
    }));
    const created = await db.entities.StoreCode.bulkCreate(payload);
    await audit(db, actor, "store_codes_generated", "StoreBook", book.id, { count, title: book.title });
    return ok({ items: created, count });
  }

  if (action === "store.code_revoke") {
    await db.entities.StoreCode.update(p.id, { status: "revoked" });
    return ok({ revoked: true });
  }

  if (action === "store.orders") {
    const query: any = {};
    if (p.status) query.status = p.status;
    if (p.student_code) query.student_code = normalizeCode(p.student_code);
    const items = rows(await db.entities.StoreOrder.filter(query, { sort: "-created_date", limit: 200 }));
    return ok({ items });
  }

  // إحصائيات المتجر: مين حجز ومين اشترى، لكل كتاب ولكل صف دراسي
  if (action === "store.stats") {
    const [booksRes, ordersRes, studentsRes] = await Promise.all([
      db.entities.StoreBook.filter({}, { sort: "order", limit: 300 }),
      db.entities.StoreOrder.filter({}, { sort: "-created_date", limit: 1000 }),
      db.entities.Student.filter({}, { limit: 1000 }),
    ]);
    const books = rows(booksRes);
    const orders = rows(ordersRes);
    const grades = new Map(rows(studentsRes).map((s: any) => [s.id, s.grade || "غير محدد"]));
    const PAID = ["confirmed", "ready", "delivered"];
    const groupGrade = (order: any) => (order.student_id && grades.get(order.student_id)) || "غير محدد";

    const empty = () => ({ purchased: 0, reserved: 0, delivered: 0, cancelled: 0, revenue: 0 });
    const bump = (bucket: any, order: any) => {
      if (PAID.includes(order.status)) {
        bucket.purchased += 1;
        bucket.revenue += Number(order.price_piastres || 0);
        if (order.status === "delivered") bucket.delivered += 1;
      } else if (order.status === "awaiting_code") {
        bucket.reserved += 1;
      } else if (order.status === "cancelled") {
        bucket.cancelled += 1;
      }
    };

    const totals = empty();
    const gradeTotals = new Map();
    const perBook = new Map();

    for (const order of orders) {
      const grade = groupGrade(order);
      const bookKey = order.book_id || "";
      if (!perBook.has(bookKey)) {
        perBook.set(bookKey, { totals: empty(), by_grade: new Map() });
      }
      const entry = perBook.get(bookKey);
      bump(entry.totals, order);
      if (!entry.by_grade.has(grade)) entry.by_grade.set(grade, empty());
      bump(entry.by_grade.get(grade), order);

      bump(totals, order);
      if (!gradeTotals.has(grade)) gradeTotals.set(grade, empty());
      bump(gradeTotals.get(grade), order);
    }

    const byGrade = Array.from(gradeTotals.entries())
      .map(([grade, value]: any) => ({ grade, ...value }))
      .sort((a: any, b: any) => (b.purchased + b.reserved) - (a.purchased + a.reserved));

    const items = books.map((book: any) => {
      const entry = perBook.get(book.id) || { totals: empty(), by_grade: new Map() };
      return {
        id: book.id,
        title: book.title,
        grade: book.grade || "كل الصفوف",
        price_piastres: Number(book.price_piastres || 0),
        stock: Number(book.stock || 0),
        ...entry.totals,
        by_grade: Array.from(entry.by_grade.entries())
          .map(([grade, value]: any) => ({ grade, ...value }))
          .sort((a: any, b: any) => (b.purchased + b.reserved) - (a.purchased + a.reserved)),
      };
    }).sort((a: any, b: any) => (b.purchased + b.reserved) - (a.purchased + a.reserved));

    const unknown = perBook.get("")?.totals || empty();
    return ok({ items, totals: { ...totals, orders: orders.length }, by_grade: byGrade, unknown_book: unknown });
  }

  if (action === "store.order_status") {
    const order = await db.entities.StoreOrder.get(p.id);
    if (!order) return fail("الطلب غير موجود");
    const status = p.status;
    if (!STATUS_LABEL[status]) return fail("حالة غير صحيحة");
    const patch: any = { status };
    if (status === "delivered") {
      patch.delivered_at = new Date().toISOString();
      patch.delivered_by = actor?.name || actor?.email || "";
    }
    const saved = await db.entities.StoreOrder.update(order.id, patch);
    await notify(
      db,
      order.student_id,
      status === "cancelled" ? "error" : status === "delivered" ? "success" : "info",
      `طلب «${order.book_title}»`,
      `حالة طلبك الآن: ${STATUS_LABEL[status]}`,
      "/portal/store",
    );
    await audit(db, actor, `store_order_${status}`, "StoreOrder", order.id, { book: order.book_title });
    return ok({ order: saved });
  }

  if (action === "store.deliver") {
    const order = await db.entities.StoreOrder.get(p.id);
    if (!order) return fail("الطلب غير موجود");
    if (p.student_code && normalizeCode(p.student_code) !== normalizeCode(order.student_code)) {
      return fail("الطلب ده مش للطالب اللي اتعمل له سكان");
    }
    if (order.status === "delivered") return fail("الطلب اتسلّم بالفعل");
    if (order.status === "awaiting_code") return fail("الطلب لسه ما اتدفعش — لازم كود الشراء الأول");
    const patch = {
      status: "delivered",
      delivered_at: new Date().toISOString(),
      delivered_by: actor?.name || actor?.email || "",
    };
    const saved = await db.entities.StoreOrder.update(order.id, patch);
    await notify(db, order.student_id, "success", "تم تسليم كتابك", `${order.book_title} — بالهنا والشفا 📚`, "/portal/store");
    await audit(db, actor, "store_order_delivered", "StoreOrder", order.id, { book: order.book_title, student: order.student_name });
    return ok({ order: saved });
  }

  return fail("إجراء غير معروف");
}

/* --------------------------------- الطالب --------------------------------- */
// كود السنتر: الإدارة بتولّده لكل كتاب، والطالب بيدفع بيه الطلب كله
async function redeemStoreCode({ db, order, code, student }: any) {
  const normalized = String(code || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if (!normalized) return { ok: false, error: "اكتب كود الشراء من السنتر" };
  const found = rows(await db.entities.StoreCode.filter({ code: normalized }, { limit: 1 }))[0];
  if (!found) return { ok: false, error: "كود الشراء غير صحيح" };
  if (found.status === "used") return { ok: false, error: "كود الشراء مستخدم بالفعل" };
  if (found.status === "revoked") return { ok: false, error: "كود الشراء ملغي" };
  if (found.book_id && found.book_id !== order.book_id) return { ok: false, error: "الكود ده لكتاب تاني" };
  const claimed = await db.entities.StoreCode.updateMany(
    { id: found.id, status: "unused" },
    { $set: { status: "used", order_id: order.id, used_by: student.id, used_at: new Date().toISOString() } },
  );
  if (claimed?.updated === 0 || claimed?.modified === 0) return { ok: false, error: "الكود اتستخدم قبل كده، جرّب كود تاني" };
  const book = await db.entities.StoreBook.get(order.book_id).catch(() => null);
  if (book && Number(book.stock || 0) > 0) {
    await db.entities.StoreBook.update(book.id, { stock: Math.max(0, Number(book.stock || 0) - 1) });
  }
  const saved = await db.entities.StoreOrder.update(order.id, {
    status: "confirmed",
    code: normalized,
    confirmed_at: new Date().toISOString(),
  });
  await notify(db, student.id, "success", "تم تأكيد طلبك", `${order.book_title} — تقدر تستلمه من السنتر`, "/portal/store");
  await audit(db, { type: "student", id: student.id, name: student.full_name }, "store_order_paid", "StoreOrder", order.id, {
    book: order.book_title,
    price: order.price_piastres,
  });
  return { ok: true, order: saved };
}
export async function handleStoreStudent({ db, action, p, student }: any) {
  if (!String(action || "").startsWith("shop.")) return null;

  if (action === "shop.books") {
    const books = rows(await db.entities.StoreBook.filter({ status: "available" }, { sort: "order", limit: 100 }));
    const extra = books.filter((b: any) => b.grade && b.grade === student.grade).map((b: any) => b.id);
    const wallet = await ensureWallet(db, student.id);
    const myOrders = rows(await db.entities.StoreOrder.filter({ student_id: student.id }, { sort: "-created_date", limit: 100 }));
    const owned = new Map();
    myOrders.forEach((o: any) => {
      if (["confirmed", "ready", "delivered"].includes(o.status) && !owned.has(o.book_id)) owned.set(o.book_id, o.status);
    });
    return ok({
      items: books.map((b: any) => ({
        ...b,
        in_stock: Number(b.stock || 0) > 0,
        for_my_grade: extra.includes(b.id),
        owned: owned.has(b.id),
        order_status: owned.get(b.id) || "",
      })),
      balance_piastres: Number(wallet.balance_piastres || 0),
    });
  }

  if (action === "shop.orders") {
    const items = rows(await db.entities.StoreOrder.filter({ student_id: student.id }, { sort: "-created_date", limit: 50 }));
    return ok({ items });
  }

  if (action === "shop.order_create") {
    const book = await db.entities.StoreBook.get(p.book_id);
    if (!book || book.status !== "available") return fail("الكتاب غير متاح حاليًا");
    if (Number(book.stock || 0) <= 0) return fail("نسخ الكتاب خلصت — تواصل مع الإدارة");
    const fullName = String(p.full_name || "").trim();
    if (words(fullName) < 3) return fail("اكتب اسمك ثلاثي بالكامل");
    if (normalizeCode(p.student_code) !== normalizeCode(student.code)) return fail("كود الطالب غير مطابق لحسابك");
    if (digits(p.phone).length < 8) return fail("رقم موبايلك غير صحيح");
    if (digits(p.guardian_phone).length < 8) return fail("رقم ولي الأمر غير صحيح");
    const open = rows(await db.entities.StoreOrder.filter({ student_id: student.id, book_id: book.id, status: { $in: ["awaiting_code", "confirmed", "ready"] } }, { limit: 1 }));
    if (open.some((o: any) => ["confirmed", "ready"].includes(o.status))) {
      return fail("إنت اشتريت الكتاب ده بالفعل ✅ — موجود في «طلباتي»");
    }
    if (open.length) return fail("عندك طلب مفتوح لنفس الكتاب — تابع طلبك من «طلباتي»");
    const method = ["cash", "wallet", "transfer", "center_code"].includes(p.payment_method) ? p.payment_method : "cash";
    const price = Number(book.price_piastres || 0);
    const order = await db.entities.StoreOrder.create({
      student_id: student.id,
      student_name: student.full_name || "",
      student_code: student.code || "",
      full_name: fullName,
      phone: digits(p.phone),
      guardian_phone: digits(p.guardian_phone),
      book_id: book.id,
      book_title: book.title,
      cover_url: book.cover_url || "",
      price_piastres: price,
      type: p.type === "reserve" ? "reserve" : "purchase",
      payment_method: method,
      status: "awaiting_code",
      note: p.note || "",
    });
    await audit(db, { type: "student", id: student.id, name: student.full_name }, "store_order_created", "StoreOrder", order.id, { book: book.title, price });

    // الدفع بكود السنتر: الطلب يتأكد فورًا بعد ما الكود يتحرق
    if (method === "center_code") {
      const result = await redeemStoreCode({ db, order, code: p.code, student });
      if (!result.ok) {
        await db.entities.StoreOrder.delete(order.id);
        return fail(result.error);
      }
      return ok({ order: result.order });
    }

    // الدفع من محفظة الطالب: خصم مباشر وتأكيد الطلب
    if (method === "wallet") {
      const paid = await moveWallet(db, student.id, -price, {
        reason: `شراء كتاب: ${book.title}`,
        method: "wallet",
        ref_type: "store_order",
        ref_id: order.id,
        actor: student.full_name,
      });
      if (!paid.ok) {
        await db.entities.StoreOrder.delete(order.id);
        return fail("رصيد المحفظة مش كفاية — اشحن المحفظة أو ادفع بكود السنتر");
      }
      if (Number(book.stock || 0) > 0) {
        await db.entities.StoreBook.update(book.id, { stock: Math.max(0, Number(book.stock || 0) - 1) });
      }
      const saved = await db.entities.StoreOrder.update(order.id, {
        status: "confirmed",
        confirmed_at: new Date().toISOString(),
        payment_method: "wallet",
      });
      await notify(
        db, student.id, "success", "تم الشراء من المحفظة",
        `${book.title} — اتخصم ${Math.round(price / 100)} ج.م من رصيدك.`,
        "/portal/store",
      );
      await audit(db, { type: "student", id: student.id, name: student.full_name }, "store_order_paid_wallet", "StoreOrder", order.id, {
        book: book.title,
        price,
      });
      return ok({ order: saved, balance_piastres: paid.balance_piastres });
    }

    return ok({ order });
  }

  if (action === "shop.order_code") {
    const order = rows(await db.entities.StoreOrder.filter({ id: p.order_id, student_id: student.id }, { limit: 1 }))[0];
    if (!order) return fail("الطلب غير موجود");
    if (order.status !== "awaiting_code") return fail("الطلب ده اتأكد بالفعل");
    const result = await redeemStoreCode({ db, order, code: p.code, student });
    if (!result.ok) return fail(result.error);
    return ok({ order: result.order });
  }

  return fail("إجراء غير معروف");
}