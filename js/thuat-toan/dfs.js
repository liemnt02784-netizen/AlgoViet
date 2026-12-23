// =====================================================================
// DFS (duyệt theo chiều sâu) dùng NGĂN XẾP (stack), theo slide tuần 11
//
// Cấu trúc file giống insertion-sort.js:
//   1. code     : code C++ hiển thị
//   2. tao(du)  : chạy thuật toán và ghi lại từng bước
//   3. ve(...)  : vẽ một bước (nhờ AlgoViet.DoHoa trong js/do-hoa.js)
//   4. đăng ký  : cuối file
// Dữ liệu vào là { g: tên đồ thị mẫu, bd: đỉnh bắt đầu }
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var DH = window.AlgoViet.DoHoa;
  var DT = window.AlgoViet.doThi;

  // ---------------------------------------------------------------
  // 1. Code C++ (đẩy đỉnh kề vào theo thứ tự LỚN trước, để đỉnh NHỎ nằm trên cùng)
  // ---------------------------------------------------------------
  var code = [
    "void DFS(int g[V][V], int s) {",              // dòng 1
    "    stack<int> st;",                          // dòng 2
    "    bool daXet[V] = {false};",                // dòng 3
    "    st.push(s);",                             // dòng 4
    "    while (!st.empty()) {",                   // dòng 5
    "        int u = st.top(); st.pop();",         // dòng 6
    "        if (daXet[u]) continue;",             // dòng 7
    "        daXet[u] = true;",                    // dòng 8
    "        printf(\"%d \", u);",                 // dòng 9
    "        for (int v = V - 1; v >= 0; v--)",    // dòng 10
    "            if (g[u][v] && !daXet[v])",       // dòng 11
    "                st.push(v);",                 // dòng 12
    "    }",                                       // dòng 13
    "}"                                            // dòng 14
  ];

  // ---------------------------------------------------------------
  // 2. Chạy thuật toán và ghi lại từng bước
  // ---------------------------------------------------------------
  function tao(du) {
    var g = DT.mau[du.g];
    var s = du.bd;
    var cacBuoc = [];
    var tt = DT.ttMoi();
    var stack = [];            // mỗi phần tử { v: đỉnh, tu: đỉnh đã đẩy nó vào }
    var daXet = {};
    var thuTu = [];            // thứ tự duyệt
    var soXet = 0, soDay = 0;

    // Khung phụ: ngăn xếp và thứ tự duyệt
    function khungPhu() {
      var ds = [];
      for (var i = stack.length - 1; i >= 0; i--) ds.push(stack[i].v);   // phần tử trên cùng đứng đầu
      return '<div class="dh-hang">' +
        DH.khoi("Stack (trên cùng ở trên)", DH.nganXep(ds)) +
        DH.khoi("Thứ tự đã duyệt", '<div class="dh-hang-doi" style="border:0">' + soHang(thuTu) + "</div>") +
        "</div>";
    }
    function soHang(ds) {
      if (!ds.length) return '<span class="dh-rong">chưa có</span>';
      var h = "";
      for (var i = 0; i < ds.length; i++) h += '<span class="dh-o xong">' + ds[i] + "</span>";
      return h;
    }

    function ghi(dong, giaiThich, bien, vuaDoi, cauHoi) {
      cacBuoc.push({
        dong: dong, giaiThich: giaiThich, bien: bien, vuaDoi: vuaDoi,
        dem: { soSanh: soXet, gan: soDay },
        hinh: { g: du.g, tt: DT.saoTT(tt), phu: khungPhu() },
        cauHoi: cauHoi || null
      });
    }

    function bienHienTai(u) {
      var ds = [];
      for (var i = stack.length - 1; i >= 0; i--) ds.push(stack[i].v);
      return { u: u === undefined ? "?" : u, "stack": "[" + ds.join(", ") + "]" };
    }

    stack.push({ v: s, tu: null });
    tt.dinh[s] = "cho";
    soDay++;
    ghi(4, "Bắt đầu từ đỉnh " + s + ": bỏ " + s + " vào stack. Stack là chồng đĩa: cái nào bỏ vào SAU thì được lấy ra TRƯỚC.",
        bienHienTai(), ["stack"]);

    while (stack.length > 0) {
      var tren = stack[stack.length - 1];
      var u = tren.v;

      // Câu hỏi cho chế độ "Đoán bước tiếp theo": đỉnh nào sẽ được lấy ra?
      var luaChon = [], viTriDung = 0;
      for (var i = stack.length - 1; i >= 0 && luaChon.length < 4; i--) {
        if (luaChon.indexOf(String(stack[i].v)) < 0) luaChon.push(String(stack[i].v));
      }
      var cauHoi = luaChon.length > 1 ? {
        tieuDe: "Bước tiếp theo lấy đỉnh nào ra khỏi stack?",
        luaChon: luaChon, dung: viTriDung,
        lyDo: "Stack lấy phần tử trên cùng, tức đỉnh bỏ vào sau cùng: " + u + "."
      } : null;

      stack.pop();
      soXet++;
      for (var k in tt.dinh) if (tt.dinh[k] === "dang") tt.dinh[k] = "xong";
      if (daXet[u]) {
        if (tren.tu !== null && tt.canh[DH.khoaCanh(g, tren.tu, u)] !== "cay") tt.canh[DH.khoaCanh(g, tren.tu, u)] = "het";
        ghi(7, "Lấy " + u + " ra khỏi stack. Đỉnh " + u + " đã duyệt rồi, nên BỎ QUA (tránh đi vòng tròn).",
            bienHienTai(u), ["u", "stack"], cauHoi);
        continue;
      }

      daXet[u] = true;
      thuTu.push(u);
      tt.dinh[u] = "dang";
      if (tren.tu !== null) tt.canh[DH.khoaCanh(g, tren.tu, u)] = "cay";
      ghi(8, "Lấy " + u + " ra khỏi stack" + (tren.tu !== null ? " (đi tới từ " + tren.tu + ")" : "") +
             " và đánh dấu đã duyệt. In ra " + u + ".", bienHienTai(u), ["u", "stack"], cauHoi);

      // Đẩy các đỉnh kề chưa duyệt vào stack, theo thứ tự lớn trước
      var moi = [], kk = DT.ke(g, u);
      for (var j = kk.length - 1; j >= 0; j--) {
        var v = kk[j][0];
        if (!daXet[v]) moi.push(v);
      }
      if (moi.length === 0) {
        ghi(10, "Đỉnh " + u + " không còn đỉnh kề nào chưa duyệt, nên không bỏ gì vào stack. Quay lại lấy đỉnh trên cùng.",
            bienHienTai(u), []);
        continue;
      }
      for (var m = 0; m < moi.length; m++) {
        stack.push({ v: moi[m], tu: u });
        soDay++;
        if (tt.dinh[moi[m]] !== "xong") tt.dinh[moi[m]] = "cho";
        if (tt.canh[DH.khoaCanh(g, u, moi[m])] !== "cay") tt.canh[DH.khoaCanh(g, u, moi[m])] = "xet";
      }
      ghi(12, "Các đỉnh kề của " + u + " chưa duyệt: " + moi.slice().reverse().join(", ") + ". Bỏ vào stack theo thứ tự " +
              moi.join(", ") + " (lớn trước) để đỉnh nhỏ nhất, " + moi[moi.length - 1] + ", nằm TRÊN CÙNG và được duyệt trước.",
          bienHienTai(u), ["stack"]);
    }

    for (var d in tt.dinh) if (tt.dinh[d] === "dang") tt.dinh[d] = "xong";
    var khongToi = [], ds = DT.dsDinh(g);
    for (var q = 0; q < ds.length; q++) if (!daXet[ds[q]]) khongToi.push(ds[q]);
    ghi(14, "Stack rỗng, xong! Thứ tự DFS: " + thuTu.join(" → ") + "." +
            (khongToi.length ? " Đỉnh " + khongToi.join(", ") + " không có đường đi tới nên không được duyệt." : "") +
            " Các cạnh xanh đậm tạo thành cây DFS.", bienHienTai(), []);
    return cacBuoc;
  }

  // ---------------------------------------------------------------
  // 3. Vẽ một bước
  // ---------------------------------------------------------------
  function ve(sanKhau, h) {
    DH.veDoThi(sanKhau, DT.mau[h.g], h.tt, h.phu);
  }

  var lyThuyet = `
    <h2>Duyệt theo chiều sâu (DFS - Depth First Search)</h2>
    <p><b>Duyệt trên đồ thị:</b> đi qua mỗi đỉnh trong đồ thị một cách có hệ thống. Có 2 cách: duyệt theo chiều sâu (DFS) và duyệt theo chiều rộng (BFS).</p>
    <p><b>Duyệt theo chiều sâu:</b> mỗi lần duyệt một đỉnh ta duyệt đến tận cùng mỗi nhánh rồi mới chuyển sang duyệt nhánh khác.</p>
    <h3>Thuật toán</h3>
    <ul>
      <li>Chọn 1 đỉnh làm điểm bắt đầu.</li>
      <li>Bắt đầu duyệt từ đầu cho đến tận cùng của nhánh.</li>
      <li>Sau đó quay lại đoạn đường đã duyệt, và duyệt tiếp những đỉnh kề chưa được duyệt.</li>
      <li>Quá trình kết thúc khi quay lại đỉnh bắt đầu và tất cả các đỉnh đã được duyệt.</li>
      <li>Trong quá trình duyệt, nếu 1 đỉnh rẽ qua nhiều hơn 1 đỉnh, thì ta chọn đỉnh có số hoặc chữ cái nhỏ hơn.</li>
    </ul>
    <h3>Dùng Stack (ví dụ trong slide)</h3>
    <ul>
      <li>Đưa đỉnh bắt đầu vào Stack.</li>
      <li>Lấy 1 đỉnh ra xử lý, đưa các đỉnh kề vào Stack (đưa đỉnh lớn vào trước để đỉnh nhỏ nằm trên và được lấy ra trước).</li>
      <li>Lấy ra một đỉnh đã xử lý rồi thì không xử lý nữa.</li>
    </ul>
    <h3>Nhận xét</h3>
    <ul>
      <li>Đồ thị biểu diễn bằng danh sách kề: độ phức tạp O(n + m) (n là số đỉnh, m là số cạnh).</li>
      <li>Đồ thị biểu diễn bằng ma trận kề: độ phức tạp O(n²).</li>
      <li>Duyệt theo chiều sâu thì đỉnh duyệt càng sớm thì càng kết thúc muộn.</li>
      <li>Dùng một ngăn xếp lưu trữ các đỉnh đang duyệt để cải tiến thuật toán.</li>
    </ul>
    <h3>So sánh DFS và BFS</h3>
    <table>
      <tr><th>DFS</th><th>BFS</th></tr>
      <tr><td>Chỉ quan tâm đến hướng đi đã chọn.</td><td>Quan tâm đến tất cả hướng đi, nên tốn bộ nhớ để lưu trữ.</td></tr>
      <tr><td>Có thể đi vào ngõ, nhánh cụt (không đi tiếp được nữa) nên phải quay lui.</td><td>Không cần quay lui.</td></tr>
    </table>
    <p>DFS và BFS chỉ khác nhau ở chỗ DFS sử dụng Stack còn BFS sử dụng Queue, nên độ phức tạp của hai thuật toán là như nhau.</p>`;

  window.AlgoViet.thuatToan["dfs"] = {
    ten: "DFS (duyệt theo chiều sâu)",
    doPhucTap: "O(V²)",
    lyThuyet: lyThuyet,
    viDu: [],
    nhanDem: { soSanh: "lần lấy ra khỏi stack", gan: "lần bỏ vào stack" },
    dauVao: {
      nhan: "Đồ thị mẫu",
      tuNhap: { truong: [["bd","Bắt đầu từ"]], coHuong: false },
      mau: [
        { ten: "Bài tập 1: bắt đầu từ đỉnh 2", du: { g: "G7", bd: "2" } },
        { ten: "Bài tập 2: bắt đầu từ đỉnh 1", du: { g: "G5", bd: "1" } },
        { ten: "Bài tập 3: 11 đỉnh, bắt đầu từ 0", du: { g: "G13", bd: "0" } },
        { ten: "Bài tập 4: 7 đỉnh, bắt đầu từ 4", du: { g: "G14", bd: "4" } },
        { ten: "Bài tập 5: có hướng, bắt đầu từ t", du: { g: "TU", bd: "t" } }
      ]
    },
    cachLam: {
      stack: { ten: "Dùng stack", code: code, tao: tao, ve: ve }
    },
    chuThich: {
      stack: [
        ["--dh-cho", "Đang chờ trong stack"],
        ["--tt-so-sanh", "Đang xử lý"],
        ["--xanh", "Đã duyệt xong"],
        ["--tt-sai", "Cạnh bỏ qua"]
      ]
    }
  };
})();
