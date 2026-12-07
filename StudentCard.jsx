export function qrImageUrl(code, size = 220) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=8&data=${encodeURIComponent(code)}`;
}

export function printStudentCard(student) {
  const win = window.open("", "_blank", "width=520,height=700");
  if (!win) return;
  const html = `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8" />
  <title>كارت الطالب ${student.code}</title>
  <style>
    body{font-family:Tajawal,Arial,sans-serif;background:#f1f5f9;display:grid;place-items:center;height:100vh;margin:0}
    .card{width:320px;border-radius:22px;background:linear-gradient(160deg,#0b1220,#131f36);color:#fff;padding:22px;box-shadow:0 24px 60px rgba(2,6,23,.35)}
    .brand{display:flex;justify-content:space-between;align-items:center;font-weight:800;letter-spacing:.5px}
    .brand span{background:linear-gradient(120deg,#3b82f6,#22d3ee);-webkit-background-clip:text;background-clip:text;color:transparent}
    .name{margin-top:18px;font-size:18px;font-weight:800}
    .meta{font-size:12px;color:#9fb3d1;margin-top:4px}
    .qr{margin:16px auto 8px;background:#fff;padding:8px;border-radius:16px;width:170px;height:170px}
    .qr img{width:100%;height:100%}
    .code{text-align:center;font-family:monospace;font-size:17px;letter-spacing:2px;margin-top:8px}
    .foot{text-align:center;font-size:10px;color:#93a7c4;margin-top:10px}
  </style></head><body>
  <div class="card">
    <div class="brand"><div>ZAD <span>ACADEMY</span></div><div style="font-size:10px;color:#93a7c4">STUDENT CARD</div></div>
    <div class="name">${student.full_name}</div>
    <div class="meta">${student.grade || ""} — ${student.track === "baccalaureate" ? "البكالوريا" : "الثانوي العام"} — مجموعة ${student.group || "—"}</div>
    <div class="qr"><img src="${qrImageUrl(student.code, 260)}" alt="QR" /></div>
    <div class="code">${student.code}</div>
    <div class="foot">مستر خالد أبو العنين — اللغة الإنجليزية</div>
  </div>
  <script>window.onload=function(){setTimeout(function(){window.print()},400)}</script>
  </body></html>`;
  win.document.write(html);
  win.document.close();
}