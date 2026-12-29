// =====================================================================
// APP.JS: NỐI GIAO DIỆN VỚI THUẬT TOÁN VÀ TRÌNH PHÁT
//
// Việc của file này:
//   1. Xem địa chỉ trang (hoc.html?thuat-toan=insertion-sort) để biết đang học thuật toán nào
//   2. Điền tên, lý thuyết, thanh bên... của thuật toán đó lên trang
//   3. Gắn hành động cho các nút (Chạy, Ví dụ mẫu, Phát, Lùi, Tiến, các tab...)
// =====================================================================
(function () {   // (hàm bọc ngoài chạy ngay: để tên biến trong file không đụng file khác)

  function $(id) {
    return document.getElementById(id);   // viết tắt: lấy một thẻ HTML theo id
  }

  var AV = window.AlgoViet;                 // đối tượng chung chứa mọi thứ của AlgoViet
  var TP = AV.TrinhPhat;                    // trình phát từng bước

  // 1. Đọc tham số "thuat-toan" trong địa chỉ ("tt" là tên cũ, giữ để link đã gửi vẫn mở được). Không có hoặc sai thì dùng "tim-min".
  var thamSo = new URLSearchParams(location.search);
  var id = thamSo.get("thuat-toan") || thamSo.get("tt") || "tim-min";
  var TT = AV.thuatToan[id] || AV.thuatToan["tim-min"];   // TT = thuật toán đang học

  // 2. Điền thông tin của thuật toán lên trang
  document.title = "AlgoRW - " + TT.ten;
  $("ten-thuat-toan").textContent = TT.ten;
  $("do-phuc-tap").textContent = TT.doPhucTap;
  $("ly-thuyet").innerHTML = TT.lyThuyet + AV.maGia.html(id);   // bài sắp xếp có thêm mã giả ở cuối (js/ma-gia.js)
  if (TT.nhanDem && TT.nhanDem.gan) {
    $("dem-gan").nextElementSibling.textContent = TT.nhanDem.gan;   // đổi nhãn bộ đếm thứ 2
  }
  if (TT.nhanDem && TT.nhanDem.soSanh) {
    $("dem-so-sanh").nextElementSibling.textContent = TT.nhanDem.soSanh;   // đổi nhãn bộ đếm thứ 1
  }
  AV.veThanhBen($("thanh-ben"), AV.thuatToan[id] ? id : "tim-min");

  // Danh sách tên các cách làm của thuật toán (for...in: duyệt qua từng tên trong đối tượng)
  var tenCach = [];
  for (var ten in TT.cachLam) {
    tenCach.push(ten);
  }
  var htmlCach = "";
  for (var i = 0; i < tenCach.length; i++) {
    htmlCach += '<button data-cach="' + tenCach[i] + '" class="' + (i === 0 ? "dang-chon" : "") +
                '" aria-pressed="' + (i === 0) + '">' + TT.cachLam[tenCach[i]].ten + "</button>";
  }
  $("chon-cach").innerHTML = htmlCach;
  $("chon-cach").closest(".nhom").hidden = tenCach.length < 2;   // chỉ 1 cách thì ẩn ô chọn
  var cachDangChon = tenCach[0];

  // ---------------------------------------------------------------
  // Đọc và kiểm tra dãy số người dùng nhập.
  // Trả về { so: [...] } nếu hợp lệ, hoặc { loi: "..." } nếu sai.
  // ---------------------------------------------------------------
  // Mỗi thuật toán có thể tự khai giới hạn nhập liệu riêng qua TT.gioiHan
  // (ví dụ Radix Sort cần số 3 chữ số). Không khai thì dùng mặc định 1-99, tối đa 16 số.
  var GH = TT.gioiHan || {};
  var soMin = GH.min || 1;
  var soMax = GH.max || 99;
  var soLuongMax = GH.soLuongMax || 16;
  var soLuongMin = GH.soLuongMin || 2;
  var nhanDuLieu = document.querySelector('label[for="du-lieu"]');
  if (nhanDuLieu) {
    nhanDuLieu.textContent = TT.ghiChuNhap ||
      ("Dãy số (" + soMin + " đến " + soMax + ", tối đa " + soLuongMax + " số)");
  }

  // ---------------------------------------------------------------
  // Dữ liệu vào KHÔNG phải dãy số (đồ thị, ma trận...): thuật toán khai "dauVao":
  //   { nhan: "Đồ thị mẫu", mau: [ { ten: "Slide trang 9", du: <dữ liệu đưa cho tao()> }, ... ] }
  // Khi đó ô nhập số được thay bằng một ô chọn mẫu. Mỗi cách làm cũng có thể khai
  // dauVao riêng (Tham lam: đổi tiền / chọn hoạt động / ba lô cần dữ liệu khác nhau).
  // ---------------------------------------------------------------
  function layDauVao() {
    return TT.cachLam[cachDangChon].dauVao || TT.dauVao || null;
  }

  // Ô nhập thứ hai, chỉ hiện khi cách làm khai "nhapThem" (Xóa node: các node cần xóa).
  // Cách làm cũng có thể khai viDu riêng.
  function layViDu() { return TT.cachLam[cachDangChon].viDu || TT.viDu; }
  function dienThem(so) {
    var them = TT.cachLam[cachDangChon].nhapThem;
    if (!them) return;
    if (so) {                              // dãy khác ví dụ: chọn ngẫu nhiên vài số có trong dãy
      var con = so.filter(function (v, i) { return so.indexOf(v) === i; }), ra = [];
      while (con.length && ra.length < 3) ra.push(con.splice(Math.floor(Math.random() * con.length), 1)[0]);
      $("du-lieu-them").value = ra.join(" ");
    } else $("du-lieu-them").value = them.viDu.join(" ");
  }

  function capNhatDauVao() {
    var dv = layDauVao(), them = TT.cachLam[cachDangChon].nhapThem;
    $("nhom-them").hidden = !them;
    if (them) $("nhan-them").textContent = them.nhan;
    $("du-lieu").closest(".nhom").hidden = !!dv;
    $("nut-ngau-nhien").hidden = !!dv;
    $("nhom-mau").hidden = !dv;
    if (!dv) return;
    $("nhan-mau").textContent = dv.nhan || "Dữ liệu mẫu";
    var html = "";
    for (var k = 0; k < dv.mau.length; k++) {
      html += '<option value="' + k + '">' + dv.mau[k].ten + "</option>";
    }
    if (dv.tuNhap) html += '<option value="tuy">Đồ thị của bạn (tự nhập)...</option>';
    $("chon-mau").innerHTML = html;
    capNhatTuNhap();
  }

  // ---------------------------------------------------------------
  // Đồ thị tự nhập (chỉ các trang đồ thị khai dauVao.tuNhap). Nội dung được nhớ trong
  // localStorage để dùng chung cho mọi trang đồ thị.
  //   dauVao.tuNhap = { truong: [ ["bd", "Bắt đầu"], ... ], coHuong: false }
  // ---------------------------------------------------------------
  var KHOA_NHO = "algoviet-do-thi-tu-nhap";

  function docNho() {
    try { return JSON.parse(localStorage.getItem(KHOA_NHO)) || {}; } catch (e) { return {}; }
  }
  function ghiNho() {
    var o = docNho();
    o.canh = $("nhap-canh").value;
    try { localStorage.setItem(KHOA_NHO, JSON.stringify(o)); } catch (e) { /* bỏ qua */ }
  }

  function capNhatTuNhap() {
    var dv = layDauVao();
    var bat = !!(dv && dv.tuNhap) && $("chon-mau").value === "tuy";
    $("khung-tu-nhap").hidden = !bat;
    if (!bat) return;
    if ($("nhap-canh").value === "") $("nhap-canh").value = docNho().canh || "A B 4\nA C 2\nB C 1\nB D 5\nC D 8\nC E 10\nD E 2";
    $("co-huong").checked = !!dv.tuNhap.coHuong;
    var h = "";
    for (var k = 0; k < dv.tuNhap.truong.length; k++) {
      var t = dv.tuNhap.truong[k];
      h += '<label class="tu-nhap-truong">' + t[1] + ' <input class="o-nhap" id="tn-' + t[0] + '" type="text" size="5" autocomplete="off"></label>';
    }
    $("truong-tu-nhap").innerHTML = h;
  }

  function docTuNhap(dv) {
    var chu = $("nhap-canh").value, kq = AV.doThi.tuNhap(chu, $("co-huong").checked);
    if (kq.loi) return { loi: kq.loi };
    ghiNho();
    var du = { g: "TUY" }, truong = dv.tuNhap.truong;
    for (var k = 0; k < truong.length; k++) {
      var ma = truong[k][0], giaTri = $("tn-" + ma).value.trim();
      if (giaTri === "") {
        // để trống: đỉnh đầu tiên cho điểm bắt đầu/nguồn, đỉnh cuối cho đích t; "dich" của Dijkstra để trống = mọi đỉnh
        if (ma === "dich") continue;
        giaTri = (ma === "t") ? kq.dinh[kq.dinh.length - 1] : kq.dinh[0];
      }
      if (kq.dinh.indexOf(giaTri) < 0) return { loi: 'Đỉnh "' + giaTri + '" không có trong đồ thị. Các đỉnh: ' + kq.dinh.join(", ") + "." };
      du[ma] = giaTri;
    }
    return { so: du };
  }

  function docDuLieu() {
    var dv = layDauVao();
    if (dv && $("chon-mau").value === "tuy") return docTuNhap(dv);
    if (dv) return { so: dv.mau[Number($("chon-mau").value)].du };
    var kq = docDaySo($("du-lieu").value, layViDu()), them = TT.cachLam[cachDangChon].nhapThem;
    if (kq.loi || !them) return kq;
    var kq2 = docDaySo($("du-lieu-them").value, them.viDu);
    if (kq2.loi) return { loi: them.nhan + ": " + kq2.loi };
    return { so: kq.so, them: kq2.so };
  }

  function docDaySo(chu, viDu) {
    chu = chu.trim();
    if (!chu) return { loi: "Hãy nhập dãy số, ví dụ: " + viDu.join(" ") };

    var phan = chu.split(/[\s,;]+/);       // tách theo dấu cách, dấu phẩy, dấu chấm phẩy
    var so = [];
    for (var k = 0; k < phan.length; k++) {
      var p = phan[k];
      if (p === "") continue;              // bỏ qua phần rỗng
      if (!/^\d+$/.test(p)) {
        return { loi: '"' + p + '" không phải số nguyên dương. Chỉ nhập các số từ ' + soMin + ' đến ' + soMax + ', cách nhau bằng dấu cách hoặc dấu phẩy.' };
      }
      var v = Number(p);
      if (v < soMin || v > soMax) return { loi: "Số " + v + " nằm ngoài khoảng " + soMin + " đến " + soMax + "." };
      so.push(v);
    }
    if (soLuongMin === soLuongMax && so.length !== soLuongMax) {
      return { loi: "Cần nhập đúng " + soLuongMax + " số, bạn đã nhập " + so.length + " số." };
    }
    if (so.length < soLuongMin) return { loi: "Cần ít nhất " + soLuongMin + " số." };
    if (so.length > soLuongMax) return { loi: "Bạn nhập " + so.length + " số, tối đa " + soLuongMax + " số để hình còn dễ nhìn." };
    return { so: so };
  }

  // ---------------------------------------------------------------
  // Bấm "Chạy": đọc dữ liệu, chạy thuật toán (tao), nạp danh sách bước vào trình phát
  // ---------------------------------------------------------------
  function chay() {
    var kq = docDuLieu();
    $("loi").textContent = kq.loi || "";
    if (kq.loi) return;

    var cach = TT.cachLam[cachDangChon];
    TP.nap(cach, cach.tao(kq.so, kq.them));

    // Chú thích màu phía trên khung minh họa
    var htmlChuThich = "";
    var ds = TT.chuThich[cachDangChon];
    for (var k = 0; k < ds.length; k++) {
      htmlChuThich += '<span><i style="background:var(' + ds[k][0] + ')"></i>' + ds[k][1] + "</span>";
    }
    $("chu-thich").innerHTML = htmlChuThich;
  }

  // ---------------------------------------------------------------
  // Chọn cách làm. Trong hàm này, "this" chính là nút vừa được bấm.
  // ---------------------------------------------------------------
  function chonCach() {
    var cacNut = document.querySelectorAll("#chon-cach button");
    for (var k = 0; k < cacNut.length; k++) {
      var laNutNay = (cacNut[k] === this);
      cacNut[k].classList.toggle("dang-chon", laNutNay);
      cacNut[k].setAttribute("aria-pressed", laNutNay);
    }
    var viDuCu = layViDu().join(" ");
    cachDangChon = this.dataset.cach;
    capNhatDauVao();
    if ($("du-lieu").value === viDuCu) { $("du-lieu").value = layViDu().join(" "); dienThem(); }   // chưa sửa dãy thì đổi sang ví dụ của cách mới
    else dienThem((docDaySo($("du-lieu").value, layViDu())).so);
    chay();
  }
  var nutCach = document.querySelectorAll("#chon-cach button");
  for (var c = 0; c < nutCach.length; c++) {
    nutCach[c].onclick = chonCach;
  }

  // ---------------------------------------------------------------
  // Các nút nhập dữ liệu
  // ---------------------------------------------------------------
  $("nut-chay").onclick = chay;

  $("du-lieu").addEventListener("keydown", function (e) {
    if (e.key === "Enter") chay();
  });
  $("du-lieu-them").addEventListener("keydown", function (e) {
    if (e.key === "Enter") chay();
  });

  $("nut-mau").onclick = function () {
    $("du-lieu").value = layViDu().join(" ");
    dienThem();
    $("chon-mau").value = 0;
    chay();
  };
  $("chon-mau").onchange = function () { capNhatTuNhap(); chay(); };
  $("nhap-canh").addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.ctrlKey) chay();
  });

  $("nut-ngau-nhien").onclick = function () {
    var n = 5 + Math.floor(Math.random() * 4);           // 5 đến 8 số
    var tranTren = Math.min(soMax, 60);                   // mặc định như cũ (1-60), trừ khi soMax nhỏ hơn
    var so = [];
    for (var k = 0; k < n; k++) {
      so.push(soMin + Math.floor(Math.random() * (tranTren - soMin + 1)));
    }
    $("du-lieu").value = so.join(" ");
    dienThem(so);
    chay();
  };

  // Nút "Tự làm step by step" của sáu bài đồ thị: mang theo đồ thị mẫu, hoặc đồ thị tự nhập
  if (["bfs", "dfs", "prim", "kruskal", "dijkstra", "luong-cuc-dai"].indexOf(id) >= 0) {
    $("nut-step").hidden = false;
    $("nut-step").onclick = function () {
      var duoi = "&mau=" + $("chon-mau").value;
      if ($("chon-mau").value === "tuy") {
        duoi += "&canh=" + encodeURIComponent($("nhap-canh").value.split("\n").map(function (d) { return d.trim(); }).filter(Boolean).join(","));
        layDauVao().tuNhap.truong.forEach(function (t) { var v = $("tn-" + t[0]).value.trim(); if (v) duoi += "&" + t[0] + "=" + encodeURIComponent(v); });
        if ($("co-huong").checked) duoi += "&huong=1";
      }
      this.href = "stepbystep/index.html?thuat-toan=" + id + duoi;
    };
  }

  // Nút "Tự làm step by step" của sáu bài sắp xếp: mang theo dãy số đang nhập
  if (["insertion-sort", "shell-sort", "heap-sort", "radix-sort", "quick-sort", "merge-sort"].indexOf(id) >= 0) {
    $("nut-step").hidden = false;
    $("nut-step").onclick = function () {
      this.href = "stepbystep/index.html?thuat-toan=" + id + "&cach=" + cachDangChon + "&day=" + encodeURIComponent($("du-lieu").value.trim()).replace(/%20/g, "+");
    };
  }

  // ---------------------------------------------------------------
  // Các nút của trình phát
  // ---------------------------------------------------------------
  $("nut-dau").onclick = function () {
    TP.dung();
    TP.toi(0);
  };
  $("nut-lui").onclick = function () {
    TP.dung();
    TP.lui();
  };
  $("nut-phat").onclick = function () {
    TP.batTat();
  };
  $("nut-tien").onclick = function () {
    TP.dung();
    TP.tien();
  };
  $("nut-cuoi").onclick = function () {
    TP.dung();
    TP.vt = TP.buoc.length - 1;
    TP.hien();
  };
  $("tien-do").oninput = function () {      // kéo thanh tiến độ
    TP.dung();
    TP.vt = Number($("tien-do").value);
    TP.hien();
  };

  // ---------------------------------------------------------------
  // Phím tắt: Space = phát/dừng, mũi tên phải/trái = tiến/lùi một bước
  // ---------------------------------------------------------------
  document.addEventListener("keydown", function (e) {
    if (e.target.matches("input, select, textarea") || $("tab-chay").hidden) return;
    if (e.key === " ") {
      e.preventDefault();
      TP.batTat();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      TP.dung();
      TP.tien();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      TP.dung();
      TP.lui();
    }
  });

  // ---------------------------------------------------------------
  // Chuyển tab: Chạy thử / Luyện tập / Ý tưởng & lý thuyết ("this" là nút tab vừa bấm)
  // ---------------------------------------------------------------
  function chonTab() {
    var cacNut = document.querySelectorAll(".tab button");
    for (var k = 0; k < cacNut.length; k++) {
      cacNut[k].classList.toggle("dang-chon", cacNut[k] === this);
    }
    var cacTab = ["chay", "luyen-tap", "ly-thuyet"];
    for (var j = 0; j < cacTab.length; j++) {
      $("tab-" + cacTab[j]).hidden = (this.dataset.tab !== cacTab[j]);
    }
    TP.dung();
  }
  var nutTab = document.querySelectorAll(".tab button");
  for (var t = 0; t < nutTab.length; t++) {
    nutTab[t].onclick = chonTab;
  }

  // Menu thuật toán trên điện thoại
  $("nut-menu").onclick = function () {
    $("thanh-ben").classList.toggle("mo");
  };

  // ---------------------------------------------------------------
  // Khi mở trang: điền ví dụ mẫu và chạy luôn
  // ---------------------------------------------------------------
  $("du-lieu").value = layViDu().join(" ");
  capNhatDauVao();
  // Link từ trang Kiểm tra: ?cach=xoa&day=40+20+60&xoa=40 mở đúng cách làm với đúng đề đó
  var nutMo = document.querySelector('#chon-cach [data-cach="' + (thamSo.get("cach") || "").replace(/\W/g, "") + '"]');
  if (nutMo) nutMo.onclick();
  if (nutMo && thamSo.get("day")) {
    $("du-lieu").value = thamSo.get("day");
    if (thamSo.get("xoa")) $("du-lieu-them").value = thamSo.get("xoa");
  }
  // Link từ trang Step by step: ?mau=1 mở đúng đồ thị mẫu, ?mau=tuy&canh=... mở lại đồ thị tự nhập
  var mauMo = thamSo.get("mau"), dvMo = layDauVao();
  if (mauMo && dvMo && (dvMo.mau[mauMo] || mauMo === "tuy" && dvMo.tuNhap && thamSo.get("canh"))) {
    $("chon-mau").value = mauMo;
    if (mauMo === "tuy") $("nhap-canh").value = thamSo.get("canh").split(",").join("\n");
    capNhatTuNhap();
    if (mauMo === "tuy") {
      dvMo.tuNhap.truong.forEach(function (t) { $("tn-" + t[0]).value = thamSo.get(t[0]) || ""; });
      $("co-huong").checked = thamSo.get("huong") === "1";
    }
  }
  chay();
  AV.luyenTap.khoiTao(TT);
})();
