// =====================================================================
// GIẢI CỨU THÀNH PHỐ - PHẦN 1: CÁC THUẬT TOÁN
// Chỉ tính toán, không vẽ gì. Mỗi hàm chạy THẬT trên số liệu của tình huống và trả về:
//   giaTri : kết quả (phút, mét dây, lít nước, điểm...)
//   xet    : số lần xét cạnh / ô / món (đếm thật khi chạy)
//   buoc   : từng bước để chiếu lại: { chu: làm gì, vi: vì sao, bang: bảng số bên cạnh,
//            canh: {số cạnh: lớp màu}, nut: {đỉnh: lớp}, nhan: {đỉnh: chữ}, chuCanh: {số cạnh: chữ} }
//   bang   : { cot: [tên cột], hang: [{ o: [chữ từng ô], lop: "chon" | "xong" | "bo" | "" }] }
// Đồ thị g = { ten: [tên đỉnh], canh: [[a, b, trọng số], ...] }
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || {};
  var GC = (AlgoViet.giaiCuu = AlgoViet.giaiCuu || {});
  var VC = 1000000000;   // vô cực

  function sao(o) { var m = {}; for (var k in o) m[k] = o[k]; return m; }
  function saoBang(M) { var m = []; for (var i = 0; i < M.length; i++) m.push(M[i].slice()); return m; }
  function mang(n, x) { var a = []; for (var i = 0; i < n; i++) a.push(x); return a; }

  // Máy ghi các bước cho thuật toán đồ thị
  function taoGhi() {
    var gh = { canh: {}, nut: {}, nhan: {}, chuCanh: {}, buoc: [] };
    gh.ghi = function (chu, vi, bang) {
      gh.buoc.push({ chu: chu, vi: vi || "", bang: bang || null, canh: sao(gh.canh), nut: sao(gh.nut), nhan: sao(gh.nhan), chuCanh: sao(gh.chuCanh) });
    };
    return gh;
  }
  function dauKia(c, u) { return c[0] === u ? c[1] : (c[1] === u ? c[0] : -1); }
  function tenCanh(g, i) { return g.ten[g.canh[i][0]] + " – " + g.ten[g.canh[i][1]]; }
  function tongCanh(g, ds) { var t = 0; for (var i = 0; i < ds.length; i++) t += g.canh[ds[i]][2]; return t; }

  // Lần ngược từ đích về nguồn theo mảng "cạnh đã dùng để tới đỉnh"
  function lanNguoc(g, canhToi, s, t) {
    var dinh = [t], ds = [];
    while (t !== s) {
      ds.unshift(canhToi[t]);
      t = dauKia(g.canh[canhToi[t]], t);
      dinh.unshift(t);
    }
    return { dinh: dinh, canh: ds };
  }
  function tenDuong(g, dinh) { var s = ""; for (var i = 0; i < dinh.length; i++) s += (i ? " → " : "") + g.ten[dinh[i]]; return s; }
  function toDuong(gh, kq) { for (var i = 0; i < kq.canh.length; i++) gh.canh[kq.canh[i]] = "duong"; }

  // ---------- Dijkstra. t = -1: tính tới mọi đỉnh (ra cây đường đi ngắn nhất) ----------
  GC.dijkstra = function (g, s, t) {
    var n = g.ten.length, d = mang(n, VC), toi = mang(n, -1), xong = mang(n, false), cay = [], xet = 0, gh = taoGhi(), i;
    function bang(u) {
      var h = [];
      for (var i = 0; i < n; i++) h.push({
        o: [g.ten[i], d[i] < VC ? d[i] : "∞", toi[i] >= 0 ? g.ten[dauKia(g.canh[toi[i]], i)] : "–", xong[i] ? "đã chốt" : ""],
        lop: i === u ? "chon" : (xong[i] ? "xong" : "")
      });
      return { cot: ["Nơi", "d", "Đi từ", ""], hang: h };
    }
    d[s] = 0;
    gh.nhan[s] = "0"; gh.nut[s] = "dang";
    gh.ghi("Ghi 0 ở " + g.ten[s] + ", mọi nơi khác là ∞.", "d là quãng ngắn nhất TÌM ĐƯỢC TỚI LÚC NÀY. Mới đứng ở điểm xuất phát nên chưa biết đường tới đâu cả.", bang(-1));
    for (var lan = 0; lan < n; lan++) {
      var u = -1, ung = "";
      for (i = 0; i < n; i++) if (!xong[i] && d[i] < VC) {
        ung += (ung ? ", " : "") + g.ten[i] + " " + d[i];
        if (u < 0 || d[i] < d[u]) u = i;
      }
      if (u < 0) break;
      xong[u] = true;
      gh.nut[u] = "chon";
      if (toi[u] >= 0) { cay.push(toi[u]); gh.canh[toi[u]] = "lay"; }
      gh.ghi("Chốt " + g.ten[u] + " = " + d[u] + ".", "So các nơi chưa chốt: " + ung + ". Nhỏ nhất là " + g.ten[u] + ". Đi vòng qua nơi khác chỉ dài thêm, nên số này không giảm được nữa.", bang(u));
      gh.nut[u] = "xong";
      if (u === t) break;
      var tinh = "", ds = [];
      for (i = 0; i < g.canh.length; i++) {
        var v = dauKia(g.canh[i], u);
        if (v < 0 || xong[v]) continue;
        xet++;
        ds.push(i);
        var moi = d[u] + g.canh[i][2], cu = d[v] < VC ? d[v] : "∞";
        tinh += (tinh ? "\n" : "") + g.ten[v] + ": " + d[u] + " + " + g.canh[i][2] + " = " + moi;
        if (moi < d[v]) {
          d[v] = moi; toi[v] = i;
          gh.nhan[v] = String(moi); gh.nut[v] = "dang";
          tinh += ", nhỏ hơn " + cu + " → ghi " + moi;
        } else tinh += ", không nhỏ hơn " + cu + " → giữ " + cu;
      }
      if (ds.length) {
        for (i = 0; i < ds.length; i++) gh.canh[ds[i]] = "xet";
        gh.nut[u] = "chon";
        gh.ghi("Từ " + g.ten[u] + " nhìn sang các nơi kề chưa chốt.", tinh, bang(u));
        for (i = 0; i < ds.length; i++) gh.canh[ds[i]] = "";
        gh.nut[u] = "xong";
      }
    }
    var kq = { d: d, cay: cay, xet: xet, buoc: gh.buoc };
    if (t >= 0) {
      var dg = lanNguoc(g, toi, s, t);
      toDuong(gh, dg);
      kq.duong = dg; kq.giaTri = d[t];
      gh.ghi("Đường nhanh nhất: " + tenDuong(g, dg.dinh) + " = " + d[t] + ".", "Đứng ở " + g.ten[t] + ", đọc cột “Đi từ” để lần ngược về " + g.ten[s] + ".", bang(-1));
    } else {
      kq.giaTri = tongCanh(g, cay);
      gh.ghi("Nối xong cả " + n + " nơi, tổng = " + kq.giaTri + ".", "Mỗi nơi được nối theo đường ngắn nhất VỀ " + g.ten[s] + ", không phải theo cách tốn ít dây nhất.", bang(-1));
    }
    return kq;
  };

  // ---------- BFS: ít chặng nhất, không nhìn trọng số ----------
  GC.bfs = function (g, s, t) {
    var n = g.ten.length, toi = mang(n, -1), tham = mang(n, false), cay = [], hang = [s], xet = 0, gh = taoGhi();
    var tang = mang(n, 0);
    function bang() {
      var h = [];
      for (var i = 0; i < hang.length; i++) h.push({ o: [i + 1, g.ten[hang[i]], "tầng " + tang[hang[i]]], lop: "" });
      if (!h.length) h.push({ o: ["", "(trống)", ""], lop: "" });
      return { cot: ["Thứ tự", "Hàng đợi", ""], hang: h };
    }
    tham[s] = true; gh.nut[s] = "dang"; gh.nhan[s] = "0";
    gh.ghi("Cho " + g.ten[s] + " vào hàng đợi.", "BFS loang từng tầng: hết các nơi cách 1 chặng rồi mới tới 2 chặng. Nó KHÔNG nhìn con số trên đường.", bang());
    while (hang.length) {
      var u = hang.shift(), them = "", moi = [];
      for (var i = 0; i < g.canh.length; i++) {
        var v = dauKia(g.canh[i], u);
        if (v < 0) continue;
        xet++;
        if (tham[v]) continue;
        tham[v] = true; toi[v] = i; tang[v] = tang[u] + 1;
        cay.push(i); hang.push(v); moi.push(i);
        gh.canh[i] = "xet"; gh.nut[v] = "dang"; gh.nhan[v] = "tầng " + tang[v];
        them += (them ? ", " : "") + g.ten[v];
      }
      if (them) {
        gh.nut[u] = "chon";
        gh.ghi("Lấy " + g.ten[u] + " ra, thăm " + them + ".", "Các nơi này kề " + g.ten[u] + " và chưa ai thăm, nên xếp vào cuối hàng đợi.", bang());
        for (i = 0; i < moi.length; i++) gh.canh[moi[i]] = "lay";
      }
      gh.nut[u] = "xong";
      if (t >= 0 && tham[t]) break;
    }
    var kq = { cay: cay, xet: xet, buoc: gh.buoc };
    if (t >= 0) {
      kq.duong = lanNguoc(g, toi, s, t);
      kq.giaTri = tongCanh(g, kq.duong.canh);
      toDuong(gh, kq.duong);
      gh.ghi("Tới nơi: " + tenDuong(g, kq.duong.dinh) + ", tổng " + kq.giaTri + ".", "Đường này ít chặng nhất (" + kq.duong.canh.length + " chặng), nhưng ít chặng không có nghĩa là nhanh nhất.", bang());
    } else {
      kq.giaTri = tongCanh(g, cay);
      gh.ghi("Nối xong cả " + n + " nơi, tổng = " + kq.giaTri + ".", "Gặp đường nào trước thì lấy đường đó, không so dài ngắn.", bang());
    }
    return kq;
  };

  // ---------- Kruskal. Có s, t thì đi từ s tới t trên cây khung ----------
  GC.kruskal = function (g, s, t) {
    var n = g.ten.length, nhom = [], thuTu = [], tt = {}, cay = [], xet = 0, gh = taoGhi(), i, tong = 0;
    for (i = 0; i < n; i++) nhom.push(i);
    for (i = 0; i < g.canh.length; i++) thuTu.push(i);
    thuTu.sort(function (a, b) { return g.canh[a][2] - g.canh[b][2] || a - b; });
    // Mỗi đỉnh mang số nhóm. Nối hai nhóm: mọi đỉnh nhóm b đổi sang nhóm a
    function ghiNhom() { for (var v = 0; v < n; v++) gh.nhan[v] = "nhóm " + (nhom[v] + 1); }
    function bang(dang) {
      var h = [];
      for (var q = 0; q < thuTu.length; q++) h.push({
        o: [tenCanh(g, thuTu[q]), g.canh[thuTu[q]][2], tt[thuTu[q]] || ""],
        lop: thuTu[q] === dang ? "chon" : (tt[thuTu[q]] === "✔ lấy" ? "xong" : (tt[thuTu[q]] ? "bo" : ""))
      });
      return { cot: ["Cạnh (nhẹ → nặng)", "Số", ""], hang: h };
    }
    ghiNhom();
    gh.ghi("Sắp " + g.canh.length + " cạnh từ nhẹ tới nặng.", "Lúc đầu mỗi nơi là một nhóm riêng. Hai nơi cùng nhóm nghĩa là đã nối được với nhau.", bang(-1));
    for (i = 0; i < thuTu.length && cay.length < n - 1; i++) {
      var e = thuTu[i], c = g.canh[e], a = nhom[c[0]], b = nhom[c[1]];
      xet++;
      if (a !== b) {
        var it = Math.min(a, b), nhieu = Math.max(a, b);
        for (var v = 0; v < n; v++) if (nhom[v] === nhieu) nhom[v] = it;
        cay.push(e); tong += c[2]; tt[e] = "✔ lấy";
        gh.canh[e] = "xet"; gh.nut[c[0]] = "chon"; gh.nut[c[1]] = "chon";
        ghiNhom();
        gh.ghi("LẤY " + tenCanh(g, e) + " (" + c[2] + "). Tổng = " + tong + ".", "Đây là cạnh nhẹ nhất còn lại. Hai đầu khác nhóm (" + (a + 1) + " và " + (b + 1) + ") nên nối vào không tạo vòng. Gộp thành nhóm " + (it + 1) + ".", bang(e));
        gh.canh[e] = "lay";
      } else {
        tt[e] = "✖ bỏ";
        gh.canh[e] = "loai"; gh.nut[c[0]] = "chon"; gh.nut[c[1]] = "chon";
        gh.ghi("BỎ " + tenCanh(g, e) + " (" + c[2] + ").", "Hai đầu đã cùng nhóm " + (a + 1) + ", tức là đã có đường nối. Thêm cạnh này sẽ thành vòng, tốn thêm mà không nối được nơi mới.", bang(e));
        gh.canh[e] = "bo";
      }
      gh.nut[c[0]] = "xong"; gh.nut[c[1]] = "xong";
    }
    gh.nhan = {};
    gh.ghi("Đủ " + (n - 1) + " cạnh, dừng. Tổng = " + tong + ".", n + " nơi chỉ cần " + (n - 1) + " cạnh là nối liền hết.", bang(-1));
    var kq = { giaTri: tong, cay: cay, xet: xet, buoc: gh.buoc };
    if (t !== undefined) {
      // Trên cây chỉ có đúng 1 đường từ s tới t: loang từ s, chỉ đi cạnh của cây
      var toi = mang(n, -1), hang = [s], tham = mang(n, false);
      tham[s] = true;
      while (hang.length) {
        var u = hang.shift();
        for (i = 0; i < cay.length; i++) {
          var w = dauKia(g.canh[cay[i]], u);
          if (w >= 0 && !tham[w]) { tham[w] = true; toi[w] = cay[i]; hang.push(w); }
        }
      }
      kq.duong = lanNguoc(g, toi, s, t);
      kq.giaTri = tongCanh(g, kq.duong.canh);
      toDuong(gh, kq.duong);
      gh.ghi("Đi trên cây: " + tenDuong(g, kq.duong.dinh) + " = " + kq.giaTri + ".", "Các đường khác đã bị bỏ, trên cây chỉ còn một lối duy nhất giữa hai nơi, dù nó có vòng.", bang(-1));
    }
    return kq;
  };

  // ---------- Prim ----------
  GC.prim = function (g, s) {
    var n = g.ten.length, trong = mang(n, false), cay = [], tong = 0, xet = 0, gh = taoGhi(), i;
    function bang(ds, chon) {
      var h = [];
      for (var q = 0; q < ds.length; q++) h.push({ o: [tenCanh(g, ds[q]), g.canh[ds[q]][2]], lop: ds[q] === chon ? "chon" : "" });
      return { cot: ["Cạnh từ cây ra ngoài", "Số"], hang: h };
    }
    trong[s] = true; gh.nut[s] = "xong";
    gh.ghi("Bắt đầu cây từ " + g.ten[s] + ".", "Prim nuôi MỘT cây lớn dần, mỗi lần kéo thêm một nơi mới vào.", null);
    while (cay.length < n - 1) {
      var tot = -1, ds = [];
      for (i = 0; i < g.canh.length; i++) {
        var c = g.canh[i];
        xet++;
        if (trong[c[0]] === trong[c[1]]) continue;
        ds.push(i);
        if (tot < 0 || c[2] < g.canh[tot][2]) tot = i;
      }
      ds.sort(function (a, b) { return g.canh[a][2] - g.canh[b][2] || a - b; });
      for (i = 0; i < ds.length; i++) gh.canh[ds[i]] = "ung";
      var moi = trong[g.canh[tot][0]] ? g.canh[tot][1] : g.canh[tot][0];
      trong[moi] = true; cay.push(tot); tong += g.canh[tot][2];
      gh.canh[tot] = "xet"; gh.nut[moi] = "chon";
      gh.ghi("Kéo " + g.ten[moi] + " vào cây (" + g.canh[tot][2] + "). Tổng = " + tong + ".", "Có " + ds.length + " cạnh nối cây ra ngoài (nét đứt). Nhẹ nhất là " + tenCanh(g, tot) + " = " + g.canh[tot][2] + ".", bang(ds, tot));
      for (i = 0; i < ds.length; i++) gh.canh[ds[i]] = "";
      gh.canh[tot] = "lay"; gh.nut[moi] = "xong";
    }
    gh.ghi("Cả " + n + " nơi đã vào cây. Tổng = " + tong + ".", "Đủ " + (n - 1) + " cạnh, không có vòng nào.", null);
    return { giaTri: tong, cay: cay, xet: xet, buoc: gh.buoc };
  };

  // ---------- Floyd-Warshall ----------
  GC.floyd = function (g, s, t) {
    var n = g.ten.length, d = [], toi = [], xet = 0, gh = taoGhi(), i, j, k;
    for (i = 0; i < n; i++) { d.push(mang(n, VC)); toi.push(mang(n, -1)); d[i][i] = 0; }
    for (i = 0; i < g.canh.length; i++) {
      var c = g.canh[i];
      d[c[0]][c[1]] = c[2]; d[c[1]][c[0]] = c[2];
      toi[c[0]][c[1]] = i; toi[c[1]][c[0]] = i;     // toi[i][j] = cạnh cuối cùng trên đường i -> j
    }
    function bang(cu) {
      var h = [];
      for (var q = 0; q < n; q++) if (q !== s) h.push({ o: [g.ten[q], d[s][q] < VC ? d[s][q] : "∞"], lop: cu && cu[q] !== d[s][q] ? "chon" : "" });
      return { cot: ["Từ " + g.ten[s] + " tới", "d"], hang: h };
    }
    gh.nut[s] = "dang"; gh.nut[t] = "dang";
    gh.ghi("Lập bảng d " + n + " × " + n + " cho MỌI cặp nơi.", "Ban đầu chỉ biết đường đi thẳng. Chưa có đường thẳng thì ghi ∞. Bảng bên chỉ trích một hàng của ma trận.", bang());
    for (k = 0; k < n; k++) {
      var doi = 0, cu = d[s].slice();
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
        xet++;
        if (d[i][k] + d[k][j] < d[i][j]) { d[i][j] = d[i][k] + d[k][j]; toi[i][j] = toi[k][j]; doi++; }
      }
      gh.nut[k] = "chon";
      gh.ghi("Cho phép ghé qua " + g.ten[k] + ": " + doi + " ô ngắn lại.", "Với mỗi cặp i, j hỏi: đi i → " + g.ten[k] + " → j có ngắn hơn đường đang có không? Có thì ghi lại. Xét đủ " + n * n + " cặp.", bang(cu));
      gh.nut[k] = "xong";
    }
    var dg = lanNguoc(g, toi[s], s, t);
    toDuong(gh, dg);
    gh.ghi("Đọc bảng: " + tenDuong(g, dg.dinh) + " = " + d[s][t] + ".", "Có đủ đáp án cho mọi cặp, nhưng ở đây chỉ dùng tới một cặp.", bang());
    return { giaTri: d[s][t], duong: dg, xet: xet, buoc: gh.buoc };
  };

  // ---------- Luồng. kieu: "ek" (có cạnh ngược), "khong-nguoc", "ngan" (1 tuyến ngắn), "rong" (1 tuyến rộng) ----------
  // Cạnh có hướng [a, b, sức chứa]
  GC.luong = function (g, s, t, kieu) {
    var n = g.ten.length, m = g.canh.length, f = mang(m, 0), xet = 0, tong = 0, gh = taoGhi(), i, lan = 0;
    function con(i, xuoi) { return xuoi ? g.canh[i][2] - f[i] : f[i]; }     // chỗ còn trống
    function capNhat() {
      for (var q = 0; q < m; q++) {
        gh.canh[q] = f[q] === 0 ? "" : (f[q] === g.canh[q][2] ? "day" : "chay");
        gh.chuCanh[q] = f[q] + "/" + g.canh[q][2];
      }
    }
    var dsLan = [];
    function bang() {
      var h = [];
      for (var q = 0; q < dsLan.length; q++) h.push({ o: dsLan[q], lop: q === dsLan.length - 1 ? "chon" : "" });
      return h.length ? { cot: ["Lần", "Đường nước đi", "Thêm", "Tổng"], hang: h } : null;
    }
    capNhat();
    gh.nut[s] = "dang"; gh.nut[t] = "dang";
    gh.ghi("Mọi ống đang rỗng.", "Số trên ống là: đang chảy / sức chứa. Việc cần làm là tìm một đường từ Hồ nước về Khu dân cư mà ống nào cũng còn chỗ.", null);

    // Tìm 1 đường còn chỗ. Trả về mảng "tới đỉnh v bằng cạnh nào" hoặc null
    function tim() {
      var toi = mang(n, null), tham = mang(n, false), ds = [s], u, v, q;
      tham[s] = true;
      if (kieu === "ngan" || kieu === "rong") {
        // Biến thể Dijkstra: "ngan" cộng độ dài ống, "rong" lấy đoạn hẹp nhất to nhất có thể
        var diem = mang(n, -VC), xong = mang(n, false);
        diem[s] = kieu === "rong" ? VC : 0;
        while (true) {
          u = -1;
          for (q = 0; q < n; q++) if (!xong[q] && diem[q] > -VC && (u < 0 || diem[q] > diem[u])) u = q;
          if (u < 0) break;
          xong[u] = true;
          for (q = 0; q < m; q++) if (g.canh[q][0] === u) {
            v = g.canh[q][1]; xet++;
            var moi = kieu === "rong" ? Math.min(diem[u], g.canh[q][2]) : diem[u] - g.dai[q];
            if (!xong[v] && moi > diem[v]) { diem[v] = moi; toi[v] = { i: q, xuoi: true }; }
          }
        }
        return toi[t] ? toi : null;
      }
      if (kieu === "khong-nguoc") {
        // DFS: cứ thấy ống xuôi còn chỗ là đi tiếp, không bao giờ trả nước lại
        var di = function (u) {
          tham[u] = true;
          if (u === t) return true;
          for (var q = 0; q < m; q++) {
            if (g.canh[q][0] !== u) continue;
            xet++;
            var v = g.canh[q][1];
            if (tham[v] || con(q, true) <= 0) continue;
            toi[v] = { i: q, xuoi: true };
            if (di(v)) return true;
          }
          return false;
        };
        if (!di(s)) toi[t] = null;
        return { toi: toi, tham: tham };
      }
      while (ds.length) {                                 // BFS trên mạng còn trống, đi được cả cạnh ngược
        u = ds.shift();
        for (q = 0; q < m; q++) {
          var xuoi = g.canh[q][0] === u;
          if (!xuoi && g.canh[q][1] !== u) continue;
          xet++;
          v = xuoi ? g.canh[q][1] : g.canh[q][0];
          if (!tham[v] && con(q, xuoi) > 0) { tham[v] = true; toi[v] = { i: q, xuoi: xuoi }; ds.push(v); }
        }
      }
      return { toi: toi, tham: tham };
    }

    var cuoi = null;
    while (true) {
      var r = tim(), toi = r && r.toi ? r.toi : r;
      cuoi = r;
      if (!toi || !toi[t]) break;
      var v = t, day = VC, dinh = [t], ds = [], nguoc = false;
      while (v !== s) {
        var e = toi[v];
        day = Math.min(day, con(e.i, e.xuoi));
        ds.unshift(e);
        if (!e.xuoi) nguoc = true;
        v = e.xuoi ? g.canh[e.i][0] : g.canh[e.i][1];
        dinh.unshift(v);
      }
      lan++;
      var conCho = "";
      for (i = 0; i < ds.length; i++) {
        gh.canh[ds[i].i] = ds[i].xuoi ? "duong" : "nguoc";
        conCho += (i ? ", " : "") + con(ds[i].i, ds[i].xuoi);
      }
      gh.ghi("Lần " + lan + ": tìm được đường " + tenDuong(g, dinh) + ".",
        (nguoc ? "Đoạn TÍM đi ngược chiều ống: không phải nước chảy ngược, mà là RÚT BỚT nước đã bơm để nhường sang đường khác.\n" : "") +
        "Chỗ còn trống từng đoạn: " + conCho + ". Bơm được nhiều nhất bằng chỗ hẹp nhất: " + day + ".", bang());
      for (i = 0; i < ds.length; i++) f[ds[i].i] += ds[i].xuoi ? day : -day;
      tong += day;
      dsLan.push([lan, tenDuong(g, dinh), "+" + day, tong]);
      capNhat();
      gh.nhan[t] = String(tong);
      gh.ghi("Bơm thêm " + day + ". Tổng = " + tong + ".", "Ống xanh đậm là ống đã đầy, lần sau không đi qua được nữa.", bang());
      if (kieu === "ngan" || kieu === "rong") break;
    }
    capNhat();
    var kq = { giaTri: tong, luong: f, xet: xet, lan: lan, cat: [] };
    if (kieu === "ek") {
      var cat = "";
      for (i = 0; i < m; i++) if (cuoi.tham[g.canh[i][0]] && !cuoi.tham[g.canh[i][1]]) {
        kq.cat.push(i); gh.canh[i] = "cat";
        cat += (cat ? " + " : "") + g.canh[i][2];
      }
      gh.ghi("Hết đường, dừng. Nhiều nhất là " + tong + ".", "Các ống ĐỎ đều đã đầy và chặn hết lối từ Hồ về. Cộng sức chứa: " + cat + " = " + tong + ", đúng bằng lượng nước, nên không thể hơn.", bang());
    } else if (kieu === "khong-nguoc") gh.ghi("Không còn đường trống, dừng ở " + tong + ".", "Bị kẹt vì nước đã bơm thì không rút lại được để nhường đường.", bang());
    else gh.ghi("Dừng ở " + tong + ".", "Chỉ dùng một tuyến, các ống khác bỏ không.", bang());
    kq.buoc = gh.buoc;
    return kq;
  };

  // ---------- Phân công. bước = { chu, M, o: {"i,j": lớp}, hang: {}, cot: {} } ----------
  function tongViec(M, chon) { var t = 0; for (var i = 0; i < chon.length; i++) t += M[i][chon[i]]; return t; }
  function oChon(chon) { var o = {}; for (var i = 0; i < chon.length; i++) if (chon[i] >= 0) o[i + "," + chon[i]] = "chon"; return o; }

  GC.hungarian = function (goc) {
    var M = saoBang(goc), n = M.length, xet = 0, buoc = [], i, j;
    function ghi(chu, vi, o, hang, cot) { buoc.push({ chu: chu, vi: vi, M: saoBang(M), o: o || {}, hang: hang || {}, cot: cot || {} }); }
    ghi("Bảng số phút: hàng là đội, cột là việc.", "Mục tiêu: chọn mỗi hàng một ô, mỗi cột một ô, tổng nhỏ nhất. Ý tưởng là biến bảng cho tới khi chọn được toàn số 0.");
    var tru = [];
    for (i = 0; i < n; i++) {
      var nho = VC;
      for (j = 0; j < n; j++) { xet++; nho = Math.min(nho, M[i][j]); }
      for (j = 0; j < n; j++) M[i][j] -= nho;
      tru.push(nho);
    }
    ghi("Mỗi HÀNG trừ số nhỏ nhất của hàng: " + tru.join(", ") + ".", "Đội nào cũng phải làm một việc, nên trừ cả hàng cùng một số thì mọi phương án giảm như nhau, cách tốt nhất vẫn là cách đó. Giờ mỗi hàng có ít nhất một số 0.");
    tru = [];
    for (j = 0; j < n; j++) {
      var nhoC = VC;
      for (i = 0; i < n; i++) { xet++; nhoC = Math.min(nhoC, M[i][j]); }
      for (i = 0; i < n; i++) M[i][j] -= nhoC;
      tru.push(nhoC);
    }
    ghi("Mỗi CỘT trừ số nhỏ nhất của cột: " + tru.join(", ") + ".", "Lý do giống bước trên. Giờ cột nào cũng có số 0.");
    while (true) {
      // Tìm cách phủ mọi số 0 bằng ít đường kẻ nhất: thử từng tập hàng (n nhỏ nên thử hết được)
      var tot = null;
      for (var tap = 0; tap < (1 << n); tap++) {
        var h = {}, c = {}, dem = 0;
        for (i = 0; i < n; i++) if (tap & (1 << i)) { h[i] = 1; dem++; }
        for (j = 0; j < n; j++) for (i = 0; i < n; i++) if (M[i][j] === 0 && !h[i] && !c[j]) { c[j] = 1; dem++; }
        if (!tot || dem < tot.dem) tot = { h: h, c: c, dem: dem };
      }
      xet += n * n;
      ghi("Kẻ ít đường nhất để che hết số 0: " + tot.dem + " đường.", tot.dem < n ? "Mới " + tot.dem + " đường, ít hơn " + n + ", nghĩa là các số 0 còn dồn chung hàng hoặc cột, chưa chia đủ cho " + n + " đội. Phải tạo thêm số 0." : "Đủ " + n + " đường, nghĩa là chọn được " + n + " số 0 không trùng hàng, không trùng cột.", {}, tot.h, tot.c);
      if (tot.dem >= n) break;
      var k = VC;
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) { xet++; if (!tot.h[i] && !tot.c[j]) k = Math.min(k, M[i][j]); }
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
        if (!tot.h[i] && !tot.c[j]) M[i][j] -= k;
        if (tot.h[i] && tot.c[j]) M[i][j] += k;
      }
      ghi("Tạo thêm số 0 bằng số " + k + ".", k + " là số nhỏ nhất chưa bị kẻ. Ô chưa kẻ thì trừ " + k + ", ô bị kẻ hai lần thì cộng " + k + ", ô kẻ một lần giữ nguyên.", {}, tot.h, tot.c);
    }
    // Chọn n số 0, mỗi hàng mỗi cột một số (thử và quay lui)
    var chon = mang(n, -1), dung = mang(n, false);
    function xep(i) {
      if (i === n) return true;
      for (var j = 0; j < n; j++) if (M[i][j] === 0 && !dung[j]) {
        dung[j] = true; chon[i] = j;
        if (xep(i + 1)) return true;
        dung[j] = false;
      }
      return false;
    }
    xep(0);
    ghi("Chọn " + n + " số 0, mỗi hàng và mỗi cột một số.", "Bảng không có số âm, nên tổng bằng 0 là nhỏ nhất có thể.", oChon(chon));
    M = saoBang(goc);
    var tong = tongViec(goc, chon);
    ghi("Nhìn lại bảng gốc: tổng " + tong + " phút.", "Giữ đúng vị trí các ô vừa chọn, cộng số phút thật.", oChon(chon));
    return { giaTri: tong, chon: chon, xet: xet, buoc: buoc };
  };

  // kieu: "tham-lam" (mỗi đội lấy việc nhanh nhất còn lại), "thu-tu" (đội i làm việc i), "vet-can" (thử hết n!)
  GC.phanCong = function (M, kieu, tenDoi, tenViec) {
    var n = M.length, chon = mang(n, -1), dung = mang(n, false), xet = 0, buoc = [], i, j;
    function ghi(chu, vi, ds) { buoc.push({ chu: chu, vi: vi, M: M, o: oChon(ds || chon), hang: {}, cot: {} }); }
    ghi("Bảng số phút: hàng là đội, cột là việc.", "Mỗi đội một việc, mỗi việc một đội.");
    if (kieu === "vet-can") {
      var tot = null, dem = 0, thu = mang(n, -1);
      var hoanVi = function (i) {
        if (i === n) {
          dem++; xet += n;
          var t = tongViec(M, thu);
          if (!tot || t < tot.t) { tot = { t: t, chon: thu.slice() }; ghi("Cách thứ " + dem + ": tổng " + t + " phút.", "Tốt hơn mọi cách đã thử nên ghi nhớ lại. Các cách tệ hơn được bỏ qua, không chiếu.", tot.chon); }
          return;
        }
        for (var j = 0; j < n; j++) if (!dung[j]) { dung[j] = true; thu[i] = j; hoanVi(i + 1); dung[j] = false; }
      };
      hoanVi(0);
      chon = tot.chon;
      ghi("Thử hết " + dem + " cách. Tốt nhất " + tot.t + " phút.", n + "! = " + dem + " cách. Đã thử hết nên chắc chắn đúng, nhưng thêm đội là số cách tăng vọt.");
    } else {
      for (i = 0; i < n; i++) {
        var ch = -1;
        if (kieu === "thu-tu") { ch = i; xet++; }
        else for (j = 0; j < n; j++) { xet++; if (!dung[j] && (ch < 0 || M[i][j] < M[i][ch])) ch = j; }
        dung[ch] = true; chon[i] = ch;
        ghi(tenDoi[i] + " nhận " + tenViec[ch] + " (" + M[i][ch] + " phút).", kieu === "thu-tu" ? "Cứ theo danh sách mà chia." : "Đây là việc nhanh nhất của đội này trong những việc CÒN LẠI.");
      }
      ghi("Tổng " + tongViec(M, chon) + " phút.", kieu === "thu-tu" ? "Không so sánh con số nào cả." : "Đội sau phải nhận việc còn thừa, dù làm rất chậm.");
    }
    return { giaTri: tongViec(M, chon), chon: chon, xet: xet, buoc: buoc };
  };

  // ---------- Ba lô. mon = [{ ten, kg, diem }], kieu: "ti-le", "gia-tri", "nhe", "nguyen" (quy hoạch động 0/1) ----------
  // bước = { chu, lay: [kg đã lấy của từng món], diem, kg }
  GC.baLo = function (mon, W, kieu) {
    var n = mon.length, lay = mang(n, 0), con = W, diem = 0, xet = 0, buoc = [], i, w;
    function tron(x) { return Math.round(x * 10) / 10; }
    function ghi(chu, vi, bang) { buoc.push({ chu: chu, vi: vi, bang: bang || null, lay: lay.slice(), diem: tron(diem), kg: W - con }); }
    if (kieu === "nguyen") {
      // F[i][w] = điểm cao nhất khi chỉ dùng i món đầu và sức chứa w
      var F = [mang(W + 1, 0)];
      ghi("Lập bảng F[món][sức chứa].", "Cách này coi mỗi món chỉ có LẤY HẾT hoặc BỎ, không chia nhỏ.");
      for (i = 1; i <= n; i++) {
        F.push(mang(W + 1, 0));
        for (w = 0; w <= W; w++) {
          xet++;
          F[i][w] = F[i - 1][w];
          if (w >= mon[i - 1].kg) F[i][w] = Math.max(F[i][w], F[i - 1][w - mon[i - 1].kg] + mon[i - 1].diem);
        }
        ghi("Xét thêm " + mon[i - 1].ten + ": tốt nhất " + F[i][W] + " điểm.", "Với mỗi sức chứa, so hai khả năng: bỏ món này, hoặc lấy cả món rồi dùng phần chỗ còn lại.");
      }
      w = W;
      for (i = n; i > 0; i--) if (F[i][w] !== F[i - 1][w]) { lay[i - 1] = mon[i - 1].kg; w -= mon[i - 1].kg; con -= mon[i - 1].kg; diem += mon[i - 1].diem; }
      ghi("Lấy " + (W - con) + "/" + W + " kg, được " + diem + " điểm.", "Lần ngược bảng để biết món nào đã được lấy. Chỗ trống không nhét vừa nguyên món thì đành bỏ.");
      return { giaTri: diem, lay: lay, kg: W - con, xet: xet, buoc: buoc };
    }
    var tt = [];
    for (i = 0; i < n; i++) tt.push(i);
    tt.sort(function (a, b) {
      xet++;
      if (kieu === "gia-tri") return mon[b].diem - mon[a].diem || a - b;
      if (kieu === "nhe") return mon[a].kg - mon[b].kg || a - b;
      return mon[b].diem / mon[b].kg - mon[a].diem / mon[a].kg || a - b;
    });
    function bang(dang) {
      var h = [];
      for (var q = 0; q < n; q++) { var x = mon[tt[q]]; h.push({ o: [x.ten, x.diem, x.kg, tron(x.diem / x.kg)], lop: q === dang ? "chon" : (q < dang ? "xong" : "") }); }
      return { cot: ["Món", "Điểm", "Kg", "Điểm/kg"], hang: h };
    }
    ghi("Sắp hàng theo " + (kieu === "ti-le" ? "điểm/kg giảm dần" : (kieu === "nhe" ? "khối lượng tăng dần" : "điểm giảm dần")) + ".",
      kieu === "ti-le" ? "Chỗ trên thuyền có hạn, nên hỏi: mỗi kg chỗ đó đổi được bao nhiêu điểm?" : (kieu === "nhe" ? "Nghĩ rằng món nhẹ thì chở được nhiều món." : "Nghĩ rằng món nhiều điểm nhất thì đáng lấy nhất."), bang(-1));
    for (i = 0; i < n && con > 0; i++) {
      var m = mon[tt[i]], kg = Math.min(con, m.kg);
      xet++;
      lay[tt[i]] = kg; con -= kg; diem += m.diem * kg / m.kg;
      ghi((kg === m.kg ? "Lấy hết " : "Lấy một phần ") + m.ten + ": " + kg + " kg. Tổng " + tron(diem) + " điểm.",
        kg === m.kg ? "Đứng đầu trong số còn lại, và thuyền còn đủ chỗ. Còn trống " + con + " kg." : "Thuyền chỉ còn " + kg + " kg nên lấy " + kg + "/" + m.kg + " kg: " + m.diem + " × " + kg + "/" + m.kg + " = " + tron(m.diem * kg / m.kg) + " điểm.", bang(i));
    }
    return { giaTri: tron(diem), lay: lay, kg: W - con, xet: xet, buoc: buoc };
  };
})();
