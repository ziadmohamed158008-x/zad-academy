import { fmtDate } from "@/lib/format";
import { STICKERS } from "@/lib/stickers";

export function buildCertificateHtml({ cert, student }) {
  const name = student?.full_name || "";
  const grade = cert?.grade || student?.grade || "";
  const date = cert?.completed_at ? fmtDate(cert.completed_at) : fmtDate(new Date().toISOString());
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8" />
<title>شهادة إتمام — ${name}</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;padding:20px;background:#0b1220;font-family:'Tajawal','Segoe UI',Tahoma,sans-serif;color:#0b1a3a}
  .sheet{position:relative;max-width:980px;margin:0 auto;background:#fff;border:12px solid #0b2a6b;border-radius:20px;padding:38px 44px;overflow:hidden}
  .sheet:before{content:"";position:absolute;inset:8px;border:2px solid #d4af37;border-radius:12px;pointer-events:none}
  .top{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:2px solid #e2e8f0;padding-bottom:14px}
  .brand b{display:block;font-size:22px;color:#0b2a6b;letter-spacing:.5px}
  .brand span{font-size:11px;color:#64748b}
  .logo{font-size:34px;line-height:1}
  .title{margin:26px 0 4px;text-align:center;font-size:34px;font-weight:800;color:#0b2a6b}
  .sub{text-align:center;font-size:13px;color:#64748b}
  .name{margin:18px auto 0;text-align:center;font-size:30px;font-weight:800;color:#111c33;border-bottom:2px dashed #d4af37;display:table;padding:0 24px 8px}
  .course{margin-top:16px;text-align:center;font-size:17px;font-weight:700;color:#0b2a6b}
  .meta{display:flex;justify-content:space-between;gap:12px;margin-top:34px;font-size:12px;color:#475569}
  .meta div{flex:1;text-align:center;border-top:1px solid #cbd5e1;padding-top:8px}
  .meta b{display:block;font-size:13px;color:#0b1a3a}
  .sticker{position:absolute;bottom:6px;left:10px;width:120px;opacity:.95}
  .foot{margin-top:26px;text-align:center;font-size:11px;color:#64748b}
  @page{size:A4 landscape;margin:8mm}
  @media print{body{background:#fff;padding:0}.sheet{border-width:8px}}
</style></head><body>
  <div class="sheet">
    <div class="top">
      <div class="brand"><b>ZAD ACADEMY</b><span>Learn • Practice • Excel</span></div>
      <div class="logo">🎓</div>
    </div>
    <p class="title">شهادة إتمام كورس</p>
    <p class="sub">تشهد أكاديمية ZAD أن الطالب</p>
    <p class="name">${name}</p>
    <p class="course">أتم بنجاح كورس «${cert?.course_title || ""}» — ${cert?.lessons || 0} درس</p>
    <div class="meta">
      <div><b>${grade || "—"}</b>الصف الدراسي</div>
      <div><b>${student?.code || "—"}</b>كود الطالب</div>
      <div><b>${date}</b>تاريخ الإتمام</div>
      <div><b>${cert?.serial || "—"}</b>رقم الشهادة</div>
    </div>
    <p class="foot">شهادة إلكترونية صادرة من منصة ZAD ACADEMY — يمكن التحقق منها بكود الطالب ورقم الشهادة.</p>
    <img class="sticker" src="${STICKERS.bravo}" alt="" />
  </div>
</body></html>`;
}

export function openCertificate(payload) {
  const win = window.open("", "_blank");
  if (!win) return false;
  win.document.write(buildCertificateHtml(payload));
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 500);
  return true;
}