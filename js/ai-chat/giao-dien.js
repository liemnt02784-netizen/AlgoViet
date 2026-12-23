// COMPONENT 5 - GIAO DIỆN
// Tạo các phần tử HTML của khung chat và các hàm vẽ: thêm tin nhắn, màn hình chào, thanh bối cảnh.
// Chỉ VẼ, không xử lý sự kiện (bấm nút, gõ phím... nằm ở khoi-dong.js).
// Cần: mascot.js (chat.svgMascot), dinh-dang.js (chat.dinhDang), boi-canh.js.
(function () {
  window.AlgoViet = window.AlgoViet || {};
  var chat = (AlgoViet.chat = AlgoViet.chat || {});

  // ---------- Icon nét mảnh (vẽ bằng SVG, đổi màu theo màu chữ của nút) ----------
  var DUONG_VE_ICON = {
    moi: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    phongTo: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M14 4v16"/>',
    thuNho: '<path d="M4 14h6v6"/><path d="M20 10h-6V4"/><path d="M14 10l7-7"/><path d="M3 21l7-7"/>',
    dong: '<path d="M18 6 6 18"/><path d="M6 6l12 12"/>',
    gui: '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>',
    chep: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    muiTen: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    ghim: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  };

  chat.icon = function (ten, kichThuoc) {
    var c = kichThuoc || 16;
    return (
      '<svg viewBox="0 0 24 24" width="' + c + '" height="' + c + '" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      DUONG_VE_ICON[ten] +
      "</svg>"
    );
  };

  // ---------- Tạo toàn bộ khung chat (gọi 1 lần) ----------
  chat.taoGiaoDien = function () {
    // Nút tròn ở góc phải dưới
    var nutMo = document.createElement("button");
    nutMo.id = "ai-chat-nut-mo";
    nutMo.type = "button";
    nutMo.setAttribute("aria-label", "Mở trợ lý AI");
    nutMo.innerHTML = chat.svgMascot() + "<span>Hỏi AI</span>";

    // Đám mây chào bên cạnh nút
    var damMay = document.createElement("div");
    damMay.id = "ai-chat-goi-y";
    damMay.innerHTML =
      "<b>Có gì chưa hiểu?</b><br>" +
      (document.getElementById("giai-thich") ? "Hỏi mình về bước đang xem nhé!" : "Hỏi mình về thuật toán nhé!") +
      '<button type="button" id="ai-chat-goi-y-dong" aria-label="Đóng">' + chat.icon("dong", 12) + "</button>";

    var coBoiCanh = document.getElementById("giai-thich") !== null;

    // Khung chat
    var khung = document.createElement("section");
    khung.id = "ai-chat-khung";
    khung.hidden = true;
    khung.setAttribute("aria-label", "Trợ lý AI AlgoViet");
    khung.innerHTML =
      '<div id="ai-chat-keo" title="Kéo để đổi độ rộng"></div>' +
      '<header class="ai-chat-dau">' +
      '  <div class="ai-chat-dau-hinh">' + chat.svgMascot() + "</div>" +
      '  <div class="ai-chat-dau-chu">' +
      "    <b>Trợ lý AlgoViet</b>" +
      '    <span><i class="ai-chat-cham-xanh"></i>Hỏi về thuật toán trên trang</span>' +
      "  </div>" +
      '  <button type="button" class="ai-chat-nut-icon" id="ai-chat-nut-moi" title="Cuộc trò chuyện mới">' + chat.icon("moi") + "</button>" +
      '  <button type="button" class="ai-chat-nut-icon" id="ai-chat-nut-phong-to" title="Ghim sang bên phải">' + chat.icon("phongTo") + "</button>" +
      '  <button type="button" class="ai-chat-nut-icon" id="ai-chat-nut-dong" title="Đóng (Esc)">' + chat.icon("dong") + "</button>" +
      "</header>" +
      '<div id="ai-chat-noi-dung" aria-live="polite"></div>' +
      '<footer class="ai-chat-chan">' +
      '  <div class="ai-chat-che-do" role="group" aria-label="Cách trả lời"' + (coBoiCanh ? "" : " hidden") + ">" +   // trang chủ chưa có gì để hỏi
      '    <button type="button" data-che-do="giai-thich" class="dang-chon" aria-pressed="true">Giải thích cho mình</button>' +
      '    <button type="button" data-che-do="gia-su" aria-pressed="false">Hỏi ngược mình</button>' +
      "  </div>" +
      '  <div id="ai-chat-boi-canh" hidden></div>' +
      '  <div class="ai-chat-o-soan">' +
      '    <textarea id="ai-chat-input" rows="1" placeholder="' +
      (coBoiCanh ? "Hỏi về bước đang xem..." : "Hỏi về một thuật toán trên trang...") +
      '"></textarea>' +
      '    <button type="button" id="ai-chat-nut-gui" aria-label="Gửi" disabled>' + chat.icon("gui", 18) + "</button>" +
      "  </div>" +
      '  <p class="ai-chat-ghi-chu"><kbd>Enter</kbd> gửi · <kbd>Shift</kbd> + <kbd>Enter</kbd> xuống dòng</p>' +
      "</footer>";

    document.body.appendChild(damMay);
    document.body.appendChild(khung);
    document.body.appendChild(nutMo);
  };

  // ---------- Tin nhắn ----------
  // loai = "ai" hoặc "nguoi". Trả về ô chứa nội dung để sau này điền câu trả lời vào.
  chat.themTinNhan = function (loai, noiDung) {
    var khungNoiDung = document.getElementById("ai-chat-noi-dung");

    var dong = document.createElement("div");
    dong.className = "ai-chat-tn ai-chat-tn-" + loai;

    var oNoiDung = document.createElement("div");
    oNoiDung.className = "ai-chat-tn-noi-dung";
    oNoiDung.innerHTML = chat.dinhDang(noiDung);

    if (loai === "ai") {
      var hinh = document.createElement("div");
      hinh.className = "ai-chat-tn-hinh";
      hinh.innerHTML = chat.svgMascot();
      dong.appendChild(hinh);
    }
    dong.appendChild(oNoiDung);

    khungNoiDung.appendChild(dong);
    chat.cuonXuongCuoi();
    return oNoiDung;
  };

  // Các câu bấm nhanh dưới câu trả lời mới nhất (câu cũ thì gỡ đi cho gọn)
  chat.boCauTiep = function () {
    var cu = document.querySelector(".ai-chat-cau-tiep");
    if (cu) cu.remove();
  };

  // cacCau: tự chọn câu; bỏ trống thì dùng bộ câu mặc định của chế độ đó
  chat.hienCauTiep = function (cheDo, cacCau) {
    chat.boCauTiep();
    var cau = ["Giải thích dễ hơn nữa", "Cho ví dụ nhỏ khác", "Vì sao lại như vậy?"];
    if (cheDo === "gia-su") cau = ["Gợi ý cho mình", "Mình chịu, giải thích đi", "Hỏi câu khác"];
    if (cacCau) cau = cacCau;
    var hop = document.createElement("div");
    hop.className = "ai-chat-cau-tiep";
    for (var i = 0; i < cau.length; i++) {
      var nut = document.createElement("button");
      nut.type = "button";
      nut.className = "ai-chat-chip";
      nut.setAttribute("data-cau", cau[i]);
      nut.textContent = cau[i];
      hop.appendChild(nut);
    }
    var oCuoi = chat.dangOCuoi();
    document.getElementById("ai-chat-noi-dung").appendChild(hop);
    if (oCuoi) chat.cuonXuongCuoi();
  };

  // 3 chấm nhảy trong lúc chờ AI trả lời
  chat.batDangGo = function (oNoiDung) {
    oNoiDung.classList.add("ai-chat-dang-go");
    oNoiDung.innerHTML = "<span></span><span></span><span></span>";
  };

  chat.tatDangGo = function (oNoiDung) {
    oNoiDung.classList.remove("ai-chat-dang-go");
  };

  chat.cuonXuongCuoi = function () {
    var khungNoiDung = document.getElementById("ai-chat-noi-dung");
    khungNoiDung.scrollTop = khungNoiDung.scrollHeight;
  };

  // Người dùng đang xem ở cuối (cách đáy dưới 40 điểm) hay đã cuộn lên đọc lại phần trên?
  chat.dangOCuoi = function () {
    var khungNoiDung = document.getElementById("ai-chat-noi-dung");
    return khungNoiDung.scrollHeight - khungNoiDung.scrollTop - khungNoiDung.clientHeight < 40;
  };

  // ---------- Màn hình chào (khi chưa có tin nhắn nào) ----------
  chat.hienManHinhChao = function () {
    var cauGoiY = chat.layCauGoiY();
    var htmlGoiY = "";
    for (var i = 0; i < cauGoiY.length; i++) {
      htmlGoiY +=
        '<button type="button" class="ai-chat-chip" data-cau="' + cauGoiY[i] + '">' +
        '<span class="ai-chat-chip-icon">' + chat.icon("muiTen", 14) + "</span>" +
        cauGoiY[i] +
        "</button>";
    }

    document.getElementById("ai-chat-noi-dung").innerHTML =
      '<div class="ai-chat-chao">' +
      '  <div class="ai-chat-chao-hinh">' + chat.svgMascot() + "</div>" +
      "  <h3>Chào bạn, mình là trợ lý AlgoViet</h3>" +
      "  <p>" +
      (document.getElementById("giai-thich")
        ? "Đang xem tới bước nào mà chưa hiểu, cứ hỏi \"vì sao\" là mình biết bạn hỏi bước đó."
        : "Hỏi mình về cách chạy, code hay độ phức tạp của các thuật toán trên trang.") +
      "</p>" +
      '  <div class="ai-chat-ds-chip">' + htmlGoiY + "</div>" +
      "</div>";
  };

  chat.anManHinhChao = function () {
    var chao = document.querySelector("#ai-chat-noi-dung .ai-chat-chao");
    if (chao) chao.remove();
  };

  // ---------- Thanh bối cảnh "Đang xem: Insertion Sort · Bước 3/35" ----------
  chat.capNhatThanhBoiCanh = function () {
    var thanh = document.getElementById("ai-chat-boi-canh");
    if (!thanh) return;

    var boiCanh = chat.layBoiCanh();
    if (!boiCanh) {
      thanh.hidden = true;
      return;
    }

    var dongTu = "Đang xem";
    var chiTiet = boiCanh.chayThu ? boiCanh.chayThu.buoc : "";
    if (boiCanh.tab === "Luyện tập") {
      dongTu = "Đang làm";
      chiTiet = boiCanh.luyenTap ? "Luyện tập – " + boiCanh.luyenTap.loai : "Luyện tập";
    } else if (boiCanh.tab !== "Chạy thử") {
      dongTu = "Đang đọc";
      chiTiet = "Lý thuyết";
    }

    thanh.hidden = false;
    thanh.innerHTML = chat.icon("ghim", 12) + "<span>" + dongTu + ": <b></b>" + (chiTiet ? " · " : "") + "<em></em></span>";
    // Gán bằng textContent để chữ trên trang không bao giờ bị hiểu là HTML
    thanh.querySelector("b").textContent = boiCanh.thuatToan;
    thanh.querySelector("em").textContent = chiTiet;
  };
})();
