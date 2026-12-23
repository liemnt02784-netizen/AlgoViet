// COMPONENT 1 - MASCOT
// Vẽ con robot của AlgoViet bằng SVG và cho con ngươi mắt nhìn theo chuột.
// Không phụ thuộc component nào khác.
(function () {
  window.AlgoViet = window.AlgoViet || {};
  var chat = (AlgoViet.chat = AlgoViet.chat || {});

  // Mỗi lần vẽ là 1 thẻ <svg> mới, nên id của gradient phải khác nhau (trùng id thì trình duyệt
  // lấy nhầm gradient của hình khác).
  var demHinh = 0;

  // Trả về chuỗi HTML của mascot: đầu vuông bo tròn màu xanh AlgoViet, mặt là "màn hình" trắng,
  // 2 mắt dọc có chấm sáng, má hồng, ăng-ten cam (màu "đang so sánh" trong phần minh họa).
  chat.svgMascot = function () {
    demHinh++;
    var idMauDau = "mascot-dau-" + demHinh;

    return (
      '<svg class="mascot-svg" viewBox="0 0 64 64" aria-hidden="true">' +
      "<defs>" +
      '<linearGradient id="' + idMauDau + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#2F86E0"/><stop offset="1" stop-color="#1565C0"/>' +
      "</linearGradient>" +
      "</defs>" +
      // ăng-ten
      '<line x1="32" y1="5" x2="32" y2="12" stroke="#0D3B66" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="32" cy="5" r="3.8" fill="#F59E0B"/>' +
      // 2 tai
      '<rect x="3" y="27" width="7" height="14" rx="3.5" fill="#0D3B66"/>' +
      '<rect x="54" y="27" width="7" height="14" rx="3.5" fill="#0D3B66"/>' +
      // đầu + vệt bóng sáng
      '<rect x="8" y="12" width="48" height="44" rx="16" fill="url(#' + idMauDau + ')"/>' +
      '<path d="M16 19 Q18 15 24 15" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      // mặt màn hình
      '<rect x="14" y="21" width="36" height="27" rx="11" fill="#FFFFFF"/>' +
      // 2 mắt (nhóm con-nguoi sẽ dịch chuyển theo chuột)
      '<g class="mascot-mat"><g class="mascot-con-nguoi">' +
      '<rect x="21.5" y="27" width="6" height="10" rx="3" fill="#0D3B66"/>' +
      '<circle cx="23.6" cy="29.6" r="1.2" fill="#FFFFFF"/>' +
      "</g></g>" +
      '<g class="mascot-mat"><g class="mascot-con-nguoi">' +
      '<rect x="36.5" y="27" width="6" height="10" rx="3" fill="#0D3B66"/>' +
      '<circle cx="38.6" cy="29.6" r="1.2" fill="#FFFFFF"/>' +
      "</g></g>" +
      // má hồng + miệng cười
      '<ellipse cx="18.5" cy="40" rx="2.8" ry="1.8" fill="#FDA4AF" opacity=".75"/>' +
      '<ellipse cx="45.5" cy="40" rx="2.8" ry="1.8" fill="#FDA4AF" opacity=".75"/>' +
      '<path d="M28 40.5 Q32 44 36 40.5" stroke="#1565C0" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      "</svg>"
    );
  };

  // Gọi 1 lần lúc khởi động: mỗi khi chuột di chuyển, tính hướng từ tâm từng mascot tới chuột
  // rồi dịch con ngươi tối đa 1.6px theo hướng đó.
  chat.batDauTheoDoiChuot = function () {
    document.addEventListener("mousemove", function (suKien) {
      var danhSach = document.querySelectorAll(".mascot-svg .mascot-con-nguoi");
      for (var i = 0; i < danhSach.length; i++) {
        var khung = danhSach[i].closest("svg").getBoundingClientRect();
        if (khung.width === 0) continue; // mascot đang bị ẩn

        var tamX = khung.left + khung.width / 2;
        var tamY = khung.top + khung.height / 2;
        var goc = Math.atan2(suKien.clientY - tamY, suKien.clientX - tamX);
        var dx = Math.cos(goc) * 1.6;
        var dy = Math.sin(goc) * 1.6;
        danhSach[i].style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
      }
    });
  };
})();
