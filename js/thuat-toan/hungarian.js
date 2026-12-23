// =====================================================================
// HUNGARIAN: bài toán gán việc (mỗi người 1 việc, tổng chi phí nhỏ nhất)
// Dữ liệu vào: { m: ma trận vuông (mảng các hàng), ten: tên các hàng (tùy chọn) }
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var DH = window.AlgoViet.DoHoa;

  var code = [
    "// Bước 1: trừ min mỗi hàng",                            // 1
    "for (int i = 0; i < n; i++) {",                          // 2
    "    int mn = min(a[i]);",                                // 3
    "    for (int j = 0; j < n; j++) a[i][j] -= mn;",         // 4
    "}",                                                      // 5
    "// Bước 2: trừ min mỗi cột",                             // 6
    "for (int j = 0; j < n; j++) {",                          // 7
    "    int mn = min(cột j);",                               // 8
    "    for (int i = 0; i < n; i++) a[i][j] -= mn;",         // 9
    "}",                                                      // 10
    "// Bước 3: gạch ít đường nhất phủ hết số 0",             // 11
    "while (soDuong(a) < n) {",                               // 12
    "    int mn = min các ô CHƯA bị gạch;",                   // 13
    "    ô chưa gạch: a[i][j] -= mn;",                        // 14
    "    ô gạch 2 lần: a[i][j] += mn;",                       // 15
    "}",                                                      // 16
    "// Bước 4: chọn n số 0, mỗi hàng và cột đúng 1 số",      // 17
    "return tổng chi phí ở ma trận GỐC tại các ô đã chọn;"    // 18
  ];

  // Ghép cặp lớn nhất trên các ô 0 (Kuhn). Trả về cotCuaHang[i]
  function demKhong(h) { var d = 0; for (var j = 0; j < h.length; j++) if (h[j] === 0) d++; return d; }
  function ghepCap(M) {
    var n = M.length, hangCuaCot = [], cotCuaHang = [], i, j;
    for (j = 0; j < n; j++) hangCuaCot[j] = -1;
    for (i = 0; i < n; i++) cotCuaHang[i] = -1;
    function thu(h, daXet) {
      for (var c = 0; c < n; c++) {
        if (M[h][c] !== 0 || daXet[c]) continue;
        daXet[c] = true;
        if (hangCuaCot[c] < 0 || thu(hangCuaCot[c], daXet)) { hangCuaCot[c] = h; cotCuaHang[h] = c; return true; }
      }
      return false;
    }
    var thuTu = [];
    for (i = 0; i < n; i++) thuTu.push(i);
    thuTu.sort(function (a, b) { return demKhong(M[a]) - demKhong(M[b]) || a - b; });
    for (var t = 0; t < n; t++) thu(thuTu[t], []);
    return cotCuaHang;
  }
  // Gạch ít đường nhất (định lý König)
  function gachIt(M) {
    var n = M.length, ghep = ghepCap(M), dhH = [], dhC = [], doi = true, i, j;
    for (i = 0; i < n; i++) { dhH[i] = ghep[i] < 0; dhC[i] = false; }
    while (doi) {
      doi = false;
      for (i = 0; i < n; i++) if (dhH[i]) for (j = 0; j < n; j++) if (M[i][j] === 0 && !dhC[j]) { dhC[j] = true; doi = true; }
      for (j = 0; j < n; j++) if (dhC[j]) for (i = 0; i < n; i++) if (ghep[i] === j && !dhH[i]) { dhH[i] = true; doi = true; }
    }
    var hang = [], cot = [];
    for (i = 0; i < n; i++) { hang[i] = !dhH[i]; cot[i] = dhC[i]; }
    return { hang: hang, cot: cot };
  }
  function sao(M) { var R = []; for (var i = 0; i < M.length; i++) R.push(M[i].slice()); return R; }

  function tao(du) {
    var goc = du.m, n = goc.length, M = sao(goc), cacBuoc = [], i, j;
    function tenH(k) { return du.ten ? du.ten[k] : "P" + (k + 1); }

    function ghi(dong, giaiThich, vuaDoi, o) {
      cacBuoc.push({
        dong: dong, giaiThich: giaiThich, bien: {}, vuaDoi: vuaDoi,
        dem: { soSanh: 0, gan: 0 },
        hinh: { M: sao(M), n: n, ten: du.ten || null, o: o || {} },
        cauHoi: (o && o.cauHoi) || null
      });
    }

    ghi(1, "Bảng chi phí: hàng là người, cột là việc. Phải giao mỗi người đúng 1 việc, mỗi việc đúng 1 người, sao cho TỔNG chi phí nhỏ nhất.", [], {});

    // Bước 1
    var minH = [];
    for (i = 0; i < n; i++) { minH[i] = M[i][0]; for (j = 1; j < n; j++) if (M[i][j] < minH[i]) minH[i] = M[i][j]; }
    var leH = [];
    for (i = 0; i < n; i++) leH.push("−" + minH[i]);
    ghi(3, "Bước 1: tìm số nhỏ nhất của từng hàng (chữ đỏ bên phải). Mỗi hàng sẽ trừ đi số đó.", [], { leHang: leH });
    var tru = [];
    for (i = 0; i < n; i++) { tru[i] = []; for (j = 0; j < n; j++) { M[i][j] -= minH[i]; tru[i][j] = minH[i] ? "tru" : ""; } }
    ghi(4, "Trừ xong: mỗi hàng giờ có ít nhất một số 0.", [], { mau: tru, leHang: leH });

    // Bước 2
    var minC = [], leC = [];
    for (j = 0; j < n; j++) { minC[j] = M[0][j]; for (i = 1; i < n; i++) if (M[i][j] < minC[j]) minC[j] = M[i][j]; leC.push(minC[j] ? "−" + minC[j] : "0"); }
    ghi(8, "Bước 2: tìm số nhỏ nhất của từng cột (chữ đỏ bên dưới). Cột nào đã có số 0 thì min = 0, giữ nguyên.", [], { leCot: leC });
    tru = [];
    for (i = 0; i < n; i++) { tru[i] = []; for (j = 0; j < n; j++) { M[i][j] -= minC[j]; tru[i][j] = minC[j] ? "tru" : ""; } }
    ghi(9, "Trừ cột xong: giờ hàng nào và cột nào cũng có số 0.", [], { mau: tru, leCot: leC });

    // Bước 3, 4: lặp
    for (var vong = 0; vong < 30; vong++) {
      var g = gachIt(M), so = 0, ds = [];
      for (i = 0; i < n; i++) if (g.hang[i]) { so++; ds.push("hàng " + tenH(i)); }
      for (j = 0; j < n; j++) if (g.cot[j]) { so++; ds.push("cột " + (j + 1)); }
      var du3 = so >= n;
      ghi(12, du3
        ? "Gạch hết số 0 chỉ cần " + so + " đường (" + ds.join(", ") + "). " + so + " = " + n + " việc, ĐỦ rồi, dừng và sang bước chọn."
        : "Gạch hết các số 0 bằng ÍT đường nhất: cần " + so + " đường (" + ds.join(", ") + "). " + so + " < " + n + " việc, CHƯA đủ, phải làm thêm bước điều chỉnh.",
        [], { hang: g.hang, cot: g.cot, cauHoi: du3 ? null : {
          tieuDe: "Cần " + so + " đường gạch, bảng " + n + "×" + n + ". Đã đủ chưa?", luaChon: ["Đủ rồi, sang bước chọn", "Chưa đủ, điều chỉnh tiếp"], dung: 1,
          lyDo: so + " < " + n + " nên chưa tìm được cách giao đủ " + n + " việc chỉ bằng ô 0." } });
      if (du3) break;
      var mn = Infinity;
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (!g.hang[i] && !g.cot[j] && M[i][j] < mn) mn = M[i][j];
      ghi(13, "Tìm số nhỏ nhất trong các ô CHƯA bị gạch (ô trắng): min = " + mn + ".", [], { hang: g.hang, cot: g.cot });
      tru = [];
      for (i = 0; i < n; i++) {
        tru[i] = [];
        for (j = 0; j < n; j++) {
          var lan = (g.hang[i] ? 1 : 0) + (g.cot[j] ? 1 : 0);
          if (lan === 0) { M[i][j] -= mn; tru[i][j] = "tru"; }
          else if (lan === 2) { M[i][j] += mn; tru[i][j] = "cong"; }
          else tru[i][j] = "";
        }
      }
      ghi(14, "Ô chưa gạch: TRỪ " + mn + " (số đỏ). Ô bị gạch 2 lần (giao của 2 đường): CỘNG " + mn + " (số xanh lá). Ô gạch 1 lần giữ nguyên. Việc này tạo thêm số 0 mới mà không làm hỏng đáp án. Quay lại gạch số 0.",
          [], { mau: tru, hang: g.hang, cot: g.cot });
    }

    // Chọn
    var ghep = ghepCap(M), tong = 0, phan = [], chi = [];
    for (i = 0; i < n; i++) { tong += goc[i][ghep[i]]; phan.push(tenH(i) + " → việc " + (ghep[i] + 1)); chi.push(goc[i][ghep[i]]); }
    ghi(17, "Bước chọn: chọn n số 0 sao cho mỗi hàng và mỗi cột đúng 1 số (ưu tiên hàng chỉ có 1 số 0, chọn xong thì gạch hàng và cột đó). Kết quả: " + phan.join(", ") + ".",
        [], { chon: ghep });
    var Mgoc = M; M = sao(goc);
    ghi(18, "Lấy chi phí ở ma trận GỐC tại các ô đã chọn: " + chi.join(" + ") + " = " + tong + ". Đây là tổng chi phí nhỏ nhất.", [], { chon: ghep });
    M = Mgoc;
    return cacBuoc;
  }

  function ve(sanKhau, h) {
    var o = h.o, n = h.n, s = '<div class="dh-trang"><table class="dh-bang"><tr><th></th>';
    for (var j = 0; j < n; j++) s += '<th class="' + (o.cot && o.cot[j] ? "gach" : "") + '">Việc ' + (j + 1) + "</th>";
    if (o.leHang) s += "<th></th>";
    s += "</tr>";
    for (var i = 0; i < n; i++) {
      s += '<tr><th style="text-align:left" class="' + (o.hang && o.hang[i] ? "gach" : "") + '">' + (h.ten ? h.ten[i] : "P" + (i + 1)) + "</th>";
      for (var k = 0; k < n; k++) {
        var lan = (o.hang && o.hang[i] ? 1 : 0) + (o.cot && o.cot[k] ? 1 : 0), lop = "o-hung";
        if (lan === 1) lop += " gach1"; else if (lan === 2) lop += " gach2";
        if (o.mau && o.mau[i][k]) lop += " " + o.mau[i][k];
        else if (h.M[i][k] === 0 && !o.chon) lop += " khong";
        var chon = o.chon && o.chon[i] === k;
        if (chon) lop += " chon";
        s += '<td class="' + lop + '">' + (chon ? "<span>" + h.M[i][k] + "</span>" : h.M[i][k]) + "</td>";
      }
      if (o.leHang) s += '<td class="le">' + o.leHang[i] + "</td>";
      s += "</tr>";
    }
    if (o.leCot) {
      s += "<tr><th></th>";
      for (var c = 0; c < n; c++) s += '<td class="le">' + o.leCot[c] + "</td>";
      s += "</tr>";
    }
    sanKhau.innerHTML = s + "</table></div>";
  }

  var lyThuyet = `
    <h2>Giải thuật Hungarian</h2>
    <p><b>Giới thiệu:</b> Hungarian Algorithm là giải thuật dùng để giải bài toán phân công công việc. Cho N người và N công việc, sao cho mỗi người làm một việc với tổng chi phí là ít nhất.</p>
    <p><b>Ý tưởng:</b></p>
    <ul>
      <li>Biến đổi ma trận chi phí để tạo ra nhiều số 0, sau đó chọn số 0 sao cho mỗi hàng chọn đúng một số 0, mỗi cột chọn đúng một số 0.</li>
      <li>Nếu chọn được n số 0 độc lập thì tìm được phương án tối ưu.</li>
    </ul>
    <h3>Các bước thực hiện</h3>
    <ol>
      <li><b>Bước 1:</b> trừ số nhỏ nhất của từng hàng.</li>
      <li><b>Bước 2:</b> trừ số nhỏ nhất của từng cột.</li>
      <li><b>Bước 3:</b> sử dụng ít đường nhất (dòng hoặc cột) để gạch tất cả các số 0. Nếu số đường gạch &lt; số việc thì làm tiếp; nếu số đường gạch = số việc thì dừng.</li>
      <li><b>Bước 4:</b> tìm min trong các số chưa được phủ. Các số đã phủ 1 lần giữ nguyên; các số được phủ 2 lần <b>+ min</b>; các số chưa được phủ <b>− min</b>.</li>
      <li><b>Bước 5:</b> lặp lại bước 3 cho đến khi số đường phủ = số công việc.</li>
      <li><b>Bước 6:</b> chọn các dòng có 1 số 0 trước, gạch các dòng và cột của nó.</li>
    </ol>
    <p>Kết quả: lấy chi phí ở ma trận gốc tại các ô đã chọn và cộng lại.</p>`;

  window.AlgoViet.thuatToan["hungarian"] = {
    ten: "Hungarian (gán việc)",
    doPhucTap: "O(n³)",
    lyThuyet: lyThuyet,
    viDu: [],
    dauVao: {
      nhan: "Bài toán",
      mau: [
        { ten: "Bài tập 1: Alex, Ben, Jean, Davinia", du: { m: [[80, 40, 50, 46], [40, 70, 20, 25], [30, 10, 20, 30], [35, 20, 25, 30]], ten: ["Alex", "Ben", "Jean", "Davinia"] } },
        { ten: "Bài tập 2: bảng 3×3", du: { m: [[9, 2, 7], [6, 4, 3], [5, 8, 1]] } },
        { ten: "Bài tập 3: bảng 4×4 cần điều chỉnh nhiều lần", du: { m: [[10, 19, 8, 15], [10, 18, 7, 17], [13, 16, 9, 14], [12, 19, 8, 18]] } }
      ]
    },
    cachLam: {
      hungarian: { ten: "Hungarian", code: code, tao: tao, ve: ve }
    },
    chuThich: {
      hungarian: [
        ["--xanh-nhat", "Số 0"],
        ["--tt-sai", "Số đỏ: bị trừ"],
        ["--tt-xong", "Số xanh lá: được cộng"],
        ["--tt-so-sanh", "Ô được chọn"]
      ]
    }
  };
})();
