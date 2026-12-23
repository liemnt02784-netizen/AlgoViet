// =====================================================================
// TRANG CHỦ: hiển thị lưới các thuật toán, ô tìm kiếm và nút lọc theo chủ đề
// Dữ liệu lấy từ danh-sach.js (AlgoViet.danhSach).
// =====================================================================
(function () {   // (hàm bọc ngoài chạy ngay: để tên biến trong file không đụng file khác)

  var AV = window.AlgoViet;
  var khung = document.getElementById("danh-sach-nhom");
  var khungLoc = document.getElementById("loc-nhom");
  var nhomChon = -1;     // chủ đề đang lọc (vị trí trong AV.danhSach), -1 = tất cả

  // Địa chỉ gọn hơn: ".../index.html" hiện thành ".../" (chỉ khi chạy qua máy chủ web)
  if (location.protocol !== "file:" && /\/index\.html$/.test(location.pathname)) {
    history.replaceState(null, "", location.pathname.replace("index.html", "") + location.search + location.hash);
  }

  // Bỏ dấu tiếng Việt và đổi thành chữ thường, để gõ "cay" cũng tìm ra "cây"
  function boDau(s) {
    return s.normalize("NFD")                      // tách dấu ra khỏi chữ cái
            .replace(/[̀-ͯ]/g, "")       // xóa các dấu
            .replace(/đ/g, "d").replace(/Đ/g, "D")
            .toLowerCase();
  }

  // Vẽ lưới thẻ. Chỉ hiện các thuật toán khớp với từ khóa (từ khóa rỗng thì hiện hết).
  function ve(tuKhoa) {
    var k = boDau(tuKhoa || "");
    var tong = 0;          // tổng số thuật toán tìm thấy
    var html = '<div class="luoi-the">';   // một lưới liền nhau để không hụt chỗ trống cuối mỗi chủ đề

    for (var g = 0; g < AV.danhSach.length; g++) {
      if (nhomChon !== -1 && nhomChon !== g) continue;   // đang lọc chủ đề khác
      var nhom = AV.danhSach[g];

      // Lọc các thuật toán của nhóm này theo từ khóa
      var muc = [];
      for (var m = 0; m < nhom.muc.length; m++) {
        var thuatToan = nhom.muc[m];
        var vanBan = boDau(thuatToan.ten + " " + thuatToan.moTa + " " + nhom.nhom);
        if (!k || vanBan.indexOf(k) !== -1) muc.push(thuatToan);
      }
      tong += muc.length;

      for (var j = 0; j < muc.length; j++) {
        var t = muc[j];
        var lop = t.co ? "" : "chua-co";
        var thuocTinh = t.co ? 'href="' + "hoc.html?thuat-toan=" + t.id + '"' : 'aria-disabled="true"';
        var nhanCuoi = t.co ? '<span class="vao-hoc">Học ngay →</span>' : '<span class="sap-co-nhan">Sắp có</span>';
        // Bài đã có thì dùng ảnh anh/the/<id>.webp, bài sắp có thì dùng hình chung của nhóm
        var hinh = t.co ? '<img src="anh/the/' + t.id + '.webp" alt="" width="720" height="480" loading="lazy">' : AV.hinhNhom[nhom.hinh];
        html += '<a class="the-thuat-toan ' + lop + '" ' + thuocTinh + ">" +
                  '<div class="hinh-the">' + hinh + "</div>" +
                  "<h3>" + t.ten + "</h3>" +
                  "<p>" + t.moTa + "</p>" +
                  '<div class="nhan-the"><span class="huy-hieu">' + t.doPhucTap + '</span><span class="do-kho">' + t.doKho + "</span>" + nhanCuoi + "</div>" +
                "</a>";
      }
    }

    khung.innerHTML = html + "</div>";
    document.getElementById("khong-thay").hidden = tong > 0;   // không thấy gì thì hiện thông báo
  }

  // Vẽ hàng nút lọc: "Tất cả" và mỗi chủ đề một nút, kèm số bài
  function veNutLoc() {
    var tong = 0, html = "";
    for (var g = 0; g < AV.danhSach.length; g++) {
      tong += AV.danhSach[g].muc.length;
      html += nutLoc(g, AV.danhSach[g].nhom, AV.danhSach[g].muc.length);
    }
    khungLoc.innerHTML = nutLoc(-1, "Tất cả", tong) + html;

    var cacNut = khungLoc.querySelectorAll("button");
    for (var i = 0; i < cacNut.length; i++) {
      cacNut[i].onclick = function () {
        nhomChon = Number(this.dataset.nhom);     // this = nút vừa bấm
        for (var j = 0; j < cacNut.length; j++) {
          cacNut[j].setAttribute("aria-pressed", cacNut[j] === this ? "true" : "false");
        }
        ve(document.getElementById("tim").value);
      };
    }
  }

  function nutLoc(viTri, ten, soBai) {
    return '<button type="button" data-nhom="' + viTri + '" aria-pressed="' + (viTri === nhomChon) + '">' +
           ten + " <small>" + soBai + "</small></button>";
  }

  // Mỗi lần gõ vào ô tìm kiếm thì vẽ lại lưới
  document.getElementById("tim").addEventListener("input", function () {
    ve(document.getElementById("tim").value);
  });

  veNutLoc();
  ve("");   // lúc mới mở trang: hiện tất cả
})();
