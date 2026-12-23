// ICON NÉT VẼ dùng chung (thay cho emoji, vì mỗi máy vẽ emoji một kiểu).
// Dùng: AlgoViet.icon("bong-den") -> chuỗi <svg>. Màu ăn theo màu chữ xung quanh.
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var HINH = {
    "xuc-xac": '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>',
    "bong-den": '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.7c.6.5.8 1.2.8 1.8h6c0-.6.2-1.3.8-1.8A6 6 0 0 0 12 3z"/>',
    "but": '<path d="M4 20l1-4.5L16 4.5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19 4 20zM14 6.5l3.5 3.5"/>',
    "dung": '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>',
    "hoi": '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.8h.01"/>',
    "mui-ten": '<path d="M4 12h15M13 6l6 6-6 6"/>'
  };
  AlgoViet.icon = function (ten) {
    return '<svg class="icon-net" viewBox="0 0 24 24" aria-hidden="true">' + HINH[ten] + "</svg>";
  };
})();
