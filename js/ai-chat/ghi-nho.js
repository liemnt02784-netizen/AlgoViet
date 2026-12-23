// COMPONENT 7 - GHI NHỚ KHI CHUYỂN TRANG
// Mỗi lần bấm sang bài khác là trình duyệt nạp lại trang, mọi biến JavaScript mất hết.
// File này cất trạng thái khung chat (đang mở, đang ghim, rộng bao nhiêu) và các tin nhắn cũ
// vào sessionStorage: ngăn chứa của trình duyệt, tự xóa khi đóng tab.
(function () {
  window.AlgoViet = window.AlgoViet || {};
  var chat = (AlgoViet.chat = AlgoViet.chat || {});

  var KHOA_KHUNG = "algoviet-chat-khung";
  var KHOA_TIN = "algoviet-chat-tin";
  var SO_TIN_TOI_DA = 20;   // chỉ giữ 20 cặp hỏi đáp gần nhất

  // sessionStorage chỉ chứa được chữ, nên phải đổi qua lại bằng JSON
  function cat(khoa, giaTri) {
    try {
      sessionStorage.setItem(khoa, JSON.stringify(giaTri));
    } catch (loi) {}   // trình duyệt chặn thì thôi, chat vẫn dùng bình thường
  }
  function lay(khoa) {
    try {
      return JSON.parse(sessionStorage.getItem(khoa));
    } catch (loi) {
      return null;
    }
  }

  chat.catKhung = function (dangMo, dangGhim, rong) {
    cat(KHOA_KHUNG, { mo: dangMo, ghim: dangGhim, rong: rong });
  };
  chat.layKhung = function () {
    return lay(KHOA_KHUNG);   // null nếu chưa cất lần nào
  };

  chat.catTin = function (cauHoi, traLoi) {
    var ds = chat.layTin();
    ds.push({ hoi: cauHoi, dap: traLoi });
    if (ds.length > SO_TIN_TOI_DA) ds.shift();
    cat(KHOA_TIN, ds);
  };
  chat.layTin = function () {
    return lay(KHOA_TIN) || [];
  };
  chat.xoaTin = function () {
    cat(KHOA_TIN, []);
  };
})();
