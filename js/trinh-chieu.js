// =====================================================================
// CHẾ ĐỘ TRÌNH CHIẾU (trang học)
//
// Bấm nút "Trình chiếu": ẩn menu và ô nhập, phóng to hình + chữ cho máy chiếu.
// File này chỉ gắn / gỡ tên lớp "trinh-chieu" trên thẻ body.
// Ẩn cái gì, phóng to bao nhiêu là do css/trinh-chieu.css quy định.
// Thuật toán vẫn đứng nguyên ở bước đang xem, vì không nạp lại gì cả.
// =====================================================================
(function () {   // (hàm bọc ngoài chạy ngay: để tên biến trong file không đụng file khác)

  var nut = document.getElementById("nut-trinh-chieu");

  function dangChieu() {
    return document.body.classList.contains("trinh-chieu");
  }

  function doiCheDo(bat) {
    document.body.classList.toggle("trinh-chieu", bat);
    nut.textContent = bat ? "Thoát (Esc)" : "Trình chiếu";
    nut.blur();                      // để phím Space là phát / dừng, không bấm lại nút này
    window.scrollTo(0, 0);
  }

  function vao() {
    document.querySelector('.tab button[data-tab="chay"]').click();   // chỉ chiếu tab Chạy thử
    doiCheDo(true);
    // Xin toàn màn hình. Trình duyệt không cho thì thôi, vẫn chiếu trong cửa sổ.
    var goc = document.documentElement;
    if (goc.requestFullscreen) goc.requestFullscreen().catch(function () {});
  }

  function thoat() {
    doiCheDo(false);
    if (document.fullscreenElement) document.exitFullscreen();
  }

  nut.onclick = function () {
    if (dangChieu()) thoat();
    else vao();
  };

  // Đang toàn màn hình mà bấm Esc: trình duyệt tự thu nhỏ rồi báo qua sự kiện này
  document.addEventListener("fullscreenchange", function () {
    if (!document.fullscreenElement && dangChieu()) thoat();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && dangChieu()) thoat();
  });
})();
