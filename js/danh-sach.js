// Danh sách thuật toán của AlgoViet, chia theo chủ đề (không chia theo tuần học).
//   co: true  -> đã có trang học
//   không ghi co (hoặc co: false) -> hiện nhãn "sắp có"
//
// File này chỉ gán dữ liệu vào đối tượng chung window.AlgoViet để các file khác dùng.

window.AlgoViet = window.AlgoViet || { thuatToan: {} };

window.AlgoViet.danhSach = [
  {
    nhom: "Tìm kiếm và so sánh", gioiThieu: "Bài mở đầu, làm quen với cách xem từng bước.", hinh: "cot",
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
        moTa: "Chốt dần đỉnh gần nguồn nhất, xem distance và pred cập nhật như bảng trong slide." },
      { id: "floyd", ten: "Floyd-Warshall", doPhucTap: "O(V³)", doKho: "Vừa", co: true,
        moTa: "Cho từng đỉnh làm trung gian, cập nhật bảng đường ngắn nhất mọi cặp đỉnh." },
      { id: "luong-cuc-dai", ten: "Luồng cực đại", doPhucTap: "O(V·E²)", doKho: "Khó", co: true,
        moTa: "Ford-Fulkerson: tìm đường còn chỗ trống bằng BFS, bơm thêm, cập nhật cạnh ngược, lặp đến khi hết đường." },
    ],
  },
];

// Hình minh họa nhỏ cho mỗi nhóm (SVG, dùng màu xanh của giao diện)
window.AlgoViet.hinhNhom = {
  cot: '<svg viewBox="0 0 64 40" aria-hidden="true"><rect x="4" y="18" width="10" height="20" rx="2" fill="#CBD5E1"/><rect x="18" y="26" width="10" height="12" rx="2" fill="#F59E0B"/><rect x="32" y="6" width="10" height="32" rx="2" fill="#CBD5E1"/><rect x="46" y="14" width="10" height="24" rx="2" fill="#1565C0"/></svg>',
  cay: '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M32 8 L16 22 M32 8 L48 22 M16 22 L9 34 M16 22 L23 34" stroke="#90A4BE" stroke-width="2"/><circle cx="32" cy="8" r="5" fill="#1565C0"/><circle cx="16" cy="22" r="5" fill="#F59E0B"/><circle cx="48" cy="22" r="5" fill="#CBD5E1"/><circle cx="9" cy="34" r="4" fill="#CBD5E1"/><circle cx="23" cy="34" r="4" fill="#CBD5E1"/></svg>',
  luoi: '<svg viewBox="0 0 64 40" aria-hidden="true"><g fill="#CBD5E1"><rect x="10" y="4" width="10" height="9" rx="2"/><rect x="23" y="4" width="10" height="9" rx="2"/><rect x="36" y="4" width="10" height="9" rx="2"/><rect x="10" y="16" width="10" height="9" rx="2"/><rect x="36" y="16" width="10" height="9" rx="2"/><rect x="10" y="28" width="10" height="9" rx="2"/><rect x="23" y="28" width="10" height="9" rx="2"/></g><rect x="23" y="16" width="10" height="9" rx="2" fill="#1565C0"/><rect x="36" y="28" width="10" height="9" rx="2" fill="#16A34A"/></svg>',
  "do-thi": '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M12 10 L32 8 L52 14 M12 10 L20 30 M32 8 L20 30 M32 8 L46 32 M52 14 L46 32" stroke="#90A4BE" stroke-width="2" fill="none"/><circle cx="12" cy="10" r="5" fill="#1565C0"/><circle cx="32" cy="8" r="5" fill="#F59E0B"/><circle cx="52" cy="14" r="5" fill="#CBD5E1"/><circle cx="20" cy="30" r="5" fill="#CBD5E1"/><circle cx="46" cy="32" r="5" fill="#16A34A"/></svg>',
  "duong-cong": '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M6 36 H58 M6 36 V4" stroke="#90A4BE" stroke-width="2"/><path d="M8 34 L56 26" stroke="#16A34A" stroke-width="2.5" fill="none"/><path d="M8 34 Q40 32 52 6" stroke="#1565C0" stroke-width="2.5" fill="none"/><path d="M8 34 Q24 33 30 4" stroke="#F59E0B" stroke-width="2.5" fill="none"/></svg>',
};

// Vẽ thanh bên trái (dùng chung cho trang học): từng nhóm, trong mỗi nhóm là các thuật toán.
//   khung        : thẻ HTML sẽ chứa thanh bên
//   idDangChon   : thuật toán đang học (được tô xanh)
window.AlgoViet.veThanhBen = function (khung, idDangChon) {
  var html = "";
  for (var g = 0; g < window.AlgoViet.danhSach.length; g++) {
    var nhom = window.AlgoViet.danhSach[g];
    html += "<h3>" + nhom.nhom + "</h3>";
    for (var m = 0; m < nhom.muc.length; m++) {
      var muc = nhom.muc[m];
      if (muc.co) {
        var lop = (muc.id === idDangChon) ? "dang-chon" : "";
        html += '<a href="' + "hoc.html?thuat-toan=" + muc.id + '" class="' + lop + '">' + muc.ten + "</a>";
      } else {
        html += '<a class="sap-co" aria-disabled="true">' + muc.ten + " <small>sắp có</small></a>";
      }
    }
  }
  khung.innerHTML = html;
};
