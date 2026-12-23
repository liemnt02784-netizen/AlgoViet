// =====================================================================
// PRIM: cây khung nhỏ nhất (MST), mọc dần từ một đỉnh
// Dữ liệu vào: { g: tên đồ thị mẫu, bd: đỉnh bắt đầu }
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var DH = window.AlgoViet.DoHoa;
  var DT = window.AlgoViet.doThi;

  var code = [
    "int Prim(int g[V][V], int s) {",                                      // 1
    "    bool trongCay[V] = {false};",                                     // 2
    "    trongCay[s] = true; int tong = 0;",                               // 3
    "    for (int dem = 1; dem < V; dem++) {",                             // 4
    "        int min = INF, a = -1, b = -1;",                              // 5
    "        for (int v = 0; v < V; v++) if (!trongCay[v])",               // 6
    "            for (int u = 0; u < V; u++)",                             // 7
    "                if (trongCay[u] && g[u][v] && g[u][v] < min) {",      // 8
    "                    min = g[u][v]; a = u; b = v;",                    // 9
    "                }",                                                   // 10
    "        trongCay[b] = true; tong += min;",                            // 11
    "        printf(\"%d - %d (%d)\\n\", a, b, min);",                     // 12
    "    }",                                                               // 13
    "    return tong;",                                                    // 14
    "}"                                                                    // 15
  ];

  function tao(du) {
    var g = DT.mau[du.g], s = du.bd;
    var ds = DT.dsDinh(g), cacBuoc = [], tt = DT.ttMoi();
    var trongCay = {}, tong = 0, daLay = [], soSanh = 0, soChon = 0;
    trongCay[s] = true;
    tt.dinh[s] = "nguon";

    // Các cạnh nối từ trong cây ra ngoài cây, sắp theo (trọng số, đỉnh mới, đỉnh cũ)
    function ungVien() {
      var kq = [];
      for (var i = 0; i < ds.length; i++) {
        var u = ds[i];
        if (!trongCay[u]) continue;
        var kk = DT.ke(g, u);
        for (var j = 0; j < kk.length; j++) if (!trongCay[kk[j][0]]) kq.push({ u: u, v: kk[j][0], w: kk[j][1] });
      }
      kq.sort(function (p, q) { return p.w - q.w || DT.soSanhTen(p.v, q.v) || DT.soSanhTen(p.u, q.u); });
      return kq;
    }
    function khungPhu(q) {
      var h = "";
      for (var i = 0; i < q.length; i++) h += '<span class="dh-o ' + (i === 0 ? "dau" : "") + '">' + q[i].u + q[i].v + " = " + q[i].w + "</span> ";
      var da = "";
      for (var k = 0; k < daLay.length; k++) da += '<span class="dh-o xong">' + daLay[k] + "</span> ";
      return '<div class="dh-hang">' +
        DH.khoi("Q: các cạnh nối cây ra ngoài (nhỏ nhất ở đầu)", '<div class="dh-hang-doi" style="border:0">' + (h || '<span class="dh-rong">rỗng</span>') + "</div>") +
        DH.khoi("Cạnh đã lấy | tổng = " + tong, '<div class="dh-hang-doi" style="border:0">' + (da || '<span class="dh-rong">chưa có</span>') + "</div>") +
        "</div>";
    }
    function ghi(dong, giaiThich, bien, vuaDoi, q, cauHoi) {
      cacBuoc.push({
        dong: dong, giaiThich: giaiThich, bien: bien, vuaDoi: vuaDoi,
        dem: { soSanh: soSanh, gan: soChon },
        hinh: { g: du.g, tt: DT.saoTT(tt), phu: khungPhu(q) },
        cauHoi: cauHoi || null
      });
    }
    function danhDauUngVien(q) {
      for (var k in tt.canh) if (tt.canh[k] === "xet") delete tt.canh[k];
      for (var i = 0; i < q.length; i++) tt.canh[DH.khoaCanh(g, q[i].u, q[i].v)] = "xet";
    }

    var q = ungVien();
    danhDauUngVien(q);
    ghi(3, "Cây MST bắt đầu chỉ có đỉnh " + s + ". Các cạnh màu vàng là những cạnh nối từ cây ra đỉnh bên ngoài (nhóm Q).",
        { tong: tong, "trongCay": "{" + s + "}" }, [], q);

    while (q.length > 0) {
      soSanh += q.length;
      var c = q[0];
      var cauHoi = null;
      if (q.length > 1) {
        var lc = [];
        for (var i = 0; i < q.length && lc.length < 4; i++) lc.push(q[i].u + q[i].v + " = " + q[i].w);
        cauHoi = { tieuDe: "Trong các cạnh nối ra ngoài, cạnh nào được chọn?", luaChon: lc, dung: 0,
                   lyDo: "Prim luôn chọn cạnh NHỎ NHẤT: " + c.u + c.v + " = " + c.w + "." };
      }
      ghi(8, "Trong Q, cạnh nhỏ nhất là " + c.u + c.v + " = " + c.w + (q.length > 1 && q[1].w === c.w ? " (còn cạnh khác cũng bằng " + c.w + ": chọn đỉnh mới đứng trước theo thứ tự)" : "") + ".",
          { min: c.w, a: c.u, b: c.v }, ["min", "a", "b"], q, cauHoi);

      trongCay[c.v] = true;
      tong += c.w;
      soChon++;
      daLay.push(c.u + c.v + "(" + c.w + ")");
      for (var k in tt.dinh) if (tt.dinh[k] === "dang") tt.dinh[k] = "xong";
      tt.dinh[c.v] = "dang";
      tt.canh[DH.khoaCanh(g, c.u, c.v)] = "cay";
      q = ungVien();
      danhDauUngVien(q);
      ghi(11, "Thêm đỉnh " + c.v + " vào cây, tổng = " + (tong - c.w) + " + " + c.w + " = " + tong + ". Đỉnh " + c.v + " mới vào nên có thêm các cạnh mới nối ra ngoài.",
          { tong: tong, "trongCay": "{" + Object.keys(trongCay).length + " đỉnh}" }, ["tong", "trongCay"], q);
    }
    for (var d in tt.dinh) if (tt.dinh[d] === "dang") tt.dinh[d] = "xong";
    var daVao = 0;
    for (var kd in trongCay) daVao++;
    ghi(14, daVao < ds.length
        ? "Dừng: không còn cạnh nào nối cây ra ngoài, nhưng còn " + (ds.length - daVao) + " đỉnh chưa vào cây. Đồ thị KHÔNG liên thông nên không có cây khung chung; tổng trọng số phần đã nối = " + tong + "."
        : "Đủ " + ds.length + " đỉnh và " + (ds.length - 1) + " cạnh, xong! Tổng trọng số cây khung nhỏ nhất = " + tong + ".",
        { tong: tong }, ["tong"], q);
    return cacBuoc;
  }

  function ve(sanKhau, h) {
    DH.veDoThi(sanKhau, DT.mau[h.g], h.tt, h.phu);
  }

  var lyThuyet = `
    <h2>Cây bao trùm tối thiểu (MST - Minimum Spanning Tree)</h2>
    <p><b>Khái niệm:</b> cây bao trùm tối thiểu của một đồ thị có trọng số là một tập hợp các cạnh kết nối tất cả các đỉnh sao cho tổng trọng số của các cạnh là nhỏ nhất. MST không nhất thiết là duy nhất trong một đồ thị.</p>
    <h2>Thuật toán Dijkstra-Prim</h2>
    <h3>Giới thiệu</h3>
    <ul>
      <li>Thuật toán do Edsger Dijkstra và R.C. Prim tìm ra vào năm 1950 một cách độc lập để tìm cây bao trùm có tổng trọng số nhỏ nhất.</li>
      <li>Thuật toán sử dụng chiến lược <b>tham lam</b>: tại mỗi bước chọn phương án tốt nhất ở thời điểm hiện tại.</li>
      <li>Chiến lược như vậy thường không đảm bảo lời giải tối ưu toàn cục cho các bài toán. Tuy nhiên, đối với bài toán MST, giải thuật tham lam cho MST có tổng trọng số tối thiểu.</li>
    </ul>
    <h3>Giải thuật</h3>
    <ul>
      <li>Chọn một đỉnh A bắt đầu trong đồ thị.</li>
      <li>Xây dựng một tập hợp Q bao gồm các đỉnh được nối từ đỉnh A.</li>
      <li>Chọn đỉnh tiếp theo trong tập Q sao cho cạnh nối tới nó là nhỏ nhất.</li>
      <li>Tiếp tục thêm vào Q những đỉnh nối từ đỉnh thứ 2.</li>
      <li>Vòng lặp tiếp tục cho đến khi tất cả các đỉnh được duyệt qua.</li>
    </ul>
    <p>Bảng step by step gồm 3 phần: <b>MST</b> (các đỉnh đã vào cây và tổng trọng số), <b>Q</b> (các cạnh nối từ cây ra ngoài) và <b>L</b> (tập các đỉnh chưa xét).</p>
    <h3>Đánh giá giải thuật</h3>
    <p>Độ phức tạp phụ thuộc vào cách thực hiện độ ưu tiên ở hàng đợi Q. Nếu Q được thực hiện như một heap nhị phân thì thời gian tính toán là O(E lgV). Cài đặt bằng ma trận kề: O(n²).</p>`;

  window.AlgoViet.thuatToan["prim"] = {
    ten: "Prim (cây khung nhỏ nhất)",
    doPhucTap: "O(V²)",
    lyThuyet: lyThuyet,
    viDu: [],
    nhanDem: { soSanh: "cạnh đã so sánh", gan: "cạnh đã chọn" },
    dauVao: {
      nhan: "Đồ thị mẫu",
      tuNhap: { truong: [["bd","Bắt đầu từ"]], coHuong: false },
      mau: [
        { ten: "Bài tập 1: 8 đỉnh, từ C", du: { g: "W9", bd: "C" } },
        { ten: "Bài tập 2: 9 đỉnh a..i, từ a", du: { g: "P23", bd: "a" } },
        { ten: "Bài tập 3: 7 đỉnh, từ A", du: { g: "D7", bd: "A" } },
        { ten: "Bài tập 4: 8 đỉnh, từ A", du: { g: "K36", bd: "A" } }
      ]
    },
    cachLam: {
      prim: { ten: "Prim", code: code, tao: tao, ve: ve }
    },
    chuThich: {
      prim: [
        ["--xanh", "Đã vào cây"],
        ["--tt-so-sanh", "Đỉnh mới vào"],
        ["--dh-cho", "Cạnh đang xét (Q)"]
      ]
    }
  };
})();
