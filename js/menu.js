// Menu "Công cụ" trên thanh đầu trang (thẻ details). File này chỉ lo việc đóng: bấm ra ngoài hoặc phím Esc.
(function () {
  var menu = document.querySelector(".menu-cc");
  document.addEventListener("click", function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); }
  });
})();
