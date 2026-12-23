// =====================================================================
// KRUSKAL: cây khung nhỏ nhất, xét cạnh từ nhỏ đến lớn
// Dữ liệu vào: { g: tên đồ thị mẫu }
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var DH = window.AlgoViet.DoHoa;
  var DT = window.AlgoViet.doThi;

  var code = [
    "int Kruskal(Canh ds[], int m, int n) {",                   // 1
    "    sapXepTangDan(ds, m);",                                // 2
    "    for (int i = 0; i < n; i++) nhom[i] = i;",             // 3
    "    int tong = 0, dem = 0;",                               // 4
    "    for (int i = 0; i < m && dem < n - 1; i++) {",         // 5
    "        int a = nhom[ds[i].u], b = nhom[ds[i].v];",        // 6
    "        if (a != b) {",                                    // 7
    "            tong += ds[i].w; dem++;",                      // 8
    "            for (int k = 0; k < n; k++)",                  // 9
    "                if (nhom[k] == b) nhom[k] = a;",           // 10
    "        }",                                                // 11
    "    }",                                                    // 12
    "    return tong;",                                         // 13
    "}"                                                         // 14
  ];

  function tao(du) {
    var g = DT.mau[du.g], ds = DT.dsDinh(g), cacBuoc = [], tt = DT.ttMoi();
    var nhom = {}, tong = 0, dem = 0, soBo = 0;
    for (var i = 0; i < ds.length; i++) nhom[ds[i]] = ds[i];

    // Sắp các cạnh tăng dần (bằng nhau thì theo tên đỉnh)
    var canh = [];
    for (var c = 0; c < g.canh.length; c++) {
      var a = String(g.canh[c][0]), b = String(g.canh[c][1]);
      if (DT.soSanhTen(a, b) > 0) { var t = a; a = b; b = t; }
      canh.push({ u: a, v: b, w: g.canh[c][2], tt: "" });
    }
    canh.sort(function (p, q) { return p.w - q.w || DT.soSanhTen(p.u, q.u) || DT.soSanhTen(p.v, q.v); });

    function nhomTen(x) { return nhom[x]; }
    function khungPhu(dang) {
      var h = "";
      for (var i = 0; i < canh.length; i++) {
        var lop = canh[i].tt === "lay" ? "xong" : (canh[i].tt === "bo" ? "bo" : (i === dang ? "dang" : ""));
        h += '<span class="dh-o ' + lop + '">' + canh[i].u + canh[i].v + " = " + canh[i].w + "</span> ";
      }
      var cacNhom = {}, dsNhom = [];
      for (var j = 0; j < ds.length; j++) { var r = nhom[ds[j]]; (cacNhom[r] = cacNhom[r] || []).push(ds[j]); }
      for (var r2 in cacNhom) dsNhom.push('<span class="dh-o ' + (cacNhom[r2].length > 1 ? "cho" : "") + '">{' + cacNhom[r2].join(",") + "}</span>");
      return '<div class="dh-hang">' +
        DH.khoi("Các cạnh đã sắp tăng dần (xanh = lấy, gạch = bỏ)", '<div class="dh-hang-doi" style="border:0">' + h + "</div>") +
        DH.khoi("Các nhóm hiện tại | tổng = " + tong, '<div class="dh-hang-doi" style="border:0">' + dsNhom.join(" ") + "</div>") +
        "</div>";
    }
    function lamMauNhom() {   // huy hiệu = tên nhóm, đỉnh ở nhóm lớn được tô nhạt
      var dem2 = {};
      for (var i = 0; i < ds.length; i++) dem2[nhom[ds[i]]] = (dem2[nhom[ds[i]]] || 0) + 1;
      for (var j = 0; j < ds.length; j++) {
        tt.hh[ds[j]] = "nhóm " + nhom[ds[j]];
        tt.dinh[ds[j]] = dem2[nhom[ds[j]]] > 1 ? "vung" : "";
      }
    }
    function ghi(dong, giaiThich, bien, vuaDoi, dang, cauHoi) {
      lamMauNhom();
      cacBuoc.push({
        dong: dong, giaiThich: giaiThich, bien: bien, vuaDoi: vuaDoi,
        dem: { soSanh: dem + soBo, gan: dem },
        hinh: { g: du.g, tt: DT.saoTT(tt), phu: khungPhu(dang) },
        cauHoi: cauHoi || null
      });
    }

    ghi(2, "Sắp xếp tất cả cạnh theo trọng số tăng dần (dãy bên dưới hình). Ban đầu mỗi đỉnh là một NHÓM riêng (huy hiệu \"nhóm\" trên mỗi đỉnh).",
        { tong: 0, dem: 0 }, [], -1);

    for (var i2 = 0; i2 < canh.length && dem < ds.length - 1; i2++) {
      var e = canh[i2], gu = nhom[e.u], gv = nhom[e.v];
      var kh = DH.khoaCanh(g, e.u, e.v);
      tt.canh[kh] = "xet";
      var kc = e.u + e.v + " = " + e.w;
      var cauHoi = {
        tieuDe: "Xét cạnh " + kc + ". Đỉnh " + e.u + " ở nhóm " + gu + ", đỉnh " + e.v + " ở nhóm " + gv + ". Có lấy cạnh này không?",
        luaChon: ["Lấy", "Bỏ"], dung: gu !== gv ? 0 : 1,
        lyDo: gu !== gv ? "Hai đỉnh ở 2 nhóm khác nhau, nối vào không tạo chu trình, nên LẤY." : "Hai đỉnh đã cùng nhóm (đã nối với nhau), nối thêm sẽ tạo chu trình, nên BỎ."
      };
      ghi(6, "Xét cạnh " + kc + ": " + e.u + " thuộc nhóm " + gu + ", " + e.v + " thuộc nhóm " + gv + ".",
          { cạnh: e.u + e.v, "nhóm u": gu, "nhóm v": gv }, ["cạnh"], i2, cauHoi);

      if (gu !== gv) {
        tong += e.w; dem++; e.tt = "lay";
        tt.canh[kh] = "cay";
        for (var k = 0; k < ds.length; k++) if (nhom[ds[k]] === gv) nhom[ds[k]] = gu;
        ghi(8, "Khác nhóm, nên LẤY cạnh " + kc + " và gộp nhóm " + gv + " vào nhóm " + gu + ". MST có " + dem + "/" + (ds.length - 1) + " cạnh, tổng = " + tong + ".",
            { tong: tong, dem: dem }, ["tong", "dem"], i2);
      } else {
        soBo++; e.tt = "bo";
        tt.canh[kh] = "bo";
        ghi(7, "Cùng nhóm " + gu + ", nối thêm sẽ tạo chu trình, nên BỎ cạnh " + kc + " (nét đứt đỏ).",
            { tong: tong, dem: dem }, [], i2);
      }
    }
    ghi(13, dem < ds.length - 1
        ? "Đã xét hết cạnh nhưng mới lấy " + dem + " cạnh (< " + ds.length + " − 1). Đồ thị KHÔNG liên thông nên không có cây khung chung; tổng trọng số phần đã nối = " + tong + "."
        : "Đủ " + dem + " cạnh (= " + ds.length + " − 1), dừng! Các cạnh còn lại không cần xét nữa. Tổng trọng số MST = " + tong + ".",
        { tong: tong, dem: dem }, ["tong"], -1);
    return cacBuoc;
  }

  function ve(sanKhau, h) {
    DH.veDoThi(sanKhau, DT.mau[h.g], h.tt, h.phu);
  }

  var lyThuyet = `
    <h2>Thuật toán Kruskal</h2>
    <p><b>Giới thiệu:</b> khác với giải thuật Dijkstra-Prim bắt đầu với 1 đỉnh bất kì để xây dựng MST, thuật toán Kruskal tập trung vào các <b>cạnh</b> của đồ thị.</p>
    <h3>Giải thuật</h3>
    <ul>
      <li>Bắt đầu với MST rỗng.</li>
      <li>Thêm vào MST các cạnh có thứ tự tăng dần theo trọng số cho đến khi tất cả các đỉnh được kết nối (đủ n − 1 cạnh thì DỪNG).</li>
      <li>Cạnh nào tạo thành chu trình thì bỏ qua.</li>
    </ul>
    <h3>Cài đặt (theo slide): gán nhóm cho các đỉnh</h3>
    <ul>
      <li>Nếu cạnh mới xét lần đầu (hai đỉnh chưa có nhóm) thì gán nhóm mới.</li>
      <li>Nếu cạnh có 2 đỉnh ở 2 nhóm khác nhau thì gán tất cả các đỉnh cùng nhóm với đỉnh kết thúc thành nhóm của đỉnh bắt đầu.</li>
      <li>Nếu một đỉnh có nhóm, một đỉnh chưa có thì gán vào nhóm của đỉnh đang có.</li>
    </ul>
    <h3>Độ phức tạp</h3>
    <p>Thuật toán Kruskal có độ phức tạp là O(E lgE).</p>`;

  window.AlgoViet.thuatToan["kruskal"] = {
    ten: "Kruskal (cây khung nhỏ nhất)",
    doPhucTap: "O(E log E)",
    lyThuyet: lyThuyet,
    viDu: [],
    nhanDem: { soSanh: "cạnh đã xét", gan: "cạnh đã lấy" },
    dauVao: {
      nhan: "Đồ thị mẫu",
      tuNhap: { truong: [], coHuong: false },
      mau: [
        { ten: "Bài tập 1: 7 đỉnh", du: { g: "D7" } },
        { ten: "Bài tập 2: 8 đỉnh", du: { g: "K36" } },
        { ten: "Bài tập 3: 9 đỉnh a..i", du: { g: "P23" } }
      ]
    },
    cachLam: {
      kruskal: { ten: "Kruskal", code: code, tao: tao, ve: ve }
    },
    chuThich: {
      kruskal: [
        ["--xanh-nhat", "Nhóm có từ 2 đỉnh"],
        ["--tt-so-sanh", "Cạnh đang xét"],
        ["--xanh", "Cạnh đã lấy"],
        ["--tt-sai", "Cạnh bỏ (chu trình)"]
      ]
    }
  };
})();
