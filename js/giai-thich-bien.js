// =====================================================================
// Ý NGHĨA CÁC BIẾN TRONG CODE (trang học, khung bên phải code)
//
// AlgoViet.yNghiaBien["<thuật toán>/<cách làm>"] = [ [tên hàm, [[tên biến, ý nghĩa], ...]], ... ]
//   - Mỗi hàm một nhóm, vì cùng tên i nhưng ở hai hàm có thể mang nghĩa khác nhau.
//   - Tên hàm "" = dùng chung cho cả đoạn code (hằng số, thành phần của node).
//   - Tên biến viết ".w" hoặc "->left" là thành phần nằm trong một phần tử hoặc một node.
//   - Chữ trong dấu `...` được in kiểu code.
// AlgoViet.GiaiThichBien: vẽ khung, tô biến trong code. trinh-phat.js gọi veCode() và toDong().
// =====================================================================
(function () {
  var MANG = ["a", "Mảng cần sắp xếp. `a[i]` là số nằm ở vị trí i, vị trí đầu tiên là 0"];
  var N = ["n", "Số phần tử của mảng. Vị trí cuối cùng là `n-1`"];
  var V = ["V", "Số đỉnh của đồ thị. Các đỉnh đánh số từ 0 đến `V-1`"];
  var INF = ["INF", "Vô cực: số rất lớn, nghĩa là chưa có đường đi"];
  var G = ["g", "Ma trận kề. `g[u][v]` là trọng số cạnh từ u đến v, bằng 0 là không có cạnh"];

  var TRON = ["merge", [
    ["a", "Mảng đang sắp xếp. `a[i]` là số ở vị trí i"],
    ["left", "Vị trí đầu của nửa trái"],
    ["mid", "Vị trí cuối của nửa trái. Nửa phải bắt đầu từ `mid+1`"],
    ["right", "Vị trí cuối của nửa phải"],
    ["b", "Mảng tạm, chứa kết quả trộn"],
    ["i", "Vị trí đang xét ở nửa trái"],
    ["j", "Vị trí đang xét ở nửa phải"],
    ["k", "Vị trí sẽ ghi tiếp trong mảng tạm b. Cũng là số phần tử đã ghi"],
    ["t", "Vị trí trong b khi chép ngược về a"]
  ]];
  var NODE = ["", [
    ["->data", "Giá trị lưu trong node"],
    ["->left", "Con trái của node, `NULL` là không có"],
    ["->right", "Con phải của node, `NULL` là không có"]
  ]];

  window.AlgoViet.yNghiaBien = {
    "tim-min/tuanTu": [["timMin", [
      ["a", "Mảng cần tìm. `a[i]` là số nằm ở vị trí i, vị trí đầu tiên là 0"], N,
      ["min", "Số nhỏ nhất tìm được tới lúc này. Lúc đầu lấy tạm `a[0]`"],
      ["i", "Vị trí đang xét, chạy từ 1 vì `a[0]` đã lấy làm min"]
    ]]],
    "tim-min/theoCap": [["timMinTheoCap", [
      ["a", "Mảng cần tìm. `a[i]` và `a[i+1]` là một cặp đấu với nhau"],
      ["n", "Số phần tử còn lại ở vòng này. Còn 1 là xong"],
      ["m", "Số phần tử thắng ở vòng này. Cũng là vị trí ghi số thắng tiếp theo"],
      ["i", "Vị trí đầu của cặp đang xét, mỗi lần nhảy 2"]
    ]]],
    "insertion-sort/chen": [["insertionSort", [
      MANG, N,
      ["i", "Vị trí của số đang đem đi chèn. Các số trước i đã có thứ tự"],
      ["x", "Giá trị đang đem đi chèn, cất riêng vì `a[i]` sẽ bị ghi đè"],
      ["k", "Vị trí đang thử để chèn x, lùi dần sang trái. `a[k-1]` là số đứng ngay trước"]
    ]]],
    "shell-sort/shell": [["shellSort", [
      MANG, N,
      ["d", "Khoảng cách giữa hai số được so sánh. Mỗi vòng giảm một nửa, tới 1 là vòng cuối"],
      ["i", "Vị trí của số đang đem đi chèn"],
      ["x", "Giá trị đang đem đi chèn, cất riêng để khỏi bị ghi đè"],
      ["j", "Vị trí đang thử để chèn x, mỗi lần lùi d ô. `a[j-d]` là số đứng trước trong cùng nhóm"]
    ]]],
    "heap-sort/heap": [
      ["heapify", [
        ["a", "Mảng được xem như một cây. `a[i]` là giá trị của nút i"],
        ["n", "Số phần tử còn nằm trong heap"],
        ["i", "Nút cha đang xét"],
        ["left", "Vị trí con trái của i, bằng `2*i + 1`"],
        ["right", "Vị trí con phải của i, bằng `2*i + 2`"],
        ["largest", "Vị trí của số lớn nhất trong ba nút: cha, con trái, con phải"]
      ]],
      ["heapSort", [
        MANG, N,
        ["i", "Vòng đầu: nút cha cần vun, đi từ `n/2 - 1` về 0. Vòng sau: vị trí cuối của heap, nơi đặt số lớn nhất `a[0]`"]
      ]]
    ],
    "radix-sort/theoChuSo": [
      ["timMax", [
        ["a", "Mảng cần tìm số lớn nhất"], N,
        ["max", "Số lớn nhất tìm được tới lúc này"],
        ["i", "Vị trí đang xét"]
      ]],
      ["countingSortTheoChuSo", [
        MANG, N,
        ["viTri", "Hàng đang xét: 1 là đơn vị, 10 là chục, 100 là trăm"],
        ["output", "Mảng tạm, chứa kết quả đã xếp theo chữ số này"],
        ["dem", "`dem[c]` là số lần gặp chữ số c. Sau khi cộng dồn, `dem[c] - 1` là vị trí đặt số có chữ số c"],
        ["chuSo", "Chữ số của `a[i]` ở hàng đang xét"],
        ["i", "Vị trí đang xét trong mảng. Riêng vòng cộng dồn, i là chữ số từ 1 đến 9"]
      ]],
      ["radixSort", [
        MANG, N,
        ["max", "Số lớn nhất, để biết phải xét bao nhiêu hàng chữ số"],
        ["viTri", "Hàng đang xét, mỗi vòng nhân 10"]
      ]]
    ],
    "quick-sort/chiaDeTri": [["quickSort", [
      MANG,
      ["l", "Vị trí đầu của đoạn đang sắp xếp (left)"],
      ["r", "Vị trí cuối của đoạn đang sắp xếp (right)"],
      ["p", "Giá trị chốt (pivot), lấy ở giữa đoạn. Đây là giá trị, không phải vị trí"],
      ["i", "Đi từ trái qua, dừng ở số không nhỏ hơn p"],
      ["j", "Đi từ phải về, dừng ở số không lớn hơn p"],
      ["temp", "Biến tạm để đổi chỗ `a[i]` và `a[j]`"]
    ]]],
    "merge-sort/deQuy": [TRON, ["mergeSort", [
      MANG,
      ["l", "Vị trí đầu của đoạn đang sắp xếp (left)"],
      ["r", "Vị trí cuối của đoạn đang sắp xếp (right)"],
      ["mid", "Vị trí giữa, chỗ cắt đoạn thành hai nửa"]
    ]]],
    "merge-sort/khongDeQuy": [TRON, ["mergeSort", [
      MANG, N,
      ["len", "Độ dài mỗi đoạn đã có thứ tự: 1, 2, 4, 8..."],
      ["left", "Vị trí đầu của cặp đoạn đang trộn"],
      ["mid", "Vị trí cuối của đoạn thứ nhất. Dùng `min` để không vượt quá mảng"],
      ["right", "Vị trí cuối của đoạn thứ hai. Dùng `min` để không vượt quá mảng"]
    ]]],
    "merge-sort/natural": [TRON, ["naturalMergeSort", [
      MANG, N,
      ["daXong", "Còn `true` tới cuối vòng nghĩa là không phải trộn lần nào, mảng đã có thứ tự"],
      ["i", "Vị trí đang dò để tìm các đoạn tăng có sẵn"],
      ["l", "Vị trí đầu của đoạn tăng thứ nhất"],
      ["mid", "Vị trí cuối của đoạn tăng thứ nhất"],
      ["r", "Lúc đầu là đầu đoạn tăng thứ hai, sau đó chạy tới cuối đoạn"]
    ]]],
    "dfs/stack": [["DFS", [
      G, V,
      ["s", "Đỉnh bắt đầu"],
      ["st", "Ngăn xếp (stack) chứa các đỉnh chờ xét. Vào sau thì ra trước"],
      ["daXet", "`daXet[u]` là true nếu đỉnh u đã xét rồi"],
      ["u", "Đỉnh vừa lấy ra để xét"],
      ["v", "Đỉnh kề đang thử. Đi từ lớn về nhỏ để đỉnh nhỏ nằm trên cùng"]
    ]]],
    "bfs/queue": [["BFS", [
      G, V,
      ["s", "Đỉnh bắt đầu"],
      ["q", "Hàng đợi (queue) chứa các đỉnh chờ xét. Vào trước thì ra trước"],
      ["daDanhDau", "`daDanhDau[v]` là true nếu đỉnh v đã từng vào hàng đợi"],
      ["u", "Đỉnh vừa lấy ra để xét"],
      ["v", "Đỉnh kề đang thử"]
    ]]],
    "prim/prim": [["Prim", [
      G, V, INF,
      ["s", "Đỉnh bắt đầu"],
      ["trongCay", "`trongCay[v]` là true nếu đỉnh v đã nằm trong cây"],
      ["tong", "Tổng trọng số các cạnh đã chọn"],
      ["dem", "Đếm số cạnh đã chọn, cần đủ `V-1` cạnh"],
      ["min", "Trọng số nhỏ nhất tìm được ở vòng này"],
      ["a", "Đầu cạnh đã nằm trong cây"],
      ["b", "Đầu cạnh sắp thêm vào cây"],
      ["u", "Đỉnh trong cây đang thử"],
      ["v", "Đỉnh ngoài cây đang thử"]
    ]]],
    "kruskal/kruskal": [["Kruskal", [
      ["ds", "Danh sách cạnh. `ds[i]` là cạnh thứ i"],
      [".u", "Đỉnh đầu của cạnh"], [".v", "Đỉnh cuối của cạnh"], [".w", "Trọng số của cạnh"],
      ["m", "Số cạnh"],
      ["n", "Số đỉnh"],
      ["nhom", "`nhom[i]` là nhóm của đỉnh i. Hai đỉnh cùng nhóm nghĩa là đã nối với nhau"],
      ["tong", "Tổng trọng số các cạnh đã chọn"],
      ["dem", "Số cạnh đã chọn, đủ `n-1` cạnh thì dừng"],
      ["i", "Vòng đầu: đỉnh đang gán nhóm. Vòng sau: cạnh đang xét"],
      ["a", "Nhóm của đỉnh đầu"],
      ["b", "Nhóm của đỉnh cuối. Nếu a bằng b thì chọn cạnh này sẽ tạo vòng"],
      ["k", "Đỉnh đang duyệt khi gộp nhóm b vào nhóm a"]
    ]]],
    "dijkstra/dijkstra": [["Dijkstra", [
      G, V, INF,
      ["s", "Đỉnh bắt đầu"],
      ["dist", "`dist[v]` là đường ngắn nhất từ s đến v tìm được tới lúc này"],
      ["pred", "`pred[v]` là đỉnh đứng ngay trước v trên đường ngắn nhất, dùng để lần ngược đường đi"],
      ["xong", "`xong[v]` là true nếu đường đến v đã chốt"],
      ["dem", "Đếm số vòng, mỗi vòng chốt một đỉnh"],
      ["i", "Đỉnh đang duyệt khi khởi tạo và khi tìm u"],
      ["u", "Đỉnh chưa chốt có dist nhỏ nhất. `-1` là chưa tìm được"],
      ["v", "Đỉnh kề của u đang thử đường mới"]
    ]]],
    "floyd/floyd": [["Floyd", [
      ["d", "`d[i][j]` là đường ngắn nhất từ i đến j tìm được tới lúc này"], V,
      ["k", "Đỉnh trung gian đang thử đi qua"],
      ["i", "Đỉnh xuất phát"],
      ["j", "Đỉnh đích"]
    ]]],
    "luong-cuc-dai/ff": [
      ["BFS", [
        ["r", "Mạng còn dư. `r[u][v]` là lượng còn đẩy được từ u sang v"], V,
        ["s", "Đỉnh nguồn"],
        ["t", "Đỉnh đích"],
        ["parent", "`parent[v]` là đỉnh đứng trước v trên đường tăng"],
        ["visited", "`visited[v]` là true nếu đã tới v"],
        ["q", "Hàng đợi các đỉnh chờ xét"],
        ["u", "Đỉnh vừa lấy ra để xét"],
        ["v", "Đỉnh kề đang thử"]
      ]],
      ["fordFulkerson", [
        ["graph", "Sức chứa ban đầu. `graph[u][v]` là sức chứa cạnh từ u sang v"], V,
        ["s", "Đỉnh nguồn"],
        ["t", "Đỉnh đích"],
        ["r", "Mạng còn dư, lúc đầu chép từ graph"],
        ["parent", "`parent[v]` là đỉnh đứng trước v trên đường tăng vừa tìm"],
        ["path_flow", "Lượng đẩy được trên đường này, bằng cạnh hẹp nhất"],
        ["INT_MAX", "Số int lớn nhất, dùng làm giá trị đầu khi tìm min"],
        ["max_flow", "Tổng luồng đã đẩy được"],
        ["u", "Đỉnh đầu của cạnh khi chép ma trận"],
        ["v", "Khi chép: đỉnh cuối của cạnh. Sau đó: đỉnh đang đứng khi đi ngược từ t về s"]
      ]]
    ],
    "avl/chen": [
      ["cao", [["n", "Node cần lấy hoặc cập nhật chiều cao. `NULL` thì cao 0"]]],
      ["RotateRight", [
        ["r", "Node bị lệch, sẽ tụt xuống"],
        ["p", "Con trái của r, sẽ lên thay chỗ r"]
      ]],
      ["RotateLeft", [
        ["r", "Node bị lệch, sẽ tụt xuống"],
        ["p", "Con phải của r, sẽ lên thay chỗ r"]
      ]],
      ["Insert", [
        ["r", "Gốc của nhánh đang xét"],
        ["x", "Giá trị cần chèn"],
        ["bf", "Hệ số cân bằng: chiều cao bên trái trừ chiều cao bên phải. Ngoài −1, 0, 1 là lệch"]
      ]],
      ["", NODE[1].concat([["->h", "Chiều cao của node, node lá có h = 1"]])]
    ],
    "avl/xoa": [
      ["FindMin", [["r", "Node đang đứng, đi trái mãi tới hết"]]],
      ["DeleteNode", [
        ["r", "Gốc của nhánh đang xét"],
        ["x", "Giá trị cần xóa"],
        ["con", "Con duy nhất của node bị xóa, `NULL` nếu là node lá"],
        ["the", "Node nhỏ nhất của nhánh phải, đem giá trị lên thế chỗ x"],
        ["bf", "Hệ số cân bằng: chiều cao bên trái trừ chiều cao bên phải. Ngoài −1, 0, 1 là lệch"]
      ]], NODE
    ],
    "cay-do-den/chen": [
      ["ChenCan", [
        ["goc", "Gốc của cả cây"],
        ["z", "Node đang xét, lúc đầu là node vừa chèn"],
        ["P", "Cha của z (parent)"],
        ["G", "Ông của z, tức cha của P (grandparent)"],
        ["U", "Chú của z, tức anh em của P (uncle)"]
      ]],
      ["", [
        ["->cha", "Node cha"],
        ["->mau", "Màu của node: `DO` hoặc `DEN`"],
        ["->left", "Con trái"], ["->right", "Con phải"],
        ["DO", "Màu đỏ"], ["DEN", "Màu đen"]
      ]]
    ],
    "hungarian/hungarian": [["", [
      ["a", "Ma trận chi phí. `a[i][j]` là chi phí khi người i làm việc j"],
      ["n", "Số người, cũng là số việc"],
      ["i", "Hàng đang xét (người)"],
      ["j", "Cột đang xét (việc)"],
      ["mn", "Số nhỏ nhất: của hàng, của cột, hoặc của các ô chưa bị gạch, tùy bước"]
    ]]],
    "tham-lam/doiTien": [["doiTien", [
      ["menhGia", "Các mệnh giá, xếp từ lớn đến nhỏ. `menhGia[i]` là mệnh giá thứ i"],
      ["n", "Số loại mệnh giá"],
      ["soTien", "Số tiền còn phải đổi"],
      ["soTo", "Số tờ đã dùng"],
      ["i", "Mệnh giá đang thử"]
    ]]],
    "tham-lam/hoatDong": [["chonHoatDong", [
      ["a", "Danh sách hoạt động, xếp theo giờ kết thúc. `a[i]` là hoạt động thứ i"],
      [".batDau", "Giờ bắt đầu"], [".ketThuc", "Giờ kết thúc"],
      ["n", "Số hoạt động"],
      ["dem", "Số hoạt động đã chọn"],
      ["cuoi", "Giờ kết thúc của hoạt động vừa chọn"],
      ["i", "Hoạt động đang xét"]
    ]]],
    "tham-lam/baLo": [["baLo", [
      ["m", "Danh sách món đồ. `m[i]` là món thứ i"],
      [".w", "Khối lượng của món"], [".v", "Giá trị của món"],
      ["n", "Số món đồ"],
      ["sucChua", "Khối lượng ba lô còn chứa được"],
      ["cat", "`true` nếu được cắt lẻ món đồ"],
      ["tong", "Tổng giá trị đã lấy"],
      ["i", "Món đang xét"]
    ]]]
  };

  // ==================================================================
  // HIỂN THỊ
  // ==================================================================
  var nhom = [], ghim = null;   // nhom[i] = { ham, tu, den, bien: { tên: thứ tự thẻ } }, ghim = thẻ đang được bấm giữ
  function $(id) { return document.getElementById(id); }
  function thoat(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function kieuCode(s) { return thoat(s).replace(/`([^`]+)`/g, "<code>$1</code>"); }

  // Chia code thành các đoạn theo hàm: mỗi nhóm bắt đầu ở dòng định nghĩa hàm đó (dòng không thụt vào)
  function chiaNhom(ds, code) {
    var so = 0;
    nhom = ds.map(function (g) {
      var tu = g[0] ? code.findIndex(function (d) { return /^\S/.test(d) && d.indexOf(g[0] + "(") > 0; }) + 1 : 0, bien = {};
      g[1].forEach(function (b) { bien[b[0]] = so++; });
      return { ham: g[0], tu: tu, den: code.length, bien: bien };
    });
    nhom.forEach(function (g) { nhom.forEach(function (h) { if (g.ham && h.tu > g.tu) g.den = Math.min(g.den, h.tu - 1); }); });
  }
  // Số thứ tự thẻ của biến "ten" ở dòng "dong", không có thì trả về -1
  function timThe(ten, dong) {
    for (var i = 0; i < nhom.length; i++) if (nhom[i].bien.hasOwnProperty(ten) && (!nhom[i].ham || (dong >= nhom[i].tu && dong <= nhom[i].den))) return nhom[i].bien[ten];
    return -1;
  }

  window.AlgoViet.GiaiThichBien = {
    // Vẽ khung giải thích cho một cách làm (gọi trước khi vẽ code)
    nap: function (cach) {
      var AV = window.AlgoViet, ds = null, id, ten;
      for (id in AV.thuatToan) for (ten in AV.thuatToan[id].cachLam) if (AV.thuatToan[id].cachLam[ten] === cach) ds = AV.yNghiaBien[id + "/" + ten];
      ghim = null; $("khu-y-nghia").hidden = !ds;
      if (!ds) { nhom = []; return; }
      chiaNhom(ds, cach.code);
      $("khu-y-nghia").closest(".hang").classList.toggle("code-ngan", cach.code.length <= 18);   // code ngắn: khung nằm ngang dưới code
      var so = 0, nhieu = ds.length > 1;
      $("y-nghia-bien").innerHTML = ds.map(function (g) {
        return (nhieu ? "<h3>" + (g[0] ? "Hàm <code>" + g[0] + "</code>" : "Dùng chung") + "</h3>" : "") + '<div class="yn-ds">' + g[1].map(function (b) {
          return '<button type="button" class="yn-bien" data-the="' + so++ + '" aria-pressed="false"><b>' + thoat(b[0]) + "</b><span>" + kieuCode(b[1]) + "</span></button>";
        }).join("") + "</div>";
      }).join("");
    },
    // Một dòng code -> HTML, mỗi biến có giải thích được bọc trong thẻ riêng. Bỏ qua chú thích, chuỗi và tên hàm.
    dongCode: function (dong, so) {
      var ra = "", vt = 0, mau = /\/\/.*$|"[^"]*"|(->|\.)?([\p{L}_][\p{L}\w]*)(?!\s*\()(?![\p{L}\w])/gu, k;
      while ((k = mau.exec(dong))) {
        if (!k[2]) continue;
        var the = timThe((k[1] || "") + k[2], so);
        if (the < 0) continue;
        var dau = k.index + (k[1] || "").length;
        ra += thoat(dong.slice(vt, dau)) + '<span class="yn-ten" data-the="' + the + '">' + k[2] + "</span>";
        vt = dau + k[2].length;
      }
      return ra + thoat(dong.slice(vt));
    },
    // Đánh dấu các biến có mặt ở dòng code đang chạy
    toDong: function (dong) {
      var co = {};
      document.querySelectorAll('#code div[data-dong="' + dong + '"] .yn-ten').forEach(function (t) { co[t.dataset.the] = true; });
      document.querySelectorAll("#y-nghia-bien .yn-bien").forEach(function (t) { t.classList.toggle("dang-dung", !!co[t.dataset.the]); });
    }
  };

  // Rê chuột hoặc bấm vào một biến (trong code hay trong khung): sáng lên ở cả hai nơi. Bấm lần nữa để bỏ.
  function sang(the) {
    document.querySelectorAll("#code .yn-ten, #y-nghia-bien .yn-bien").forEach(function (t) {
      t.classList.toggle("sang", the !== null && t.dataset.the === the);
    });
  }
  function layThe(e) { var t = e.target.closest ? e.target.closest("[data-the]") : null; return t ? t.dataset.the : null; }
  [$("code"), $("y-nghia-bien")].forEach(function (khu) {
    khu.addEventListener("mouseover", function (e) { var t = layThe(e); sang(t === null ? ghim : t); });
    khu.addEventListener("mouseleave", function () { sang(ghim); });
    khu.addEventListener("click", function (e) {
      var t = layThe(e); if (t === null) return;
      ghim = ghim === t ? null : t; sang(ghim);
      document.querySelectorAll("#y-nghia-bien .yn-bien").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.the === ghim); });
      if (ghim !== null && khu.id === "code") {            // khung có thể nằm khuất: chỉ cuộn bên trong khung
        var o = $("y-nghia-bien"), b = o.querySelector('[data-the="' + ghim + '"]');
        o.scrollTop += b.getBoundingClientRect().top - o.getBoundingClientRect().top - 40;
      }
    });
  });
})();
