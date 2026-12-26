// =====================================================================
// TRANG STEP BY STEP: chọn bài, chọn đề rồi mở bảng tự điền (bang.js)
//
// Địa chỉ: stepbystep/?thuat-toan=merge-sort&cach=natural&day=5+2+4
//          stepbystep/?thuat-toan=dijkstra&mau=1, hoặc &mau=tuy&canh=A B 4,B C 2&bd=A&dich=C cho đồ thị tự nhập
// =====================================================================
(function () {
  function $(id) { return document.getElementById(id); }
  var CT = window.AlgoViet.chayTay;
  var bai, cach, tuy = null;   // tuy: đồ thị tự nhập mang từ trang học sang { du, duoi (phần địa chỉ) }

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
    ["bd", "dich", "s", "t"].forEach(function (k) { if (kq.dinh.indexOf(ts.get(k)) >= 0) du[k] = ts.get(k); });
    if (ts.get("thuat-toan") === "luong-cuc-dai") {
      if (!du.s) du.s = kq.dinh[0]; if (!du.t) du.t = kq.dinh[kq.dinh.length - 1];
      if (du.s === du.t) return { loi: "Nguồn và đích phải là hai đỉnh khác nhau." };
    } else if (!du.bd) du.bd = kq.dinh[0];
    Object.keys(du).forEach(function (k) { if (k !== "g") duoi += "&" + k + "=" + encodeURIComponent(du[k]); });
    return { du: du, duoi: duoi + (ts.get("huong") === "1" ? "&huong=1" : "") };
  }

  // ---------- Đọc dãy số ----------
  function docDay() {
    var max = CT[bai].max, nhieu = CT[bai].soLuong, so = [];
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
    var B = CT[bai], m = $("chon-mau").value, kq = B.doThi ? { du: m === "tuy" ? tuy.du : B.mau[+m].du } : docDay();
    $("loi").textContent = kq.loi || "";
    if (kq.loi) return;
    if (B.doThi) window.AlgoViet.tuLam.mo(bai, kq.du, m === "tuy" ? "" : m);
    else window.AlgoViet.tuLam.mo(bai, { so: kq.so, cach: cach }, cach + ":" + kq.so.join("-"));
    ghiDiaChi();
  }

  // ---------- Chọn bài, cách làm, dãy số ----------
  function nutChon(ds, dang) { return ds.map(function (d) { return '<button type="button" data-id="' + d[0] + '" aria-pressed="' + (d[0] === dang) + '" class="' + (d[0] === dang ? "dang-chon" : "") + '">' + d[1] + "</button>"; }).join(""); }
  function chonBai(id, c, chu, mau) {
    bai = CT.hasOwnProperty(id) ? id : "insertion-sort";
    var B = CT[bai], ten = Object.keys(B.cach);
    cach = ten.indexOf(c) >= 0 ? c : ten[0];
    document.title = "AlgoRW - " + B.ten + " step by step";
    $("ten-bai").textContent = B.ten;
    $("thanh-ben").querySelectorAll("a").forEach(function (a) { var dang = a.dataset.id === bai; a.classList.toggle("dang-chon", dang); if (dang) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    $("chon-cach").innerHTML = nutChon(ten.map(function (k) { return [k, B.cach[k].ten]; }), cach);
    $("nhom-cach").hidden = ten.length < 2;
    $("nhom-day").hidden = $("nut-day").hidden = !!B.doThi; $("nhom-mau").hidden = !B.doThi;
    if (B.doThi) {
      $("chon-mau").innerHTML = B.mau.map(function (m, i) { return '<option value="' + i + '">' + m.ten + "</option>"; }).join("") + (tuy ? '<option value="tuy">Đồ thị của bạn</option>' : "");
      $("chon-mau").value = mau === "tuy" && tuy || B.mau[mau] ? mau : "0";
      batDau(); return;
    }
    $("nhan-day").textContent = "Dãy số (1 đến " + B.max + ", tối đa " + B.soLuong + " số)";
    $("day").value = chu || B.viDu.join(" ");
    batDau();
    if (!$("loi").textContent) return;
    var loi = $("loi").textContent;                        // dãy mang từ trang khác sang không dùng được: chạy ví dụ, vẫn báo lý do
    $("day").value = B.viDu.join(" "); batDau(); $("loi").textContent = loi + " Đang dùng dãy mẫu.";
  }
  // Thanh bên: đổi bài ngay tại chỗ, giữ Ctrl / Cmd thì mở tab mới như liên kết thường
  $("thanh-ben").onclick = function (e) {
    var n = e.target.closest("[data-id]"); if (!n || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); this.classList.remove("mo"); $("nut-menu").setAttribute("aria-expanded", "false"); chonBai(n.dataset.id); window.scrollTo(0, 0);
  };
  $("nut-menu").onclick = function () { this.setAttribute("aria-expanded", $("thanh-ben").classList.toggle("mo")); };
  $("chon-cach").onclick = function (e) { var n = e.target.closest("[data-id]"); if (n) chonBai(bai, n.dataset.id, $("day").value); };
  $("chon-mau").onchange = batDau;
  $("nut-lam").onclick = batDau;
  $("day").onkeydown = function (e) { if (e.key === "Enter") batDau(); };
  $("nut-mau").onclick = function () { $("day").value = CT[bai].viDu.join(" "); batDau(); };
  $("nut-ngau-nhien").onclick = function () {
    var n = 6 + Math.floor(Math.random() * 3), max = Math.min(CT[bai].max, CT[bai].max > 99 ? 999 : 60), r = [];
    while (r.length < n) r.push(1 + Math.floor(Math.random() * max));
    $("day").value = r.join(" "); batDau();
  };
  $("dt-code").onclick = function () { this.href = "hoc.html?thuat-toan=" + bai + duoiDiaChi(); };

  window.AlgoViet.veThanhBen($("thanh-ben"), "", { duong: "stepbystep/index.html?thuat-toan=", co: function (id) { return CT.hasOwnProperty(id); } });
  var ts = new URLSearchParams(location.search);
  if (ts.get("mau") === "tuy") { tuy = docTuy(ts); if (tuy.loi) { var loiTuy = tuy.loi; tuy = null; } }
  chonBai(ts.get("thuat-toan"), ts.get("cach"), ts.get("day"), ts.get("mau"));
  if (loiTuy) $("loi").textContent = loiTuy + " Đang dùng đồ thị mẫu.";
})();
