// =====================================================================
// THAM LAM: 3 bài kinh điển - đổi tiền, chọn hoạt động, ba lô
// Mỗi bài là một "cách làm" có dữ liệu mẫu riêng.
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };

  // ---------- 1. ĐỔI TIỀN ----------
  var codeTien = [
    "int doiTien(int menhGia[], int n, int soTien) {",    // 1  (menhGia giảm dần)
    "    int soTo = 0;",                                  // 2
    "    for (int i = 0; i < n; i++) {",                  // 3
    "        while (soTien >= menhGia[i]) {",             // 4
    "            soTien -= menhGia[i];",                  // 5
    "            soTo++;",                                // 6
    "        }",                                          // 7
    "    }",                                              // 8
    "    return soTo;",                                   // 9
    "}"                                                   // 10
  ];

  function taoTien(du) {
    var to = du.to, con = du.tien, lay = [], cacBuoc = [], soTo = 0;
    function html(dang) {
      var h = '<div class="dh-trang">';
      h += '<div><div class="dh-tieu">Các loại tiền</div><div class="dh-ds">';
      for (var i = 0; i < to.length; i++) h += '<span class="dh-tien ' + (to[i] === dang ? "dang" : "xam") + '">' + to[i] + "</span>";
      h += '</div></div><div><div class="dh-tieu" style="text-align:center">Còn phải đổi</div><div class="dh-so-lon">' + con + "</div></div>";
      h += '<div><div class="dh-tieu">Đã lấy (' + lay.length + " tờ)</div><div class=\"dh-ds\">";
      if (!lay.length) h += '<span class="dh-rong">chưa có</span>';
      for (var k = 0; k < lay.length; k++) h += '<span class="dh-tien">' + lay[k] + "</span>";
      return h + "</div></div></div>";
    }
    function ghi(dong, giaiThich, dang, cauHoi) {
      cacBuoc.push({ dong: dong, giaiThich: giaiThich, bien: { soTien: con, soTo: soTo }, vuaDoi: ["soTien"],
        dem: { soSanh: 0, gan: soTo }, hinh: { html: html(dang) }, cauHoi: cauHoi || null });
    }
    ghi(1, "Cần đổi " + con + " sao cho ÍT TỜ nhất. Cách tham lam: mỗi lần lấy tờ LỚN NHẤT mà không vượt quá số tiền còn lại.", 0);
    while (con > 0) {
      var i = 0;
      while (i < to.length && to[i] > con) i++;
      var truoc = con;
      var lc = [];
      for (var k = 0; k < to.length; k++) if (to[k] <= con && lc.length < 4) lc.push(String(to[k]));
      var cauHoi = lc.length > 1 ? { tieuDe: "Còn " + con + ". Tham lam sẽ lấy tờ nào?", luaChon: lc, dung: 0, lyDo: "Tờ LỚN NHẤT không vượt quá " + con + " là " + to[i] + "." } : null;
      con -= to[i]; lay.push(to[i]); soTo++;
      ghi(5, "Còn " + truoc + ": tờ lớn nhất lấy được là " + to[i] + ". Còn " + truoc + " − " + to[i] + " = " + con + ".", to[i], cauHoi);
    }
    ghi(9, du.ketLuan, 0);
    return cacBuoc;
  }

  // ---------- 2. CHỌN HOẠT ĐỘNG ----------
  var codeHD = [
    "int chonHoatDong(HoatDong a[], int n) {",         // 1
    "    sapXepTheoGioKetThuc(a, n);",                 // 2
    "    int dem = 1, cuoi = a[0].ketThuc;",           // 3
    "    for (int i = 1; i < n; i++) {",               // 4
    "        if (a[i].batDau >= cuoi) {",              // 5
    "            dem++;",                              // 6
    "            cuoi = a[i].ketThuc;",                // 7
    "        }",                                       // 8
    "    }",                                           // 9
    "    return dem;",                                 // 10
    "}"                                                // 11
  ];

  function taoHD(du) {
    var hd = du.hd.slice();
    hd.sort(function (p, q) { return p[1] - q[1] || p[0] - q[0]; });
    var maxT = 0, i;
    for (i = 0; i < hd.length; i++) if (hd[i][1] > maxT) maxT = hd[i][1];
    var tt = [], chon = [], cuoi = 0, cacBuoc = [];
    function html(dang) {
      var h = '<div class="dh-trang"><div class="dh-lich">';
      for (var k = 0; k < hd.length; k++) {
        var lop = tt[k] === 1 ? "chon" : (tt[k] === 2 ? "bo" : (k === dang ? "xet" : ""));
        h += '<div class="dh-lich-dong"><span>(' + hd[k][0] + ", " + hd[k][1] + ')</span><span class="dh-lich-nen"><span class="dh-lich-thanh ' + lop +
             '" style="left:' + (hd[k][0] / maxT * 100) + "%;width:" + ((hd[k][1] - hd[k][0]) / maxT * 100) + '%"></span></span></div>';
      }
      h += '<div class="dh-lich-moc"><span></span><span><b>0</b><b>' + maxT + " giờ</b></span></div></div>";
      h += '<div><div class="dh-tieu">Đã chọn (' + chon.length + ")</div><div class=\"dh-ds\">";
      if (!chon.length) h += '<span class="dh-rong">chưa có</span>';
      for (var c = 0; c < chon.length; c++) h += '<span class="dh-tien" style="background:linear-gradient(180deg,#3B8EEA,#1565C0);border-color:#0D47A1;color:#fff;box-shadow:0 3px 0 #0D47A1;font-size:15px">' + chon[c] + "</span>";
      return h + "</div></div></div>";
    }
    function ghi(dong, giaiThich, dang, cauHoi) {
      cacBuoc.push({ dong: dong, giaiThich: giaiThich, bien: { cuoi: cuoi, dem: chon.length }, vuaDoi: ["cuoi", "dem"],
        dem: { soSanh: 0, gan: chon.length }, hinh: { html: html(dang) }, cauHoi: cauHoi || null });
    }
    ghi(2, "Mỗi thanh là một hoạt động (bắt đầu, kết thúc), đã sắp theo GIỜ KẾT THÚC. Muốn làm được NHIỀU hoạt động nhất mà không trùng giờ. Hoạt động nào kết thúc sớm sẽ để lại nhiều chỗ trống nhất.", -1);
    for (i = 0; i < hd.length; i++) {
      var ten = "(" + hd[i][0] + ", " + hd[i][1] + ")", ok = hd[i][0] >= cuoi;
      var cauHoi = { tieuDe: "Xét " + ten + ". Giờ xong của hoạt động vừa chọn là " + cuoi + ". Lấy hay bỏ?", luaChon: ["Lấy", "Bỏ"], dung: ok ? 0 : 1,
        lyDo: ok ? "Bắt đầu " + hd[i][0] + " ≥ " + cuoi + ", không trùng giờ nên lấy." : "Bắt đầu " + hd[i][0] + " < " + cuoi + ", trùng giờ nên bỏ." };
      if (ok) {
        tt[i] = 1; chon.push(ten);
        ghi(7, "Bắt đầu " + hd[i][0] + " ≥ " + cuoi + " (giờ xong của hoạt động vừa chọn): không trùng giờ, LẤY " + ten + ".", i, cauHoi);
        cuoi = hd[i][1];
      } else {
        tt[i] = 2;
        ghi(5, "Bắt đầu " + hd[i][0] + " < " + cuoi + ": trùng giờ, BỎ " + ten + " (thanh đỏ).", i, cauHoi);
      }
    }
    ghi(10, "Xong! Chọn được " + chon.length + " hoạt động: " + chon.join(", ") + ". Cách chọn theo giờ kết thúc này luôn cho kết quả tối ưu.", -1);
    return cacBuoc;
  }

  // ---------- 3. BA LÔ ----------
  var codeBaLo = [
    "// Món đã sắp theo giá trị / khối lượng GIẢM DẦN",     // 1
    "double baLo(Mon m[], int n, int sucChua, bool cat) {",  // 2
    "    double tong = 0;",                                  // 3
    "    for (int i = 0; i < n; i++) {",                     // 4
    "        if (m[i].w <= sucChua) {",                      // 5
    "            sucChua -= m[i].w;",                        // 6
    "            tong += m[i].v;",                           // 7
    "        } else if (cat) {",                             // 8
    "            tong += m[i].v * sucChua / m[i].w;",        // 9
    "            break;",                                    // 10
    "        }",                                             // 11
    "    }",                                                 // 12
    "    return tong;",                                      // 13
    "}"                                                      // 14
  ];

  function taoBaLo(du) {
    var mon = du.mon.slice(), con = du.suc, tong = 0, lay = [], cacBuoc = [], k;
    mon.sort(function (p, q) { return q.v / q.w - p.v / p.w; });
    function html(dang) {
      var h = '<div class="dh-trang"><table class="dh-bang"><tr><th>Món</th><th>Nặng</th><th>Giá trị</th><th>Giá trị / kg</th></tr>';
      for (var i = 0; i < mon.length; i++) {
        var lop = i === dang ? "doi" : "";
        h += '<tr><td class="' + lop + '"><b>' + mon[i].t + '</b></td><td class="' + lop + '">' + mon[i].w + '</td><td class="' + lop + '">' + mon[i].v + '</td><td class="' + lop + '">' + (Math.round(mon[i].v / mon[i].w * 100) / 100) + "</td></tr>";
      }
      h += '</table><div class="dh-so-lon">Balo còn ' + con + " kg | giá trị " + (Math.round(tong * 100) / 100) + '</div><div class="dh-ds">';
      if (!lay.length) h += '<span class="dh-rong">balo rỗng</span>';
      for (var c = 0; c < lay.length; c++) h += '<span class="dh-tien">' + lay[c] + "</span>";
      return h + "</div></div>";
    }
    function ghi(dong, giaiThich, dang) {
      cacBuoc.push({ dong: dong, giaiThich: giaiThich, bien: { sucChua: con, tong: Math.round(tong * 100) / 100 }, vuaDoi: ["sucChua", "tong"],
        dem: { soSanh: 0, gan: lay.length }, hinh: { html: html(dang) }, cauHoi: null });
    }
    var kieu = du.cat ? "ĐƯỢC cắt nhỏ món đồ (ba lô phân số)." : "KHÔNG được cắt món đồ (ba lô 0/1).";
    ghi(2, "Ba lô chứa tối đa " + du.suc + " kg, " + kieu + " Cách tham lam: lấy món có GIÁ TRỊ TRÊN MỖI KG cao nhất trước.", -1);
    for (k = 0; k < mon.length; k++) {
      var m = mon[k];
      if (m.w <= con) {
        con -= m.w; tong += m.v; lay.push(m.t + " (" + m.w + " kg)");
        ghi(6, "Món " + m.t + " nặng " + m.w + " kg, còn đủ chỗ: lấy cả món. Giá trị tổng = " + tong + ".", k);
      } else if (du.cat && con > 0) {
        var gt = m.v * con / m.w, truoc = con;
        tong += gt; lay.push(con + "/" + m.w + " món " + m.t); con = 0;
        ghi(9, "Chỉ còn " + truoc + " kg: cắt " + truoc + "/" + m.w + " món " + m.t + ", được " + (Math.round(gt * 100) / 100) + ". Tổng = " + (Math.round(tong * 100) / 100) + ". Ba lô đầy.", k);
      } else {
        ghi(8, "Món " + m.t + " nặng " + m.w + " kg > " + con + " kg còn lại, không nhét được nên bỏ qua.", k);
      }
    }
    ghi(13, du.ketLuan, -1);
    return cacBuoc;
  }

  function veHTML(sanKhau, h) { sanKhau.innerHTML = h.html; }

  var lyThuyet = `
    <p class="vi-du-doi-thuong"><b>Lưu ý:</b> Các bài đổi tiền, chọn hoạt động, ba lô không có trong slide của môn (slide chỉ nhắc chiến lược tham lam ở thuật toán Prim); nội dung dưới đây chỉ để tham khảo.</p>
    <h2>Tham lam là gì?</h2>
    <p class="vi-du-doi-thuong"><b>Ví dụ đời thường:</b> bạn đang đói và buffet chỉ còn 10 phút. Mỗi lần bạn lấy món ngon nhất trước mắt mà không nghĩ xa. Cách này nhanh, nhưng có khi tối ưu, có khi không.</p>
    <p>Thuật toán tham lam ở mỗi bước chọn phương án <b>tốt nhất lúc đó</b> và không bao giờ quay lại sửa. Prim, Kruskal, Dijkstra cũng là tham lam.</p>

    <h3>Ba bài trên trang này</h3>
    <table>
      <tr><th>Bài</th><th>Chọn gì trước</th><th>Có tối ưu không?</th></tr>
      <tr><td>Đổi tiền</td><td>Tờ lớn nhất</td><td>Tùy bộ tiền: 500, 200, 100... thì có; 4, 3, 1 đổi 6 thì không</td></tr>
      <tr><td>Chọn hoạt động</td><td>Hoạt động kết thúc sớm nhất</td><td>Luôn tối ưu</td></tr>
      <tr><td>Ba lô phân số (được cắt)</td><td>Giá trị / kg cao nhất</td><td>Luôn tối ưu</td></tr>
      <tr><td>Ba lô 0/1 (không cắt)</td><td>Giá trị / kg cao nhất</td><td>KHÔNG tối ưu</td></tr>
    </table>
    <h3>Khi nào tham lam sai?</h3>
    <p>Ba lô 0/1 với món A (10 kg, 60), B (20 kg, 100), C (30 kg, 120) và sức chứa 50 kg: tham lam lấy A rồi B được 160, nhưng lấy B + C được 220. Khi bài toán không cho cắt nhỏ, chọn món "ngon nhất lúc này" có thể làm mất cơ hội tốt hơn. Những bài như vậy cần quy hoạch động.</p>`;

  window.AlgoViet.thuatToan["tham-lam"] = {
    ten: "Tham lam (đổi tiền, hoạt động, ba lô)",
    doPhucTap: "O(n log n)",
    lyThuyet: lyThuyet,
    viDu: [],
    nhanDem: { soSanh: "-", gan: "số món đã chọn" },
    dauVao: { nhan: "Bài toán", mau: [] },
    cachLam: {
      doiTien: {
        ten: "Đổi tiền", code: codeTien, tao: taoTien, ve: veHTML,
        dauVao: { nhan: "Bài toán", mau: [
          { ten: "Bài tập 1: đổi 870 (500, 200, 100, 50, 20, 10)", du: { to: [500, 200, 100, 50, 20, 10], tien: 870, ketLuan: "Được 5 tờ: 500 + 200 + 100 + 50 + 20. Với bộ tiền này tham lam cho kết quả tối ưu." } },
          { ten: "Bài tập 2: đổi 6 (4, 3, 1)", du: { to: [4, 3, 1], tien: 6, ketLuan: "Tham lam ra 3 tờ (4 + 1 + 1), nhưng cách tốt nhất là 2 tờ (3 + 3). Bộ tiền này tham lam KHÔNG tối ưu." } }
        ] }
      },
      hoatDong: {
        ten: "Chọn hoạt động", code: codeHD, tao: taoHD, ve: veHTML,
        dauVao: { nhan: "Bài toán", mau: [
          { ten: "Bài tập 1: 11 hoạt động", du: { hd: [[1, 4], [3, 5], [0, 6], [5, 7], [3, 9], [5, 9], [6, 10], [8, 11], [8, 12], [2, 14], [12, 16]] } },
          { ten: "Bài tập 2: 6 hoạt động", du: { hd: [[1, 3], [2, 5], [4, 7], [1, 8], [5, 9], [8, 10]] } }
        ] }
      },
      baLo: {
        ten: "Ba lô", code: codeBaLo, tao: taoBaLo, ve: veHTML,
        dauVao: { nhan: "Bài toán", mau: [
          { ten: "Bài tập 1: ba lô 50 kg, cắt được", du: { suc: 50, cat: true, mon: [{ t: "A", w: 10, v: 60 }, { t: "B", w: 20, v: 100 }, { t: "C", w: 30, v: 120 }], ketLuan: "Ba lô phân số: tham lam ra 240 và đây là TỐI ƯU." } },
          { ten: "Bài tập 2: ba lô 50 kg, không cắt", du: { suc: 50, cat: false, mon: [{ t: "A", w: 10, v: 60 }, { t: "B", w: 20, v: 100 }, { t: "C", w: 30, v: 120 }], ketLuan: "Ba lô 0/1: tham lam chỉ được 160, trong khi lấy B + C được 220 (đúng 50 kg). Tham lam KHÔNG tối ưu." } }
        ] }
      }
    },
    chuThich: {
      doiTien: [["--tt-xong", "Tờ đã lấy"], ["--tt-so-sanh", "Tờ đang lấy"], ["--tt-chua-xet", "Loại tiền"]],
      hoatDong: [["--xanh", "Được chọn"], ["--tt-sai", "Bị bỏ (trùng giờ)"], ["--tt-so-sanh", "Đang xét"]],
      baLo: [["--tt-xong", "Đã bỏ vào ba lô"], ["--tt-so-sanh", "Món đang xét"]]
    }
  };
})();
