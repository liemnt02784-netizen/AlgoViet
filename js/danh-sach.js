// Danh sách thuật toán của AlgoViet, chia theo chủ đề (không chia theo tuần học).
//   co: true  -> đã có trang học
//   không ghi co (hoặc co: false) -> hiện nhãn "sắp có"
//
// File này chỉ gán dữ liệu vào đối tượng chung window.AlgoViet để các file khác dùng.

window.AlgoViet = window.AlgoViet || { thuatToan: {} };

window.AlgoViet.danhSach = [
  {
    nhom: "Tìm kiếm và so sánh", ngan: "Tìm kiếm", gioiThieu: "Bài mở đầu, làm quen với cách xem từng bước.", hinh: "tim",
    muc: [
      { id: "tim-min", ten: "Tìm số nhỏ nhất", doPhucTap: "O(n)", doKho: "Dễ", co: true,
        moTa: "So sánh tuần tự hoặc chia cặp đấu loại để tìm phần tử nhỏ nhất." },
    ],
  },
  {
    nhom: "Sắp xếp", ngan: "Sắp xếp", gioiThieu: "Sáu cách xếp một dãy số, từ đơn giản tới nhanh.", hinh: "cot",
    muc: [
      { id: "insertion-sort", ten: "Insertion Sort", doPhucTap: "O(n²)", doKho: "Dễ", co: true,
        moTa: "Chèn từng phần tử vào đúng chỗ, như xếp bài trên tay." },
      { id: "shell-sort", ten: "Shell Sort", doPhucTap: "O(n²)", doKho: "Vừa", co: true,
        moTa: "Insertion Sort nhưng cho các phần tử nhảy cóc theo khoảng cách d trước." },
      { id: "heap-sort", ten: "Heap Sort", doPhucTap: "O(n log n)", doKho: "Khó", co: true,
        moTa: "Dựng Max Heap (cây), rồi lần lượt đưa số lớn nhất về cuối dãy." },
      { id: "radix-sort", ten: "Radix Sort", doPhucTap: "O(d·n)", doKho: "Vừa", co: true,
        moTa: "Xếp theo từng chữ số (đơn vị, chục, trăm...), không so sánh hai phần tử nào cả." },
      { id: "quick-sort", ten: "Quick Sort", doPhucTap: "O(n log n)", doKho: "Khó", co: true,
        moTa: "Chọn 1 số làm pivot, chia mảng thành 2 bên nhỏ hơn/lớn hơn, rồi đệ quy xuống từng bên." },
      { id: "merge-sort", ten: "Merge Sort", doPhucTap: "O(n log n)", doKho: "Khó", co: true,
        moTa: "Chia đôi mảng liên tục rồi trộn (merge) các đoạn đã sắp xếp lại với nhau. Có bản đệ quy và không đệ quy." },
    ],
  },
  {
    nhom: "Tham lam và gán việc", ngan: "Tham lam", gioiThieu: "Chọn cái tốt nhất lúc này, và khi nào cách đó sai.", hinh: "luoi",
    muc: [
      { id: "tham-lam", ten: "Tham lam", doPhucTap: "O(n log n)", doKho: "Vừa", co: true,
        moTa: "Đổi tiền, chọn hoạt động, ba lô: luôn lấy lựa chọn tốt nhất lúc này. Xem khi nào đúng, khi nào sai." },
      { id: "hungarian", ten: "Hungarian (gán việc)", doPhucTap: "O(n³)", doKho: "Khó", co: true,
        moTa: "Giao n việc cho n người với tổng chi phí nhỏ nhất: trừ hàng, trừ cột, gạch số 0." },
    ],
  },
  {
    nhom: "Cây cân bằng", ngan: "Cây", gioiThieu: "Giữ cây luôn thấp để tìm kiếm nhanh.", hinh: "cay",
    muc: [
      { id: "avl", ten: "Cây AVL", doPhucTap: "O(log n)", doKho: "Khó", co: true,
        moTa: "Chèn rồi xoay (LL, RR, LR, RL) để cây luôn cân đối. Xem các nút trượt sang chỗ mới khi xoay." },
      { id: "cay-do-den", ten: "Cây đỏ đen", doPhucTap: "O(log n)", doKho: "Khó", co: true,
        moTa: "Cân bằng bằng màu: chú đỏ thì đổi màu, chú đen thì xoay." },
    ],
  },
  {
    nhom: "Đồ thị", ngan: "Đồ thị", gioiThieu: "Duyệt, nối mạng, tìm đường và luồng.", hinh: "do-thi",
    muc: [
      { id: "dfs", ten: "DFS (chiều sâu)", doPhucTap: "O(V²)", doKho: "Vừa", co: true,
        moTa: "Đi sâu hết một đường rồi quay lại, dùng ngăn xếp (stack). Xem stack đầy và vơi từng bước." },
      { id: "bfs", ten: "BFS (chiều rộng)", doPhucTap: "O(V²)", doKho: "Vừa", co: true,
        moTa: "Lan ra từng lớp như sóng nước, dùng hàng đợi (queue)." },
      { id: "prim", ten: "Prim (cây khung nhỏ nhất)", doPhucTap: "O(V²)", doKho: "Vừa", co: true,
        moTa: "Cây mọc dần từ một đỉnh, mỗi lần nuốt thêm đỉnh gần nhất." },
      { id: "kruskal", ten: "Kruskal (cây khung nhỏ nhất)", doPhucTap: "O(E log E)", doKho: "Vừa", co: true,
        moTa: "Sắp cạnh tăng dần, lấy cạnh nào không tạo chu trình." },
      { id: "dijkstra", ten: "Dijkstra (đường ngắn nhất)", doPhucTap: "O(V²)", doKho: "Khó", co: true,
        moTa: "Chốt dần đỉnh gần nguồn nhất, xem distance và pred cập nhật." },
      { id: "floyd", ten: "Floyd-Warshall", doPhucTap: "O(V³)", doKho: "Vừa", co: true,
        moTa: "Cho từng đỉnh làm trung gian, cập nhật bảng đường ngắn nhất mọi cặp đỉnh." },
      { id: "luong-cuc-dai", ten: "Luồng cực đại", doPhucTap: "O(V·E²)", doKho: "Khó", co: true,
        moTa: "Ford-Fulkerson: tìm đường còn chỗ trống bằng BFS, bơm thêm, cập nhật cạnh ngược, lặp đến khi hết đường." },
    ],
  },
];

// Hình minh họa nhỏ cho mỗi nhóm (SVG, dùng màu xanh của giao diện)
window.AlgoViet.hinhNhom = {
  "tim": '<svg viewBox="0 0 48 36" aria-hidden="true"><g stroke="#0F172A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="21" cy="15" r="10" fill="#fff"/><path d="M29 23 L38 32" stroke-width="5"/><circle cx="21" cy="15" r="3.5" fill="#1565C0" stroke="none"/></g></svg>',
  cot: '<svg viewBox="0 0 48 36" aria-hidden="true"><g stroke="#0F172A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="22" width="9" height="11" fill="#fff"/><rect x="19.5" y="13" width="9" height="20" fill="#60A5FA"/><rect x="33" y="4" width="9" height="29" fill="#1565C0"/></g></svg>',
  luoi: '<svg viewBox="0 0 48 36" aria-hidden="true"><g stroke="#0F172A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="4" width="28" height="28" rx="2" fill="#fff"/><rect x="10" y="4" width="14" height="14" fill="#1565C0"/><rect x="24" y="18" width="14" height="14" fill="#4ADE80"/></g></svg>',
  cay: '<svg viewBox="0 0 48 36" aria-hidden="true"><g stroke="#0F172A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 9 L12 27 M24 9 L36 27" fill="none"/><circle cx="24" cy="9" r="6" fill="#1565C0"/><circle cx="12" cy="27" r="6" fill="#fff"/><circle cx="36" cy="27" r="6" fill="#60A5FA"/></g></svg>',
  "do-thi": '<svg viewBox="0 0 48 36" aria-hidden="true"><g stroke="#0F172A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 9 H37 V27 H11 Z M11 27 L37 9" fill="none"/><circle cx="11" cy="9" r="5" fill="#1565C0"/><circle cx="37" cy="9" r="5" fill="#fff"/><circle cx="11" cy="27" r="5" fill="#fff"/><circle cx="37" cy="27" r="5" fill="#4ADE80"/></g></svg>'
};

// ---------------------------------------------------------------
// THANH BÊN, dùng chung cho trang học và trang step by step.
// Máy tính: một cột nút (hình và tên ngắn của nhóm) luôn đứng yên; rê hoặc bấm vào nhóm nào thì ngăn bài của nhóm đó trượt ra.
// Điện thoại: bấm nút ☰ thì hiện danh sách đủ các nhóm (css/giao-dien.css lo phần này).
//   khung        : thẻ HTML sẽ chứa thanh bên
//   idDangChon   : thuật toán đang học
//   tc           : trang khác trang học thì đưa { duong: đầu địa chỉ, co: hàm cho biết bài nào có ở trang đó }
// ---------------------------------------------------------------
window.AlgoViet.veThanhBen = function (khung, idDangChon, tc) {
  var AV = window.AlgoViet, duong = tc ? tc.duong : "hoc.html?thuat-toan=", cot = "", ngan = "";
  AV.danhSach.forEach(function (nhom, g) {
    var muc = nhom.muc.filter(function (m) { return m.co && (!tc || tc.co(m.id)); });
    if (!muc.length) return;
    cot += '<button type="button" data-nhom="' + g + '" aria-expanded="false" aria-controls="nhom-ben-' + g + '">' + AV.hinhNhom[nhom.hinh] + "<span>" + nhom.ngan + "</span></button>";
    ngan += '<section class="nhom-ben" id="nhom-ben-' + g + '" data-nhom="' + g + '"><h3>' + AV.hinhNhom[nhom.hinh] + "<span>" + nhom.nhom + "</span></h3><p>" + nhom.gioiThieu + "</p>" +
      muc.map(function (m) {                               // "Kruskal (cây khung nhỏ nhất)" -> "Kruskal", tên đủ hiện khi rê chuột
        return '<a href="' + duong + m.id + '" data-id="' + m.id + '" title="' + m.ten + '"><span>' + m.ten.split(" (")[0] + "</span><small>" + m.doPhucTap + "</small></a>";
      }).join("") + "</section>";
  });
  khung.innerHTML = '<div class="ngan-ben">' + ngan + '</div><nav class="cot-ben" aria-label="Nhóm bài">' + cot + "</nav>";
  AV.chonThanhBen(khung, idDangChon);

  var hen = 0;
  function mo(g) {                                         // g = null: đóng ngăn
    clearTimeout(hen);
    khung.classList.toggle("mo-ngan", g !== null);
    khung.querySelectorAll(".cot-ben button").forEach(function (n) { n.setAttribute("aria-expanded", n.dataset.nhom === g); });
    if (g !== null) khung.querySelectorAll(".nhom-ben").forEach(function (n) { n.classList.toggle("hien", n.dataset.nhom === g); });
  }
  function doi(g, lau) { clearTimeout(hen); hen = setTimeout(function () { mo(g); }, lau); }
  function dangMo(n) { return n.getAttribute("aria-expanded") === "true"; }

  khung.querySelectorAll(".cot-ben button").forEach(function (n) {
    // chờ một chút mới đổi, để chuột đi chéo qua nhóm khác vào ngăn thì ngăn không nhảy
    n.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !dangMo(n)) doi(n.dataset.nhom, khung.classList.contains("mo-ngan") ? 130 : 70); });
    n.addEventListener("click", function (e) {
      var phim = e.detail === 0;                           // bấm bằng Enter hoặc phím cách
      if (dangMo(n) && (phim || e.pointerType === "touch")) { mo(null); return; }
      mo(n.dataset.nhom);
      if (phim) { var s = khung.querySelector(".nhom-ben.hien"); (s.querySelector(".dang-chon") || s.querySelector("a")).focus(); }
    });
  });
  khung.querySelector(".ngan-ben").addEventListener("pointerenter", function () { clearTimeout(hen); });
  khung.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") doi(null, 220); });
  khung.addEventListener("focusout", function (e) { if (e.relatedTarget && !khung.contains(e.relatedTarget)) mo(null); });
  khung.addEventListener("click", function (e) { if (e.target.closest("a") && !e.metaKey && !e.ctrlKey && !e.shiftKey) mo(null); });
  document.addEventListener("pointerdown", function (e) { if (!khung.contains(e.target)) mo(null); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !khung.classList.contains("mo-ngan")) return;
    var nut = khung.querySelector('.cot-ben [aria-expanded="true"]'), trong = khung.contains(document.activeElement);
    mo(null); if (trong) nut.focus();
  });
};

// Đánh dấu bài đang học và nhóm của nó
window.AlgoViet.chonThanhBen = function (khung, id) {
  khung.querySelectorAll("a").forEach(function (a) {
    var dang = a.dataset.id === id; a.classList.toggle("dang-chon", dang);
    if (dang) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  khung.querySelectorAll(".cot-ben button").forEach(function (n) { n.classList.toggle("dang-chon", !!khung.querySelector("#nhom-ben-" + n.dataset.nhom + " .dang-chon")); });
};
