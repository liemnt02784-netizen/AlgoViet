// COMPONENT 3 - BỐI CẢNH TRANG
// Gom lại những gì người dùng đang thấy trên hoc.html để gửi kèm câu hỏi, nhờ vậy khi hỏi
// "vì sao vậy" AI trả lời đúng theo số liệu thật chứ không nói chung chung.
// AI KHÔNG nhìn màn hình: nó chỉ biết đúng những gì hàm layBoiCanh() trả về, vào lúc bấm gửi.
(function () {
  window.AlgoViet = window.AlgoViet || {};
  var chat = (AlgoViet.chat = AlgoViet.chat || {});

  function lay(id) {
    return document.getElementById(id);
  }

  function chuCuaThe(id) {
    var the = lay(id);
    return the ? the.textContent.trim() : "";
  }

  function dangHien(id) {
    var the = lay(id);
    return the !== null && !the.hidden;
  }

  function layTabDangMo() {
    if (dangHien("tab-luyen-tap")) return "Luyện tập";
    if (dangHien("tab-ly-thuyet")) return "Ý tưởng & lý thuyết";
    return "Chạy thử";
  }

  // ["int x;", "x = 1;"] -> "1| int x;\n2| x = 1;"
  function danhSoDong(cacDong) {
    var ketQua = "";
    for (var i = 0; i < cacDong.length; i++) ketQua += i + 1 + "| " + cacDong[i] + "\n";
    return ketQua;
  }

  // ---------- Đổi hình vẽ thành chữ: đồ thị, cây, ma trận, bảng ----------
  // AI không nhìn được hình, nên phải kể lại bằng chữ thì nó mới trả lời đúng số liệu.

  // Bảng HTML -> chữ, các ô cách nhau bằng " | "
  function htmlThanhChu(html) {
    var chu = html.replace(/<\/t[dh]>/g, " | ").replace(/<\/(tr|div|span|p|li)>/g, "\n");
    var the = new DOMParser().parseFromString(chu, "text/html");
    return the.body.textContent.replace(/[ \t]*\n\s*/g, "\n").trim();
  }

  // Màu trên hình -> chữ, ví dụ "đang xử lý: 1; đang chờ: 3, 5; đã xong: 4"
  var NGHIA_MAU = { dang: "đang xử lý", cho: "đang chờ", xong: "đã xong", nguon: "đỉnh bắt đầu", cay: "đã chọn", xet: "đang xét", bo: "đã bỏ" };
  function gomTheoMau(bang) {
    var nhom = {}, s = "";
    for (var ten in bang) {
      var nghia = NGHIA_MAU[bang[ten]];
      if (nghia) nhom[nghia] = (nhom[nghia] ? nhom[nghia] + ", " : "") + ten;
    }
    for (var n in nhom) s += n + ": " + nhom[n] + "; ";
    return s;
  }
  function taTrangThai(tt) {
    var dinh = gomTheoMau(tt.dinh || {}), canh = gomTheoMau(tt.canh || {});
    return (dinh ? "\nMàu các đỉnh: " + dinh : "") + (canh ? "\nMàu các cạnh: " + canh : "");
  }

  // Các cạnh của đồ thị: "A-B = 4; B>C = 2" (dấu > là cạnh một chiều)
  function taDoThi(g, tt) {
    var s = g.coHuong ? "Đồ thị có hướng, các cạnh: " : "Đồ thị vô hướng, các cạnh: ";
    for (var i = 0; i < g.canh.length; i++) {
      var c = g.canh[i];
      s += c[0] + (g.coHuong ? ">" : "-") + c[1] + (c[2] !== undefined ? " = " + c[2] : "") + "; ";
    }
    // Kể thêm theo từng đỉnh, để AI khỏi phải tự dò danh sách cạnh rồi nhầm
    s += "\nMỗi đỉnh nối với: ";
    for (var ten in g.dinh) {
      var ke = AlgoViet.doThi.ke(g, ten);
      var dsKe = "";
      for (var k = 0; k < ke.length; k++) dsKe += (k ? ", " : "") + ke[k][0];
      s += ten + " -> {" + dsKe + "}; ";
    }
    if (tt) s += taTrangThai(tt);
    if (tt && tt.phu) {
      var phu = "";
      for (var v in tt.phu) phu += v + ": " + tt.phu[v] + "; ";
      if (phu) s += "\nSố ghi dưới mỗi đỉnh: " + phu;
    }
    return s;
  }

  // Cây nhị phân: "30(trái: 20, phải: 40)"
  function taCay(n) {
    if (!n) return "trống";
    var s = String(n.k);
    if (n.mauDo !== undefined) s += n.mauDo ? "[đỏ]" : "[đen]";
    if (n.l || n.r) s += "(trái: " + taCay(n.l) + ", phải: " + taCay(n.r) + ")";
    return s;
  }

  function taHinh(hinh) {
    var s = "";
    var mau = AlgoViet.doThi ? AlgoViet.doThi.mau : {};
    if (typeof hinh.g === "string" && mau[hinh.g]) s += taDoThi(mau[hinh.g], hinh.tt) + "\n";
    if (hinh.dt && hinh.dt.g) s += "Số trên cạnh là chỗ còn trống. " + taDoThi(hinh.dt.g, null) + "\n";
    if (hinh.cay !== undefined) s += "Cây: " + taCay(hinh.cay) + "\n";
    if (hinh.M) {
      s += "Ma trận (mỗi dòng 1 hàng):\n";
      for (var i = 0; i < hinh.M.length; i++) s += (hinh.ten ? hinh.ten[i] + ": " : "") + hinh.M[i].join(", ") + "\n";
    }
    if (typeof hinh.phu === "string" && hinh.phu) s += htmlThanhChu(hinh.phu) + "\n";
    if (typeof hinh.html === "string") s += htmlThanhChu(hinh.html) + "\n";
    return s;
  }

  // Bảng biến: { i: 1, x: 2 } -> "i = 1, x = 2"
  function taBien(bang) {
    var bien = "";
    for (var ten in bang) {
      if (bien) bien += ", ";
      bien += ten + " = " + bang[ten];
    }
    return bien;
  }

  // Tóm tắt một bước khác (bước trước, bước sau...) thành một dòng chữ
  function taBuoc(b) {
    if (!b) return "";
    return b.giaiThich + (taBien(b.bien) ? " (biến sau bước đó: " + taBien(b.bien) + ")" : "");
  }

  // ---------- Tab "Chạy thử": đọc thẳng bước đang hiện trong trình phát (js/trinh-phat.js) ----------
  function layPhanChayThu() {
    var TP = AlgoViet.TrinhPhat;
    if (!TP || !TP.buoc || TP.buoc.length === 0) return null;

    var b = TP.buoc[TP.vt];
    var hinh = b.hinh || {};
    var mang = hinh.a || hinh.mang; // phần lớn thuật toán lưu mảng ở hinh.a, Radix Sort lưu ở hinh.mang

    var bien = taBien(b.bien);

    var nutCach = document.querySelector("#chon-cach .dang-chon");
    var theDemGan = lay("dem-gan");
    var nhanDemGan = theDemGan && theDemGan.nextElementSibling ? theDemGan.nextElementSibling.textContent : "phép gán";

    var ketQua = {
      cachLam: nutCach ? nutCach.textContent.trim() : "",
      duLieuNhap: lay("du-lieu") ? lay("du-lieu").value + (TP.cach && TP.cach.nhapThem ? " | " + TP.cach.nhapThem.nhan + ": " + lay("du-lieu-them").value : "") : "",
      buoc: "Bước " + (TP.vt + 1) + "/" + TP.buoc.length,
      giaiThich: b.giaiThich,
      duLieuHinh: taHinh(hinh),
      mangHienTai: Array.isArray(mang) ? mang.join(", ") : "",
      dongCode: b.dong && TP.cach && TP.cach.code[b.dong - 1] ? "dòng " + b.dong + ": " + TP.cach.code[b.dong - 1].trim() : "",
      toanBoCode: TP.cach ? danhSoDong(TP.cach.code) : "",
      bien: bien,
      boDem: b.dem.soSanh + " phép so sánh, " + b.dem.gan + " " + nhanDemGan,
    };

    // Gửi kèm bước đầu, bước trước, bước sau, kết quả cuối: có số liệu thật thì AI không phải đoán.
    // Đang bật "Đoán bước tiếp theo" thì không gửi bước sau và kết quả, để AI không lỡ nói đáp án.
    ketQua.buocDau = TP.vt > 1 ? taBuoc(TP.buoc[0]) : "";
    ketQua.buocTruoc = TP.vt > 0 ? taBuoc(TP.buoc[TP.vt - 1]) : "";
    if (!TP.cheDoDoan) {
      ketQua.buocSau = taBuoc(TP.buoc[TP.vt + 1]);
      ketQua.ketQuaCuoi = TP.buoc[TP.buoc.length - 1].giaiThich;
    }

    // Chế độ "Đoán bước tiếp theo" đang hỏi người dùng
    var hopCauHoi = lay("cau-hoi");
    if (hopCauHoi && !hopCauHoi.hidden) {
      ketQua.cauHoiDoan = hopCauHoi.querySelector(".tieu-de").textContent.trim();
      ketQua.daTraLoiCauDoan = hopCauHoi.querySelector(".phan-hoi").textContent.trim() !== "";
    }
    return ketQua;
  }

  // ---------- Tab "Luyện tập": code người dùng đang làm + kết quả kiểm tra gần nhất ----------
  function layPhanLuyenTap() {
    if (dangHien("bt-dien")) {
      // Ghép lại code, mỗi ô trống ghi thành [ô 2: chữ đã điền]
      var cacDong = lay("code-dien").children;
      var code = "";
      for (var i = 0; i < cacDong.length; i++) {
        var banSao = cacDong[i].lastElementChild.cloneNode(true);
        var oThat = cacDong[i].querySelectorAll(".o-trong");
        var oBanSao = banSao.querySelectorAll(".o-trong");
        for (var k = 0; k < oBanSao.length; k++) {
          var daDien = oThat[k].value.trim() || "chưa điền";
          var nhan = "[ô " + (Number(oThat[k].getAttribute("data-o")) + 1) + ": " + daDien + "]";
          oBanSao[k].replaceWith(document.createTextNode(nhan));
        }
        code += banSao.textContent + "\n";
      }
      return { loai: "Điền vào chỗ trống", code: code, ketQua: chuCuaThe("kq-dien") };
    }

    if (dangHien("bt-sap-xep")) {
      var cacDongCode = document.querySelectorAll("#ds-sap-xep li code");
      var thuTu = "";
      for (var j = 0; j < cacDongCode.length; j++) {
        thuTu += j + 1 + ". " + cacDongCode[j].textContent + "\n";
      }
      return { loai: "Sắp xếp dòng code", code: thuTu, ketQua: chuCuaThe("kq-sap-xep") };
    }

    if (dangHien("bt-tu-viet")) {
      var vungKq = lay("kq-tu-viet");
      return {
        loai: "Tự viết code",
        code: danhSoDong(lay("o-viet-code").value.split("\n")),
        ketQua: vungKq.dataset.tomTat || "chưa bấm chạy",
      };
    }
    return null;
  }

  // Trả về toàn bộ bối cảnh, hoặc null nếu không ở trang học (vd trang chủ)
  chat.layBoiCanh = function () {
    var thuatToan = chuCuaThe("ten-thuat-toan");
    if (!thuatToan) return null;

    var tab = layTabDangMo();
    return {
      thuatToan: thuatToan,
      tab: tab,
      chayThu: layPhanChayThu(),
      luyenTap: tab === "Luyện tập" ? layPhanLuyenTap() : null,
    };
  };

  // Câu hỏi gợi ý trên màn hình chào, đổi theo trang / tab đang mở
  chat.layCauGoiY = function () {
    var boiCanh = chat.layBoiCanh();
    if (!boiCanh) {
      return [
        "Insertion Sort hoạt động thế nào?",
        "So sánh Quick Sort và Merge Sort",
        "Khi nào dùng Dijkstra, khi nào dùng Floyd?",
        "Cách dùng trang AlgoViet",
      ];
    }
    if (boiCanh.tab === "Luyện tập") {
      return [
        "Code mình đang làm sai ở đâu?",
        "Gợi ý hướng làm (đừng nói đáp án)",
        "Giải thích ý nghĩa đoạn code này",
        "Code mình có chạy đúng mọi trường hợp không?",
      ];
    }
    return [
      "Vì sao bước này lại như vậy?",
      "Bước tiếp theo sẽ làm gì?",
      "Các biến đang có giá trị gì, nghĩa là sao?",
      "Ngoài đời người ta dùng thuật toán này ở đâu?",
    ];
  };
})();
