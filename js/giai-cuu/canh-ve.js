// =====================================================================
// GIẢI CỨU THÀNH PHỐ - PHẦN 3: VẼ CẢNH VÀ HIỆU ỨNG
// Chỉ vẽ, không tính toán và không biết luật chơi. Ba loại cảnh:
//   "ban-do"  : bản đồ thành phố (xe cấp cứu, kéo điện, bơm nước)
//   "ma-tran" : bảng phân công     "thuyen" : thuyền chở hàng
// Dùng: var c = GC.taoCanh(svg);  c.dung(...)  c.hienBuoc(...)  c.ketQua(...)  c.huy()
// =====================================================================
(function () {
  var GC = AlgoViet.giaiCuu;
  var NS = "http://www.w3.org/2000/svg";
  var MAU = ["#1565C0", "#64B5F6", "#0D3B66", "#90CAF9", "#F59E0B"];

  function the(ten, tt, chu) {
    var e = document.createElementNS(NS, ten);
    for (var k in tt) e.setAttribute(k, tt[k]);
    if (chu !== undefined) e.textContent = chu;
    return e;
  }
  GC.taoCanh = function (svg) {
    var th, de, du, lopDuong, lopNut, lopFx, henGio = [];

    // ---------- Bộ đếm thời gian cho hiệu ứng ----------
    // Gọi moiKhung(0 -> 1) liên tục trong "ms" mili giây rồi gọi xong()
    function chay(ms, moiKhung, xong) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) ms = 1;
      var bd = Date.now();
      var h = setInterval(function () {
        var t = Math.min(1, (Date.now() - bd) / ms);
        moiKhung(t);
        if (t >= 1) { clearInterval(h); if (xong) xong(); }
      }, 25);
      henGio.push(h);
    }
    function huy() { for (var i = 0; i < henGio.length; i++) clearInterval(henGio[i]); henGio = []; }

    // ---------- Dựng cảnh lúc đầu. muc = số nhiệm vụ đã xong, coDien = đã có điện chưa ----------
    function dung(tinhHuong, deBai, muc, coDien) {
      huy();
      th = tinhHuong; de = deBai; du = deBai.du;
      svg.innerHTML = "";
      svg.setAttribute("viewBox", "0 0 800 480");
      svg.setAttribute("class", "gc-canh gc-" + th.id + (coDien ? " co-dien" : ""));
      if (th.canh === "ban-do") veBanDo();
      else if (th.canh === "ma-tran") veMaTran({ M: du.M, o: {}, hang: {}, cot: {} });
      else veThuyen({ lay: [0, 0, 0, 0, 0], diem: 0, kg: 0 });
      veBao(muc);
    }

    // Mây đen và mưa: càng xong nhiều nhiệm vụ trời càng quang
    function veBao(muc) {
      var con = 5 - muc;
      if (con <= 0) return;
      var g = the("g", { "class": "gc-bao" });
      for (var i = 0; i < con * 4; i++) {
        var x = (i * 137) % 860, y = (i * 83) % 480;
        g.appendChild(the("line", { x1: x, y1: y, x2: x - 7, y2: y + 20, "class": "gc-mua", style: "animation-delay:-" + (i * 0.13 % 1).toFixed(2) + "s" }));
      }
      svg.appendChild(g);
    }

    // ================= CẢNH 1: BẢN ĐỒ =================
    function veBanDo() {
      svg.appendChild(the("rect", { width: 800, height: 480, "class": "gc-dat" }));
      // Nền riêng của từng bản đồ, để nhạt cho khỏi rối
      if (th.id === "cap-cuu") {
        svg.appendChild(the("path", { d: "M-10 285 C 60 250, 150 330, 195 490", "class": "gc-song" }));
        svg.appendChild(the("path", { d: "M400 -10 C 430 60, 560 90, 620 60 S 760 40, 810 90", "class": "gc-song" }));
      } else if (th.id === "dien") {
        svg.appendChild(the("ellipse", { cx: 400, cy: 245, rx: 370, ry: 205, "class": "gc-vung" }));
        svg.appendChild(the("ellipse", { cx: 400, cy: 245, rx: 190, ry: 105, "class": "gc-vung" }));
      } else {
        svg.appendChild(the("path", { d: "M-10 60 C 90 70, 170 130, 165 240 S 90 420, -10 425 Z", "class": "gc-ho" }));
      }
      lopDuong = svg.appendChild(the("g", {}));
      lopNut = svg.appendChild(the("g", {}));
      lopFx = svg.appendChild(the("g", { "class": "gc-fx" }));
      hienBanDo({ canh: {}, nut: {}, nhan: {} });
    }

    function hienBanDo(b) {
      var g = du.g, i, ong = th.id === "nuoc";
      lopDuong.innerHTML = ""; lopNut.innerHTML = "";
      for (i = 0; i < g.canh.length; i++) {
        var p = th.noi[g.canh[i][0]], q = th.noi[g.canh[i][1]], d = "M" + p.x + " " + p.y + " L" + q.x + " " + q.y;
        var e = the("g", { "class": "gc-duong " + (b.canh[i] || "") });
        e.appendChild(the("path", { d: d, "class": "gc-vien" }));
        e.appendChild(the("path", { d: d, "class": "gc-nen" }));
        e.appendChild(the("path", { d: d, "class": "gc-chay" }));
        if (ong) {
          var goc = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
          e.appendChild(the("path", { d: "M-7 -8 L9 0 L-7 8 Z", "class": "gc-mui-ten", transform: "translate(" + (p.x + (q.x - p.x) * 0.72) + "," + (p.y + (q.y - p.y) * 0.72) + ") rotate(" + goc + ")" }));
        }
        lopDuong.appendChild(e);
      }
      for (i = 0; i < g.canh.length; i++) {
        var a = th.noi[g.canh[i][0]], c = th.noi[g.canh[i][1]], k = ong ? 0.45 : 0.5;
        var chu = b.chuCanh && b.chuCanh[i] !== undefined ? b.chuCanh[i] : String(g.canh[i][2]), r = chu.length * 9 + 14;
        var n = the("g", { "class": "gc-so " + (b.canh[i] || ""), transform: "translate(" + (a.x + (c.x - a.x) * k) + "," + (a.y + (c.y - a.y) * k) + ")" });
        n.appendChild(the("rect", { x: -r / 2, y: -12, width: r, height: 24, rx: 6 }));
        n.appendChild(the("text", { y: 1 }, chu));
        lopDuong.appendChild(n);
      }
      for (i = 0; i < th.noi.length; i++) {
        var o = th.noi[i];
        var lop = "gc-noi " + (b.nut[i] || "") + (i === th.nguon ? " nguon" : "") + (i === th.dich ? " dich" : "");
        var t = the("g", { "class": lop, transform: "translate(" + o.x + "," + o.y + ")" });
        t.appendChild(the("circle", { r: 47, "class": "gc-sang" }));
        t.appendChild(the("rect", { x: -27, y: -27, width: 60, height: 60, rx: 13, "class": "gc-bong" }));
        t.appendChild(the("rect", { x: -30, y: -30, width: 60, height: 60, rx: 13, "class": "gc-o" }));
        t.appendChild(the("image", { x: -25, y: -25, width: 50, height: 50, href: "anh/giai-cuu/" + o.hinh + ".webp", "class": "gc-anh" }));
        t.appendChild(the("text", { x: o.lechTen || 0, y: o.tren ? -43 : 48, "class": "gc-ten" }, o.ten));
        if (b.nhan[i] !== undefined) {
          var nr = b.nhan[i].length * 8 + 14;
          t.appendChild(the("rect", { x: 14, y: -45, width: nr, height: 22, rx: 11, "class": "gc-huy-hieu" }));
          t.appendChild(the("text", { x: 14 + nr / 2, y: -33, "class": "gc-huy-hieu-chu" }, b.nhan[i]));
        }
        lopNut.appendChild(t);
      }
    }

    function bangSo(x, y, lop) {        // ô số liệu nổi trên bản đồ, trả về hàm đổi chữ
      var g = lopFx.appendChild(the("g", { "class": "gc-bang-so " + lop, transform: "translate(" + x + "," + y + ")" }));
      var r = g.appendChild(the("rect", { rx: 8, height: 32 })), t = g.appendChild(the("text", { x: 12, y: 17 }));
      return function (chu) { t.textContent = chu; r.setAttribute("width", chu.length * 9.2 + 22); };
    }

    // ----- Xe cấp cứu -----
    function taoXe(hinh, lop) {
      var g = lopFx.appendChild(the("g", { "class": "gc-xe " + lop }));
      g.appendChild(the("circle", { r: 30, "class": "gc-den" }));
      g.appendChild(the("circle", { r: 24, "class": "gc-xe-nen" }));
      var t = g.appendChild(the("image", { x: -19, y: -19, width: 38, height: 38, href: "anh/giai-cuu/" + hinh + ".webp" }));
      return function (dg, phut) {       // đặt xe ở vị trí sau "phut" phút
        var i = 0;
        while (i < dg.canh.length - 1 && phut > du.g.canh[dg.canh[i]][2]) { phut -= du.g.canh[dg.canh[i]][2]; i++; }
        var p = th.noi[dg.dinh[i]], q = th.noi[dg.dinh[i + 1]], k = Math.min(1, phut / du.g.canh[dg.canh[i]][2]);
        g.setAttribute("transform", "translate(" + (p.x + (q.x - p.x) * k) + "," + (p.y + (q.y - p.y) * k) + ")");
        t.setAttribute("transform", q.x >= p.x ? "" : "scale(-1,1)");     // hình xe quay mặt sang phải, đi trái thì lật
      };
    }
    function chayXe(kq, tot, xong) {
      var cham = kq.giaTri > tot.giaTri, i, m = {};
      for (i = 0; i < kq.duong.canh.length; i++)
        m[kq.duong.canh[i]] = tot.duong.canh.indexOf(kq.duong.canh[i]) >= 0 ? "duong" : "cham";      // đỏ = đoạn mà cách đúng không đi
      hienBanDo({ canh: m, nut: {}, nhan: {} });
      var xe = taoXe("xe-cap-cuu", ""), so = bangSo(16, 14, cham ? "xau" : "tot");
      // Thời gian chiếu tỉ lệ với số phút thật, nên hai bên chạy cùng lúc là thấy ai tới trước
      chay(kq.giaTri * 190, function (t) {
        xe(kq.duong, t * kq.giaTri);
        so(Math.round(t * kq.giaTri) + " phút" + (t >= 1 ? " ✔ tới nơi" : ""));
      }, xong);
    }

    // ----- Kéo điện: dây kéo theo thứ tự thuật toán chọn, hết dây thì dừng -----
    function keoDien(kq, tot, xong) {
      var kho = tot.giaTri, dung = 0, co = [], i, n = th.noi.length, m = {}, nut = {};
      for (i = 0; i < kq.cay.length; i++) {
        var w = du.g.canh[kq.cay[i]][2];
        if (dung + w > kho) break;
        dung += w; co.push(kq.cay[i]);
      }
      // Điện lan từ Trạm điện qua những dây đã kéo
      var thuTu = [], den = {}, hang = [th.nguon];
      den[th.nguon] = true;
      while (hang.length) {
        var u = hang.shift();
        for (i = 0; i < co.length; i++) {
          var c = du.g.canh[co[i]], v = c[0] === u ? c[1] : (c[1] === u ? c[0] : -1);
          if (v >= 0 && !den[v]) { den[v] = true; hang.push(v); thuTu.push({ canh: co[i], nut: v }); }
        }
      }
      var so = bangSo(16, 14, co.length < kq.cay.length ? "xau" : "tot"), da = -1;
      for (i = 0; i < kq.cay.length; i++) if (co.indexOf(kq.cay[i]) < 0) m[kq.cay[i]] = "thieu";       // tính kéo mà hết dây
      for (i = 0; i < n; i++) nut[i] = "toi";
      nut[th.nguon] = "den";
      chay(700 + thuTu.length * 480, function (t) {
        var k = Math.min(thuTu.length, Math.floor(t * (thuTu.length + 1)));
        if (k === da) return;
        for (var j = Math.max(da, 0); j < k; j++) {
          m[thuTu[j].canh] = tot.cay.indexOf(thuTu[j].canh) >= 0 ? "dien" : "dien thua";     // thừa = dây mà cách đúng không kéo
          nut[thuTu[j].nut] = "den";
        }
        da = k;
        hienBanDo({ canh: m, nut: nut, nhan: {} });
        so("Có điện: " + (k + 1) + "/" + n + " nơi · dây " + dung + "/" + kho + " m");
      }, function () { xong({ den: thuTu.length + 1, tong: n }); });
    }

    // ----- Bơm nước: nước chảy trong ống theo đúng luồng tính được -----
    function bomNuoc(kq, tot, xong) {
      var m = {}, chu = {}, i;
      for (i = 0; i < du.g.canh.length; i++) {
        m[i] = kq.luong[i] > 0 ? "nuoc" : (tot.luong[i] > 0 ? "phi" : "kho");      // phí = ống bỏ không mà cách đúng có dùng
        if (kq.cat.indexOf(i) >= 0) m[i] += " cat";
        chu[i] = kq.luong[i] + "/" + du.g.canh[i][2];
      }
      hienBanDo({ canh: m, nut: { 0: "den", 6: "den" }, nhan: {}, chuCanh: chu });
      // Bồn nước ở góc dưới phải
      var g = lopFx.appendChild(the("g", { transform: "translate(660,330)" }));
      g.appendChild(the("rect", { x: 3, y: 3, width: 100, height: 118, rx: 8, fill: "#111827" }));
      g.appendChild(the("rect", { width: 100, height: 118, rx: 8, "class": "gc-bon" }));
      var nuoc = g.appendChild(the("rect", { x: 3, width: 94, rx: 5, "class": "gc-bon-nuoc" }));
      var t1 = g.appendChild(the("text", { x: 50, y: 56, "class": "gc-bon-so" }));
      g.appendChild(the("text", { x: 50, y: 78, "class": "gc-bon-chu" }, "m³/giờ"));
      g.appendChild(the("text", { x: 50, y: 137, "class": "gc-ten" }, "Tối đa " + tot.giaTri));
      chay(2400, function (t) {
        var v = kq.giaTri * t, h = 112 * v / tot.giaTri;
        nuoc.setAttribute("y", 115 - h); nuoc.setAttribute("height", Math.max(0, h));
        t1.textContent = Math.round(v);
      }, xong);
    }

    // ================= CẢNH 2: MA TRẬN PHÂN CÔNG =================
    function veMaTran(b) {
      var x0 = 190, y0 = 78, w = 135, h = 52, i, j;
      svg.innerHTML = "";
      svg.appendChild(the("rect", { width: 800, height: 480, "class": "gc-giay" }));
      for (j = 0; j < 4; j++) svg.appendChild(the("text", { x: x0 + w * j + w / 2, y: 52, "class": "gc-dau-cot" }, th.viec[j]));
      for (i = 0; i < 4; i++) {
        svg.appendChild(the("rect", { x: 30, y: y0 + h * i + 14, width: 24, height: 24, rx: 6, fill: MAU[i], stroke: "#111827", "stroke-width": 2 }));
        svg.appendChild(the("text", { x: 66, y: y0 + h * i + 27, "class": "gc-dau-hang" }, th.doi[i]));
        for (j = 0; j < 4; j++) {
          var lop = b.o[i + "," + j] || (b.M[i][j] === 0 ? "khong" : "");
          var g = svg.appendChild(the("g", { "class": "gc-o-so " + lop, transform: "translate(" + (x0 + w * j) + "," + (y0 + h * i) + ")" }));
          g.appendChild(the("rect", { x: 3, y: 3, width: w - 6, height: h - 6, rx: 8 }));
          g.appendChild(the("text", { x: w / 2, y: h / 2 + 1 }, String(b.M[i][j])));
        }
      }
      for (i in b.hang) svg.appendChild(the("line", { x1: x0 - 6, x2: x0 + w * 4 + 6, y1: y0 + h * i + h / 2, y2: y0 + h * i + h / 2, "class": "gc-ke" }));
      for (j in b.cot) svg.appendChild(the("line", { y1: y0 - 6, y2: y0 + h * 4 + 6, x1: x0 + w * j + w / 2, x2: x0 + w * j + w / 2, "class": "gc-ke" }));
      lopFx = svg.appendChild(the("g", {}));
    }
    // Thanh thời gian nối tiếp: của bạn và của phương án tối ưu
    function chayViec(kq, tot, xong) {
      var max = 0, o = oChon(kq.chon), dai = 470, i;
      for (i in de.kq) max = Math.max(max, de.kq[i].giaTri);        // cùng một tỉ lệ cho mọi hình để so được
      for (i = 0; i < 4; i++) if (kq.chon[i] !== tot.chon[i]) o[i + "," + kq.chon[i]] = "chon lech";
      veMaTran({ M: du.M, o: o, hang: {}, cot: {} });
      var ds = [{ ten: "Tổng công", kq: kq }];
      for (var r = 0; r < ds.length; r++) {
        ds[r].y = 345;
        lopFx.appendChild(the("text", { x: 30, y: ds[r].y + 20, "class": "gc-dau-hang" }, ds[r].ten));
        ds[r].o = [];
        for (var i = 0; i < 4; i++) ds[r].o.push(lopFx.appendChild(the("rect", { y: ds[r].y, height: 38, fill: MAU[i], stroke: "#111827", "stroke-width": 2.5 })));
        ds[r].so = lopFx.appendChild(the("text", { y: ds[r].y + 20, "class": "gc-dau-hang" }));
      }
      chay(2600, function (t) {
        for (var r = 0; r < ds.length; r++) {
          var x = 190, con = t * max;
          for (var i = 0; i < 4; i++) {
            var w = Math.max(0, Math.min(con, du.M[i][ds[r].kq.chon[i]]));
            con -= du.M[i][ds[r].kq.chon[i]];
            ds[r].o[i].setAttribute("x", x); ds[r].o[i].setAttribute("width", w * dai / max);
            x += w * dai / max;
          }
          ds[r].so.setAttribute("x", x + 10);
          ds[r].so.textContent = Math.min(Math.round(t * max), ds[r].kq.giaTri) + " phút";
        }
      }, xong);
    }
    function oChon(chon) { var o = {}; for (var i = 0; i < chon.length; i++) o[i + "," + chon[i]] = "chon"; return o; }

    // ================= CẢNH 3: THUYỀN =================
    function veThuyen(b) {
      var i, m, W = du.W;
      svg.innerHTML = "";
      svg.appendChild(the("rect", { width: 800, height: 480, "class": "gc-troi" }));
      for (i = 0; i < 5; i++) {
        m = du.mon[i];
        var y = 26 + i * 72, r = 250 * m.kg / 50;
        svg.appendChild(the("image", { x: 18, y: y + 2, width: 50, height: 50, href: "anh/giai-cuu/" + m.hinh + ".webp" }));
        svg.appendChild(the("text", { x: 76, y: y + 10, "class": "gc-dau-hang" }, m.ten));
        svg.appendChild(the("text", { x: 326, y: y + 10, "class": "gc-mon-so" }, m.kg + " kg · " + m.diem + " điểm"));
        svg.appendChild(the("rect", { x: 76, y: y + 24, width: r, height: 24, rx: 5, "class": "gc-mon-nen" }));
        svg.appendChild(the("rect", { x: 76, y: y + 24, width: r * b.lay[i] / m.kg, height: 24, rx: 5, fill: MAU[i], stroke: "#111827", "stroke-width": 2 }));
      }
      // Thuyền: hàng xếp chồng, chiều cao theo số kg
      var chim = 14 * b.kg / W;
      var g = svg.appendChild(the("g", { "class": "gc-thuyen", transform: "translate(0," + chim + ")" }));
      var lac = g.appendChild(the("g", { "class": "gc-lac" }));
      lac.appendChild(the("rect", { x: 480, y: 130, width: 190, height: 200, rx: 6, "class": "gc-khoang" }));
      var day = 327;
      for (i = 0; i < 5; i++) if (b.lay[i] > 0) {
        var cao = 194 * b.lay[i] / W;
        day -= cao;
        lac.appendChild(the("rect", { x: 484, y: day, width: 182, height: cao, fill: MAU[i], stroke: "#111827", "stroke-width": 2 }));
        if (cao > 17) lac.appendChild(the("text", { x: 575, y: day + cao / 2 + 1, "class": "gc-kien", fill: i === 1 || i === 3 || i === 4 ? "#111827" : "#fff" }, du.mon[i].ten + " " + b.lay[i] + " kg"));
      }
      lac.appendChild(the("path", { d: "M420 325 L730 325 L690 390 L460 390 Z", "class": "gc-than-thuyen" }));
      lac.appendChild(the("text", { x: 575, y: 359, "class": "gc-kien", fill: "#fff" }, b.kg + " / " + W + " kg"));
      svg.appendChild(the("path", { d: "M-40 392 q 20 -14 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 V 500 H -40 Z", "class": "gc-song-bien" }));
      svg.appendChild(the("text", { x: 575, y: 60, "class": "gc-diem-to" }, String(b.diem)));
      svg.appendChild(the("text", { x: 575, y: 94, "class": "gc-bon-chu" }, "điểm cần thiết trên thuyền"));
      lopFx = svg.appendChild(the("g", {}));
    }
    function choHang(kq, tot, xong) {
      var cu = -1;
      chay(2200, function (t) {
        var k = Math.round(t * 30);
        if (k === cu && t < 1) return;        // khung cuối luôn phải vẽ, để hiện đúng số thật
        cu = k;
        var lay = [], kg = 0;
        for (var i = 0; i < 5; i++) { lay.push(t >= 1 ? kq.lay[i] : Math.round(kq.lay[i] * t)); kg += lay[i]; }
        veThuyen({ lay: lay, kg: kg, diem: t >= 1 ? kq.giaTri : Math.round(kq.giaTri * t) });
      }, function () {
        var kem = kq.giaTri < tot.giaTri;
        lopFx.appendChild(the("text", { x: 575, y: 116, "class": "gc-loi-ket " + (kem ? "xau" : "tot") }, kem ? "Tối ưu là " + tot.giaTri : "Tối ưu!"));
        xong();
      });
    }

    // ================= HÀM DÙNG CHUNG =================
    function hienBuoc(b) {
      svg.classList.add("dang-chay");      // đang giảng bài: cất mưa đi cho dễ nhìn
      if (lopFx) lopFx.innerHTML = "";
      if (th.canh === "ban-do") hienBanDo(b);
      else if (th.canh === "ma-tran") veMaTran(b);
      else veThuyen(b);
    }
    function ketQua(kq, tot, xong) {
      if (lopFx) lopFx.innerHTML = "";
      if (th.id === "cap-cuu") chayXe(kq, tot, xong);
      else if (th.id === "dien") keoDien(kq, tot, xong);
      else if (th.id === "nuoc") bomNuoc(kq, tot, xong);
      else if (th.id === "phan-cong") chayViec(kq, tot, xong);
      else choHang(kq, tot, xong);
    }
    return { dung: dung, hienBuoc: hienBuoc, ketQua: ketQua, huy: huy };
  };
})();
