// =====================================================================
// TRANG STEP BY STEP: chọn bài, chọn đề, và phần tự làm của sáu bài sắp xếp (đề và đáp án ở cac-bai.js).
// Năm bài đồ thị làm bằng bảng điền, nằm trọn trong do-thi.js.
//
// Địa chỉ: stepbystep/?thuat-toan=merge-sort&cach=natural&day=5+2+4
//          stepbystep/?thuat-toan=dijkstra&mau=1, hoặc &mau=tuy&canh=A B 4,B C 2&bd=A&dich=C cho đồ thị tự nhập
// Mỗi ô số là một nút giữ nguyên suốt bài, sang bước mới chỉ đổi chỗ nên nhìn thấy số chạy.
// =====================================================================
(function () {
  function $(id) { return document.getElementById(id); }
  var CT = window.AlgoViet.chayTay, TOI_DA = 10;
  var bai, cach, buoc = [], vt = 0, hen = null, the = {}, dong = [], tuy = null;   // tuy: đồ thị tự nhập mang từ trang học sang { du, duoi (phần địa chỉ) }
  var cauHoi = [], diem = {};   // cauHoi: vị trí các bước có câu hỏi. diem[vt] = true (đúng ngay) hoặc false (đã sai hoặc xem gợi ý)

  // Địa chỉ gọn: .../stepbystep/index.html hiện thành .../stepbystep/ (chỉ khi chạy qua máy chủ web)
  function ghiDiaChi() {
    var duong = location.protocol === "file:" ? location.pathname : location.pathname.replace(/index\.html$/, "");
    try { history.replaceState(null, "", duong + "?thuat-toan=" + bai + duoiDiaChi()); } catch (e) { /* mở bằng file: có trình duyệt không cho */ }
  }

  function duoiDiaChi() {                                  // phần địa chỉ ghi đề đang làm, trang học cũng đọc được
    if (!CT[bai].doThi) return "&cach=" + cach + "&day=" + $("day").value.trim().split(/[\s,;]+/).join("+");
    return "&mau=" + $("chon-mau").value + ($("chon-mau").value === "tuy" ? tuy.duoi : "");
  }

  // ---------- Đọc đồ thị tự nhập từ địa chỉ ----------
  function docTuy(ts) {
    var chu = (ts.get("canh") || "").split(",").join("\n"), kq = window.AlgoViet.doThi.tuNhap(chu, ts.get("huong") === "1"), du = { g: "TUY" }, duoi = "&canh=" + encodeURIComponent(ts.get("canh") || "");
    if (kq.loi) return { loi: kq.loi };
    if (kq.dinh.some(function (v) { return !/^[\p{L}\p{N}_]{1,4}$/u.test(v); })) return { loi: "Trang này chỉ nhận tên đỉnh từ 1 đến 4 chữ cái hoặc chữ số." };
    ["bd", "dich"].forEach(function (k) { if (kq.dinh.indexOf(ts.get(k)) >= 0) du[k] = ts.get(k); });
    if (!du.bd) du.bd = kq.dinh[0];
    Object.keys(du).forEach(function (k) { if (k !== "g") duoi += "&" + k + "=" + encodeURIComponent(du[k]); });
    return { du: du, duoi: duoi + (ts.get("huong") === "1" ? "&huong=1" : "") };
  }

  // ---------- Đọc dãy số ----------
  function docDay() {
    var B = CT[bai];
    var max = B.max || 99, nhieu = B.soLuong || TOI_DA, so = [];
    var phan = $("day").value.trim().split(/[\s,;]+/).filter(Boolean);
    for (var i = 0; i < phan.length; i++) {
      if (!/^\d+$/.test(phan[i]) || +phan[i] < 1 || +phan[i] > max) return { loi: "“" + phan[i] + "” không hợp lệ. Nhập các số từ 1 đến " + max + ", cách nhau bằng dấu cách." };
      so.push(+phan[i]);
    }
    if (so.length < 2) return { loi: "Cần ít nhất 2 số." };
    if (so.length > nhieu) return { loi: "Tối đa " + nhieu + " số cho dễ làm, bạn đang nhập " + so.length + " số." };
    return { so: so };
  }

  function batDau() {
    if (CT[bai].doThi) {
      var m = $("chon-mau").value;
      clearTimeout(hen); $("loi").textContent = ""; ghiDiaChi();
      window.AlgoViet.tuLamDoThi.mo(bai, m === "tuy" ? tuy.du : CT[bai].mau[+m].du, m === "tuy" ? "" : m);
      return;
    }
    var kq = docDay();
    $("loi").textContent = kq.loi || "";
    if (kq.loi) return;
    clearTimeout(hen);
    buoc = CT[bai].cach[cach].tao(kq.so);
    cauHoi = []; diem = {};
    dong = [{ ten: "Ban đầu", a: kq.so, sang: [], vt: 0 }];
    buoc.forEach(function (s, i) { if (s.hoi) cauHoi.push(i); if (s.ghi) dong.push({ ten: s.ghi.ten, a: s.ghi.a, sang: s.ghi.sang, vt: i }); });
    dungSan(kq.so.length);
    $("giay").style.setProperty("--n", kq.so.length);
    $("giay").innerHTML = dong.map(function (d) {
      return "<li hidden><b>" + d.ten + "</b>" + d.a.map(function (v, k) { return '<span class="' + (d.sang.indexOf(k) >= 0 ? "sang" : "") + '">' + v + "</span>"; }).join("") + "</li>";
    }).join("");
    baoLai("", ""); den(0); ghiDiaChi();
  }

  // ---------- Sân: đặt sẵn các ô số, chiều cao đủ cho bước cao nhất ----------
  function dungSan(n) {
    var cao = 0, cot = n;
    buoc.forEach(function (s) {
      s.o.forEach(function (o) { cao = Math.max(cao, o.y + 1); });
      s.hop.forEach(function (h) { cao = Math.max(cao, h.y2); if (h.l === "xo") cot = 10; });
    });
    var san = $("san");
    san.style.setProperty("--cot", cot); san.style.setProperty("--cao", cao);
    san.innerHTML = '<svg viewBox="0 0 1 ' + cao + '" preserveAspectRatio="none" aria-hidden="true"></svg><div class="st-hop"></div>';
    the = {};
    buoc[0].o.forEach(function (o) {
      var t = document.createElement("button"); t.type = "button"; t.dataset.k = o.k; san.appendChild(t); the[o.k] = t;
    });
  }

  function chuSo(o) {                                     // Radix Sort: gạch chân chữ số đang xét
    var s = String(o.v), i = s.length - 1 - o.cs;
    return o.cs === undefined || i < 0 ? s : s.slice(0, i) + "<u>" + s[i] + "</u>" + s.slice(i + 1);
  }
  function viTri(o) { return "left:" + o.x * 100 + "%;top:calc(" + o.y + " * var(--u))"; }

  // Vẽ bước i. Bước không có câu hỏi thì dừng một chút cho người xem kịp nhìn rồi tự đi tiếp.
  function den(i) {
    clearTimeout(hen); vt = i;
    var s = buoc[vt], h = s.hoi, san = $("san"), lua = h ? h.lua : [];
    function bam(k) { return lua.indexOf(k) >= 0; }
    san.querySelector("svg").innerHTML = s.canh.map(function (c) { return '<line x1="' + c[0] + '" y1="' + (c[1] + .5) + '" x2="' + c[2] + '" y2="' + (c[3] + .5) + '"/>'; }).join("");
    san.querySelector(".st-hop").innerHTML = s.hop.map(function (p) {
      var the = p.k ? "button" : "i";
      return "<" + the + (p.k ? ' type="button" aria-label="Ô ' + p.chu + '" data-k="' + p.k + '"' + (bam(p.k) ? "" : " disabled") : "") + ' class="' + p.l + '" style="left:' + p.x1 * 100 + "%;width:" + (p.x2 - p.x1) * 100 + "%;top:calc(" + p.y1 + " * var(--u));height:calc(" + (p.y2 - p.y1) + ' * var(--u))">' + (p.chu === undefined ? "" : "<em>" + p.chu + "</em>") + "</" + the + ">";
    }).join("") + s.cho.map(function (c) { return '<button type="button" class="st-cho" aria-label="Ô trống" data-k="' + c.k + '" style="' + viTri(c) + '"' + (bam(c.k) ? "" : " disabled") + "></button>"; }).join("");
    s.o.forEach(function (o) {
      var t = the[o.k];
      t.className = "st-o " + o.l + (bam(o.k) ? " bam" : "") + (h && keoDuoc(h, o.k) ? " keo" : ""); t.innerHTML = chuSo(o);
      t.tabIndex = bam(o.k) ? 0 : -1; t.setAttribute("aria-disabled", !bam(o.k));
      t.style.cssText = viTri(o);
    });
    $("nut-chon").innerHTML = h && h.nut ? h.nut.map(function (n) { return '<button type="button" class="nut" data-k="' + n[0] + '">' + n[1] + "</button>"; }).join("") : "";
    var thu = cauHoi.filter(function (c) { return c <= vt; }).length, het = vt === buoc.length - 1;
    if (h) { $("so-buoc").textContent = "Câu " + thu + "/" + cauHoi.length; $("cau").innerHTML = h.cau; }
    if (het) tongKet();
    $("nut-goi-y").disabled = !h; $("nut-lui").disabled = $("nut-dau").disabled = thu < 2 && !het;
    var cuoi = -1;
    dong.forEach(function (d, i) { if (d.vt <= vt) cuoi = i; });
    document.querySelectorAll("#giay li").forEach(function (li, i) { li.hidden = i > cuoi; li.classList.toggle("moi", i === cuoi); });
    if (!h && !het) hen = setTimeout(function () { den(vt + 1); }, 850);
  }

  function tongKet() {
    var dung = cauHoi.filter(function (c) { return diem[c]; }).length;
    $("so-buoc").textContent = "Xong";
    $("cau").innerHTML = "Dãy đã tăng dần. Bạn làm đúng ngay lần đầu <b>" + dung + "/" + cauHoi.length + "</b> câu.";
  }

  // ---------- Chấm ----------
  function baoLai(loai, chu) { $("bao").innerHTML = chu ? '<div class="kq ' + loai + '">' + chu + "</div>" : ""; }
  function rung(k) { document.querySelectorAll('.st-lam [data-k="' + k + '"]').forEach(function (t) { t.classList.remove("rung"); void t.offsetWidth; t.classList.add("rung"); }); }
  function tra(k) {
    var h = buoc[vt].hoi; if (!h) return;
    if (h.dung.indexOf(k) >= 0) {
      if (diem[vt] === undefined) diem[vt] = true;
      baoLai("dung", "<b>Đúng.</b> " + h.sau);
      den(vt + 1);
    } else { diem[vt] = false; rung(k); baoLai("sai", "<b>Chưa đúng.</b> " + h.quyTac); }
  }
  $("nut-goi-y").onclick = function () {
    var h = buoc[vt].hoi; if (!h) return;
    diem[vt] = false;
    baoLai("goi-y", h.quyTac + " Đáp án đang nhấp nháy.");
    h.dung.forEach(function (k) { document.querySelectorAll('.st-lam [data-k="' + k + '"]').forEach(function (t) { t.classList.add("chi"); }); });
  };
  $("nut-lui").onclick = function () {                    // về câu trước, làm lại câu đó
    var truoc = cauHoi.filter(function (c) { return c < vt; });
    if (truoc.length) { baoLai("", ""); den(truoc[truoc.length - 1]); }
  };
  $("nut-dau").onclick = batDau;

  // ---------- Bấm và kéo ----------
  // keo = mã ô kéo được (thả lên đích), hoặc "lua" = kéo chính số mình chọn ra chỗ khác
  function keoDuoc(h, k) { return h.keo === "lua" ? h.lua.indexOf(k) >= 0 : !!h.keo && k.replace(/^c/, "") === h.keo; }
  function oDuoi(e, tru) {                                // đích gần chỗ thả nhất trong các ô được chọn
    var gan = null, d = 1e9;
    buoc[vt].hoi.lua.forEach(function (k) {
      if (k === tru) return;
      var t = document.querySelector('#san [data-k="' + k + '"]'); if (!t) return;
      var r = t.getBoundingClientRect(), x = Math.max(r.left - e.clientX, 0, e.clientX - r.right), y = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), c = Math.hypot(x, y);
      if (c < d) { d = c; gan = k; }
    });
    return d < 26 ? gan : null;
  }
  var vuaKeo = false;
  $("san").addEventListener("pointerdown", function (e) {
    var t = e.target.closest(".st-o"), h = buoc[vt] && buoc[vt].hoi;
    if (!t || !h || e.button || !keoDuoc(h, t.dataset.k)) return;
    var x0 = e.clientX, y0 = e.clientY, di = false, luc = vt;
    function chay(ev) {
      if (vt !== luc) { xong(ev); return; }
      if (!di && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      di = true; t.classList.add("dang-keo");
      t.style.translate = (ev.clientX - x0) + "px " + (ev.clientY - y0) + "px";
      var dich = h.keo === "lua" ? null : oDuoi(ev, t.dataset.k);
      document.querySelectorAll("#san .dich").forEach(function (o) { o.classList.remove("dich"); });
      if (dich) document.querySelector('#san [data-k="' + dich + '"]').classList.add("dich");
    }
    function xong(ev) {
      window.removeEventListener("pointermove", chay); window.removeEventListener("pointerup", xong); window.removeEventListener("pointercancel", xong);
      document.querySelectorAll("#san .dich").forEach(function (o) { o.classList.remove("dich"); });
      t.classList.remove("dang-keo"); t.style.translate = "";
      if (!di || vt !== luc || ev.type !== "pointerup") return;
      vuaKeo = true; setTimeout(function () { vuaKeo = false; }, 0);
      if (h.keo === "lua") { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 24) tra(t.dataset.k); return; }
      var dich = oDuoi(ev, t.dataset.k); if (dich) tra(dich);
    }
    window.addEventListener("pointermove", chay); window.addEventListener("pointerup", xong); window.addEventListener("pointercancel", xong);
  });
  document.querySelector(".st-lam").addEventListener("click", function (e) {
    var t = e.target.closest("[data-k]"), h = buoc[vt] && buoc[vt].hoi;
    if (!t || !h || vuaKeo) return;
    var k = t.dataset.k;
    if (h.lua.indexOf(k) >= 0 || (h.nut || []).some(function (n) { return n[0] === k; })) tra(k);
  });

  // ---------- Chọn bài, cách làm, dãy số ----------
  function nutChon(ds, dang) { return ds.map(function (d) { return '<button type="button" data-id="' + d[0] + '" aria-pressed="' + (d[0] === dang) + '" class="' + (d[0] === dang ? "dang-chon" : "") + '">' + d[1] + "</button>"; }).join(""); }
  function chonBai(id, c, chu, mau) {
    bai = CT.hasOwnProperty(id) ? id : "insertion-sort";
    var B = CT[bai], ten = Object.keys(B.cach);
    cach = ten.indexOf(c) >= 0 ? c : ten[0];
    document.title = "AlgoRW - " + B.ten + " step by step";
    $("chon-bai").innerHTML = [["Sắp xếp", false], ["Đồ thị", true]].map(function (n) {
      return '<div><span>' + n[0] + "</span>" + nutChon(Object.keys(CT).filter(function (k) { return !!CT[k].doThi === n[1]; }).map(function (k) { return [k, CT[k].ten]; }), bai) + "</div>";
    }).join("");
    $("chon-cach").innerHTML = nutChon(ten.map(function (k) { return [k, B.cach[k].ten]; }), cach);
    $("nhom-cach").hidden = ten.length < 2;
    $("y-tuong").textContent = B.y;
    $("nhom-day").hidden = $("nut-day").hidden = !!B.doThi; $("nhom-mau").hidden = !B.doThi;
    $("khu-sap-xep").hidden = !!B.doThi; $("khu-do-thi").hidden = !B.doThi;
    if (B.doThi) {
      $("chon-mau").innerHTML = B.mau.map(function (m, i) { return '<option value="' + i + '">' + m.ten + "</option>"; }).join("") + (tuy ? '<option value="tuy">Đồ thị của bạn</option>' : "");
      $("chon-mau").value = mau === "tuy" && tuy || B.mau[mau] ? mau : "0";
      batDau(); return;
    }
    $("nhan-day").textContent = "Dãy số (1 đến " + (B.max || 99) + ", tối đa " + (B.soLuong || TOI_DA) + " số)";
    $("day").value = chu || B.viDu.join(" ");
    batDau();
    if (!$("loi").textContent) return;
    var loi = $("loi").textContent;                        // dãy mang từ trang khác sang không dùng được: chạy ví dụ, vẫn báo lý do
    $("day").value = B.viDu.join(" "); batDau(); $("loi").textContent = loi + " Đang dùng dãy mẫu.";
  }
  $("chon-bai").onclick = function (e) { var n = e.target.closest("[data-id]"); if (n) chonBai(n.dataset.id); };
  $("chon-cach").onclick = function (e) { var n = e.target.closest("[data-id]"); if (n) chonBai(bai, n.dataset.id, $("day").value); };
  $("chon-mau").onchange = batDau;
  $("nut-lam").onclick = batDau;
  $("day").onkeydown = function (e) { if (e.key === "Enter") batDau(); };
  $("nut-mau").onclick = function () { $("day").value = CT[bai].viDu.join(" "); batDau(); };
  $("nut-ngau-nhien").onclick = function () {
    var n = 6 + Math.floor(Math.random() * 3), max = CT[bai].max || 60, r = [];
    while (r.length < n) r.push(1 + Math.floor(Math.random() * max));
    $("day").value = r.join(" "); batDau();
  };
  $("nut-code").onclick = $("dt-code").onclick = function () { this.href = "hoc.html?thuat-toan=" + bai + duoiDiaChi(); };

  var ts = new URLSearchParams(location.search);
  if (ts.get("mau") === "tuy") { tuy = docTuy(ts); if (tuy.loi) { var loiTuy = tuy.loi; tuy = null; } }
  chonBai(ts.get("thuat-toan"), ts.get("cach"), ts.get("day"), ts.get("mau"));
  if (loiTuy) $("loi").textContent = loiTuy + " Đang dùng đồ thị mẫu.";
})();
