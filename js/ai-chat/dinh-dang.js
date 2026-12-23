// COMPONENT 2 - ĐỊNH DẠNG TIN NHẮN
// Đổi chữ AI trả về (dạng markdown đơn giản) sang HTML an toàn để hiện trong khung chat.
// Không phụ thuộc component nào khác (chỉ dùng chat.icon nếu có, lúc chạy).
(function () {
  window.AlgoViet = window.AlgoViet || {};
  var chat = (AlgoViet.chat = AlgoViet.chat || {});

  // Bước BẮT BUỘC làm đầu tiên: đổi các ký tự HTML nguy hiểm thành chữ thường.
  // Nhờ vậy dù AI trả về "<script>..." thì trình duyệt cũng chỉ hiện ra chữ, không chạy (chống XSS).
  function thoatHtml(chuoi) {
    return String(chuoi)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Khối code: có thanh trên ghi tên ngôn ngữ + nút "Chép" (nút được xử lý trong khoi-dong.js)
  function taoKhoiCode(ngonNgu, code) {
    var iconChep = chat.icon ? chat.icon("chep", 13) : "";
    return (
      '<div class="ai-chat-code">' +
      '<div class="ai-chat-code-dau"><span>' + (ngonNgu || "code") + "</span>" +
      '<button type="button" class="ai-chat-nut-chep">' + iconChep + "<span>Chép</span></button></div>" +
      "<pre><code>" + code + "</code></pre>" +
      "</div>"
    );
  }

  // Hỗ trợ: ```khối code```, `code ngắn`, **chữ đậm**, ### tiêu đề, dòng bắt đầu bằng "- ", xuống dòng.
  chat.dinhDang = function (chuoi) {
    var ketQua = thoatHtml(chuoi);

    // 1. Cắt các khối code ra cất riêng (để bước xuống dòng phía dưới không làm hỏng code),
    //    tạm thay bằng ký hiệu @@KHOI0@@, @@KHOI1@@...
    var cacKhoiCode = [];
    ketQua = ketQua.replace(/```(\w*)\n?([\s\S]*?)```/g, function (toanBo, ngonNgu, code) {
      cacKhoiCode.push(taoKhoiCode(ngonNgu, code.replace(/\s+$/, "")));
      return "@@KHOI" + (cacKhoiCode.length - 1) + "@@";
    });

    // 2. Định dạng phần chữ còn lại
    ketQua = ketQua.replace(/`([^`\n]+)`/g, "<code>$1</code>");
    ketQua = ketQua.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    ketQua = ketQua.replace(/^#{1,4} (.+)$/gm, '<strong class="ai-chat-tieu-de-nho">$1</strong>');
    ketQua = ketQua.replace(/^[-*] (.+)$/gm, '<span class="ai-chat-dong-liet-ke">$1</span>');
    ketQua = ketQua.replace(/\n/g, "<br>");

    // 3. Trả các khối code về đúng chỗ cũ
    ketQua = ketQua.replace(/@@KHOI(\d+)@@/g, function (toanBo, so) {
      return cacKhoiCode[Number(so)];
    });
    return ketQua;
  };
})();
