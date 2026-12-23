// =====================================================================
// FLOYD-WARSHALL: đường đi ngắn nhất giữa MỌI cặp đỉnh
// Dữ liệu vào: { g: tên đồ thị mẫu }
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var DH = window.AlgoViet.DoHoa;
  var DT = window.AlgoViet.doThi;

  var code = [
    "void Floyd(int d[V][V]) {",                          // 1
    "    for (int k = 0; k < V; k++)",                    // 2
    "        for (int i = 0; i < V; i++)",                // 3
    "            for (int j = 0; j < V; j++)",            // 4
    "                if (d[i][k] + d[k][j] < d[i][j])",   // 5
    "                    d[i][j] = d[i][k] + d[k][j];",   // 6
    "}"                                                   // 7
  ];

  function tao(du) {
    var g = DT.mau[du.g], ds = DT.dsDinh(g), n = ds.length, cacBuoc = [];
    var d = [], soSanh = 0, soGan = 0;
    for (var i = 0; i < n; i++) { d[i] = []; for (var j = 0; j < n; j++) d[i][j] = (i === j) ? 0 : Infinity; }
    for (var c = 0; c < g.canh.length; c++) {
      var a = ds.indexOf(String(g.canh[c][0])), b = ds.indexOf(String(g.canh[c][1]));
      d[a][b] = g.canh[c][2];
      if (!g.coHuong) d[b][a] = g.canh[c][2];
    }
    function chu(x) { return x === Infinity ? "∞" : String(x); }

    // Bảng d. k = đỉnh trung gian đang xét (-1 nếu chưa), moi = các ô vừa đổi
    function bang(k, moi) {
      var h = '<table class="dh-bang"><tr><th></th>';
      for (var j = 0; j < n; j++) h += '<th class="' + (j === k ? "ngang" : "") + '">' + ds[j] + "</th>";
      h += "</tr>";
      for (var i = 0; i < n; i++) {
        h += '<tr><th class="' + (i === k ? "ngang" : "") + '">' + ds[i] + "</th>";
        for (var j2 = 0; j2 < n; j2++) {
          var lop = moi && moi[i + "," + j2] ? "doi" : ((i === k || j2 === k) ? "ngang" : "");
          h += '<td class="' + lop + '">' + chu(d[i][j2]) + "</td>";
        }
        h += "</tr>";
      }
      return DH.khoi(k >= 0 ? "Ma trận d sau khi xét k = " + ds[k] + " (vàng = vừa đổi)" : (k === -2 ? "Ma trận d cuối cùng" : "Ma trận d ban đầu"), h + "</table>");
    }
    function ghi(dong, giaiThich, bien, vuaDoi, k, moi, cauHoi) {
      var tt = DT.ttMoi();
      if (k >= 0) tt.dinh[ds[k]] = "dang";
      cacBuoc.push({
        dong: dong, giaiThich: giaiThich, bien: bien, vuaDoi: vuaDoi,
        dem: { soSanh: soSanh, gan: soGan },
        hinh: { g: du.g, tt: tt, phu: bang(k, moi) },
        cauHoi: cauHoi || null
      });
    }

    ghi(1, "Bảng d[i][j] = độ dài đường đi ngắn nhất ĐÃ BIẾT từ i đến j. Ban đầu: d[i][i] = 0, có cạnh thì ghi trọng số, không có cạnh thì ∞.",
        { n: n }, [], -1, null);

    for (var k = 0; k < n; k++) {
      var moi = {}, giai = [], cauHoi = null;
      for (var i2 = 0; i2 < n; i2++) {
        for (var j3 = 0; j3 < n; j3++) {
          soSanh++;
          if (i2 === k || j3 === k || i2 === j3) continue;
          var qua = d[i2][k] + d[k][j3];
          if (qua < d[i2][j3]) {
            if (!cauHoi) {
              var cu = d[i2][j3];
              var lc = [chu(cu), String(qua), String(qua + 1)];
              cauHoi = {
                tieuDe: "Xét k = " + ds[k] + ": ô d[" + ds[i2] + "][" + ds[j3] + "] đang là " + chu(cu) + ". Đi vòng qua " + ds[k] + " tốn " + d[i2][k] + " + " + d[k][j3] + ". Sau bước này ô đó là bao nhiêu?",
                luaChon: lc, dung: 1,
                lyDo: d[i2][k] + " + " + d[k][j3] + " = " + qua + " nhỏ hơn " + chu(cu) + " nên đổi thành " + qua + "."
              };
            }
            giai.push("d[" + ds[i2] + "][" + ds[j3] + "]: " + chu(d[i2][j3]) + " → " + d[i2][k] + " + " + d[k][j3] + " = " + qua);
            d[i2][j3] = qua; soGan++; moi[i2 + "," + j3] = true;
          }
        }
      }
      ghi(6, "Cho " + ds[k] + " làm đỉnh trung gian: với mỗi cặp (i, j) thử đi i → " + ds[k] + " → j xem có ngắn hơn đường hiện có không. Chỉ cần nhìn hàng " + ds[k] + " và cột " + ds[k] + " (ô tô nhạt). " +
              (giai.length ? "Thay đổi: " + giai.join("; ") + "." : "Không có ô nào đổi (đi vòng qua " + ds[k] + " không ngắn hơn)."),
          { k: ds[k] }, ["k"], k, moi, cauHoi);
    }
    ghi(7, "Xong! Đã thử mọi đỉnh làm trung gian. d[i][j] là đường ngắn nhất giữa mọi cặp đỉnh (∞ = không có đường đi).",
        { }, [], -2, null);   // -2: bước cuối, chỉ để đổi tiêu đề bảng
    return cacBuoc;
  }

  function ve(sanKhau, h) {
    DH.veDoThi(sanKhau, DT.mau[h.g], h.tt, h.phu, { rong: 720, cao: 300 });
  }

  var lyThuyet = `
    <h2>Giải thuật Floyd-Warshall</h2>
    <p><b>Bài toán:</b> tìm đường đi ngắn nhất của mỗi cặp đỉnh trong đồ thị (All-Pairs Shortest Path).</p>
    <p><b>Ý tưởng:</b> lần lượt xét từng đỉnh k làm đỉnh trung gian. Đường đi i → j có thể ngắn hơn nếu đi qua k.</p>
    <p><b>Công thức:</b> <code>d[i][j] = min(d[i][j], d[i][k] + d[k][j])</code></p>
    <ul>
      <li>d[i][j]: độ dài đường đi ngắn nhất tìm được hiện tại từ i đến j.</li>
      <li>Sau khi xét k = 1...n, d[i][j] là độ dài đường đi ngắn nhất thực sự (quy hoạch động).</li>
    </ul>
    <h3>Thông tin lưu</h3>
    <ul>
      <li><b>d[i][j]:</b> chiều dài đường đi ngắn nhất tìm thấy tại thời điểm đang xét từ i đến j (∞ nếu chưa có đường đi).</li>
      <li><b>nxt[i][j]:</b> đỉnh kế tiếp sau i trên đường đi ngắn nhất từ i đến j (dùng để dựng lại đường đi).</li>
      <li>Dữ liệu vào: ma trận kề a[n][n], a[i][j] = trọng số cạnh (i, j), bằng ∞ nếu không có cạnh.</li>
      <li>Khác Dijkstra: không cần visited, kết quả cho mọi cặp đỉnh cùng lúc.</li>
    </ul>
    <h3>Các bước</h3>
    <ol>
      <li><b>B1 Khởi tạo:</b> d[i][i] = 0; d[i][j] = cost(i, j) nếu có cạnh, ngược lại ∞. nxt[i][j] = j nếu có cạnh, ngược lại −1.</li>
      <li><b>B2:</b> lần lượt cho k = 1, 2, ..., n (đỉnh trung gian).</li>
      <li><b>B3:</b> với mọi cặp đỉnh (i, j): nếu d[i][k] + d[k][j] &lt; d[i][j] thì d[i][j] = d[i][k] + d[k][j] và ghi nhớ nxt[i][j] = nxt[i][k].</li>
      <li><b>B4:</b> sau khi xét hết các k, d[i][j] là độ dài đường đi ngắn nhất từ i đến j. Dựng đường đi: i → nxt[i][j] → nxt[nxt[i][j]][j] → ... → j.</li>
    </ol>
    <h3>Độ phức tạp</h3>
    <p>O(n³) về thời gian (3 vòng for lồng nhau), O(n²) về bộ nhớ. Cạnh âm: xử lý được nếu không có chu trình âm (có chu trình âm khi sau khi chạy tồn tại d[i][i] &lt; 0).</p>
    <table>
      <tr><th></th><th>Dijkstra</th><th>Floyd-Warshall</th></tr>
      <tr><td>Bài toán</td><td>Từ một đỉnh nguồn đến các đỉnh còn lại</td><td>Mọi cặp đỉnh</td></tr>
      <tr><td>Cạnh trọng số âm</td><td>Không dùng được</td><td>Dùng được (không có chu trình âm)</td></tr>
      <tr><td>Thời gian</td><td>O(n²), hoặc O((n+m)·log n) với heap</td><td>O(n³)</td></tr>
      <tr><td>Dữ liệu lưu</td><td>visited, distance, pred</td><td>d[i][j], nxt[i][j]</td></tr>
    </table>`;

  window.AlgoViet.thuatToan["floyd"] = {
    ten: "Floyd-Warshall (mọi cặp đỉnh)",
    doPhucTap: "O(V³)",
    lyThuyet: lyThuyet,
    viDu: [],
    nhanDem: { soSanh: "ô đã so sánh", gan: "ô đã cập nhật" },
    dauVao: {
      nhan: "Đồ thị mẫu",
      tuNhap: { truong: [], coHuong: true },
      mau: [
        { ten: "Bài tập 1: 4 đỉnh A, B, C, D", du: { g: "FW" } },
        { ten: "Bài tập 2: có hướng, 4 đỉnh", du: { g: "FD" } }
      ]
    },
    cachLam: {
      floyd: { ten: "Floyd-Warshall", code: code, tao: tao, ve: ve }
    },
    chuThich: {
      floyd: [
        ["--tt-so-sanh", "Đỉnh trung gian k"],
        ["--xanh-nhat", "Hàng và cột k"],
        ["--dh-cho", "Ô vừa đổi"]
      ]
    }
  };
})();
