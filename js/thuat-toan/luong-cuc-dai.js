// =====================================================================
// LUỒNG CỰC ĐẠI: Ford-Fulkerson dùng BFS (Edmonds-Karp), theo slide tuần 13
// Dữ liệu vào: { g: tên đồ thị mẫu, s: nguồn, t: đích }
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var DH = window.AlgoViet.DoHoa;
  var DT = window.AlgoViet.doThi;

  var code = [
    "bool BFS(int r[V][V], int s, int t, int parent[]) {",        // 1
    "    bool visited[V] = {false};",                             // 2
    "    queue<int> q;",                                          // 3
    "    q.push(s); visited[s] = true; parent[s] = -1;",          // 4
    "    while (!q.empty()) {",                                   // 5
    "        int u = q.front(); q.pop();",                        // 6
    "        for (int v = 0; v < V; v++)",                        // 7
    "            if (!visited[v] && r[u][v] > 0) {",              // 8
    "                parent[v] = u;",                             // 9
    "                if (v == t) return true;",                   // 10
    "                visited[v] = true; q.push(v);",              // 11
    "            }",                                              // 12
    "    }",                                                      // 13
    "    return false;",                                          // 14
    "}",                                                          // 15
    "",                                                           // 16
    "int fordFulkerson(int graph[V][V], int s, int t) {",         // 17
    "    int r[V][V], parent[V], max_flow = 0;",                  // 18
    "    for (int u = 0; u < V; u++)",                            // 19
    "        for (int v = 0; v < V; v++) r[u][v] = graph[u][v];", // 20
    "    while (BFS(r, s, t, parent)) {",                         // 21
    "        int path_flow = INT_MAX;",                           // 22
    "        for (int v = t; v != s; v = parent[v])",             // 23
    "            path_flow = min(path_flow, r[parent[v]][v]);",   // 24
    "        for (int v = t; v != s; v = parent[v]) {",           // 25
    "            r[parent[v]][v] -= path_flow;",                  // 26
    "            r[v][parent[v]] += path_flow;",                  // 27
    "        }",                                                  // 28
    "        max_flow += path_flow;",                             // 29
    "    }",                                                      // 30
    "    return max_flow;",                                       // 31
    "}"                                                           // 32
  ];

  function tao(du) {
    var g = DT.mau[du.g], ds = DT.dsDinh(g), cacBuoc = [], s = String(du.s), t = String(du.t);
    var r = {}, goc = {}, tong = 0, lan = 0, lichSu = [], soSanh = 0;
    for (var i = 0; i < ds.length; i++) { r[ds[i]] = {}; goc[ds[i]] = {}; for (var j = 0; j < ds.length; j++) { r[ds[i]][ds[j]] = 0; goc[ds[i]][ds[j]] = 0; } }
    for (var c = 0; c < g.canh.length; c++) {
      r[String(g.canh[c][0])][String(g.canh[c][1])] = g.canh[c][2];
      goc[String(g.canh[c][0])][String(g.canh[c][1])] = g.canh[c][2];
    }

    // tt cho hình: nhãn mỗi cạnh là số chỗ còn trống; cạnh ngược (không có trong đồ thị gốc) vẽ nét đứt
    function hinhDoThi(duong, cheDoCuoi, S) {
      var tt = DT.ttMoi(), canh = [];
      for (var a = 0; a < ds.length; a++) for (var b = 0; b < ds.length; b++) {
        var u = ds[a], v = ds[b], coGoc = goc[u][v] > 0;
        if (cheDoCuoi && !coGoc) continue;
        if (!coGoc && r[u][v] <= 0) continue;
        var kh = u + ">" + v, nhan, lop;
        if (cheDoCuoi) {
          var f = Math.max(0, goc[u][v] - r[u][v]);
          nhan = f + "/" + goc[u][v];
          lop = f >= goc[u][v] ? "day" : (f > 0 ? "cay" : "");
        } else {
          nhan = r[u][v];
          lop = !coGoc ? "nguoc" : (r[u][v] === 0 ? "het" : "");
          if (duong && duong.indexOf(kh) >= 0) lop = "duong";
        }
        canh.push([u, v, nhan]);
        tt.canh[kh] = lop;
      }
      for (var k = 0; k < ds.length; k++) tt.dinh[ds[k]] = "";
      tt.dinh[s] = "nguon"; tt.dinh[t] = "dich";
      if (S) for (var m = 0; m < S.length; m++) if (S[m] !== s) tt.dinh[S[m]] = "vung";
      var gh = { coHuong: true, dinh: g.dinh, canh: canh };
      return { g: gh, tt: tt };
    }
    function khungPhu() {
      var h = '<table class="dh-bang"><tr><th>Lần</th><th>Đường tăng luồng</th><th>path_flow</th><th>max_flow</th></tr>';
      for (var i = 0; i < lichSu.length; i++) h += "<tr><td>" + lichSu[i].lan + "</td><td>" + lichSu[i].duong + "</td><td><b>" + lichSu[i].pf + "</b></td><td>" + lichSu[i].tong + "</td></tr>";
      return lichSu.length ? DH.khoi("Các lần tăng luồng", h + "</table>") : "";
    }
    function ghi(dong, giaiThich, bien, vuaDoi, hinh, cauHoi) {
      cacBuoc.push({
        dong: dong, giaiThich: giaiThich, bien: bien, vuaDoi: vuaDoi,
        dem: { soSanh: soSanh, gan: lan },
        hinh: { dt: hinh, phu: khungPhu() },
        cauHoi: cauHoi || null
      });
    }

    ghi(20, "Ban đầu r = graph: số trên mỗi cạnh là sức chứa (chỗ còn trống). max_flow = 0. Cần bơm nhiều nhất từ " + s + " (nguồn) đến " + t + " (đích).",
        { max_flow: 0 }, ["max_flow"], hinhDoThi(null, false));

    while (true) {
      // BFS đúng như code
      var visited = {}, parent = {}, q = [s], thuTu = [], tim = false;
      visited[s] = true; parent[s] = null;
      while (q.length && !tim) {
        var u = q.shift(); thuTu.push(u);
        for (var v = 0; v < ds.length; v++) {
          var x = ds[v];
          soSanh++;
          if (!visited[x] && r[u][x] > 0) {
            parent[x] = u;
            if (x === t) { tim = true; break; }
            visited[x] = true; q.push(x);
          }
        }
      }
      lan++;
      if (!tim) {
        var S = [];
        for (var p = 0; p < ds.length; p++) if (visited[ds[p]]) S.push(ds[p]);
        ghi(14, "BFS từ " + s + " chỉ đến được {" + S.join(", ") + "}. Mọi cạnh đi ra khỏi tập này đều đã đầy (r = 0), nên KHÔNG CÒN đường tăng luồng. BFS trả về false, thoát vòng lặp.",
            { max_flow: tong }, [], hinhDoThi(null, false, S));
        var cat = [], tongCat = 0;
        for (var e = 0; e < g.canh.length; e++) {
          var cu = String(g.canh[e][0]), cv = String(g.canh[e][1]);
          if (visited[cu] && !visited[cv]) { cat.push(cu + "→" + cv + " (" + g.canh[e][2] + ")"); tongCat += g.canh[e][2]; }
        }
        ghi(31, "Luồng cực đại = " + tong + ". Hình bên là luồng trên từng cạnh (f/c); cạnh đỏ là cạnh đã đầy. Lát cắt nhỏ nhất: tập S (tô xanh nhạt) chứa " + s + ", các cạnh đi ra khỏi S là " + cat.join(" + ") + " = " + tongCat + " đúng bằng luồng cực đại (định lý max-flow min-cut).",
            { max_flow: tong }, ["max_flow"], hinhDoThi(null, true, S));
        break;
      }

      var duong = [], x2 = t, pf = Infinity, tenDuong = [t], cacCanh = [];
      while (x2 !== s) { var cha = parent[x2]; duong.push(cha + ">" + x2); cacCanh.unshift(cha + "→" + x2 + " = " + r[cha][x2]); pf = Math.min(pf, r[cha][x2]); x2 = cha; tenDuong.unshift(x2); }
      var luaChon = [String(pf), String(pf + 1), String(Math.max(1, pf - 1)), String(pf * 2)], luaDuy = [];
      for (var l = 0; l < luaChon.length; l++) if (luaDuy.indexOf(luaChon[l]) < 0) luaDuy.push(luaChon[l]);
      luaDuy.sort(function (a, b) { return Number(a) - Number(b); });
      ghi(10, "BFS (thứ tự thăm: " + thuTu.join(", ") + ") tìm được đường " + tenDuong.join(" → ") + " (màu cam). Chỗ trống từng cạnh: " + cacCanh.join(", ") + ".",
          { path: tenDuong.join("→") }, ["path"], hinhDoThi(duong, false),
          { tieuDe: "Đường " + tenDuong.join(" → ") + " có chỗ trống " + cacCanh.join(", ") + ". Bơm thêm được tối đa bao nhiêu?",
            luaChon: luaDuy, dung: luaDuy.indexOf(String(pf)),
            lyDo: "Lượng bơm bị giới hạn bởi cạnh nhỏ nhất (cạnh nghẽn): min = " + pf + "." });
      ghi(24, "path_flow = min của các cạnh trên đường = " + pf + ". Cạnh nghẽn (nhỏ nhất) quyết định lượng bơm được, giống nút cổ chai.",
          { path_flow: pf }, ["path_flow"], hinhDoThi(duong, false));

      for (var d = 0; d < duong.length; d++) {
        var pa = duong[d].split(">");
        r[pa[0]][pa[1]] -= pf;
        r[pa[1]][pa[0]] += pf;
      }
      tong += pf;
      lichSu.push({ lan: lan, duong: tenDuong.join(" → "), pf: pf, tong: tong });
      ghi(29, "Mỗi cạnh trên đường: r[u][v] −= " + pf + " (cạnh xuôi bớt chỗ), r[v][u] += " + pf + " (cạnh ngược, nét đứt, cho phép hoàn lại luồng sau này). max_flow = " + (tong - pf) + " + " + pf + " = " + tong + ".",
          { path_flow: pf, max_flow: tong }, ["max_flow"], hinhDoThi(null, false));
    }
    return cacBuoc;
  }

  function ve(sanKhau, h) {
    var d = h.dt;
    DH.veDoThi(sanKhau, d.g, d.tt, h.phu, { rong: 720, cao: 340 });
  }

  var lyThuyet = `
    <h2>Bài toán luồng cực đại (Maximum Flow)</h2>
    <p>Bơm được nhiều nhất bao nhiêu từ nguồn s đến đích t?</p>
    <ul>
      <li><b>Đầu vào:</b> đồ thị có hướng, mỗi cạnh có sức chứa c(u, v) ≥ 0.</li>
      <li><b>Ràng buộc:</b> luồng trên cạnh không vượt sức chứa; tại đỉnh trung gian, lượng vào bằng lượng ra.</li>
      <li><b>Mục tiêu:</b> tìm luồng từ s đến t có giá trị lớn nhất.</li>
    </ul>
    <p>Ứng dụng: giao thông (lưu lượng xe cực đại giữa hai khu vực), viễn thông và mạng máy tính (băng thông tối đa giữa hai nút), đường ống dẫn nước, dầu, điện (công suất truyền tải tối đa). Giải thuật: Ford-Fulkerson (1956).</p>
    <h3>Khái niệm cơ bản</h3>
    <ul>
      <li>Đồ thị có hướng G = (V, E), đỉnh nguồn s và đỉnh đích t (s ≠ t).</li>
      <li>Khả năng thông qua c(u, v) ≥ 0: lượng tối đa có thể đi qua cạnh (u, v).</li>
      <li>Luồng f(u, v): lượng thực tế đi qua cạnh (u, v), thỏa 2 điều kiện: 0 ≤ f(u, v) ≤ c(u, v), và <b>bảo toàn luồng</b> (với mọi đỉnh v ≠ s, t: tổng luồng vào v = tổng luồng ra khỏi v).</li>
      <li>Giá trị luồng |f| = tổng luồng đi ra từ s − tổng luồng đi vào s. Mục tiêu: tìm luồng có |f| lớn nhất.</li>
    </ul>
    <h3>Đồ thị thặng dư và đường tăng luồng</h3>
    <ul>
      <li><b>Đồ thị thặng dư (residual graph):</b> rGraph[u][v] = dung lượng còn có thể đi qua thêm trên cạnh u→v. Khởi tạo rGraph[u][v] = graph[u][v].</li>
      <li><b>Đường tăng luồng:</b> đường đi từ s đến t trong đồ thị thặng dư mà mọi cạnh đều có rGraph &gt; 0.</li>
      <li>Tăng thêm luồng f dọc đường đó: <code>rGraph[u][v] -= f</code> (cạnh xuôi giảm đi f) và <code>rGraph[v][u] += f</code> (tạo hoặc tăng cạnh ngược để có thể "hoàn lại" luồng nếu cần).</li>
    </ul>
    <h3>Giải thuật Ford-Fulkerson</h3>
    <p>Ý tưởng: bắt đầu từ luồng 0, lặp lại việc tìm một đường tăng luồng và tăng thêm luồng, cho đến khi không còn đường nào.</p>
    <ol>
      <li><b>B1:</b> khởi tạo rGraph = graph; max_flow = 0.</li>
      <li><b>B2:</b> dùng BFS tìm đường đi từ s đến t trên rGraph (ghi lại parent[]). Nếu không tìm thấy đường thì sang B5.</li>
      <li><b>B3:</b> duyệt ngược theo parent[] từ t về s, tìm path_flow = min rGraph[u][v] trên đường (cạnh "nút thắt").</li>
      <li><b>B4:</b> cập nhật dọc đường: rGraph[u][v] -= path_flow; rGraph[v][u] += path_flow; max_flow += path_flow. Quay lại B2.</li>
      <li><b>B5:</b> kết thúc, max_flow là luồng cực đại từ s đến t.</li>
    </ol>
    <h3>Hàm BFS (Edmonds-Karp) tìm đường tăng luồng</h3>
    <p>Tạo mảng visited[] = false. Đưa s vào hàng đợi, visited[s] = true, parent[s] = −1. Lặp khi hàng đợi không rỗng: lấy đỉnh u ở đầu hàng đợi; với mỗi đỉnh v chưa thăm mà rGraph[u][v] &gt; 0: đặt parent[v] = u; nếu v = t trả về true; ngược lại đặt visited[v] = true và đưa v vào hàng đợi. Cuối cùng trả về false.</p>
    <h3>Định lý max-flow min-cut</h3>
    <p>Lát cắt nhỏ nhất: chia đỉnh thành S (chứa s) và T (chứa t). Tổng sức chứa các cạnh đi từ S sang T nhỏ nhất bằng đúng luồng cực đại. Ví dụ slide: S = {0, 1, 2}, T = {3, 4, 5}; các cạnh 1→3 (12) và 2→4 (14) đã đầy: 12 + 14 = 26.</p>
    <h3>Độ phức tạp</h3>
    <ul>
      <li>Ford-Fulkerson (chọn đường tùy ý): O(E · |f*|), với |f*| là luồng cực đại, phụ thuộc vào giá trị dung lượng.</li>
      <li>Dùng BFS (Edmonds-Karp): số lần tăng luồng tối đa O(V·E), mỗi lần BFS O(E), tổng O(V·E²).</li>
      <li>Cài đặt bằng ma trận kề như code: mỗi lần BFS tốn O(V²), tổng O(V³·E).</li>
      <li>Lưu ý: dung lượng là số nguyên thì luồng tìm được cũng là số nguyên; nếu chọn đường tùy ý với dung lượng vô tỉ, giải thuật có thể không dừng.</li>
    </ul>`;

  window.AlgoViet.thuatToan["luong-cuc-dai"] = {
    ten: "Luồng cực đại (Ford-Fulkerson)",
    doPhucTap: "O(V·E²)",
    lyThuyet: lyThuyet,
    viDu: [],
    nhanDem: { soSanh: "lần xét cạnh trong BFS", gan: "lần BFS" },
    dauVao: {
      nhan: "Mạng luồng",
      tuNhap: { truong: [["s","Nguồn s"],["t","Đích t"]], coHuong: true },
      mau: [
        { ten: "Bài tập 1: từ 0 đến 5 (6 đỉnh)", du: { g: "LUONG12", s: "0", t: "5" } },
        { ten: "Bài tập 2: từ s đến t (4 đỉnh)", du: { g: "LUONG9", s: "s", t: "t" } },
        { ten: "Bài tập 3: từ 0 đến 5 (6 đỉnh, ít cạnh)", du: { g: "LUONGCODE", s: "0", t: "5" } }
      ]
    },
    cachLam: {
      ff: { ten: "Ford-Fulkerson + BFS", code: code, tao: tao, ve: ve }
    },
    chuThich: {
      ff: [
        ["--xanh", "Nguồn s"],
        ["--tt-min", "Đích t"],
        ["--dh-cam", "Đường tăng luồng"],
        ["--tt-sai", "Cạnh đã đầy (f = c)"]
      ]
    }
  };
})();
