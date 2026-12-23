// =====================================================================
// BFS (duyệt theo chiều rộng) dùng HÀNG ĐỢI (queue), theo slide tuần 11
// Dữ liệu vào: { g: tên đồ thị mẫu, bd: đỉnh bắt đầu }
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var DH = window.AlgoViet.DoHoa;
  var DT = window.AlgoViet.doThi;

  var code = [
    "void BFS(int g[V][V], int s) {",                     // 1
    "    queue<int> q;",                                  // 2
    "    bool daDanhDau[V] = {false};",                   // 3
    "    q.push(s); daDanhDau[s] = true;",                // 4
    "    while (!q.empty()) {",                           // 5
    "        int u = q.front(); q.pop();",                // 6
    "        printf(\"%d \", u);",                        // 7
    "        for (int v = 0; v < V; v++)",                // 8
    "            if (g[u][v] && !daDanhDau[v]) {",        // 9
    "                daDanhDau[v] = true;",               // 10
    "                q.push(v);",                         // 11
    "            }",                                      // 12
    "    }",                                              // 13
    "}"                                                   // 14
  ];

  function tao(du) {
    var g = DT.mau[du.g], s = du.bd;
    var cacBuoc = [], tt = DT.ttMoi();
    var q = [s], daDanhDau = {}, thuTu = [], lop = {};
    var soLay = 0, soDay = 1;
    daDanhDau[s] = true;
    lop[s] = 0;
    tt.dinh[s] = "cho";
    tt.hh[s] = "lớp 0";

    function soHang(ds) {
      if (!ds.length) return '<span class="dh-rong">chưa có</span>';
      var h = "";
      for (var i = 0; i < ds.length; i++) h += '<span class="dh-o xong">' + ds[i] + "</span>";
      return h;
    }
    function khungPhu() {
      return '<div class="dh-hang">' +
        DH.khoi("Queue (lấy ở đầu, bỏ vào ở cuối)", DH.hangDoi(q.slice())) +
        DH.khoi("Thứ tự đã duyệt", '<div class="dh-hang-doi" style="border:0">' + soHang(thuTu) + "</div>") +
        "</div>";
    }
    function bien(u) { return { u: u === undefined ? "?" : u, queue: "[" + q.join(", ") + "]" }; }
    function ghi(dong, giaiThich, b, vuaDoi, cauHoi) {
      cacBuoc.push({
        dong: dong, giaiThich: giaiThich, bien: b, vuaDoi: vuaDoi,
        dem: { soSanh: soLay, gan: soDay },
        hinh: { g: du.g, tt: DT.saoTT(tt), phu: khungPhu() },
        cauHoi: cauHoi || null
      });
    }

    ghi(4, "Bắt đầu từ " + s + ": bỏ " + s + " vào queue và đánh dấu. Queue là hàng xếp mua vé: ai vào TRƯỚC thì được phục vụ TRƯỚC.",
        bien(), ["queue"]);

    while (q.length > 0) {
      var u = q[0];
      var luaChon = [];
      for (var i = 0; i < q.length && luaChon.length < 4; i++) luaChon.push(String(q[i]));
      var cauHoi = luaChon.length > 1 ? {
        tieuDe: "Bước tiếp theo lấy đỉnh nào ra khỏi queue?",
        luaChon: luaChon, dung: 0,
        lyDo: "Queue lấy người đứng đầu hàng, tức đỉnh vào sớm nhất: " + u + "."
      } : null;

      q.shift();
      soLay++;
      thuTu.push(u);
      for (var k in tt.dinh) if (tt.dinh[k] === "dang") tt.dinh[k] = "xong";
      tt.dinh[u] = "dang";
      ghi(6, "Lấy " + u + " ở ĐẦU queue ra để xử lý và in ra " + u + ".", bien(u), ["u", "queue"], cauHoi);

      var moi = [], kk = DT.ke(g, u);
      for (var j = 0; j < kk.length; j++) {
        var v = kk[j][0];
        if (!daDanhDau[v]) {
          daDanhDau[v] = true;
          q.push(v);
          soDay++;
          moi.push(v);
          lop[v] = lop[u] + 1;
          tt.dinh[v] = "cho";
          tt.hh[v] = "lớp " + lop[v];
          tt.canh[DH.khoaCanh(g, u, v)] = "cay";
        }
      }
      if (moi.length) {
        ghi(11, "Các đỉnh kề của " + u + " chưa đánh dấu: " + moi.join(", ") + ". Đánh dấu và xếp vào CUỐI queue (nhỏ trước). Chúng cách đỉnh xuất phát " + lop[moi[0]] + " cạnh.",
            bien(u), ["queue"]);
      } else {
        ghi(8, "Đỉnh " + u + " không có đỉnh kề mới, nên không bỏ gì vào queue.", bien(u), []);
      }
    }

    for (var d in tt.dinh) if (tt.dinh[d] === "dang") tt.dinh[d] = "xong";
    var khongToi = [], ds = DT.dsDinh(g);
    for (var p = 0; p < ds.length; p++) if (!daDanhDau[ds[p]]) khongToi.push(ds[p]);
    ghi(14, "Queue rỗng, xong! Thứ tự BFS: " + thuTu.join(" → ") + "." +
            (khongToi.length ? " Đỉnh " + khongToi.join(", ") + " không có đường đi tới." : "") +
            " BFS đi theo từng lớp: cách xuất phát 0 cạnh, rồi 1 cạnh, rồi 2 cạnh...", bien(), []);
    return cacBuoc;
  }

  function ve(sanKhau, h) {
    DH.veDoThi(sanKhau, DT.mau[h.g], h.tt, h.phu);
  }

  var lyThuyet = `
    <h2>Duyệt theo chiều rộng (BFS - Breadth First Search)</h2>
    <p><b>Duyệt theo chiều rộng:</b> duyệt có tính chất "lan rộng". Xét 1 đỉnh bắt đầu, và duyệt tất cả các đỉnh kề với nó.</p>
    <h3>Thuật toán</h3>
    <ul>
      <li>Chọn 1 đỉnh trong đồ thị để bắt đầu.</li>
      <li>Từ đỉnh đầu tiên, đi hết tất cả các đỉnh liên thông với nó.</li>
      <li>Tiếp tục xét với đỉnh thứ 2...</li>
      <li>Quá trình kết thúc khi duyệt xong tất cả các đỉnh.</li>
    </ul>
    <h3>Dùng Queue (ví dụ trong slide)</h3>
    <ul>
      <li>Đưa đỉnh bắt đầu vào Queue.</li>
      <li>Lấy 1 đỉnh ra xử lý, đưa các đỉnh kề vào Queue.</li>
      <li>Lấy ra một đỉnh đã xử lý rồi thì không xử lý nữa.</li>
    </ul>
    <h3>Nhận xét</h3>
    <ul>
      <li>DFS và BFS chỉ khác nhau ở chỗ DFS sử dụng Stack, BFS sử dụng Queue. Do đó độ phức tạp của DFS và BFS là như nhau (O(n²) với ma trận kề, O(n + m) với danh sách kề).</li>
      <li>Duyệt theo chiều rộng thì đỉnh được xét càng sớm thì sẽ sớm duyệt xong.</li>
    </ul>
    <h3>So sánh DFS và BFS</h3>
    <table>
      <tr><th>DFS</th><th>BFS</th></tr>
      <tr><td>Chỉ quan tâm đến hướng đi đã chọn.</td><td>Quan tâm đến tất cả hướng đi, nên tốn bộ nhớ để lưu trữ.</td></tr>
      <tr><td>Có thể đi vào ngõ, nhánh cụt nên phải quay lui.</td><td>Không cần quay lui.</td></tr>
    </table>`;

  window.AlgoViet.thuatToan["bfs"] = {
    ten: "BFS (duyệt theo chiều rộng)",
    doPhucTap: "O(V²)",
    lyThuyet: lyThuyet,
    viDu: [],
    nhanDem: { soSanh: "lần lấy ra khỏi queue", gan: "lần bỏ vào queue" },
    dauVao: {
      nhan: "Đồ thị mẫu",
      tuNhap: { truong: [["bd","Bắt đầu từ"]], coHuong: false },
      mau: [
        { ten: "Bài tập 1: bắt đầu từ đỉnh 4", du: { g: "G14", bd: "4" } },
        { ten: "Bài tập 2: bắt đầu từ đỉnh 1", du: { g: "G5", bd: "1" } },
        { ten: "Bài tập 3: 11 đỉnh, bắt đầu từ 0", du: { g: "G13", bd: "0" } },
        { ten: "Bài tập 4: 9 đỉnh, bắt đầu từ 2", du: { g: "G7", bd: "2" } },
        { ten: "Bài tập 5: có hướng, bắt đầu từ t", du: { g: "TU", bd: "t" } }
      ]
    },
    cachLam: {
      queue: { ten: "Dùng queue", code: code, tao: tao, ve: ve }
    },
    chuThich: {
      queue: [
        ["--dh-cho", "Đang chờ trong queue"],
        ["--tt-so-sanh", "Đang xử lý"],
        ["--xanh", "Đã duyệt xong"]
      ]
    }
  };
})();
