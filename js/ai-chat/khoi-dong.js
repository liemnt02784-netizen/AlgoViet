// COMPONENT 6 - KHỞI ĐỘNG + XỬ LÝ SỰ KIỆN
// File nạp CUỐI CÙNG: tạo giao diện rồi gắn sự kiện cho các nút, ô nhập, phím tắt.
// Đây là nơi duy nhất nối các component lại với nhau.
(function () {
  var chat = window.AlgoViet.chat;
  var dangGui = false; // chặn gửi trùng (giữ Enter, bấm nút liên tục)

  var cheDo = "giai-thich"; // "giai-thich": AI giảng   |   "gia-su": AI hỏi ngược lại

  function lay(id) {
    return document.getElementById(id);
  }

  // ---------- Gửi 1 câu hỏi ----------
  function guiCauHoi(cauHoi) {
    cauHoi = cauHoi.trim();
    if (!cauHoi || dangGui) return;

    dangGui = true;
    capNhatNutGui();
    chat.anManHinhChao();
    chat.boCauTiep();
    chat.capNhatThanhBoiCanh();

    chat.themTinNhan("nguoi", cauHoi);
    lay("ai-chat-input").value = "";
    tuDanChieuCao();

    var oTraLoi = chat.themTinNhan("ai", "");
    chat.batDangGo(oTraLoi);

    var boiCanh = chat.layBoiCanh();

    // Có thêm chữ: vẽ lại phần đã nhận
    function coChu(daNhan) {
      chat.tatDangGo(oTraLoi);
      oTraLoi.innerHTML = chat.dinhDang(daNhan);
      chat.cuonXuongCuoi();
    }

    chat.guiLenServer(cauHoi, boiCanh, cheDo, coChu, function (loi, traLoi) {
      chat.tatDangGo(oTraLoi);
      if (loi) {
        // Không có AI thì trả lời bằng dữ liệu có sẵn trên trang, và nói rõ là không phải AI
        oTraLoi.classList.add("ai-chat-ngoai-tuyen");
        oTraLoi.innerHTML = chat.dinhDang(chat.traLoiNgoaiTuyen(cauHoi, boiCanh, cheDo, loi));
      } else {
        oTraLoi.innerHTML = chat.dinhDang(traLoi);
        chat.hienCauTiep(cheDo);
      }
      chat.cuonXuongCuoi();
      dangGui = false;
      capNhatNutGui();
      lay("ai-chat-input").focus();
    });
  }

  // Nút gửi chỉ sáng khi có chữ và không đang chờ trả lời
  function capNhatNutGui() {
    lay("ai-chat-nut-gui").disabled = dangGui || !lay("ai-chat-input").value.trim();
  }

  // Ô nhập tự cao lên theo số dòng (tối đa 140px rồi mới hiện thanh cuộn)
  function tuDanChieuCao() {
    var o = lay("ai-chat-input");
    o.style.height = "auto";
    o.style.height = Math.min(o.scrollHeight, 140) + "px";
  }

  // ---------- Mở / đóng / phóng to / cuộc trò chuyện mới ----------
  function moDongKhung() {
    var khung = lay("ai-chat-khung");
    khung.hidden = !khung.hidden;
    lay("ai-chat-nut-mo").classList.toggle("dang-mo", !khung.hidden);
    lay("ai-chat-goi-y").hidden = true;
    if (!khung.hidden) {
      chat.capNhatThanhBoiCanh();
      // Chưa hỏi gì thì vẽ lại màn hình chào để câu gợi ý khớp với tab đang mở
      if (document.querySelector("#ai-chat-noi-dung .ai-chat-chao")) chat.hienManHinhChao();
      lay("ai-chat-input").focus();
    }
  }

  function phongToThuNho() {
    var khung = lay("ai-chat-khung");
    var nut = lay("ai-chat-nut-phong-to");
    var dangPhongTo = khung.classList.toggle("phong-to");
    nut.innerHTML = chat.icon(dangPhongTo ? "thuNho" : "phongTo");
    nut.title = dangPhongTo ? "Thu nhỏ" : "Phóng to";
    chat.cuonXuongCuoi();
  }

  function cuocTroChuyenMoi() {
    if (dangGui) return;
    chat.xoaLichSu();
    chat.hienManHinhChao();
    lay("ai-chat-input").focus();
  }

  // Đổi cách trả lời. Bật "Hỏi ngược mình" thì chỉ dặn trước, người học bấm sẵn sàng AI mới hỏi.
  function doiCheDo(moi) {
    if (dangGui || moi === cheDo) return;
    cheDo = moi;
    var cacNut = document.querySelectorAll(".ai-chat-che-do button");
    for (var i = 0; i < cacNut.length; i++) {
      var dangChon = cacNut[i].getAttribute("data-che-do") === cheDo;
      cacNut[i].classList.toggle("dang-chon", dangChon);
      cacNut[i].setAttribute("aria-pressed", String(dangChon));
    }
    chat.boCauTiep();
    if (cheDo === "gia-su") {
      chat.anManHinhChao();
      chat.themTinNhan("ai", "Bạn cứ xem vài bước trước đã. Khi nào sẵn sàng thì bấm nút dưới, mình sẽ hỏi về đúng bước bạn đang xem.");
      chat.hienCauTiep(cheDo, ["Mình sẵn sàng, hỏi đi"]);
    }
  }

  // Cho các phần khác của trang (vd nút "AI giải thích code") mở khung chat và hỏi luôn 1 câu
  chat.moVaHoi = function (cauHoi) {
    doiCheDo("giai-thich"); // các nút này đều xin giải thích
    if (lay("ai-chat-khung").hidden) moDongKhung();
    guiCauHoi(cauHoi);
  };

  // ---------- Bấm trong vùng tin nhắn: câu gợi ý hoặc nút "Chép" code ----------
  function xuLyBamTrongNoiDung(suKien) {
    var chip = suKien.target.closest(".ai-chat-chip");
    if (chip) {
      guiCauHoi(chip.getAttribute("data-cau"));
      return;
    }

    var nutChep = suKien.target.closest(".ai-chat-nut-chep");
    if (nutChep) {
      var code = nutChep.closest(".ai-chat-code").querySelector("pre").textContent;
      navigator.clipboard.writeText(code).then(function () {
        var chu = nutChep.querySelector("span");
        chu.textContent = "Đã chép";
        setTimeout(function () {
          chu.textContent = "Chép";
        }, 1500);
      });
    }
  }

  // ---------- Gắn tất cả sự kiện ----------
  function khoiDong() {
    chat.taoGiaoDien();
    chat.hienManHinhChao();
    chat.batDauTheoDoiChuot();

    var o = lay("ai-chat-input");
    var damMay = lay("ai-chat-goi-y");

    lay("ai-chat-nut-mo").addEventListener("click", moDongKhung);
    lay("ai-chat-nut-dong").addEventListener("click", moDongKhung);
    lay("ai-chat-nut-phong-to").addEventListener("click", phongToThuNho);
    lay("ai-chat-nut-moi").addEventListener("click", cuocTroChuyenMoi);
    lay("ai-chat-noi-dung").addEventListener("click", xuLyBamTrongNoiDung);
    document.querySelector(".ai-chat-che-do").addEventListener("click", function (e) {
      var nut = e.target.closest("button");
      if (nut) doiCheDo(nut.getAttribute("data-che-do"));
    });
    lay("ai-chat-nut-gui").addEventListener("click", function () {
      guiCauHoi(o.value);
    });

    o.addEventListener("input", function () {
      tuDanChieuCao();
      capNhatNutGui();
    });
    o.addEventListener("keydown", function (e) {
      // Đang gõ dấu tiếng Việt qua bộ gõ (IME) thì Enter là để chốt chữ, không phải để gửi
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        guiCauHoi(o.value);
      }
    });

    // Các nút "AI ..." ở chỗ khác trên trang dùng chung hình mascot làm icon
    var cacIcon = document.querySelectorAll(".icon-ai");
    for (var k = 0; k < cacIcon.length; k++) cacIcon[k].innerHTML = chat.svgMascot();

    // Nút "AI giải thích code" cạnh khung Code C++ ở tab Chạy thử
    if (lay("nut-ai-code")) {
      lay("nut-ai-code").addEventListener("click", function () {
        chat.moVaHoi("Giải thích giúp mình đoạn code C++ này, nhất là dòng đang tô sáng.");
      });
    }

    // Esc để đóng khung (chỉ khi đang mở)
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !lay("ai-chat-khung").hidden) moDongKhung();
    });

    // Đám mây chào: bấm vào thì mở chat, tự ẩn sau 9 giây
    damMay.addEventListener("click", function (e) {
      damMay.hidden = true;
      if (!e.target.closest("#ai-chat-goi-y-dong")) moDongKhung();
    });
    setTimeout(function () {
      damMay.hidden = true;
    }, 9000);

    // Khi chuyển bước (#so-buoc đổi chữ) hoặc đổi tab / loại bài luyện tập (thuộc tính hidden đổi),
    // cập nhật lại thanh "Đang xem"
    var theoDoi = new MutationObserver(chat.capNhatThanhBoiCanh);
    if (lay("so-buoc")) theoDoi.observe(lay("so-buoc"), { childList: true, characterData: true, subtree: true });
    var cacKhuVuc = ["tab-chay", "tab-luyen-tap", "tab-ly-thuyet", "bt-dien", "bt-sap-xep"];
    for (var i = 0; i < cacKhuVuc.length; i++) {
      if (lay(cacKhuVuc[i])) theoDoi.observe(lay(cacKhuVuc[i]), { attributes: true, attributeFilter: ["hidden"] });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", khoiDong);
  } else {
    khoiDong();
  }
})();
