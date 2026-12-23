// =====================================================================
// GIẢI CỨU THÀNH PHỐ - PHẦN 2: NĂM TÌNH HUỐNG
// Mỗi tình huống có: câu chuyện, phát biểu bài toán, số liệu, các lựa chọn và phần kết luận học thuật.
//   sinh(rd)            tạo số liệu ngẫu nhiên (rd(a, b) = số nguyên từ a đến b)
//   luaChon[i].chay(du) chạy thuật toán thật trên số liệu
//   luaChon[i].loai     "dung": đúng và hợp nhất | "thua": ra đúng nhưng tốn công hơn cần thiết | "sai"
// =====================================================================
(function () {
  var GC = AlgoViet.giaiCuu;

  // Mỗi nhiệm vụ một bản đồ riêng: địa điểm (tên, hình trong anh/giai-cuu/, vị trí) và danh sách cạnh.
  // Địa điểm số 0 luôn là nơi xuất phát.
  var NOI_CAP_CUU = [
    { ten: "Khu dân cư", hinh: "nha", x: 90, y: 365 }, { ten: "Trạm điện", hinh: "tram-dien", x: 100, y: 130 },
    { ten: "Chợ", hinh: "cho", x: 275, y: 240 }, { ten: "Trường học", hinh: "truong", x: 300, y: 405 },
    { ten: "Hồ nước", hinh: "ho", x: 330, y: 80 }, { ten: "Công viên", hinh: "cong-vien", x: 495, y: 245 },
    { ten: "Nhà ga", hinh: "nha-ga", x: 520, y: 400 }, { ten: "Bệnh viện", hinh: "benh-vien", x: 705, y: 240 }
  ];
  var CANH_CAP_CUU = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 4], [2, 4], [2, 5], [2, 3], [2, 6], [3, 6], [4, 5], [4, 7], [5, 6], [5, 7], [6, 7]];

  // Kéo điện: Trạm điện ở giữa, tám nơi vòng quanh
  var NOI_DIEN = [
    { ten: "Trạm điện", hinh: "tram-dien", x: 400, y: 245 }, { ten: "Xóm Tây", hinh: "nha", x: 85, y: 250 },
    { ten: "Hồ nước", hinh: "ho", x: 200, y: 105 }, { ten: "Trường học", hinh: "truong", x: 410, y: 80 },
    { ten: "Bệnh viện", hinh: "benh-vien", x: 620, y: 105 }, { ten: "Xóm Đông", hinh: "nha", x: 715, y: 255 },
    { ten: "Nhà ga", hinh: "nha-ga", x: 600, y: 400 }, { ten: "Chợ", hinh: "cho", x: 390, y: 410 },
    { ten: "Công viên", hinh: "cong-vien", x: 190, y: 400 }
  ];
  var CANH_DIEN = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7]];

  // Bơm nước: Hồ bên trái, nước chảy sang Khu dân cư bên phải. Xếp sao cho không ống nào cắt nhau.
  // tren: tên ghi phía trên hình; lechTen: dời tên sang phải, để chữ không đè lên ống
  var NOI_NUOC = [
    { ten: "Hồ nước", hinh: "ho", x: 75, y: 240 }, { ten: "Trạm điện", hinh: "tram-dien", x: 240, y: 110, tren: true },
    { ten: "Chợ", hinh: "cho", x: 250, y: 385 }, { ten: "Công viên", hinh: "cong-vien", x: 400, y: 110, tren: true },
    { ten: "Trường học", hinh: "truong", x: 560, y: 110, tren: true }, { ten: "Bệnh viện", hinh: "benh-vien", x: 550, y: 385 },
    { ten: "Khu dân cư", hinh: "nha", x: 715, y: 235, lechTen: 18 }
  ];
  var CANH_NUOC = [[0, 1], [0, 2], [1, 5], [1, 3], [3, 4], [2, 5], [4, 6], [5, 6]];

  function doThi(noi, ds, rd, a, b, nhan) {
    var g = { ten: [], canh: [], dai: [] }, i;
    for (i = 0; i < noi.length; i++) g.ten.push(noi[i].ten);
    for (i = 0; i < ds.length; i++) {
      var p = noi[ds[i][0]], q = noi[ds[i][1]];
      g.canh.push([ds[i][0], ds[i][1], rd(a, b) * (nhan || 1)]);
      g.dai.push(Math.round(Math.sqrt((p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y))));
    }
    return g;
  }

  GC.tinhHuong = [
    // ------------------------------------------------------------------ 1
    {
      id: "cap-cuu", hinh: "xe-cap-cuu", ten: "Xe cấp cứu", canh: "ban-do", donVi: "phút", tot: "min",
      chuyen: "Có người ở Khu dân cư cần tới Bệnh viện gấp. Đường ngập nên mỗi đoạn mất số phút khác nhau.",
      hoi: "Dùng thuật toán nào để tìm đường nhanh nhất?",
      moHinh: ["Đồ thị vô hướng, 8 đỉnh (địa điểm), 15 cạnh (đoạn đường).", "Trọng số w ≥ 0: số phút đi mỗi đoạn.", "Tìm đường từ Khu dân cư đến Bệnh viện có tổng w nhỏ nhất."],
      noi: NOI_CAP_CUU, nguon: 0, dich: 7,
      sinh: function (rd) { return { g: doThi(NOI_CAP_CUU, CANH_CAP_CUU, rd, 2, 14) }; },
      luaChon: [
        { id: "dijkstra", ten: "Dijkstra", moTa: "Chốt dần nơi gần nhất", loai: "dung", phucTap: "O(V²)", chay: function (d) { return GC.dijkstra(d.g, 0, 7); } },
        { id: "kruskal", ten: "Kruskal", moTa: "Dựng cây khung rồi đi trên cây", loai: "sai", phucTap: "O(E log E)", chay: function (d) { return GC.kruskal(d.g, 0, 7); },
          viSao: "Kruskal lo cho cả mạng đường, không lo cho riêng chiếc xe này." },
        { id: "bfs", ten: "BFS", moTa: "Loang theo từng tầng", loai: "sai", phucTap: "O(V + E)", chay: function (d) { return GC.bfs(d.g, 0, 7); },
          viSao: "Ít chặng chưa chắc nhanh, vì mỗi đoạn mất số phút khác nhau." },
        { id: "floyd", ten: "Floyd-Warshall", moTa: "Tính mọi cặp địa điểm", loai: "thua", phucTap: "O(V³)", chay: function (d) { return GC.floyd(d.g, 0, 7); },
          viSao: "Floyd tính cả 64 cặp nơi, trong khi chỉ cần một cặp." }
      ],
      hopVi: "Cần đường nhanh nhất giữa hai nơi, đúng việc của Dijkstra.",
      dungVi: "Nơi có d nhỏ nhất thì không còn đường nào ngắn hơn để tới, vì đi vòng qua chỗ khác chỉ cộng thêm số không âm. Nên chốt là chắc chắn đúng.",
      dieuKien: "Mọi trọng số ≥ 0. Có số âm thì dùng Bellman-Ford.",
      ungDung: "Bản đồ chỉ đường, định tuyến mạng.", bai: "dijkstra"
    },
    // ------------------------------------------------------------------ 2
    {
      id: "dien", hinh: "tram-dien", ten: "Kéo điện sau bão", canh: "ban-do", donVi: "m dây", tot: "min",
      chuyen: "Bão làm đứt hết dây điện. Phải nối lại cả 9 nơi, mà kho chỉ vừa đủ dây cho cách tiết kiệm nhất. Có đoạn phải kéo vòng nên tốn dây hơn.",
      hoi: "Dùng thuật toán nào để mọi nơi có điện mà tốn ít dây nhất?",
      moHinh: ["Đồ thị vô hướng, 9 đỉnh, 15 cạnh (chỗ có thể kéo dây).", "Trọng số: số mét dây của mỗi đoạn.", "Tìm tập cạnh nối liền mọi đỉnh, tổng trọng số nhỏ nhất (cây khung nhỏ nhất)."],
      noi: NOI_DIEN, nguon: 0, dich: -1,
      sinh: function (rd) { return { g: doThi(NOI_DIEN, CANH_DIEN, rd, 4, 30, 10) }; },
      luaChon: [
        { id: "kruskal", ten: "Kruskal", moTa: "Lấy cạnh rẻ nhất, tránh tạo vòng", loai: "dung", phucTap: "O(E log E)", chay: function (d) { return GC.kruskal(d.g); } },
        { id: "prim", ten: "Prim", moTa: "Cây lớn dần từ một đỉnh", loai: "dung", phucTap: "O(V·E) bản đơn giản", chay: function (d) { return GC.prim(d.g, 0); } },
        { id: "dijkstra", ten: "Dijkstra", moTa: "Đường ngắn nhất từ Trạm điện", loai: "sai", phucTap: "O(V²)", chay: function (d) { return GC.dijkstra(d.g, 0, -1); },
          viSao: "Từng nơi thì gần trạm, nhưng cộng lại tốn nhiều dây hơn." },
        { id: "bfs", ten: "BFS", moTa: "Loang từ Trạm điện", loai: "sai", phucTap: "O(V + E)", chay: function (d) { return GC.bfs(d.g, 0, -1); },
          viSao: "BFS không nhìn chiều dài dây nên kéo cả những đoạn rất dài." }
      ],
      hopVi: "Cần nối đủ mọi nơi mà tốn ít dây nhất, đúng việc của cây khung nhỏ nhất.",
      dungVi: "Tính chất lát cắt: chia các nơi thành hai phần, cạnh nhẹ nhất nối hai phần luôn thuộc một cây khung nhỏ nhất. Mỗi lần lấy cạnh chính là lấy cạnh đó.",
      dieuKien: "Đồ thị vô hướng, liên thông. Ít cạnh thì dùng Kruskal, nhiều cạnh thì dùng Prim.",
      ungDung: "Lưới điện, cáp mạng, ống nước.", bai: "kruskal"
    },
    // ------------------------------------------------------------------ 3
    {
      id: "nuoc", hatDau: 1478, hinh: "voi-nuoc", ten: "Bơm nước cứu hạn", canh: "ban-do", donVi: "m³/giờ", tot: "max",
      chuyen: "Khu dân cư mất nước. Hồ còn đầy, nhưng mỗi ống chỉ chở được có hạn và chỉ chảy một chiều.",
      hoi: "Làm sao đưa được nhiều nước nhất từ Hồ về Khu dân cư?",
      moHinh: ["Mạng có hướng: 7 đỉnh là trạm nối, 8 cạnh là ống nước.", "Sức chứa c: lưu lượng tối đa của ống.", "Tìm luồng lớn nhất từ Hồ nước (nguồn) đến Khu dân cư (đích)."],
      noi: NOI_NUOC, nguon: 0, dich: 6,
      sinh: function (rd) { return { g: doThi(NOI_NUOC, CANH_NUOC, rd, 2, 16) }; },
      luaChon: [
        { id: "ek", ten: "Ford-Fulkerson (BFS)", moTa: "Tăng luồng, có cạnh ngược", loai: "dung", phucTap: "O(V·E²)", chay: function (d) { return GC.luong(d.g, 0, 6, "ek"); } },
        { id: "khong-nguoc", ten: "Tham lam", moTa: "Thấy đường trống thì bơm, không sửa lại", loai: "sai", phucTap: "O(E²)", chay: function (d) { return GC.luong(d.g, 0, 6, "khong-nguoc"); },
          viSao: "Bơm nhầm chỗ là kẹt, không sửa lại được." },
        { id: "ngan", ten: "Dijkstra", moTa: "Dồn hết vào tuyến ống ngắn nhất", loai: "sai", phucTap: "O(V²)", chay: function (d) { return GC.luong(d.g, 0, 6, "ngan"); },
          viSao: "Đường ngắn không có nghĩa là chở được nhiều nước, các ống khác thì bỏ không." },
        { id: "rong", ten: "Tuyến rộng nhất", moTa: "Chọn một tuyến có ống to nhất", loai: "sai", phucTap: "O(V²)", chay: function (d) { return GC.luong(d.g, 0, 6, "rong"); },
          viSao: "Ống to tới đâu cũng chỉ là một tuyến, trong khi nước chia được nhiều ngả." }
      ],
      hopVi: "Nước chia được nhiều ngả, bơm nhầm vẫn rút bớt lại được.",
      dungVi: "Lượng nước không thể vượt quá tổng sức chứa của một lát cắt. Khi hết đường, lượng nước bằng đúng lát cắt đỏ, nên đã là lớn nhất.",
      dieuKien: "Sức chứa không âm.",
      ungDung: "Cấp nước, giao thông, băng thông mạng.", bai: "luong-cuc-dai"
    },
    // ------------------------------------------------------------------ 4
    {
      id: "phan-cong", hinh: "cuu-ho", ten: "Chia việc cứu hộ", canh: "ma-tran", donVi: "phút", tot: "min",
      chuyen: "Bốn đội, bốn việc gấp. Mỗi đội nhận đúng một việc, đội nào hợp việc nào thì làm nhanh.",
      hoi: "Chia thế nào để tổng thời gian công ít nhất?",
      moHinh: ["Ma trận chi phí C cỡ 4 × 4, C[i][j] là số phút đội i làm việc j.", "Mỗi hàng và mỗi cột chọn đúng một ô.", "Tìm cách chọn có tổng nhỏ nhất (bài toán phân công)."],
      doi: ["Cứu hỏa", "Điện lực", "Y tế", "Bộ đội"], viec: ["Dọn cây", "Sửa điện", "Sơ cứu", "Đắp đê"],
      sinh: function (rd) {
        var M = [];
        for (var i = 0; i < 4; i++) { M.push([]); for (var j = 0; j < 4; j++) M[i].push(rd(5, 40)); }
        return { M: M };
      },
      luaChon: [
        { id: "hungarian", ten: "Hungarian", moTa: "Biến đổi ma trận, chọn các số 0", loai: "dung", phucTap: "O(n³)", chay: function (d) { return GC.hungarian(d.M); } },
        { id: "tham-lam", ten: "Tham lam", moTa: "Mỗi đội lấy việc nhanh nhất còn lại", loai: "sai", phucTap: "O(n²)", chay: function (d) { return GC.phanCong(d.M, "tham-lam", this.doi, this.viec); },
          viSao: "Đội chọn trước lấy phần ngon, đội sau phải làm việc rất chậm." },
        { id: "vet-can", ten: "Vét cạn", moTa: "Thử hết mọi cách chia", loai: "thua", phucTap: "O(n·n!)", chay: function (d) { return GC.phanCong(d.M, "vet-can", this.doi, this.viec); },
          viSao: "4 đội chỉ có 24 cách, nhưng 10 đội đã hơn 3,6 triệu cách." },
        { id: "thu-tu", ten: "Chia theo danh sách", moTa: "Đội thứ i làm việc thứ i", loai: "sai", phucTap: "O(n)", chay: function (d) { return GC.phanCong(d.M, "thu-tu", this.doi, this.viec); },
          viSao: "Không nhìn số phút thì kết quả là may rủi." }
      ],
      hopVi: "Nhìn tổng của cả nhóm, không để từng đội tự chọn.",
      dungVi: "Trừ cùng một số ở cả hàng hay cả cột thì mọi cách chia giảm như nhau, cách tốt nhất không đổi. Bảng không âm mà chọn được toàn số 0 thì tổng đã nhỏ nhất.",
      dieuKien: "Số đội bằng số việc. Lệch thì thêm hàng hoặc cột giả bằng 0.",
      ungDung: "Chia ca làm, ghép tài xế với khách.", bai: "hungarian"
    },
    // ------------------------------------------------------------------ 5
    {
      id: "thuyen", hinh: "thuyen", ten: "Thuyền cứu trợ", canh: "thuyen", donVi: "điểm", tot: "max",
      chuyen: "Chuyến thuyền cuối trước khi trời tối. Hàng chia nhỏ được, nhưng thuyền chở có hạn.",
      hoi: "Chọn hàng theo cách nào để chuyến này có ích nhất?",
      moHinh: ["Có 5 loại hàng, loại i nặng w(i) kg và có v(i) điểm cần thiết.", "Được lấy một phần x(i) từ 0 đến 1 của mỗi loại.", "Làm tổng v(i)·x(i) lớn nhất mà tổng w(i)·x(i) không quá sức chở W (ba lô phân số)."],
      sinh: function (rd) {
        var ten = [["Thuốc", "thuoc"], ["Nước", "nuoc"], ["Gạo", "gao"], ["Mì gói", "mi"], ["Dầu đốt", "dau"]], mon = [];
        for (var i = 0; i < 5; i++) mon.push({ ten: ten[i][0], hinh: ten[i][1], kg: rd(2, 10) * 5, diem: rd(4, 24) * 5 });
        return { mon: mon, W: rd(12, 18) * 5 };
      },
      luaChon: [
        { id: "ti-le", ten: "Tham lam theo điểm/kg", moTa: "Món nào lời nhất trên mỗi kg thì lấy trước", loai: "dung", phucTap: "O(n log n)", chay: function (d) { return GC.baLo(d.mon, d.W, "ti-le"); } },
        { id: "gia-tri", ten: "Tham lam theo điểm", moTa: "Món nhiều điểm nhất lấy trước", loai: "sai", phucTap: "O(n log n)", chay: function (d) { return GC.baLo(d.mon, d.W, "gia-tri"); },
          viSao: "Món nhiều điểm nhưng nặng, chiếm hết chỗ của món lời hơn." },
        { id: "nhe", ten: "Tham lam theo khối lượng", moTa: "Món nhẹ nhất lấy trước", loai: "sai", phucTap: "O(n log n)", chay: function (d) { return GC.baLo(d.mon, d.W, "nhe"); },
          viSao: "Món nhẹ chưa chắc là món cần." },
        { id: "nguyen", ten: "Quy hoạch động 0/1", moTa: "Mỗi món lấy hết hoặc bỏ", loai: "sai", phucTap: "O(n·W)", chay: function (d) { return GC.baLo(d.mon, d.W, "nguyen"); },
          viSao: "Hàng ở đây chia nhỏ được, ép lấy nguyên món thì phí chỗ trống." }
      ],
      hopVi: "Chỗ có hạn thì ưu tiên món lời nhất trên mỗi kg.",
      dungVi: "Đổi 1 kg món kém lấy 1 kg món có điểm/kg cao hơn thì tổng điểm chỉ tăng. Đổi tới khi hết đổi được thì ra đúng cách này.",
      dieuKien: "Hàng phải chia nhỏ được. Hàng nguyên món thì dùng quy hoạch động 0/1.",
      ungDung: "Xếp hàng cứu trợ, chia ngân sách.", bai: "tham-lam"
    }
  ];

  // Ý tưởng một câu của từng cách, hiện suốt lúc chạy để nhìn là nói lại được
  GC.yTuong = {
    dijkstra: "Luôn chốt nơi có d nhỏ nhất, rồi từ đó cập nhật các nơi kề.",
    kruskal: "Xét cạnh từ nhẹ tới nặng. Không tạo vòng thì lấy, tạo vòng thì bỏ.",
    prim: "Cây lớn dần: mỗi lần lấy cạnh nhẹ nhất nối cây với một nơi bên ngoài.",
    bfs: "Loang từng tầng bằng hàng đợi, chỉ đếm số chặng.",
    floyd: "Lần lượt cho phép ghé qua từng nơi k, xem mọi cặp có ngắn lại không.",
    ek: "Tìm đường còn chỗ, bơm bằng chỗ hẹp nhất, lặp tới khi hết đường. Được phép rút lại.",
    "khong-nguoc": "Thấy đường trống thì bơm đầy, đã bơm thì không rút lại.",
    ngan: "Chọn tuyến ống ngắn nhất rồi dồn hết nước vào đó.",
    rong: "Chọn một tuyến có chỗ hẹp nhất to nhất.",
    hungarian: "Trừ hàng, trừ cột để ra số 0, rồi chọn mỗi hàng mỗi cột một số 0.",
    "tham-lam": "Từng đội lần lượt lấy việc nhanh nhất còn lại.",
    "vet-can": "Thử hết mọi cách chia, giữ cách tốt nhất.",
    "thu-tu": "Đội thứ i làm việc thứ i.",
    "ti-le": "Món nào nhiều điểm trên mỗi kg nhất thì lấy trước.",
    "gia-tri": "Món nhiều điểm nhất lấy trước.",
    nhe: "Món nhẹ nhất lấy trước.",
    nguyen: "Mỗi món so hai khả năng lấy hoặc bỏ, ghi vào bảng."
  };

  // Thuật toán này để làm gì, nói trong một câu (dùng ở ô so sánh khi chọn sai)
  GC.laGi = {
    dijkstra: "Tìm đường ngắn nhất từ một nơi tới nơi khác.",
    kruskal: "Nối tất cả các nơi với tổng chiều dài ít nhất.",
    bfs: "Tìm đường qua ít chặng nhất.",
    prim: "Nối tất cả các nơi với tổng chiều dài ít nhất, cây lớn dần từ một nơi.",
    floyd: "Tìm đường ngắn nhất giữa mọi cặp nơi.",
    "vet-can": "Thử hết mọi cách rồi lấy cách tốt nhất.",
    ek: "Tìm lượng nước lớn nhất, chia nhiều ngả, bơm rồi vẫn sửa được.",
    "khong-nguoc": "Thấy ống trống là bơm, không sửa lại.",
    ngan: "Tìm một đường ngắn nhất.",
    rong: "Tìm một tuyến có ống to nhất.",
    hungarian: "Chia việc sao cho tổng của cả nhóm nhỏ nhất.",
    "tham-lam": "Mỗi đội tự lấy việc tốt nhất cho mình.",
    "thu-tu": "Chia theo thứ tự danh sách.",
    "ti-le": "Lấy trước món lời nhất trên mỗi kg.",
    "gia-tri": "Lấy trước món nhiều điểm nhất.",
    nhe: "Lấy trước món nhẹ nhất.",
    nguyen: "Mỗi món chỉ lấy hết hoặc bỏ."
  };

  // ---------- Tạo số liệu ----------
  // Số ngẫu nhiên có "hạt giống": cùng hạt giống thì ra cùng số liệu, nên lần đầu mở ai cũng thấy đề giống nhau
  function taoNgauNhien(hat) {
    var x = hat;
    return function (a, b) {
      x = (x * 48271) % 2147483647;
      return a + (x % (b - a + 1));
    };
  }

  // Chạy cả 4 lựa chọn trên cùng số liệu
  GC.chayHet = function (th, du) {
    var kq = {};
    for (var i = 0; i < th.luaChon.length; i++) kq[th.luaChon[i].id] = th.luaChon[i].chay.call(th, du);
    return kq;
  };

  // Tạo đề: thử tới khi các cách "sai" thật sự ra kết quả kém hơn (đề nào cũng tính thật, chỉ bỏ đề không phân biệt được)
  GC.taoDe = function (th, hat) {
    var rd = taoNgauNhien(hat);
    for (var lan = 0; lan < 5000; lan++) {
      var du = th.sinh(rd), kq = GC.chayHet(th, du), dat = true, tot = null, i, c;
      for (i = 0; i < th.luaChon.length; i++) if (th.luaChon[i].loai === "dung") tot = kq[th.luaChon[i].id].giaTri;
      for (i = 0; i < th.luaChon.length; i++) {
        c = th.luaChon[i];
        var kem = th.tot === "min" ? kq[c.id].giaTri - tot : tot - kq[c.id].giaTri;
        if (c.loai === "sai" && kem < tot * 0.05) dat = false;       // phải kém ít nhất 5%
      }
      if (th.id === "thuyen") { var nang = 0; for (i = 0; i < 5; i++) nang += du.mon[i].kg; if (nang <= du.W + 20) dat = false; }
      if (dat) return { du: du, kq: kq, tot: tot, soLanThu: lan + 1 };
    }
    return null;
  };
})();
