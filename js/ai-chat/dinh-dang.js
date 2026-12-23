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

  // Mỗi dòng chữ thành một khối HTML riêng: tiêu đề, mục "1.", gạch đầu dòng hoặc đoạn văn.
  // Nhờ vậy số thứ tự được thụt lề thẳng hàng và khoảng cách giữa các dòng đều nhau.
  function xepDong(chuoi) {
    var cacDong = chuoi.split("\n");
    var html = "";
    var dangTrongMucSo = false;   // đang ở trong mục "1. ..." thì gạch đầu dòng thụt vào thêm

    for (var i = 0; i < cacDong.length; i++) {
      var dong = cacDong[i].trim();
      if (dong === "") continue;                    // dòng trống: khoảng cách đã do CSS lo

      var tieuDe = dong.match(/^#{1,4} (.+)$/);
      var mucSo = dong.match(/^(\d+)\. (.+)$/);
      var gach = dong.match(/^[-*•] (.+)$/);

      if (/^@@KHOI\d+@@$/.test(dong)) {
        html += dong;                               // khối code: giữ nguyên, trả lại ở bước 3
      } else if (tieuDe) {
        dangTrongMucSo = false;
        html += '<div class="ai-chat-tieu-de-nho">' + tieuDe[1] + "</div>";
      } else if (mucSo) {
        dangTrongMucSo = true;
        html += '<div class="ai-chat-muc-so"><b>' + mucSo[1] + ".</b><span>" + mucSo[2] + "</span></div>";
      } else if (gach) {
        html += '<div class="ai-chat-dong-liet-ke' + (dangTrongMucSo ? " thut-vao" : "") + '">' + gach[1] + "</div>";
      } else if (dangTrongMucSo && /^\s/.test(cacDong[i])) {
        html += '<p class="ai-chat-doan thut-vao">' + dong + "</p>";    // dòng viết tiếp của mục số phía trên
      } else {
        dangTrongMucSo = false;
        html += '<p class="ai-chat-doan">' + dong + "</p>";
      }
    }
    return html;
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
    ketQua = xepDong(ketQua);

    // 3. Trả các khối code về đúng chỗ cũ
    ketQua = ketQua.replace(/@@KHOI(\d+)@@/g, function (toanBo, so) {
      return cacKhoiCode[Number(so)];
    });
    return ketQua;
  };
})();
