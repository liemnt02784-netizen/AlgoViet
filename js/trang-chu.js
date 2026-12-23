// =====================================================================
// TRANG CHỦ: hiển thị lưới các thuật toán, ô tìm kiếm và nút lọc theo chủ đề
// Dữ liệu lấy từ danh-sach.js (AlgoViet.danhSach).
// =====================================================================
(function () {   // (hàm bọc ngoài chạy ngay: để tên biến trong file không đụng file khác)

  var AV = window.AlgoViet;
  var khung = document.getElementById("danh-sach-nhom");
  var khungLoc = document.getElementById("loc-nhom");
  var SO_BAI_XEM_TRUOC = 3;   // ở mục "Tất cả", mỗi chủ đề chỉ hiện 3 bài đầu cho thoáng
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
    var html = "";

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
      if (muc.length === 0) continue;    // chủ đề không có bài nào khớp thì bỏ qua

      // Đang xem tất cả và không tìm kiếm: chỉ hiện vài bài đầu, còn lại bấm nút để xem
      var soHien = muc.length;
      if (nhomChon === -1 && !k && soHien > SO_BAI_XEM_TRUOC) soHien = SO_BAI_XEM_TRUOC;

      html += '<section class="chu-de"><div class="chu-de-dau"><h2>' + nhom.nhom + "</h2><p>" + nhom.gioiThieu + "</p>";
      if (soHien < muc.length) {
        html += '<button type="button" class="nut nut-xem-het" data-nhom="' + g + '">Xem cả ' + muc.length + " bài</button>";
      }
      html += '</div><div class="luoi-the">';
      for (var j = 0; j < soHien; j++) {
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
      html += "</div></section>";
    }

    khung.innerHTML = html;

    // Nút "Xem cả ... bài": giống như bấm nút lọc của chủ đề đó
    var nutXem = khung.querySelectorAll(".nut-xem-het");
    for (var x = 0; x < nutXem.length; x++) {
      nutXem[x].onclick = function () {
        chonNhom(Number(this.dataset.nhom));     // this = nút vừa bấm
        window.scrollTo(0, 0);
      };
    }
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
      cacNut[i].onclick = function () { chonNhom(Number(this.dataset.nhom)); };
    }
  }

  // Lọc theo một chủ đề (-1 = tất cả) và tô nút đang chọn
  function chonNhom(viTri) {
    nhomChon = viTri;
    var cacNut = khungLoc.querySelectorAll("button");
    for (var i = 0; i < cacNut.length; i++) {
      cacNut[i].setAttribute("aria-pressed", Number(cacNut[i].dataset.nhom) === viTri ? "true" : "false");
    }
    ve(document.getElementById("tim").value);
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
