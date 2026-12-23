// COMPONENT 4B - TRẢ LỜI NGOẠI TUYẾN
// Khi không gọi được AI (mất mạng, chưa bật server, hết tiền...), lấy dữ liệu CÓ SẴN trên trang ra trả lời.
// Đây KHÔNG phải AI: chỉ dò vài từ khóa rồi chép lại lời giải thích của bước đang xem. Tin nhắn luôn ghi rõ điều đó.
(function () {
  window.AlgoViet = window.AlgoViet || {};
  var chat = (AlgoViet.chat = AlgoViet.chat || {});

  function coTu(cau, cacTu) {
    for (var i = 0; i < cacTu.length; i++) if (cau.indexOf(cacTu[i]) !== -1) return true;
    return false;
  }

  // Tìm bài có tên xuất hiện trong câu hỏi: "Dijkstra (đường ngắn nhất)" -> so phần trước dấu ngoặc
  function timBai(cau) {
    var kq = [];
    for (var g = 0; g < AlgoViet.danhSach.length; g++) {
      var muc = AlgoViet.danhSach[g].muc;
      for (var m = 0; m < muc.length; m++) {
        var ten = muc[m].ten.split("(")[0].trim().toLowerCase();
        if (cau.indexOf(ten) !== -1 || cau.indexOf(muc[m].id.replace(/-/g, " ")) !== -1) kq.push(muc[m]);
      }
    }
    return kq;
  }

  function taBai(cacBai) {
    var s = "";
    for (var i = 0; i < cacBai.length; i++) {
      s += "- **" + cacBai[i].ten + "** – " + cacBai[i].doPhucTap + ". " + cacBai[i].moTa + "\n";
    }
    return s;
  }

  function noiDung(cau, bc, cheDo) {
    if (cheDo === "gia-su") return "Phần hỏi ngược cần có AI. Trong lúc chờ, bạn bật **Đoán bước tiếp theo** ở tab Chạy thử: web cũng hỏi bạn từng bước.";

    if (!bc) {
      var bai = timBai(cau);
      if (bai.length) return taBai(bai) + "\nMở bài đó ở trang chủ để xem chạy từng bước.";
      return "Bạn gõ tên một thuật toán có trên trang, ví dụ Dijkstra hay Quick Sort, mình sẽ tóm tắt bài đó.";
    }
    if (bc.luyenTap) return "Kết quả kiểm tra gần nhất: " + (bc.luyenTap.ketQua || "chưa kiểm tra lần nào") + "\n\nBấm nút kiểm tra để web chấm lại, phần này không cần AI.";

    if (coTu(cau, ["độ phức tạp", "do phuc tap", "o(n"])) {
      return "Độ phức tạp của **" + bc.thuatToan + "**: " + document.getElementById("do-phuc-tap").textContent.trim() + ". Xem kỹ hơn ở tab Ý tưởng & lý thuyết.";
    }

    var ct = bc.chayThu;
    if (!ct) return "Bạn xem tab Ý tưởng & lý thuyết của bài này nhé.";
    if (ct.cauHoiDoan && !ct.daTraLoiCauDoan) return "Bạn đang ở câu đoán: **" + ct.cauHoiDoan + "** Chọn đáp án trước, web sẽ giải thích ngay.";

    var TP = AlgoViet.TrinhPhat;
    if (coTu(cau, ["tiếp theo", "tiep theo"]) && !TP.cheDoDoan && TP.buoc[TP.vt + 1]) {
      return "**Bước tiếp theo:** " + TP.buoc[TP.vt + 1].giaiThich.replace(/<[^>]+>/g, "");
    }
    var s = "**" + ct.buoc + ":** " + String(ct.giaiThich).replace(/<[^>]+>/g, "");
    if (ct.dongCode) s += "\n- Code đang chạy: `" + ct.dongCode + "`";
    if (ct.bien) s += "\n- Biến: " + ct.bien;
    return s;
  }

  chat.traLoiNgoaiTuyen = function (cauHoi, boiCanh, cheDo, lyDo) {
    return "**Không có AI lúc này.** " + lyDo + "\nĐây là nội dung có sẵn trên trang:\n\n" + noiDung(cauHoi.toLowerCase(), boiCanh, cheDo);
  };
})();
