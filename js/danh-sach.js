// Danh sách thuật toán của AlgoViet, chia theo chủ đề (không chia theo tuần học).
//   co: true  -> đã có trang học
//   không ghi co (hoặc co: false) -> hiện nhãn "sắp có"
//
// File này chỉ gán dữ liệu vào đối tượng chung window.AlgoViet để các file khác dùng.

window.AlgoViet = window.AlgoViet || { thuatToan: {} };

window.AlgoViet.danhSach = [
  {
    nhom: "Tìm kiếm và so sánh", gioiThieu: "Bài mở đầu, làm quen với cách xem từng bước.", hinh: "tim",
    muc: [
      { id: "tim-min", ten: "Tìm số nhỏ nhất", doPhucTap: "O(n)", doKho: "Dễ", co: true,
        moTa: "So sánh tuần tự hoặc chia cặp đấu loại để tìm phần tử nhỏ nhất." },
    ],
  },
  {
    nhom: "Sắp xếp", gioiThieu: "Sáu cách xếp một dãy số, từ đơn giản tới nhanh.", hinh: "cot",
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
    nhom: "Tham lam và gán việc", gioiThieu: "Chọn cái tốt nhất lúc này, và khi nào cách đó sai.", hinh: "luoi",
    muc: [
      { id: "tham-lam", ten: "Tham lam", doPhucTap: "O(n log n)", doKho: "Vừa", co: true,
        moTa: "Đổi tiền, chọn hoạt động, ba lô: luôn lấy lựa chọn tốt nhất lúc này. Xem khi nào đúng, khi nào sai." },
      { id: "hungarian", ten: "Hungarian (gán việc)", doPhucTap: "O(n³)", doKho: "Khó", co: true,
        moTa: "Giao n việc cho n người với tổng chi phí nhỏ nhất: trừ hàng, trừ cột, gạch số 0." },
    ],
  },
  {
    nhom: "Cây cân bằng", gioiThieu: "Giữ cây luôn thấp để tìm kiếm nhanh.", hinh: "cay",
    muc: [
      { id: "avl", ten: "Cây AVL", doPhucTap: "O(log n)", doKho: "Khó", co: true,
        moTa: "Chèn rồi xoay (LL, RR, LR, RL) để cây luôn cân đối. Xem các nút trượt sang chỗ mới khi xoay." },
      { id: "cay-do-den", ten: "Cây đỏ đen", doPhucTap: "O(log n)", doKho: "Khó", co: true,
        moTa: "Cân bằng bằng màu: chú đỏ thì đổi màu, chú đen thì xoay." },
    ],
  },
  {
    nhom: "Đồ thị", gioiThieu: "Duyệt, nối mạng, tìm đường và luồng.", hinh: "do-thi",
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

// Vẽ thanh bên trái (dùng chung cho trang học): từng nhóm, trong mỗi nhóm là các thuật toán.
//   khung        : thẻ HTML sẽ chứa thanh bên
//   idDangChon   : thuật toán đang học (được tô xanh)
//   tc           : trang khác trang học thì đưa { duong: đầu địa chỉ, co: hàm cho biết bài nào có ở trang đó }
window.AlgoViet.veThanhBen = function (khung, idDangChon, tc) {
  var html = "", duong = tc ? tc.duong : "hoc.html?thuat-toan=";
  for (var g = 0; g < window.AlgoViet.danhSach.length; g++) {
    var nhom = window.AlgoViet.danhSach[g];
    if (tc && !nhom.muc.some(function (m) { return tc.co(m.id); })) continue;
    html += '<div class="nhom-ben"><h3>' + window.AlgoViet.hinhNhom[nhom.hinh] + "<span>" + nhom.nhom + "</span></h3>";
    for (var m = 0; m < nhom.muc.length; m++) {
      var muc = nhom.muc[m];
      if (tc && !tc.co(muc.id)) continue;
      if (muc.co) {
        var lop = (muc.id === idDangChon) ? "dang-chon" : "";
        var tenNgan = muc.ten.split(" (")[0];   // "Kruskal (cây khung nhỏ nhất)" -> "Kruskal", tên đủ hiện khi rê chuột
        html += '<a href="' + duong + muc.id + '" data-id="' + muc.id + '" class="' + lop + '" title="' + muc.ten + '">' + tenNgan + "</a>";
      } else {
        html += '<a class="sap-co" aria-disabled="true">' + muc.ten + " <small>sắp có</small></a>";
      }
    }
    html += "</div>";
  }
  khung.innerHTML = html;

  // Bài đang học nằm khuất phía dưới thì cuộn thanh bên tới đó
  var dangChon = khung.querySelector(".dang-chon");
  if (dangChon) khung.scrollTop = dangChon.offsetTop - khung.clientHeight / 2;
};
