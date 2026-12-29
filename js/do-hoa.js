// =====================================================================
// ĐỒ HỌA DÙNG CHUNG: vẽ ĐỒ THỊ và CÂY bằng SVG, có chuyển động mượt
//
// Các thuật toán đồ thị / cây (DFS, BFS, Prim, AVL...) đều cần vẽ các nút nối bằng cạnh.
// Thay vì mỗi file tự vẽ, file này lo phần vẽ; thuật toán chỉ cần nói
// "nút nào ở đâu, màu gì, cạnh nào màu gì".
//
// Điểm khác với cách vẽ cột của sắp xếp: hình KHÔNG bị xóa rồi vẽ lại mỗi bước.
// Các nút được giữ nguyên và chỉ đổi vị trí / màu, nên khi AVL xoay cây,
// ta thấy các nút TRƯỢT sang chỗ mới thay vì nhảy cái vèo.
//
// Mỗi nút:  { id, x, y, nhan, lop, phu, huyHieu }
//     id       : tên duy nhất của nút (chuỗi)
//     x, y     : vị trí trong khung vẽ (đơn vị điểm ảnh của khung rong x cao)
//     nhan     : chữ ghi trong nút
//     lop      : tên lớp màu (xem css/do-hoa.css): cho, dang, xong, lech, do, den...
//     phu      : chữ nhỏ màu đỏ dưới nút (ví dụ khoảng cách "7" của Dijkstra)
//     huyHieu  : nhãn nhỏ góc trên bên phải (ví dụ hệ số cân bằng "+2")
// Mỗi cạnh: { id, tu, den, nhan, lop, coHuong, cong }
//     cong     : độ lệch ngang (điểm ảnh) để hai mũi tên ngược chiều không chồng nhau
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };

  var NS = "http://www.w3.org/2000/svg";
  var THOI_GIAN = 520;   // mỗi lần chuyển bước, các nút trượt trong 0,52 giây

  function taoThe(ten, thuocTinh, cha) {
    var e = document.createElementNS(NS, ten);
    for (var k in thuocTinh) e.setAttribute(k, thuocTinh[k]);
    if (cha) cha.appendChild(e);
    return e;
  }

  // ---------------------------------------------------------------
  // Lấy "bảng vẽ" gắn với sân khấu. Chưa có (hoặc khung đã bị thay) thì tạo mới.
  // ---------------------------------------------------------------
  function layBang(sanKhau, rong, cao) {
    var b = sanKhau._dohoa;
    if (b && b.goc.parentNode === sanKhau && b.rong === rong && b.cao === cao) return b;

    sanKhau.innerHTML = '<div class="dh"><svg viewBox="0 0 ' + rong + " " + cao +
                        '" role="img" aria-label="Hình minh họa"></svg><div class="dh-phu"></div></div>';
    b = {
      goc: sanKhau.firstChild,
      svg: sanKhau.querySelector("svg"),
      phu: sanKhau.querySelector(".dh-phu"),
      rong: rong, cao: cao,
      lopCanh: null, lopNut: null,
      nut: {}, canh: {},
      khung: 0
    };
    b.lopCanh = taoThe("g", {}, b.svg);   // cạnh vẽ trước để nằm dưới nút
    b.lopNut = taoThe("g", {}, b.svg);
    sanKhau._dohoa = b;
    return b;
  }

  // Tạo các thẻ SVG của một nút
  function taoNut(b) {
    var g = taoThe("g", { "class": "dh-nut" }, b.lopNut);
    var p = { g: g, x: 0, y: 0, dau: null };
    p.hinhTron = taoThe("circle", { r: b.r }, g);
    p.ten = taoThe("text", { "class": "dh-ten" }, g);
    p.phu = taoThe("text", { "class": "dh-phu-nut", y: b.r + 16 }, g);
    p.hh = taoThe("g", { "class": "dh-hh" }, g);
    p.hhNen = taoThe("rect", { height: 16, y: -8 }, p.hh);
    p.hhChu = taoThe("text", {}, p.hh);
    return p;
  }

  // Tạo các thẻ SVG của một cạnh
  function taoCanh(b) {
    var g = taoThe("g", { "class": "dh-canh" }, b.lopCanh);
    var c = { g: g };
    c.duong = taoThe("line", {}, g);
    c.mui = taoThe("polygon", {}, g);
    c.nhanG = taoThe("g", { "class": "dh-nhan" }, g);
    c.nhanNen = taoThe("rect", { height: 18, y: -9 }, c.nhanG);
    c.nhanChu = taoThe("text", {}, c.nhanG);
    return c;
  }

  // ---------------------------------------------------------------
  // Đặt vị trí cho mọi nút (theo bước tween a từ 0 đến 1) rồi vẽ lại các cạnh nối
  // ---------------------------------------------------------------
  function datViTri(b, a) {
    for (var id in b.nut) {
      var p = b.nut[id];
      p.x = p.x0 + (p.x1 - p.x0) * a;
      p.y = p.y0 + (p.y1 - p.y0) * a;
      p.g.setAttribute("transform", "translate(" + p.x.toFixed(1) + "," + p.y.toFixed(1) + ")");
    }
    for (var ic in b.canh) {
      var c = b.canh[ic];
      var A = b.nut[c.tu], B = b.nut[c.den];
      if (!A || !B) continue;
      var dx = B.x - A.x, dy = B.y - A.y;
      var dd = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / dd, uy = dy / dd;            // vector đơn vị theo cạnh
      var nx = -uy * c.cong, ny = ux * c.cong;   // lệch vuông góc (cho cạnh 2 chiều)
      // cạnh lệch khỏi tâm thì chạm vòng tròn sớm hơn, trừ bớt để mũi tên vẫn sát đỉnh
      var sat = b.thoang ? Math.sqrt(b.r * b.r - c.cong * c.cong) : b.r;
      var dau = sat + 1, cuoi = sat + (c.coHuong ? 5 : 1);
      var x1 = A.x + ux * dau + nx, y1 = A.y + uy * dau + ny;
      var x2 = B.x - ux * cuoi + nx, y2 = B.y - uy * cuoi + ny;
      c.duong.setAttribute("x1", x1.toFixed(1)); c.duong.setAttribute("y1", y1.toFixed(1));
      if (c.coHuong) {
        // mũi tên: đầu nhọn ở (x2, y2), đáy lùi về sau 11 điểm
        var bx = x2 - ux * 11, by = y2 - uy * 11;
        c.duong.setAttribute("x2", bx.toFixed(1)); c.duong.setAttribute("y2", by.toFixed(1));
        c.mui.setAttribute("points", x2.toFixed(1) + "," + y2.toFixed(1) + " " +
          (bx - uy * 6).toFixed(1) + "," + (by + ux * 6).toFixed(1) + " " +
          (bx + uy * 6).toFixed(1) + "," + (by - ux * 6).toFixed(1));
      } else {
        c.duong.setAttribute("x2", x2.toFixed(1)); c.duong.setAttribute("y2", y2.toFixed(1));
      }
      c.nhanG.setAttribute("transform", "translate(" + (x1 + (x2 - x1) * c.choNhan + (c.coHuong ? nx * 0.6 : 0)).toFixed(1) + "," +
        (y1 + (y2 - y1) * c.choNhan + (c.coHuong ? ny * 0.6 : 0)).toFixed(1) + ")");
    }
  }

  // ---------------------------------------------------------------
  // Hàm chính: vẽ một bước
  // ---------------------------------------------------------------
  function ve(sanKhau, nut, canh, tuyChon) {
    tuyChon = tuyChon || {};
    var rong = tuyChon.rong || 720;
    var cao = tuyChon.cao || 360;
    var b = layBang(sanKhau, rong, cao);
    b.r = tuyChon.r || 22;
    b.thoang = !!tuyChon.thoang;
    b.goc.classList.toggle("thoang", b.thoang);

    // 1. Nút: tạo mới nếu chưa có, ghi vị trí đích, đổi chữ và lớp màu
    var con = {};
    for (var i = 0; i < nut.length; i++) {
      var n = nut[i];
      con[n.id] = true;
      var p = b.nut[n.id];
      if (!p) {
        p = taoNut(b);
        p.hinhTron.setAttribute("r", b.r);
        p.x = n.x; p.y = n.y;                 // nút mới xuất hiện ngay tại chỗ của nó
        p.g.classList.add("moi-tao");
        b.nut[n.id] = p;
      }
      p.x0 = p.x; p.y0 = p.y; p.x1 = n.x; p.y1 = n.y;
      p.ten.textContent = n.nhan === undefined ? n.id : n.nhan;
      p.phu.textContent = n.phu === undefined ? "" : n.phu;
      p.g.setAttribute("class", "dh-nut " + (n.lop || "") + (p.g.classList.contains("moi-tao") ? " moi-tao" : ""));
      if (n.huyHieu !== undefined && n.huyHieu !== "") {
        var chu = String(n.huyHieu);
        var rongHh = chu.length * 7.5 + 12;
        p.hh.setAttribute("transform", "translate(" + (b.r * 0.55) + "," + (-b.r * 0.95) + ")");
        p.hhNen.setAttribute("width", rongHh);
        p.hhNen.setAttribute("x", 0);
        p.hhChu.setAttribute("x", rongHh / 2);
        p.hhChu.textContent = chu;
        p.hh.style.display = "";
      } else {
        p.hh.style.display = "none";
      }
    }
    for (var id in b.nut) {
      if (!con[id]) { b.lopNut.removeChild(b.nut[id].g); delete b.nut[id]; }
    }

    // 2. Cạnh
    var conC = {};
    for (var j = 0; j < canh.length; j++) {
      var e = canh[j];
      conC[e.id] = true;
      var c = b.canh[e.id];
      if (!c) { c = taoCanh(b); b.canh[e.id] = c; }
      c.tu = e.tu; c.den = e.den; c.coHuong = !!e.coHuong; c.cong = e.cong || 0; c.choNhan = e.choNhan || .5;
      c.g.setAttribute("class", "dh-canh " + (e.lop || ""));
      c.mui.style.display = c.coHuong ? "" : "none";
      if (e.nhan !== undefined && e.nhan !== "") {
        var ch = String(e.nhan);
        var rongNhan = b.thoang ? ch.length * 9 + 14 : Math.max(22, ch.length * 8 + 12);
        c.nhanChu.textContent = ch;
        c.nhanNen.setAttribute("width", rongNhan);
        c.nhanNen.setAttribute("x", -rongNhan / 2);
        c.nhanG.style.display = "";
      } else {
        c.nhanG.style.display = "none";
      }
    }
    for (var ie in b.canh) {
      if (!conC[ie]) { b.lopCanh.removeChild(b.canh[ie].g); delete b.canh[ie]; }
    }

    // 3. Khung phụ (stack, queue, bảng...)
    b.phu.innerHTML = tuyChon.phu || "";

    // 4. Cho các nút trượt từ chỗ cũ sang chỗ mới
    var giamChuyenDong = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cancelAnimationFrame(b.khung);
    var batDau = performance.now();
    function buoc(t) {
      var a = giamChuyenDong ? 1 : Math.min(1, (t - batDau) / THOI_GIAN);
      var e2 = a < 0.5 ? 2 * a * a : 1 - Math.pow(-2 * a + 2, 2) / 2;   // chậm lúc đầu và cuối cho mượt
      datViTri(b, e2);
      if (a < 1) b.khung = requestAnimationFrame(buoc);
    }
    datViTri(b, 0);
    b.khung = requestAnimationFrame(buoc);
  }

  // ---------------------------------------------------------------
  // Tiện ích bố cục cho CÂY nhị phân: nút có { k, l, r } (k = giá trị, l/r = con trái/phải)
  //   x theo thứ tự trung tự (nút nằm giữa cây con trái và phải), y theo độ sâu
  // Trả về { vt: { "25": {x, y}, ... }, canh: [ [cha, con], ... ], soNut, sau }
  // ---------------------------------------------------------------
  function bocCucCay(goc, rong, cao) {
    var vt = {}, canh = [], dem = 0, sau = 0;
    function duyet(n, d) {
      if (!n) return;
      duyet(n.l, d + 1);
      vt[n.k] = { x: dem, y: d };
      dem++;
      if (d > sau) sau = d;
      duyet(n.r, d + 1);
      if (n.l) canh.push([n.k, n.l.k]);
      if (n.r) canh.push([n.k, n.r.k]);
    }
    duyet(goc, 0);
    var buocX = dem > 1 ? Math.min(70, (rong - 100) / (dem - 1)) : 0;
    var buocY = sau > 0 ? Math.min(82, (cao - 90) / sau) : 0;
    var le = (rong - buocX * (dem - 1)) / 2;
    for (var k in vt) {
      vt[k] = { x: le + vt[k].x * buocX, y: 48 + vt[k].y * buocY };
    }
    return { vt: vt, canh: canh, soNut: dem, sau: sau };
  }

  // Sao chép cây (để mỗi bước lưu một "ảnh chụp" riêng, không bị bước sau sửa lên)
  function saoCay(n) {
    if (!n) return null;
    var m = {};
    for (var k in n) {
      if (k !== "l" && k !== "r" && k !== "cha") m[k] = n[k];
    }
    m.l = saoCay(n.l);
    m.r = saoCay(n.r);
    return m;
  }

  // ---------------------------------------------------------------
  // Tiện ích vẽ ĐỒ THỊ từ một đồ thị mẫu (xem js/do-thi-mau.js)
  //   g  : { dinh: { tên: [x, y] }, canh: [[a, b, trọng số], ...], coHuong }
  //   tt : trạng thái để tô màu
  //        tt.dinh[v]  = lớp màu của đỉnh      tt.phu[v] = chữ nhỏ dưới đỉnh
  //        tt.canh[khoá] = lớp màu của cạnh    tt.hh[v]  = huy hiệu
  //        tt.nhanCanh[khoá] = ghi đè chữ trên cạnh (Floyd, luồng...)
  // ---------------------------------------------------------------
  function khoaCanh(g, a, b) {
    a = String(a); b = String(b);
    if (g.coHuong) return a + ">" + b;
    var x = Number(a), y = Number(b);
    var nho = (!isNaN(x) && !isNaN(y)) ? x <= y : a <= b;
    return nho ? a + "-" + b : b + "-" + a;
  }

  function veDoThi(sanKhau, g, tt, phu, tuyChon) {
    tuyChon = tuyChon || {};
    var rong = tuyChon.rong || 720, cao = tuyChon.cao || 380, le = tuyChon.thoang ? 42 : 64;

    // Quy đổi toạ độ đơn vị của đồ thị mẫu sang điểm ảnh, giữ đúng tỉ lệ và căn giữa
    var maxX = 0, maxY = 0;
    for (var v in g.dinh) {
      if (g.dinh[v][0] > maxX) maxX = g.dinh[v][0];
      if (g.dinh[v][1] > maxY) maxY = g.dinh[v][1];
    }
    var tiLe = Math.min((rong - 2 * le) / (maxX || 1), (cao - 2 * le) / (maxY || 1));
    var tiLeX = tiLe, tiLeY = tiLe;
    if (tuyChon.thoang) {   // kéo giãn cho đầy khung, các đỉnh cách xa nhau nhất có thể
      tiLeX = (rong - 2 * le) / (maxX || 1);
      tiLeY = (cao - 2 * le) / (maxY || 1);
    }
    var lechX = (rong - maxX * tiLeX) / 2, lechY = (cao - maxY * tiLeY) / 2;

    var nut = [];
    for (var ten in g.dinh) {
      nut.push({
        id: ten, x: lechX + g.dinh[ten][0] * tiLeX, y: lechY + g.dinh[ten][1] * tiLeY,
        lop: (tt.dinh && tt.dinh[ten]) || "", phu: tt.phu ? tt.phu[ten] : undefined,
        huyHieu: tt.hh ? tt.hh[ten] : undefined
      });
    }

    var canh = [];
    for (var i = 0; i < g.canh.length; i++) {
      var c = g.canh[i], a = String(c[0]), b = String(c[1]);
      var kh = khoaCanh(g, a, b), cong = 0;
      if (g.coHuong) {   // có cạnh ngược lại thì tách ra hai bên
        for (var j = 0; j < g.canh.length; j++) {
          if (String(g.canh[j][0]) === b && String(g.canh[j][1]) === a) cong = tuyChon.thoang ? 13 : 7;
        }
      }
      var nhan = c.length > 2 ? c[2] : undefined;
      if (tt.nhanCanh && tt.nhanCanh[kh] !== undefined) nhan = tt.nhanCanh[kh];
      canh.push({ id: kh, tu: a, den: b, nhan: nhan, lop: (tt.canh && tt.canh[kh]) || "", coHuong: !!g.coHuong, cong: cong,
                  choNhan: cong && tuyChon.soLe ? tuyChon.soLe : c[3] });   // hai số của cặp cạnh ngược nhau đặt so le
    }
    ve(sanKhau, nut, canh, { rong: rong, cao: cao, phu: phu, r: tuyChon.r, thoang: tuyChon.thoang });
  }

  // Mạng luồng có cạnh hai chiều nên cần chỗ rộng: hình to, đỉnh cách xa, hai mũi tên ngược nhau tách hẳn ra.
  // Điện thoại dùng khung cao, hẹp để chữ không bị nhỏ.
  function veMangLuong(sanKhau, g, tt, phu, rong, cao) {
    var dienThoai = window.innerWidth <= 560;
    veDoThi(sanKhau, g, tt, phu, { rong: dienThoai ? 390 : rong, cao: dienThoai ? 440 : cao, r: dienThoai ? 21 : 25, thoang: true, soLe: dienThoai ? .42 : .38 });
  }

  // ---------------------------------------------------------------
  // Các mẩu HTML nhỏ dùng cho khung phụ
  // ---------------------------------------------------------------
  function hangO(ds, lopDau) {   // một hàng các ô, ô đầu có thể tô màu riêng
    if (!ds.length) return '<span class="dh-rong">rỗng</span>';
    var s = "";
    for (var i = 0; i < ds.length; i++) s += '<span class="dh-o ' + (i === 0 && lopDau ? lopDau : "") + '">' + ds[i] + "</span>";
    return s;
  }
  function nganXep(ds) {   // ngăn xếp: phần tử TRÊN CÙNG nằm ở trên
    if (!ds.length) return '<span class="dh-rong">rỗng</span>';
    var s = '<div class="dh-ngan-xep">';
    for (var i = 0; i < ds.length; i++) s += '<span class="dh-o ' + (i === 0 ? "dau" : "") + '">' + ds[i] + "</span>";
    return s + "</div>";
  }
  function hangDoi(ds) {
    if (!ds.length) return '<span class="dh-rong">rỗng</span>';
    return '<div class="dh-hang-doi">' + hangO(ds, "dau") + "</div>";
  }
  function khoi(tieuDe, noiDung) {
    return '<div><div class="dh-tieu">' + tieuDe + "</div>" + noiDung + "</div>";
  }

  window.AlgoViet.DoHoa = {
    ve: ve, veDoThi: veDoThi, veMangLuong: veMangLuong, khoaCanh: khoaCanh,
    bocCucCay: bocCucCay, saoCay: saoCay,
    hangO: hangO, nganXep: nganXep, hangDoi: hangDoi, khoi: khoi
  };
})();
