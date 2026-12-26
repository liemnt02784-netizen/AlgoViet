// =====================================================================
// ĐỒ THỊ MẪU VÀ TIỆN ÍCH CHO CÁC THUẬT TOÁN ĐỒ THỊ
//
// Mỗi đồ thị mẫu có:
//   dinh : { tên đỉnh: [x, y] }   vị trí đơn vị (file do-hoa.js tự quy đổi ra điểm ảnh)
//   canh : [ [đỉnh a, đỉnh b, trọng số], ... ]   (đồ thị không trọng số thì bỏ số thứ ba)
//          số thứ tư (nếu có) là chỗ đặt trọng số trên cạnh, từ 0 tới 1, dùng khi hai cạnh cắt nhau ngay giữa
//   coHuong : true nếu là đồ thị có hướng
// Vị trí đỉnh vẽ giống hình trong slide của thầy để dễ đối chiếu.
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };

  var mau = {
    // Có trọng số (cho Prim, Kruskal, Dijkstra)
    W9: {   // slide Dijkstra trang 9
      dinh: { A: [0, 0], B: [2, 0], C: [4, 0], D: [1, 1], E: [3, 1], F: [0, 2], G: [2, 2], H: [4, 2] },
      canh: [["A", "B", 1], ["A", "D", 5], ["A", "F", 2], ["B", "E", 2], ["C", "E", 4], ["C", "H", 1],
             ["D", "E", 3], ["D", "G", 2], ["E", "G", 2], ["F", "G", 4], ["G", "H", 5]]
    },
    K36: {  // slide Kruskal trang 36
      dinh: { A: [0, 0], B: [2, 0], C: [4, 0], D: [1, 1], E: [3, 1], F: [0, 2], G: [2, 2], H: [4, 2] },
      canh: [["A", "B", 2], ["B", "C", 5], ["A", "F", 3], ["B", "G", 3, .25], ["B", "E", 4], ["C", "E", 2], ["C", "H", 4],
             ["D", "E", 2, .27], ["D", "F", 4], ["D", "G", 2], ["E", "H", 3], ["F", "G", 1], ["G", "H", 1]]
    },
    D7: {   // ví dụ Kruskal/Dijkstra trang 34
      dinh: { A: [1.4, 0], B: [3.4, 0], C: [0, 1], D: [2.2, 1], E: [4.8, 1], F: [1.4, 2], G: [3.4, 2] },
      canh: [["A", "B", 2], ["A", "C", 4], ["A", "D", 7], ["A", "F", 5], ["B", "D", 6], ["B", "E", 3], ["B", "G", 8],
             ["C", "F", 6], ["D", "F", 1], ["D", "G", 6], ["E", "G", 7], ["F", "G", 6]]
    },
    P23: {  // ví dụ Prim a..i
      dinh: { a: [0, 1], b: [1, 0], c: [2.6, 0], d: [4.2, 0], e: [5.2, 1], f: [4.2, 2], g: [2.6, 2], h: [1, 2], i: [1.8, 1] },
      canh: [["a", "b", 4], ["a", "h", 8], ["b", "c", 8], ["b", "h", 11], ["c", "d", 7], ["c", "i", 2], ["c", "f", 4],
             ["d", "e", 9], ["d", "f", 14], ["e", "f", 10], ["f", "g", 2], ["g", "h", 1], ["g", "i", 6], ["h", "i", 7]]
    },
    // Không trọng số (cho DFS, BFS)
    G5: {
      dinh: { 1: [0, 0], 2: [1.5, 0], 3: [3, 0], 4: [0, 1.3], 5: [1.5, 1.3], 6: [3, 1.3] },
      canh: [[1, 2], [1, 4], [1, 5], [2, 3], [2, 5], [3, 5], [3, 6], [4, 5]]
    },
    G7: {   // bài tập DFS từ đỉnh 2 (slide trang 7)
      dinh: { 1: [0, 0], 2: [1.5, 0], 3: [3, 0], 7: [0.5, 1], 8: [2, 1], 9: [4, 1], 6: [0, 2], 5: [1.5, 2], 4: [3, 2] },
      canh: [[1, 2], [1, 8], [2, 3], [2, 8], [3, 8], [3, 4], [4, 7], [4, 9], [5, 7], [5, 6], [7, 8]]
    },
    G13: {
      dinh: { 0: [0, 0.6], 1: [1.1, 0], 9: [0.6, 1.2], 2: [2, 1.1], 3: [0, 2.1], 4: [1.3, 2.1], 6: [2.8, 0],
              7: [4.3, 0.4], 10: [3.6, 0.9], 5: [3, 1.7], 8: [4.1, 1.9] },
      canh: [[0, 1], [0, 3], [0, 9], [1, 2], [1, 9], [2, 3], [2, 4], [2, 5], [2, 6], [2, 9], [3, 4], [3, 9],
             [5, 6], [5, 8], [5, 10], [6, 7], [6, 10], [7, 8], [7, 10]]
    },
    G14: {  // bài tập BFS từ đỉnh 4 (slide trang 14)
      dinh: { 1: [1, 0], 2: [3, 0], 3: [0, 1], 4: [2, 1], 5: [4, 1], 6: [1, 2], 7: [3, 2] },
      canh: [[1, 2], [1, 4], [2, 5], [2, 7], [3, 4], [3, 6], [3, 7], [4, 5], [5, 6], [5, 7]]
    },
    TU: {   // có hướng
      coHuong: true,
      dinh: { t: [0, 0.7], u: [1.3, 0], v: [2.8, 0.7], s: [0.5, 2], x: [2.3, 2] },
      canh: [["t", "u"], ["u", "v"], ["u", "s"], ["s", "t"], ["s", "v"], ["x", "v"]]
    },
    // Floyd-Warshall
    FW: {
      dinh: { A: [0, 0], B: [2, 0], C: [0, 1.6], D: [2, 1.6] },
      canh: [["A", "B", 2], ["A", "C", 5], ["B", "C", 1], ["B", "D", 4], ["C", "D", 2]]
    },
    FD: {
      coHuong: true,
      dinh: { 1: [0, 0], 2: [2.4, 0], 3: [2.4, 1.8], 4: [0, 1.8] },
      canh: [[1, 2, 3], [1, 4, 7], [2, 1, 8], [2, 3, 2], [3, 1, 5], [3, 4, 1], [4, 1, 2]]
    },
    // Luồng cực đại: có hướng, nhãn là sức chứa
    LUONG12: {  // slide Ford-Fulkerson trang 12 (đáp án 26)
      coHuong: true,
      dinh: { 0: [0, 1], 1: [1.5, 0], 2: [1.5, 2], 3: [3.2, 0], 4: [3.2, 2], 5: [4.7, 1] },
      canh: [[0, 1, 16], [0, 2, 13], [1, 2, 10], [1, 3, 12], [2, 1, 4], [2, 4, 14], [3, 2, 9], [3, 5, 20], [4, 3, 7], [4, 5, 14]]
    },
    LUONG9: {   // ví dụ mở đầu (đáp án 9)
      coHuong: true,
      dinh: { s: [0, 1], a: [1.7, 0], b: [1.7, 2], t: [3.4, 1] },
      canh: [["s", "a", 10], ["a", "t", 4], ["s", "b", 5], ["b", "t", 8]]
    },
    LUONGCODE: {   // bài trong code ở slide 11 (đáp án 19)
      coHuong: true,
      dinh: { 0: [0, 1], 1: [1.5, 0], 2: [1.5, 2], 3: [3.2, 0], 4: [3.2, 2], 5: [4.7, 1] },
      canh: [[0, 1, 10], [0, 2, 10], [1, 2, 2], [1, 3, 4], [1, 4, 8], [2, 4, 9], [3, 5, 10], [4, 3, 6], [4, 5, 10]]
    }
  };

  // So sánh hai tên đỉnh: số thì so như số (2 đứng trước 10), chữ thì so theo bảng chữ cái
  function soSanhTen(a, b) {
    var x = Number(a), y = Number(b);
    if (!isNaN(x) && !isNaN(y)) return x - y;
    return a < b ? -1 : (a > b ? 1 : 0);
  }

  // Danh sách tên đỉnh, sắp xếp
  function dsDinh(g) {
    var ds = [];
    for (var v in g.dinh) ds.push(v);
    return ds.sort(soSanhTen);
  }

  // Các đỉnh kề của u: [[đỉnh, trọng số], ...], sắp theo tên đỉnh
  function ke(g, u) {
    var kq = [];
    for (var i = 0; i < g.canh.length; i++) {
      var c = g.canh[i], a = String(c[0]), b = String(c[1]);
      if (a === u) kq.push([b, c[2]]);
      else if (!g.coHuong && b === u) kq.push([a, c[2]]);
    }
    return kq.sort(function (p, q) { return soSanhTen(p[0], q[0]); });
  }

  // Sao chép một bảng tô màu (để mỗi bước giữ ảnh chụp riêng)
  function saoTT(tt) {
    var m = { dinh: {}, canh: {}, phu: {}, hh: {}, nhanCanh: {} };
    for (var loai in m) {
      for (var k in tt[loai]) m[loai][k] = tt[loai][k];
    }
    return m;
  }

  function ttMoi() {
    return { dinh: {}, canh: {}, phu: {}, hh: {}, nhanCanh: {} };
  }

  // ---------------------------------------------------------------
  // Đồ thị do người dùng tự nhập. Mỗi dòng là một cạnh: "A B 4" (đỉnh, đỉnh, trọng số).
  // Không ghi trọng số thì lấy 1. Đỉnh được xếp đều trên một vòng tròn cho dễ nhìn.
  // Thành công: lưu vào mau.TUY và trả về { ten: "TUY", dinh: [danh sách tên đỉnh] }.
  // Lỗi: trả về { loi: "..." }.
  // ---------------------------------------------------------------
  function tuNhap(chu, coHuong) {
    var dong = chu.split("\n"), canh = [], ten = [], i, j;
    for (i = 0; i < dong.length; i++) {
      var d = dong[i].trim();
      if (d === "") continue;
      var phan = d.split(/[\s,;]+/);
      if (phan.length < 2 || phan.length > 3) return { loi: 'Dòng ' + (i + 1) + ' ("' + d + '") sai dạng. Viết: đỉnh đỉnh trọng-số, ví dụ: A B 4' };
      if (phan[0] === phan[1]) return { loi: "Dòng " + (i + 1) + ": cạnh nối đỉnh với chính nó, chưa hỗ trợ." };
      var w = 1;
      if (phan.length === 3) {
        if (!/^\d+$/.test(phan[2]) || Number(phan[2]) < 1) return { loi: "Dòng " + (i + 1) + ": trọng số phải là số nguyên dương." };
        w = Number(phan[2]);
      }
      for (j = 0; j < 2; j++) if (ten.indexOf(phan[j]) < 0) ten.push(phan[j]);
      canh.push([phan[0], phan[1], w]);
    }
    if (canh.length === 0) return { loi: "Hãy nhập ít nhất một cạnh, mỗi dòng một cạnh, ví dụ: A B 4" };
    if (ten.length > 12) return { loi: "Tối đa 12 đỉnh để hình còn dễ nhìn (bạn nhập " + ten.length + ")." };
    if (canh.length > 40) return { loi: "Tối đa 40 cạnh." };
    ten.sort(soSanhTen);
    var dinh = {}, n = ten.length;
    for (i = 0; i < n; i++) {
      var goc = -Math.PI / 2 + 2 * Math.PI * i / n;
      dinh[ten[i]] = [2 + 2 * Math.cos(goc), 2 + 2 * Math.sin(goc)];
    }
    mau.TUY = { coHuong: !!coHuong, dinh: dinh, canh: canh };
    return { ten: "TUY", dinh: ten };
  }

  window.AlgoViet.doThi = { mau: mau, soSanhTen: soSanhTen, dsDinh: dsDinh, ke: ke, saoTT: saoTT, ttMoi: ttMoi, tuNhap: tuNhap };
})();
