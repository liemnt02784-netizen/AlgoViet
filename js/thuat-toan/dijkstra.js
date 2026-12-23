// =====================================================================
// DIJKSTRA: đường đi ngắn nhất từ một đỉnh (trọng số không âm)
// Dữ liệu vào: { g: tên đồ thị mẫu, bd: đỉnh nguồn, dich: đỉnh đích (hoặc bỏ trống = tìm đến mọi đỉnh) }
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var DH = window.AlgoViet.DoHoa;
  var DT = window.AlgoViet.doThi;

  var code = [
    "void Dijkstra(int g[V][V], int s) {",                                         // 1
    "    int dist[V], pred[V]; bool xong[V] = {false};",                           // 2
    "    for (int i = 0; i < V; i++) { dist[i] = INF; pred[i] = -1; }",            // 3
    "    dist[s] = 0;",                                                            // 4
    "    for (int dem = 0; dem < V; dem++) {",                                     // 5
    "        int u = -1;",                                                         // 6
    "        for (int i = 0; i < V; i++)",                                         // 7
    "            if (!xong[i] && (u == -1 || dist[i] < dist[u])) u = i;",          // 8
    "        if (dist[u] == INF) break;",                                          // 9
    "        xong[u] = true;",                                                     // 10
    "        for (int v = 0; v < V; v++)",                                         // 11
    "            if (!xong[v] && g[u][v] && dist[u] + g[u][v] < dist[v]) {",       // 12
    "                dist[v] = dist[u] + g[u][v];",                                // 13
    "                pred[v] = u;",                                                // 14
    "            }",                                                               // 15
    "    }",                                                                       // 16
    "}"                                                                            // 17
  ];

  function tao(du) {
    var g = DT.mau[du.g], s = du.bd, dich = du.dich || null;
    var ds = DT.dsDinh(g), cacBuoc = [], tt = DT.ttMoi();
    var dist = {}, pred = {}, xong = {}, bang = [], soSanh = 0, soGan = 0;
    for (var i = 0; i < ds.length; i++) { dist[ds[i]] = Infinity; tt.phu[ds[i]] = "∞"; }
    dist[s] = 0; tt.phu[s] = "0";
    tt.dinh[s] = "nguon";
    if (dich) tt.dinh[dich] = "dich";

    function chu(v) { return dist[v] === Infinity ? "∞" : String(dist[v]); }
    function khungPhu() {
      var h = '<table class="dh-bang"><tr><th>Bước</th><th>Đỉnh chọn</th><th>distance các đỉnh chưa chốt</th><th>pred đổi</th></tr>';
      for (var i = 0; i < bang.length; i++) {
        h += "<tr><td>" + bang[i].buoc + "</td><td><b>" + bang[i].chon + "</b></td><td style=\"text-align:left\">" + bang[i].dist + "</td><td>" + bang[i].pred + "</td></tr>";
      }
      return DH.khoi("Bảng giống slide", h + "</table>");
    }
    function ghi(dong, giaiThich, bien, vuaDoi, cauHoi) {
      for (var i = 0; i < ds.length; i++) tt.phu[ds[i]] = chu(ds[i]);
      cacBuoc.push({
        dong: dong, giaiThich: giaiThich, bien: bien, vuaDoi: vuaDoi,
        dem: { soSanh: soSanh, gan: soGan },
        hinh: { g: du.g, tt: DT.saoTT(tt), phu: khungPhu() },
        cauHoi: cauHoi || null
      });
    }

    ghi(4, "Khởi tạo: distance của nguồn " + s + " = 0, mọi đỉnh khác = ∞ (số đỏ dưới mỗi đỉnh) vì chưa biết đường tới." + (dich ? " Cần tìm đường từ " + s + " đến " + dich + "." : ""),
        { s: s, "dist[s]": 0 }, ["dist[s]"]);

    for (var buoc = 1; buoc <= ds.length; buoc++) {
      // chọn đỉnh chưa chốt có distance nhỏ nhất
      var u = null;
      for (var i2 = 0; i2 < ds.length; i2++) {
        soSanh++;
        if (!xong[ds[i2]] && (u === null || dist[ds[i2]] < dist[u])) u = ds[i2];
      }
      if (u === null || dist[u] === Infinity) break;

      var lc = [], thuTu = ds.filter(function (x) { return !xong[x] && dist[x] !== Infinity; });
      thuTu.sort(function (p, q) { return dist[p] - dist[q] || DT.soSanhTen(p, q); });
      for (var l = 0; l < thuTu.length && l < 4; l++) lc.push(thuTu[l] + " (" + dist[thuTu[l]] + ")");
      var cauHoi = lc.length > 1 ? {
        tieuDe: "Đỉnh nào được chốt tiếp theo?", luaChon: lc, dung: 0,
        lyDo: "Chọn đỉnh CHƯA chốt có distance nhỏ nhất: " + u + " với " + dist[u] + "."
      } : null;

      xong[u] = true;
      for (var k in tt.dinh) if (tt.dinh[k] === "dang") tt.dinh[k] = "xong";
      if (u !== s && tt.dinh[u] !== "dich") tt.dinh[u] = "dang";
      if (pred[u]) tt.canh[DH.khoaCanh(g, pred[u], u)] = "cay";
      var giai = [], doi = [], kk = DT.ke(g, u);
      for (var j = 0; j < kk.length; j++) {
        var v = kk[j][0], w = kk[j][1];
        if (xong[v]) continue;
        soSanh++;
        var moi = dist[u] + w;
        if (moi < dist[v]) {
          giai.push(v + ": " + chu(v) + " → " + dist[u] + " + " + w + " = " + moi);
          dist[v] = moi; pred[v] = u; soGan++;
          doi.push(v + "=" + u);
          if (tt.dinh[v] !== "dich") tt.dinh[v] = "cho";
        } else {
          giai.push(v + ": " + dist[u] + " + " + w + " = " + moi + " không nhỏ hơn " + chu(v) + ", giữ nguyên");
        }
      }
      var conLai = ds.filter(function (x) { return !xong[x]; });
      bang.push({ buoc: buoc === 1 ? "Khởi tạo" : buoc - 1, chon: u + "=" + dist[u],
                  dist: conLai.length ? conLai.map(function (x) { return x + "=" + chu(x); }).join(", ") : "—",
                  pred: doi.length ? doi.join(", ") : "không đổi" });
      ghi(10, "Chọn đỉnh " + u + " (distance nhỏ nhất " + dist[u] + ") và CHỐT nó: đường tới " + u + " không thể ngắn hơn nữa. " +
              (giai.length ? "Thử đi qua " + u + ": " + giai.join("; ") + "." : "Không còn đỉnh kề nào chưa chốt."),
          { u: u, "dist[u]": dist[u] }, ["u", "dist[u]"], cauHoi);
      if (dich && u === dich) break;
    }

    for (var d in tt.dinh) if (tt.dinh[d] === "dang") tt.dinh[d] = "xong";
    // Đường đi ngắn nhất: lần ngược pred
    var cuoi = dich;
    if (cuoi && dist[cuoi] !== Infinity) {
      for (var k2 in tt.canh) if (tt.canh[k2] === "cay") delete tt.canh[k2];
      var duong = [cuoi], x = cuoi;
      while (pred[x]) { tt.canh[DH.khoaCanh(g, pred[x], x)] = "duong"; x = pred[x]; duong.push(x); }
      ghi(17, "Xong! Đường ngắn nhất từ " + s + " đến " + dich + ": " + duong.reverse().join(" → ") + ", dài " + dist[dich] +
              ". Cách đọc: từ " + dich + " lần ngược theo pred cho đến " + s + ".", { s: s, dich: dich, "dist[dich]": dist[dich] }, []);
    } else {
      var dong = [];
      for (var i3 = 0; i3 < ds.length; i3++) if (ds[i3] !== s && dist[ds[i3]] !== Infinity) dong.push(ds[i3] + " (" + dist[ds[i3]] + ")");
      ghi(17, "Xong! Khoảng cách ngắn nhất từ " + s + ": " + dong.join(", ") + ". Cạnh xanh đậm là cây đường đi ngắn nhất (đọc đường đi bằng pred).",
          { s: s }, []);
    }
    return cacBuoc;
  }

  function ve(sanKhau, h) {
    DH.veDoThi(sanKhau, DT.mau[h.g], h.tt, h.phu);
  }

  var lyThuyet = `
    <h2>Đường đi ngắn nhất</h2>
    <p>Là bài toán quan trọng trong lý thuyết đồ thị, ứng dụng trong thực tế: giao thông, viễn thông... Bài toán chia làm 2 loại:</p>
    <ul>
      <li>Tìm đường đi ngắn nhất giữa 1 cặp đỉnh u, v thuộc G: <b>Dijkstra</b>.</li>
      <li>Tìm đường đi ngắn nhất giữa tất cả các cặp đỉnh: <b>Floyd-Warshall</b>.</li>
    </ul>
    <h2>Giải thuật Dijkstra</h2>
    <h3>Giới thiệu</h3>
    <ul>
      <li>Giải bài toán đường đi ngắn nhất trên đồ thị có trọng số cạnh <b>không âm</b>.</li>
      <li>Xác định đường đi ngắn nhất giữa 2 đỉnh a, b cho trước.</li>
    </ul>
    <p><b>Vì sao không dùng MST?</b> MST (Prim, Kruskal) tối thiểu hóa tổng trọng số của toàn bộ các cạnh trong cây khung. Đường đi ngắn nhất tối thiểu hóa tổng trọng số trên một đường đi cụ thể từ nguồn s đến đích t.</p>
    <h3>Ở mỗi đỉnh v, Dijkstra xác định 3 thông tin</h3>
    <ul>
      <li><b>visited(v):</b> trạng thái của đỉnh v (0 = chưa chọn, 1 = đã chọn).</li>
      <li><b>distance(v):</b> chiều dài đường đi tìm thấy tại thời điểm đang xét từ a đến v.</li>
      <li><b>pred(v):</b> đỉnh trước của v trên đường đi ngắn nhất từ a đến v.</li>
    </ul>
    <h3>Các bước</h3>
    <ol>
      <li><b>B1 Khởi tạo:</b> visited(v) = 0 với mọi v; distance(v) = ∞ với v khác a; distance(a) = 0.</li>
      <li><b>B2:</b> chọn v sao cho visited(v) = 0 và distance(v) = min{distance(t) | visited(t) = 0}. Nếu distance(v) = ∞ thì kết thúc, không tồn tại đường đi từ a đến b.</li>
      <li><b>B3:</b> đánh dấu đỉnh v: visited(v) = 1.</li>
      <li><b>B4:</b> nếu v = b thì kết thúc, distance(b) là độ dài đường đi ngắn nhất từ a đến b. Ngược lại sang B5.</li>
      <li><b>B5:</b> với mỗi đỉnh u kề với v mà visited(u) = 0, kiểm tra: nếu distance(u) &gt; distance(v) + cost(v, u) thì distance(u) = distance(v) + cost(v, u) và ghi nhớ pred(u) = v. Quay lại B2.</li>
    </ol>
    <p>Ví dụ trong slide: đường ngắn nhất từ A đến G là G ← B ← A, khoảng cách 10. Cây đường đi ngắn nhất là các cạnh pred.</p>
    <h3>Độ phức tạp</h3>
    <p>Bình thường O(n²). Nếu sử dụng cấu trúc heap thì O((n + m)·log₂n).</p>`;

  window.AlgoViet.thuatToan["dijkstra"] = {
    ten: "Dijkstra (đường đi ngắn nhất)",
    doPhucTap: "O(V²)",
    lyThuyet: lyThuyet,
    viDu: [],
    nhanDem: { soSanh: "lần so sánh distance", gan: "lần cập nhật distance" },
    dauVao: {
      nhan: "Bài toán",
      tuNhap: { truong: [["bd","Nguồn"],["dich","Đích (trống = mọi đỉnh)"]], coHuong: false },
      mau: [
        { ten: "Bài tập 1: từ C đến F", du: { g: "W9", bd: "C", dich: "F" } },
        { ten: "Bài tập 2: từ C đến A", du: { g: "W9", bd: "C", dich: "A" } },
        { ten: "Bài tập 3: từ C đến mọi đỉnh", du: { g: "W9", bd: "C" } },
        { ten: "Bài tập 4: 7 đỉnh, từ A đến mọi đỉnh", du: { g: "D7", bd: "A" } }
      ]
    },
    cachLam: {
      dijkstra: { ten: "Dijkstra", code: code, tao: tao, ve: ve }
    },
    chuThich: {
      dijkstra: [
        ["--xanh", "Nguồn / đã chốt"],
        ["--dh-cho", "Có distance, chưa chốt"],
        ["--tt-so-sanh", "Vừa chốt"],
        ["--tt-min", "Đích"],
        ["--tt-sai", "Số đỏ = distance"]
      ]
    }
  };
})();
