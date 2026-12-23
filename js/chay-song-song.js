// =====================================================================
// SO SÁNH HAI THUẬT TOÁN CHẠY CÙNG LÚC (trang so-sanh.html)
//
// Không viết lại thuật toán nào: lấy đúng hàm tao() và ve() của từng bài
// trong js/thuat-toan/. Hai bên nhận CÙNG một dữ liệu, mỗi bên có danh sách bước riêng.
// Bấm Tiến thì cả hai cùng sang bước kế. Bên nào hết bước trước thì đứng ở kết quả.
//
//   1. CAP     : các cặp so sánh, đồ thị mẫu, bảng khác nhau
//   2. nap()   : chạy hai thuật toán, lấy hai danh sách bước
//   3. hien()  : vẽ bước đang xem của cả hai bên
//   4. các nút : Tiến, Lùi, Phát, kéo thanh
// =====================================================================
(function () {   // (hàm bọc ngoài chạy ngay: để tên biến trong file không đụng file khác)

  function $(id) {
    return document.getElementById(id);
  }
  var AV = window.AlgoViet;

  // ---------------------------------------------------------------
  // 1. Các cặp so sánh
  // ---------------------------------------------------------------
  var CAP = [
    {
      ten: "BFS và DFS", trai: "bfs", phai: "dfs", tenTrai: "BFS", tenPhai: "DFS",
      mau: [
        { ten: "Bài tập 1: 7 đỉnh, bắt đầu từ 4", du: { g: "G14", bd: "4" } },
        { ten: "Bài tập 2: 9 đỉnh, bắt đầu từ 2", du: { g: "G7", bd: "2" } },
        { ten: "Bài tập 3: 6 đỉnh, bắt đầu từ 1", du: { g: "G5", bd: "1" } },
        { ten: "Bài tập 4: 11 đỉnh, bắt đầu từ 0", du: { g: "G13", bd: "0" } }
      ],
      bang: [
        ["Cách đi", "Loang ra từng lớp", "Đi sâu hết một nhánh rồi quay lại"],
        ["Cất đỉnh vào", "Hàng đợi: vào trước ra trước", "Ngăn xếp: vào sau ra trước"],
        ["Hợp với", "Tìm đường ít cạnh nhất", "Tìm chu trình"]
      ],
      ketLuan: ketLuanDuyet
    },
    {
      ten: "Prim và Kruskal", trai: "prim", phai: "kruskal", tenTrai: "Prim", tenPhai: "Kruskal",
      mau: [
        { ten: "Bài tập 1: 7 đỉnh, Prim từ A", du: { g: "D7", bd: "A" } },
        { ten: "Bài tập 2: 8 đỉnh, Prim từ A", du: { g: "K36", bd: "A" } },
        { ten: "Bài tập 3: 8 đỉnh, Prim từ C", du: { g: "W9", bd: "C" } },
        { ten: "Bài tập 4: 9 đỉnh, Prim từ a", du: { g: "P23", bd: "a" } }
      ],
      bang: [
        ["Cách làm", "Một cây lớn dần từ một đỉnh", "Nhiều nhóm nhỏ gộp dần lại"],
        ["Mỗi lần chọn", "Cạnh rẻ nhất nối cây ra ngoài", "Cạnh rẻ nhất trong các cạnh còn lại"],
        ["Tránh tạo vòng", "Đỉnh mới luôn nằm ngoài cây", "Hai đỉnh cùng nhóm thì bỏ cạnh"],
        ["Hợp với", "Đồ thị nhiều cạnh", "Đồ thị ít cạnh"]
      ],
      ketLuan: ketLuanCayKhung
    },
    {
      ten: "Dijkstra và Prim", trai: "dijkstra", phai: "prim", tenTrai: "Dijkstra", tenPhai: "Prim",
      mau: [
        { ten: "Bài tập 1: 7 đỉnh, từ A", du: { g: "D7", bd: "A" } },
        { ten: "Bài tập 2: 8 đỉnh, từ A", du: { g: "K36", bd: "A" } },
        { ten: "Bài tập 3: 8 đỉnh, từ C", du: { g: "W9", bd: "C" } },
        { ten: "Bài tập 4: 9 đỉnh, từ a", du: { g: "P23", bd: "a" } }
      ],
      bang: [
        ["Mục tiêu", "Từ nguồn tới mỗi đỉnh ngắn nhất", "Nối mọi đỉnh với tổng nhỏ nhất"],
        ["Mỗi lần chọn", "Đỉnh có khoảng cách tới nguồn nhỏ nhất", "Đỉnh có cạnh nối vào cây rẻ nhất"],
        ["Con số so sánh", "Cộng dồn từ nguồn tới đỉnh đó", "Chỉ trọng số của một cạnh"],
        ["Ví dụ", "Chỉ đường cho xe cấp cứu", "Kéo dây điện cho cả khu"]
      ],
      ketLuan: ketLuanDuongDi
    },
    {
      // Sắp xếp: người dùng tự chọn hai bài bất kỳ, bảng khác nhau ghép từ SAP_XEP bên dưới
      ten: "Sắp xếp", tuChon: true, trai: "insertion-sort", phai: "quick-sort",
      mau: [
        { ten: "Dãy lộn xộn", du: [42, 17, 63, 8, 55, 29, 71, 34, 12, 50] },
        { ten: "Dãy gần đúng thứ tự", du: [8, 12, 17, 34, 29, 42, 50, 55, 63, 71] },
        { ten: "Dãy xếp ngược", du: [71, 63, 55, 50, 42, 34, 29, 17, 12, 8] },
        { ten: "Dãy có nhiều số trùng", du: [30, 10, 30, 20, 10, 30, 20, 10] }
      ],
      ketLuan: ketLuanSapXep
    }
  ];

  // Thông tin 6 bài sắp xếp: [ý tưởng, trung bình, xấu nhất, bộ nhớ thêm, giữ thứ tự số bằng nhau]
  var SAP_XEP = {
    "insertion-sort": { ten: "Insertion Sort", tt: ["Chèn từng số vào đúng chỗ", "O(n²)", "O(n²)", "O(1)", "Có"] },
    "shell-sort":     { ten: "Shell Sort", tt: ["Chèn theo khoảng cách xa trước, gần sau", "Tùy dãy khoảng cách", "O(n²)", "O(1)", "Không"] },
    "heap-sort":      { ten: "Heap Sort", tt: ["Dựng cây, lấy dần số lớn nhất", "O(n log n)", "O(n log n)", "O(1)", "Không"] },
    "radix-sort":     { ten: "Radix Sort", tt: ["Xếp theo từng chữ số", "O(d·n)", "O(d·n)", "O(n)", "Có"] },
    "quick-sort":     { ten: "Quick Sort", tt: ["Chia theo số chốt (pivot)", "O(n log n)", "O(n²)", "O(log n)", "Không"] },
    "merge-sort":     { ten: "Merge Sort", tt: ["Chia đôi rồi trộn lại", "O(n log n)", "O(n log n)", "O(n)", "Có"] }
  };
  var TEN_DONG = ["Ý tưởng", "Trung bình", "Xấu nhất", "Bộ nhớ thêm", "Giữ thứ tự số bằng nhau"];

  // Đọc thứ tự duyệt từ các ô "đã duyệt" ở bước cuối
  function layThuTu(buoc) {
    var tam = document.createElement("div");
    tam.innerHTML = buoc[buoc.length - 1].hinh.phu;
    var o = tam.querySelectorAll(".dh-o.xong"), kq = [];
    for (var i = 0; i < o.length; i++) kq.push(o[i].textContent);
    return kq;
  }

  function ketLuanDuyet() {
    var a = layThuTu(ben[0].buoc), b = layThuTu(ben[1].buoc);
    var i = 0;
    while (i < a.length && a[i] === b[i]) i++;      // tìm chỗ đầu tiên hai bên khác nhau
    var s = "BFS đi: " + a.join(" → ") + ". DFS đi: " + b.join(" → ") + ". ";
    if (i === a.length) return s + "Đồ thị này hai bên đi giống nhau.";
    return s + "Hai bên khác nhau từ đỉnh thứ " + (i + 1) + ": BFS sang " + a[i] + ", DFS sang " + b[i] + ".";
  }

  function ketLuanCayKhung() {
    var a = ben[0].buoc[ben[0].buoc.length - 1].bien.tong;
    var b = ben[1].buoc[ben[1].buoc.length - 1].bien.tong;
    if (a !== b) return "Prim ra tổng " + a + ", Kruskal ra tổng " + b + ".";
    return "Hai cách chọn cạnh khác thứ tự nhưng cùng ra tổng nhỏ nhất là " + a + ".";
  }

  // Khoảng cách từ đỉnh bắt đầu tới mọi đỉnh, chỉ đi trên các cạnh đã chọn (màu "cay") ở bước cuối
  function khoangCachTrongCay(buoc, bd) {
    var h = buoc[buoc.length - 1].hinh, g = AV.doThi.mau[h.g];
    var kc = {}, cho = [bd];
    kc[bd] = 0;
    while (cho.length > 0) {
      var u = cho.shift(), ke = AV.doThi.ke(g, u);
      for (var i = 0; i < ke.length; i++) {
        var v = ke[i][0];
        if (kc[v] !== undefined || h.tt.canh[AV.DoHoa.khoaCanh(g, u, v)] !== "cay") continue;
        kc[v] = kc[u] + ke[i][1];
        cho.push(v);
      }
    }
    return kc;
  }

  // Tìm đỉnh mà hai cây cho đường đi lệch nhau nhiều nhất
  function ketLuanDuongDi() {
    var bd = cap.mau[Number($("ss-mau").value)].du.bd;
    var a = khoangCachTrongCay(ben[0].buoc, bd), b = khoangCachTrongCay(ben[1].buoc, bd);
    var xa = null;
    for (var v in a) if (xa === null || b[v] - a[v] > b[xa] - a[xa]) xa = v;
    var tong = ben[1].buoc[ben[1].buoc.length - 1].bien.tong;
    if (b[xa] === a[xa]) return "Trên đồ thị này, đi theo cây của Prim (tổng " + tong + ") cũng ngắn bằng Dijkstra.";
    return "Từ " + bd + " tới " + xa + ": Dijkstra đi hết " + a[xa] + ", còn đi theo cây của Prim hết " + b[xa] +
           ". Prim lo tổng nhỏ nhất (" + tong + "), không lo đường tới từng đỉnh.";
  }

  function ketLuanSapXep() {
    var a = ben[0].buoc[ben[0].buoc.length - 1].dem.soSanh;
    var b = ben[1].buoc[ben[1].buoc.length - 1].dem.soSanh;
    var s = "Trên dãy này: " + cap.tenTrai + " so sánh " + a + " lần, " + cap.tenPhai + " so sánh " + b + " lần. ";
    if (cap.trai === "radix-sort" || cap.phai === "radix-sort") s += "Radix Sort xếp theo chữ số nên không so sánh hai số với nhau để xếp. ";
    return s + "Đổi dãy số khác thì kết quả có thể đổi. Dãy ngắn chưa nói hết được, dãy dài thì xem độ phức tạp ở bảng dưới.";
  }

  // ---------------------------------------------------------------
  // 2. Chạy hai thuật toán trên cùng một dữ liệu
  // ---------------------------------------------------------------
  var cap = CAP[0];
  var ben = [];              // ben[0] = bên trái, ben[1] = bên phải: { cach, buoc }
  var vt = 0;                // đang ở bước thứ mấy (dùng chung cho hai bên)
  var cuoi = 0;              // bước cuối của bên dài hơn
  var dangPhat = false, hen = null;

  function taoBen(idThuatToan, du) {
    var TT = AV.thuatToan[idThuatToan];
    for (var ten in TT.cachLam) {                    // lấy cách làm đầu tiên
      return { cach: TT.cachLam[ten], buoc: TT.cachLam[ten].tao(du), chuThich: TT.chuThich[ten] };
    }
  }

  function nap() {
    dung();
    var du = cap.mau[Number($("ss-mau").value)].du;
    ben = [taoBen(cap.trai, du), taoBen(cap.phai, du)];
    cuoi = Math.max(ben[0].buoc.length, ben[1].buoc.length) - 1;
    vt = 0;
    $("ss-tien-do").max = cuoi;
    for (var i = 0; i < 2; i++) {
      var h = "", ds = ben[i].chuThich;
      for (var k = 0; k < ds.length; k++) h += '<span><i style="background:var(' + ds[k][0] + ')"></i>' + ds[k][1] + "</span>";
      $("ss-chu-thich-" + i).innerHTML = h;
      $("ss-hinh-" + i).innerHTML = "";              // dữ liệu mới thì vẽ lại từ đầu
    }
    hien();
  }

  // ---------------------------------------------------------------
  // 3. Vẽ bước đang xem
  // ---------------------------------------------------------------
  function hien() {
    for (var i = 0; i < 2; i++) {
      var tong = ben[i].buoc.length;
      var v = Math.min(vt, tong - 1);                // bên ngắn hơn đứng lại ở bước cuối
      var b = ben[i].buoc[v];
      ben[i].cach.ve($("ss-hinh-" + i), b.hinh);
      $("ss-giai-thich-" + i).textContent = b.giaiThich;
      $("ss-buoc-" + i).textContent = v === tong - 1 ? "Xong, " + tong + " bước" : "Bước " + (v + 1) + "/" + tong;
      $("ss-buoc-" + i).classList.toggle("xong", v === tong - 1);
    }
    $("ss-tien-do").value = vt;
    $("ss-ket-luan").textContent = vt === cuoi ? cap.ketLuan() : "Chạy tới bước cuối để xem kết luận.";
    $("ss-ket-luan").classList.toggle("co-ket-qua", vt === cuoi);
    $("ss-phat").textContent = dangPhat ? "❚❚ Tạm dừng" : (vt === cuoi ? "↻ Xem lại" : "▶ Phát");
  }

  // ---------------------------------------------------------------
  // 4. Các nút
  // ---------------------------------------------------------------
  function toi(dich) {
    vt = Math.max(0, Math.min(cuoi, dich));
    hien();
  }
  function dung() {
    dangPhat = false;
    clearTimeout(hen);
  }
  function chayTiep() {
    if (vt >= cuoi) { dung(); hien(); return; }
    toi(vt + 1);
    hen = setTimeout(chayTiep, Number($("ss-toc-do").value));
  }
  function batTat() {
    if (dangPhat) { dung(); hien(); return; }
    if (vt === cuoi) vt = 0;
    dangPhat = true;
    hien();
    hen = setTimeout(chayTiep, Number($("ss-toc-do").value));
  }

  $("ss-dau").onclick = function () { dung(); toi(0); };
  $("ss-lui").onclick = function () { dung(); toi(vt - 1); };
  $("ss-phat").onclick = batTat;
  $("ss-tien").onclick = function () { dung(); toi(vt + 1); };
  $("ss-cuoi").onclick = function () { dung(); toi(cuoi); };
  $("ss-tien-do").oninput = function () { dung(); toi(Number($("ss-tien-do").value)); };
  $("ss-mau").onchange = nap;

  document.addEventListener("keydown", function (e) {
    if (e.target.matches("input, select, textarea, .dd-nut")) return;
    if (e.key === " ") { e.preventDefault(); batTat(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); dung(); toi(vt + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); dung(); toi(vt - 1); }
  });

  // Điền tên hai bên và bảng khác nhau của cặp đang chọn
  function dienTen() {
    $("ss-ten-0").textContent = cap.tenTrai;
    $("ss-ten-1").textContent = cap.tenPhai;
    var b = "<tr><th></th><th>" + cap.tenTrai + "</th><th>" + cap.tenPhai + "</th></tr>";
    for (var d = 0; d < cap.bang.length; d++) {
      b += "<tr><td><b>" + cap.bang[d][0] + "</b></td><td>" + cap.bang[d][1] + "</td><td>" + cap.bang[d][2] + "</td></tr>";
    }
    $("ss-bang").innerHTML = b;
  }

  // Nhóm Sắp xếp: lấy hai bài đang chọn trong hai ô, ghép bảng khác nhau
  function layHaiBaiSapXep() {
    cap.trai = $("ss-trai").value;
    cap.phai = $("ss-phai").value;
    var x = SAP_XEP[cap.trai], y = SAP_XEP[cap.phai];
    cap.tenTrai = x.ten;
    cap.tenPhai = y.ten;
    cap.bang = [];
    for (var i = 0; i < TEN_DONG.length; i++) cap.bang.push([TEN_DONG[i], x.tt[i], y.tt[i]]);
  }

  // Đổi một ô mà trùng với ô kia thì ô kia nhận lại bài cũ, để không so một bài với chính nó
  function doiBaiSapXep() {
    if ($("ss-trai").value === $("ss-phai").value) {
      if ($("ss-trai").value !== cap.trai) $("ss-phai").value = cap.trai;
      else $("ss-trai").value = cap.phai;
    }
    layHaiBaiSapXep();
    dienTen();
    nap();
  }
  $("ss-trai").onchange = doiBaiSapXep;
  $("ss-phai").onchange = doiBaiSapXep;

  // Chọn một cặp: đổi nút đang sáng, danh sách dữ liệu mẫu, tên và bảng
  function chonCap(so) {
    cap = CAP[so];
    var nut = $("ss-cap").children;
    for (var i = 0; i < nut.length; i++) {
      nut[i].classList.toggle("dang-chon", i === so);
      nut[i].setAttribute("aria-pressed", i === so);
    }
    var h = "";
    for (var m = 0; m < cap.mau.length; m++) h += '<option value="' + m + '">' + cap.mau[m].ten + "</option>";
    $("ss-mau").innerHTML = h;

    $("ss-hai-bai").hidden = !cap.tuChon;
    $("ss-hai").classList.toggle("sap-xep", !!cap.tuChon);
    if (cap.tuChon) layHaiBaiSapXep();
    dienTen();
    nap();
  }

  function taoNutCap(so) {       // hàm riêng để mỗi nút nhớ đúng số của nó
    var nut = document.createElement("button");
    nut.type = "button";
    nut.textContent = CAP[so].ten;
    nut.onclick = function () { chonCap(so); };
    return nut;
  }
  var luaChon = "";
  for (var id in SAP_XEP) luaChon += '<option value="' + id + '">' + SAP_XEP[id].ten + "</option>";
  $("ss-trai").innerHTML = luaChon;
  $("ss-phai").innerHTML = luaChon;
  $("ss-trai").value = "insertion-sort";
  $("ss-phai").value = "quick-sort";
  for (var c = 0; c < CAP.length; c++) $("ss-cap").appendChild(taoNutCap(c));
  chonCap(0);
})();
