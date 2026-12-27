// =====================================================================
// SÁU BÀI ĐỒ THỊ, TỰ ĐIỀN TỪNG BƯỚC RỒI BẤM KIỂM TRA (trang stepbystep/)
//
// AlgoViet.tuLam.giai[id](du) làm sẵn bài, trả về cùng dạng với sap-xep.js, khác ở chỗ hình là bảng tô màu tt cho do-hoa.js:
//   ttDau, dong[i].tt, ttCuoi; dong[i].gan = lựa chọn khác cũng nhỏ nhất; cuoi = [{ nhan, loai, o }] các ô kết luận
//   loại ô: dinh (một đỉnh), day (nhiều đỉnh theo thứ tự), tap (nhiều đỉnh, thứ tự nào cũng được), canh (kéo cạnh vào), so, lay (nút Lấy / Bỏ), kc (số, để trống nếu là ∞ hoặc đã chốt), duong
//   vo = { cot, dong: [{ tu: hiện sau bước thứ mấy, o: [chữ từng cột] }] } bảng ghi vở giống file Excel trên lớp
//   khay = [[u, v, trọng số]] các cạnh để kéo; ban = đổi khi cột thay đổi, để không đọc nhầm bài đã lưu kiểu cũ
// Luồng cực đại: mỗi dòng là một lần tìm đường; hình là { g, tt } vì đồ thị đổi sau mỗi lần.
// Việc chấm và vẽ nằm ở bang.js, riêng BFS và DFS ở duyet.js, luồng cực đại ở luong.js.
// Luật chọn (bằng nhau thì theo tên đỉnh) và đề mẫu giống js/thuat-toan/*.js.
// =====================================================================
(function () {
  var AV = window.AlgoViet, DT = AV.doThi, DH = AV.DoHoa, giai = AV.tuLam.giai;
  function b(s) { return "<b>" + s + "</b>"; }
  function ten(ds) { return ds.length ? ds.join(" ") : "rỗng"; }

  function duyet(du, laStack) {
    var g = DT.mau[du.g], tt = DT.ttMoi(), cho = [{ v: du.bd }], da = {}, thuTu = [], dong = [], n = DT.dsDinh(g).length, noi = g.coHuong ? "có mũi tên đi tới" : "kề";
    if (!laStack) da[du.bd] = true;
    function hang() { var r = cho.map(function (p) { return p.v; }); return laStack ? r.reverse() : r; }
    tt.dinh[du.bd] = "cho";
    var dau = DT.saoTT(tt);
    while (cho.length && !(laStack && thuTu.length === n)) {
      var p = laStack ? cho.pop() : cho.shift(), u = p.v, moi = [], loi;
      for (var k in tt.dinh) if (tt.dinh[k] === "dang") tt.dinh[k] = "xong";
      if (laStack && da[u]) loi = "Lấy " + u + " ở trên cùng. " + u + " đã duyệt rồi nên bỏ qua, không bỏ gì vào stack.";
      else {
        da[u] = true; thuTu.push(u); tt.dinh[u] = "dang";
        if (p.tu !== undefined) tt.canh[DH.khoaCanh(g, p.tu, u)] = "cay";
        DT.ke(g, u).forEach(function (q) { if (!da[q[0]] && moi.indexOf(q[0]) < 0) moi.push(q[0]); });
        if (laStack) moi.reverse();
        moi.forEach(function (v) { if (!laStack) da[v] = true; cho.push({ v: v, tu: u }); tt.dinh[v] = "cho"; });
        loi = "Lấy " + u + (laStack ? " ở trên cùng. " : " ở đầu hàng. ") + (moi.length
          ? "Các đỉnh " + noi + " chưa " + (laStack ? "duyệt" : "đánh dấu") + ", bỏ vào lần lượt: " + moi.join(", ") + "."
          : "Không còn đỉnh " + noi + " nào chưa " + (laStack ? "duyệt" : "đánh dấu") + " nên không bỏ thêm gì.");
      }
      dong.push({ o: [u, moi.slice(), hang()], giai: loi + " Còn lại: " + ten(hang()) + ".", tt: DT.saoTT(tt) });
    }
    return {
      dau: ["", du.bd, du.bd], ttDau: dau, dong: dong, ket: "Thứ tự duyệt: " + thuTu.join(" → ") + "."
    };
  }
  giai.bfs = function (du) { return duyet(du, false); };
  giai.dfs = function (du) { return duyet(du, true); };

  // các cạnh để kéo, xếp theo tên cho khỏi lộ thứ tự chọn
  function khay(g) {
    return g.canh.map(function (c) { var x = String(c[0]), y = String(c[1]); return DT.soSanhTen(x, y) > 0 ? [y, x, c[2]] : [x, y, c[2]]; })
      .sort(function (p, q) { return DT.soSanhTen(p[0], q[0]) || DT.soSanhTen(p[1], q[1]) || p[2] - q[2]; });
  }

  // Bảng ghi vở của Prim và Kruskal: MST là các cạnh đã lấy, V là các đỉnh chưa nằm trong MST
  function voCay(ds, dau) {
    var canh = [], trong = dau ? [dau] : [], vo = { cot: ["MST", "V"], dong: [] };
    function ghi(tu) {
      var con = ds.filter(function (v) { return trong.indexOf(v) < 0; });
      vo.dong.push({ tu: tu, o: [canh.length ? canh.join(", ") : "Rỗng", con.length ? con.join(", ") : "Rỗng"] });
    }
    ghi(0);
    return { vo: vo, them: function (tu, u, v) { canh.push(u + v); trong.push(u, v); ghi(tu); } };
  }

  giai.prim = function (du) {
    var g = DT.mau[du.g], ds = DT.dsDinh(g), tt = DT.ttMoi(), trong = {}, tong = 0, dong = [], c, so = voCay(ds, du.bd);
    trong[du.bd] = true; tt.dinh[du.bd] = "nguon";
    var dau = DT.saoTT(tt);
    function ungVien() {
      var kq = [];
      ds.forEach(function (u) { if (trong[u]) DT.ke(g, u).forEach(function (p) { if (!trong[p[0]]) kq.push({ u: u, v: p[0], w: p[1] }); }); });
      return kq.sort(function (p, q) { return p.w - q.w || DT.soSanhTen(p.v, q.v) || DT.soSanhTen(p.u, q.u); });
    }
    while ((c = ungVien()).length) {
      var m = c[0]; trong[m.v] = true; tong += m.w; tt.dinh[m.v] = "xong"; tt.canh[DH.khoaCanh(g, m.u, m.v)] = "cay";
      dong.push({
        o: [[m.u, m.v, m.w], tong], tt: DT.saoTT(tt), gan: c.slice(1).filter(function (e) { return e.w === m.w; }).map(function (e) { return [e.u, e.v]; }),
        giai: "Các cạnh nối cây ra ngoài: " + c.map(function (e) { return e.u + e.v + "=" + e.w; }).join(", ") + ". Nhỏ nhất là " + m.u + m.v + ", tổng = " + (tong - m.w) + " + " + m.w + " = " + tong + "."
      });
      so.them(dong.length, m.u, m.v);
    }
    return {
      hoi: "Tìm cây khung nhỏ nhất bằng Prim, bắt đầu từ " + b(du.bd) + ". Kéo từng cạnh vào bảng theo thứ tự được lấy, rồi ghi tổng trọng số tới lúc đó. Có nhiều cạnh nhỏ nhất thì lấy cạnh có đỉnh mới đứng trước theo tên.",
      khay: khay(g), ban: "2",
      vo: so.vo, cot: [["Cạnh lấy", "canh"], ["Tổng", "so"]], dau: ["", "0"], ttDau: dau, dong: dong, cuoi: [],
      ket: dong.length < ds.length - 1 ? "Đồ thị không liên thông, tổng trọng số phần nối được là " + tong + "." : "Cây khung nhỏ nhất có tổng trọng số " + tong + "."
    };
  };

  giai.kruskal = function (du) {
    var g = DT.mau[du.g], ds = DT.dsDinh(g), tt = DT.ttMoi(), nhom = {}, tong = 0, dem = 0, dong = [], so = voCay(ds);
    ds.forEach(function (v) { nhom[v] = v; });
    var canh = g.canh.map(function (c) { var x = String(c[0]), y = String(c[1]), doi = DT.soSanhTen(x, y) > 0; return { u: doi ? y : x, v: doi ? x : y, w: c[2], k: DH.khoaCanh(g, x, y) }; });
    canh.sort(function (p, q) { return p.w - q.w || DT.soSanhTen(p.u, q.u) || DT.soSanhTen(p.v, q.v); });
    for (var i = 0; i < canh.length && dem < ds.length - 1; i++) {
      var e = canh[i], lay = nhom[e.u] !== nhom[e.v], cu = nhom[e.v], moi = nhom[e.u];
      if (lay) { tong += e.w; dem++; ds.forEach(function (v) { if (nhom[v] === cu) nhom[v] = moi; }); tt.dinh[e.u] = tt.dinh[e.v] = "vung"; }
      tt.canh[e.k] = lay ? "cay" : "bo";
      dong.push({
        o: [[e.u, e.v, e.w], lay ? "Lấy" : "Bỏ", tong], tt: DT.saoTT(tt), gan: canh.slice(i + 1).filter(function (c) { return c.w === e.w; }).map(function (c) { return [c.u, c.v]; }),
        giai: "Cạnh nhỏ nhất chưa xét là " + e.u + e.v + " = " + e.w + ". " + (lay ? e.u + " và " + e.v + " chưa nối với nhau nên lấy, tổng = " + tong + "." : e.u + " và " + e.v + " đã nối với nhau, thêm nữa sẽ tạo chu trình nên bỏ. Tổng vẫn là " + tong + ".")
      });
      if (lay) so.them(dong.length, e.u, e.v);
    }
    return {
      hoi: "Tìm cây khung nhỏ nhất bằng Kruskal. Kéo từng cạnh vào bảng theo thứ tự xét, chọn lấy hay bỏ, rồi ghi tổng tới lúc đó. Các cạnh bằng nhau thì xét theo thứ tự tên đỉnh. Đủ " + (ds.length - 1) + " cạnh thì dừng.",
      khay: khay(g), ban: "2",
      vo: so.vo, cot: [["Cạnh xét", "canh"], ["Lấy hay bỏ", "lay"], ["Tổng", "so"]], dau: ["", "", "0"], ttDau: DT.ttMoi(), dong: dong, cuoi: [],
      ket: dem < ds.length - 1 ? "Đồ thị không liên thông, tổng trọng số phần nối được là " + tong + "." : "Cây khung nhỏ nhất có tổng trọng số " + tong + "."
    };
  };

  giai.dijkstra = function (du) {
    var g = DT.mau[du.g], ds = DT.dsDinh(g), s = du.bd, dich = du.dich, tt = DT.ttMoi(), dist = {}, truoc = {}, xong = {}, dong = [], u, vo = { cot: ["Đỉnh chọn", "distance", "pred"], dong: [] };
    ds.forEach(function (v) { dist[v] = Infinity; tt.phu[v] = "∞"; }); dist[s] = 0; tt.phu[s] = "0"; tt.dinh[s] = "nguon"; if (dich) tt.dinh[dich] = "dich";
    var dau = DT.saoTT(tt);
    while (true) {
      u = null;
      ds.forEach(function (v) { if (!xong[v] && dist[v] < Infinity && (u === null || dist[v] < dist[u])) u = v; });
      if (u === null) break;
      var gan = ds.filter(function (v) { return !xong[v] && v !== u && dist[v] === dist[u]; }), loi = [], them = {}, cu0 = {}, pred = [];
      ds.forEach(function (v) { cu0[v] = dist[v]; });
      xong[u] = true; if (u !== s && u !== dich) tt.dinh[u] = "xong";
      if (truoc[u] !== undefined) tt.canh[DH.khoaCanh(g, truoc[u], u)] = "cay";
      DT.ke(g, u).forEach(function (p) {
        var v = p[0], moi = dist[u] + p[1]; if (xong[v]) return;
        if (u === dich) { if (moi < dist[v]) them[v] = Math.min(moi, them[v] || Infinity); return; }   // chốt đích là dừng, ai làm thêm một lượt cũng không sai
        loi.push(v + ": " + dist[u] + " + " + p[1] + " = " + moi + (moi < dist[v] ? "" : ", không nhỏ hơn " + dist[v] + " nên giữ nguyên"));
        if (moi < dist[v]) { dist[v] = moi; truoc[v] = u; if (v !== dich) tt.dinh[v] = "cho"; }
      });
      ds.forEach(function (v) { tt.phu[v] = dist[v] === Infinity ? "∞" : String(dist[v]); if (dist[v] !== cu0[v]) pred.push(v + "=" + u); });
      vo.dong.push({ tu: dong.length + 1, o: [u === s ? "Khởi tạo: " + s : u + "=" + dist[u],
        ds.filter(function (v) { return !xong[v]; }).map(function (v) { return v + "=" + tt.phu[v]; }).join(", ") || "–", pred.length ? pred.join(", ") : "Không đổi"] });
      dong.push({
        o: [u].concat(ds.map(function (v) { return xong[v] ? { chot: dist[v] } : dist[v] === Infinity ? { chot: null } : { so: dist[v], them: them[v], cu: cu0[v] }; })), gan: gan, tt: DT.saoTT(tt),
        giai: "Đỉnh chưa chốt có số nhỏ nhất là " + u + " = " + dist[u] + ", chốt " + u + ". " + (u === dich ? "Đã tới đích nên dừng." : loi.length ? "Thử đi qua " + u + ": " + loi.join("; ") + "." : "Không còn đỉnh kề nào chưa chốt.")
      });
      if (u === dich) break;
    }
    var cuoi = [], ket = "Các số ở dưới mỗi đỉnh là khoảng cách ngắn nhất từ " + s + ".";
    if (dich && xong[dich]) {
      var duong = [dich], x = dich, cu = DT.saoTT(tt);
      for (var k in cu.canh) if (cu.canh[k] === "cay") delete cu.canh[k];
      while (truoc[x] !== undefined) { cu.canh[DH.khoaCanh(g, truoc[x], x)] = "duong"; x = truoc[x]; duong.unshift(x); }
      cuoi = [{ nhan: "Đường đi từ " + s + " đến " + dich, loai: "duong", o: duong, g: g, dai: dist[dich] }, { nhan: "Độ dài", loai: "so", o: dist[dich] }];
      ket = "Đường ngắn nhất: " + duong.join(" → ") + ", dài " + dist[dich] + ".";
    } else if (dich) ket = "Không có đường từ " + s + " đến " + dich + ".";
    return {
      hoi: "Tìm đường ngắn nhất từ " + b(s) + (dich ? " đến " + b(dich) : " đến mọi đỉnh") + ". Mỗi bước: ghi đỉnh chưa chốt có số nhỏ nhất vào ô <b>Chốt</b>, rồi thử đi qua nó. <b>Chỉ ghi những ô có số nhỏ hơn.</b> Số mờ là số cũ, để trống là giữ nguyên. Bằng nhau thì chốt theo thứ tự tên.",
      vo: vo, cot: [["Chốt", "dinh"]].concat(ds.map(function (v) { return [v, "kc"]; })), dau: [""].concat(ds.map(function (v) { return v === s ? "0" : "∞"; })), ttDau: dau, dong: dong, cuoi: cuoi, ket: ket, ttCuoi: cu
    };
  };

  // Ford-Fulkerson: mỗi lần dùng BFS tìm một đường còn chỗ, trừ dọc đường, cộng chiều ngược, lặp tới khi hết đường
  giai["luong-cuc-dai"] = function (du) {
    var g = DT.mau[du.g], ds = DT.dsDinh(g), s = String(du.s), t = String(du.t), r = {}, goc = {}, cung = [], dong = [], tong = 0;
    ds.forEach(function (u) { r[u] = {}; goc[u] = {}; ds.forEach(function (v) { r[u][v] = goc[u][v] = 0; }); });
    g.canh.forEach(function (c) { r[String(c[0])][String(c[1])] = goc[String(c[0])][String(c[1])] = c[2]; });
    ds.forEach(function (u, i) { ds.slice(i + 1).forEach(function (v) { if (goc[u][v]) cung.push([u, v], [v, u]); else if (goc[v][u]) cung.push([v, u], [u, v]); }); });
    function hinh(duong, cuoi, S) {                        // cuoi: ghi luồng / sức chứa trên cạnh gốc, S: tập đỉnh nguồn còn tới được
      var tt = DT.ttMoi(), canh = [];
      cung.forEach(function (c) {
        var u = c[0], v = c[1], sc = goc[u][v], k = u + ">" + v, f = Math.max(0, sc - r[u][v]);
        if (cuoi ? !sc : !sc && !r[u][v]) return;
        canh.push([u, v, cuoi ? f + "/" + sc : r[u][v]]);
        tt.canh[k] = cuoi ? (f >= sc ? "day" : f ? "cay" : "") : duong && duong.some(function (x, i) { return x === u && duong[i + 1] === v; }) ? "duong" : !sc ? "nguoc" : r[u][v] ? "" : "het";
      });
      (S || []).forEach(function (v) { tt.dinh[v] = "vung"; }); tt.dinh[s] = "nguon"; tt.dinh[t] = "dich";
      return { g: { coHuong: true, dinh: g.dinh, canh: canh }, tt: tt };
    }
    var dau = hinh(), veCuoi;
    while (true) {
      var cha = {}, da = {}, q = [s], vao = [s], lay = [], ke = [], toi = false, u, truoc = cung.map(function (c) { return r[c[0]][c[1]]; }); da[s] = true;
      while (q.length && !toi) {
        u = q.shift(); lay.push(u); var moi = [];
        for (var i = 0; i < ds.length && !toi; i++) { var v = ds[i]; if (!da[v] && r[u][v] > 0) { da[v] = true; cha[v] = u; moi.push(v); vao.push(v); if (v === t) toi = true; else q.push(v); } }
        ke.push("lấy " + u + (moi.length ? " bỏ vào " + moi.join(", ") : " không thêm gì"));
      }
      vao.khac = lay;                                      // ai ghi theo thứ tự lấy ra (như trang học) cũng đúng
      var duong = [], nho = null, x = t, noi = "BFS trên hình hiện tại, chỉ đi cạnh còn số lớn hơn 0: " + ke.join("; ") + ". ";
      if (toi) { for (duong = [t]; x !== s; x = cha[x]) { nho = nho === null ? r[cha[x]][x] : Math.min(nho, r[cha[x]][x]); duong.unshift(cha[x]); } }
      var veDuong = hinh(duong), so = duong.slice(1).map(function (v, i) { return duong[i] + "→" + v + " = " + r[duong[i]][v]; });
      duong.slice(1).forEach(function (v, i) { r[duong[i]][v] -= nho; r[v][duong[i]] += nho; });
      if (toi) tong += nho;
      if (!toi) veCuoi = hinh(null, true, vao);
      dong.push({
        o: [vao, duong, nho, tong].concat(cung.map(function (c, i) { return { so: r[c[0]][c[1]], cu: truoc[i] }; })), ve: hinh(null, false, toi ? null : vao), veDuong: veDuong,
        giai: toi ? [noi + "Gặp " + t + " thì dừng.",
          "Đi ngược từ " + t + ", xem đỉnh nào đã đưa nó vào hàng đợi: " + duong.slice().reverse().join(" ← ") + ". Đường là " + duong.join(" → ") + ".",
          "Số trên các cạnh của đường: " + so.join(", ") + ". Nhỏ nhất là " + nho + ".",
          "Tổng luồng = " + (tong - nho) + " + " + nho + " = " + tong + ".",
          "Trừ " + nho + " ở các cạnh " + duong.slice(1).map(function (v, i) { return duong[i] + "→" + v; }).join(", ") + ", cộng " + nho + " vào chiều ngược lại. Các cạnh khác giữ nguyên."]
          : [noi + "Hết hàng đợi mà chưa tới " + t + ".", "Không tới được " + t + " nên không còn đường nào, để trống.", "Không có đường thì không có số nhỏ nhất, để trống.", "Không bơm thêm nên tổng vẫn là " + tong + ".", "Không có đường thì không trừ cạnh nào, để trống hết."]
      });
      if (!toi) break;
    }
    return {
      cot: [["Dãy BFS", "bfs"], ["Đường đi", "day"], ["Số nhỏ nhất", "min"], ["Tổng luồng", "so"]].concat(cung.map(function (c) { return [c[0] + "→" + c[1], "con"]; })),
      dau: ["", "", "", "0"].concat(cung.map(function (c) { return String(goc[c[0]][c[1]]); })), veDau: dau, veCuoi: veCuoi, dong: dong, cuoi: [],
      ket: "Không còn đường nào từ " + s + " đến " + t + ". Luồng cực đại là " + tong + ". Trên hình là luồng / sức chứa, cạnh đỏ đã đầy."
    };
  };

  // Đăng ký vào danh sách bài của trang
  function them(id, tenBai) { var dv = AV.thuatToan[id].dauVao, cach = {}; cach[Object.keys(AV.thuatToan[id].cachLam)[0]] = { ten: tenBai }; AV.chayTay[id] = { ten: tenBai, doThi: true, mau: dv.mau, cach: cach }; }
  them("bfs", "BFS"); them("dfs", "DFS"); them("prim", "Prim"); them("kruskal", "Kruskal"); them("dijkstra", "Dijkstra"); them("luong-cuc-dai", "Luồng cực đại");
})();
