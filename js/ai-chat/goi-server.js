// COMPONENT 4 - GỌI SERVER
// Gửi câu hỏi lên server riêng (server/server.js) và giữ lịch sử hội thoại.
// Trình duyệt KHÔNG gọi thẳng OpenRouter, vì như vậy API key sẽ lộ ra cho ai mở F12 cũng thấy.
(function () {
  window.AlgoViet = window.AlgoViet || {};
  var chat = (AlgoViet.chat = AlgoViet.chat || {});

  var DIA_CHI_SERVER = "http://localhost:8787/api/chat";
  var lichSu = []; // [{ role: "user" | "assistant", content: "..." }, ...]

  // Đọc dần câu trả lời. Mỗi lần có thêm chữ thì gọi coChu(toàn bộ chữ đã nhận).
  function docDan(phanHoi, coChu, xong) {
    var boDoc = phanHoi.body.getReader();
    var giaiMa = new TextDecoder();
    var daNhan = "";

    function docTiep() {
      return boDoc.read().then(function (mau) {
        if (mau.done) {
          xong(daNhan);
          return;
        }
        daNhan += giaiMa.decode(mau.value, { stream: true });
        coChu(daNhan);
        return docTiep();
      });
    }
    return docTiep();
  }

  // khiXong(loi, traLoi): chỉ 1 trong 2 có giá trị - có lỗi thì traLoi = null và ngược lại
  chat.guiLenServer = function (cauHoi, boiCanh, cheDo, coChu, khiXong) {
    // Trang đang mở trên mạng (vd GitHub Pages) thì không có server AI, khỏi gọi
    var may = location.hostname;
    if (may !== "localhost" && may !== "127.0.0.1") {
      khiXong("Bản trên mạng không có AI, AI chỉ chạy trên máy có bật server.", null);
      return;
    }

    var daXong = false; // chỉ báo xong đúng 1 lần
    function ket(loi, traLoi) {
      if (daXong) return;
      daXong = true;
      khiXong(loi, traLoi);
    }

    fetch(DIA_CHI_SERVER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: cauHoi, history: lichSu.slice(-10), boiCanh: boiCanh, cheDo: cheDo }),
    })
      .then(function (phanHoi) {
        if (!phanHoi.ok) {
          return phanHoi.json().then(function (duLieu) {
            ket(duLieu.error, null);
          });
        }
        return docDan(phanHoi, coChu, function (traLoi) {
          lichSu.push({ role: "user", content: cauHoi });
          lichSu.push({ role: "assistant", content: traLoi });
          ket(null, traLoi);
        });
      })
      .catch(function () {
        ket("Chưa bật server AI (chạy `npm start` trong thư mục `server/`).", null);
      });
  };

  chat.xoaLichSu = function () {
    lichSu = [];
  };
})();
