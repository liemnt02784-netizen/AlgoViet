// =====================================================================
// THẺ THẢ XUỐNG (trang học): code C++ và ý nghĩa các biến
//
// Lúc đầu chỉ thấy tiêu đề, bấm vào thì nội dung trượt xuống. Hiệu ứng nằm ở css/giao-dien.css (.tha),
// file này chỉ gắn / gỡ tên lớp "mo" và nhớ lựa chọn để sang bài khác không phải mở lại.
//   AlgoViet.thaXuong.mo("khu-code"): mở một thẻ từ file khác
// =====================================================================
(function () {
  var KHOA = "algoviet-the-dang-mo", nho = {};
  try { nho = JSON.parse(localStorage.getItem(KHOA)) || {}; } catch (e) { /* không đọc được thì coi như đang đóng */ }

  function dat(the, mo) {
    the.classList.toggle("mo", mo);
    the.querySelector(".tha-nut").setAttribute("aria-expanded", mo);
  }
  function doi(the, mo) {
    dat(the, mo);
    nho[the.id] = mo;
    try { localStorage.setItem(KHOA, JSON.stringify(nho)); } catch (e) { /* bỏ qua */ }
  }

  document.querySelectorAll(".tha").forEach(function (the) {
    dat(the, !!nho[the.id]);
    the.querySelector(".tha-nut").onclick = function () { doi(the, !the.classList.contains("mo")); };
  });

  window.AlgoViet.thaXuong = {
    mo: function (id) {
      var the = document.getElementById(id);
      if (!the.classList.contains("mo")) doi(the, true);
    }
  };
})();
