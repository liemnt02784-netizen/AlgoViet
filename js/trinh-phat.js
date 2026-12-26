// =====================================================================
// TRÌNH PHÁT TỪNG BƯỚC
//
// Mỗi thuật toán đã ghi sẵn một danh sách các bước (xem hàm tao() trong
// js/thuat-toan/*.js). File này chỉ việc HIỂN THỊ bước thứ "vt" của danh sách đó.
// Vì danh sách đã có sẵn nên Lùi bước hay kéo thanh tiến độ không cần tính lại.
//
// Cách đọc file: "TrinhPhat" là một đối tượng gồm các biến (buoc, vt, ...) và các
// hàm (nap, hien, toi, ...). Các file khác gọi chúng bằng TrinhPhat.hien(), v.v.
// =====================================================================
(function () {   // (hàm bọc ngoài chạy ngay: để tên biến trong file không đụng file khác)

  function $(id) {
    return document.getElementById(id);   // viết tắt: lấy một thẻ HTML theo id
  }

  var TrinhPhat = {
    buoc: [],            // danh sách tất cả các bước
    vt: 0,               // vị trí bước đang hiển thị (bắt đầu từ 0)
    dangPhat: false,     // đang tự động phát hay không
    hen: null,           // "hẹn giờ" của lần phát kế tiếp
    cach: null,          // cách làm đang dùng (có code, tao, ve)

    // Nạp một danh sách bước mới (khi người dùng bấm Chạy)
    nap: function (cach, buoc) {
      TrinhPhat.dung();
      TrinhPhat.cach = cach;
      TrinhPhat.buoc = buoc;
      TrinhPhat.vt = 0;
      $("tien-do").max = buoc.length - 1;
      TrinhPhat.veCode();
      TrinhPhat.hien();
    },

    // Vẽ khung code C++ (mỗi dòng một thẻ div, có đánh số dòng)
    veCode: function () {
      var html = "", GT = window.AlgoViet.GiaiThichBien;
      GT.nap(TrinhPhat.cach);                                        // khung "Ý nghĩa các biến"
      for (var k = 0; k < TrinhPhat.cach.code.length; k++) {
        var dong = GT.dongCode(TrinhPhat.cach.code[k], k + 1);
        html += '<div data-dong="' + (k + 1) + '"><span class="so-dong">' + (k + 1) + "</span><span>" + dong + "</span></div>";
      }
      $("code").innerHTML = html;
    },

    // Hiển thị bước thứ vt: hình, lời giải thích, dòng code, bảng biến, bộ đếm
    hien: function () {
      var b = TrinhPhat.buoc[TrinhPhat.vt];

      TrinhPhat.cach.ve($("san-khau"), b.hinh);                      // vẽ hình
      $("so-buoc").textContent = "Bước " + (TrinhPhat.vt + 1) + "/" + TrinhPhat.buoc.length;
      $("giai-thich").textContent = b.giaiThich;

      // Tô sáng dòng code đang chạy
      var cacDong = document.querySelectorAll("#code div");
      for (var i = 0; i < cacDong.length; i++) {
        cacDong[i].classList.toggle("dang-chay", Number(cacDong[i].dataset.dong) === b.dong);
      }
      window.AlgoViet.GiaiThichBien.toDong(b.dong);

      // Bảng giá trị các biến (biến vừa đổi được đánh dấu)
      var htmlBien = "";
      for (var ten in b.bien) {
        var vuaDoi = b.vuaDoi.indexOf(ten) !== -1;
        htmlBien += '<tr class="' + (vuaDoi ? "vua-doi" : "") + '"><td>' + ten + "</td><td>" + b.bien[ten] + "</td></tr>";
      }
      $("bang-bien").innerHTML = htmlBien;

      $("dem-so-sanh").textContent = b.dem.soSanh;
      $("dem-gan").textContent = b.dem.gan;
      $("tien-do").value = TrinhPhat.vt;

      var nhanNut = "▶ Phát";
      if (TrinhPhat.dangPhat) nhanNut = "❚❚ Tạm dừng";
      else if (TrinhPhat.vt === TrinhPhat.buoc.length - 1) nhanNut = "↻ Xem lại";
      $("nut-phat").textContent = nhanNut;
    },

    // Đi tới bước "dich"
    toi: function (dich) {
      TrinhPhat.vt = Math.max(0, Math.min(TrinhPhat.buoc.length - 1, dich));
      TrinhPhat.hien();
    },

    tien: function () {
      if (TrinhPhat.vt >= TrinhPhat.buoc.length - 1) {
        TrinhPhat.dung();
        return;
      }
      TrinhPhat.toi(TrinhPhat.vt + 1);
    },

    lui: function () {
      TrinhPhat.toi(TrinhPhat.vt - 1);
    },

    // Bắt đầu tự động phát
    phat: function () {
      if (TrinhPhat.vt === TrinhPhat.buoc.length - 1) TrinhPhat.vt = 0;   // đang ở cuối thì phát lại từ đầu
      TrinhPhat.dangPhat = true;
      TrinhPhat.hien();
      TrinhPhat.hen = setTimeout(TrinhPhat.chayTiep, Number($("toc-do").value));
    },

    // Được gọi sau mỗi khoảng thời gian khi đang phát: tiến một bước rồi hẹn giờ cho lần sau
    chayTiep: function () {
      if (!TrinhPhat.dangPhat) return;
      if (TrinhPhat.vt >= TrinhPhat.buoc.length - 1) {
        TrinhPhat.dung();
        return;
      }
      TrinhPhat.toi(TrinhPhat.vt + 1);
      TrinhPhat.hen = setTimeout(TrinhPhat.chayTiep, Number($("toc-do").value));
    },

    dung: function () {
      TrinhPhat.dangPhat = false;
      clearTimeout(TrinhPhat.hen);
      if (TrinhPhat.buoc.length) {
        $("nut-phat").textContent = (TrinhPhat.vt === TrinhPhat.buoc.length - 1) ? "↻ Xem lại" : "▶ Phát";
      }
    },

    // Nút Phát/Tạm dừng: đang phát thì dừng, đang dừng thì phát
    batTat: function () {
      if (TrinhPhat.dangPhat) TrinhPhat.dung();
      else TrinhPhat.phat();
    }
  };

  window.AlgoViet.TrinhPhat = TrinhPhat;   // để các file khác dùng được
})();
