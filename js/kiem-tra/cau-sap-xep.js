// CÂU 1. SẮP XẾP: ghi mảng sau từng bước (0.5) và tự viết code (0.5)
(function () {
  window.AlgoViet.cauTuLuan = window.AlgoViet.cauTuLuan || {};
  var D = window.AlgoViet.deTuLuan, TV = window.AlgoViet.tuViet;
  function thoat(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  window.AlgoViet.cauTuLuan.sapXep = function (khung, kho) {
    var oSoan;   // ô soạn code (js/soan-code.js)
    var S;   // { de: {alg, a}, chon: "" (ngẫu nhiên) hoặc id, tra: [], code, kq }

    function deMoi(chon, mang) {
      var de = D.deSapXep(chon || "");
      if (mang) de.a = mang;
      S = { de: de, chon: chon || "", tra: [], code: TV.CAU_HINH[de.alg].khung, kq: null };
      ve(); kho.ghi(S);
    }
    function chamCode() {
      var kq = TV.chayVaCham(S.code, TV.CAU_HINH[S.de.alg]);
      if (kq.loiCuPhap) return { diem: 0, loi: "Code chưa chạy được, lỗi cú pháp: " + (window.AlgoViet.soanCode.timNgoacSai(S.code) || kq.loiCuPhap) };
      if (kq.thieuHam) return { diem: 0, loi: "Không thấy hàm " + TV.CAU_HINH[S.de.alg].ham + "." };
      // bộ đã xếp sẵn thì hàm rỗng cũng "đúng", nên không tính điểm
      var ds = kq.ketQua.filter(function (d) { return d.vao !== d.mongDoi; }), dung = ds.filter(function (d) { return d.dung; }).length;
      return { diem: 0.5 * dung / ds.length, dung: dung, tong: ds.length, sai: ds.filter(function (d) { return !d.dung; })[0] || null };
    }
    function cham() {
      S.kq = { buoc: D.chamBuoc(S.de, S.tra), code: chamCode() };
      ve(); kho.ghi(S);
    }

    function ve() {
      var t = D.SAP_XEP[S.de.alg], buoc = D.buocSapXep(S.de.alg, S.de.a), kq = S.kq, h = "";
      h += '<div class="the"><div class="kt-hang"><label class="kt-nhan">Thuật toán <select class="o-nhap" data-chon><option value="">Ngẫu nhiên</option>' +
        Object.keys(D.SAP_XEP).map(function (k) { return '<option value="' + k + '"' + (k === S.chon ? " selected" : "") + ">" + D.SAP_XEP[k].ten + "</option>"; }).join("") +
        '</select></label><label class="kt-nhan">Dãy số <input class="o-nhap" data-day value="' + S.de.a.join(" ") + '" inputmode="numeric"></label><button class="nut" data-nut="dung-day">Dùng dãy này</button><button class="nut" data-nut="de-khac">Đề khác</button></div><p class="loi" data-loi role="alert"></p></div>';

      h += '<div class="the"><h2>a. Từng bước <small>0.5 điểm</small></h2><p class="kt-de">Dùng <b>' + t.ten + "</b> xếp tăng dần dãy: <b>" + S.de.a.join(", ") + "</b>. " + t.hoi + '</p><div class="kt-buoc">' +
        buoc.map(function (b, i) {
          var d = kq && kq.buoc.dong[i];
          return '<label><span>' + b[0] + '</span><input class="o-nhap ' + (d ? (d.dung ? "kt-dung" : "kt-sai") : "") + '" data-buoc="' + i + '" value="' + thoat(S.tra[i] || "") + '" inputmode="numeric" autocomplete="off" placeholder="' + S.de.a.length + ' số, cách nhau bằng dấu cách"' + (kq ? " readonly" : "") + ">" +
            (d && !d.dung ? '<em class="kt-dap-an">' + d.dapAn.join(" ") + "</em>" : "") + "</label>";
        }).join("") + "</div>" + (kq ? ketQua(kq.buoc.diem, 0.5, "Đúng " + kq.buoc.dung + "/" + kq.buoc.tong + " bước.") : '<div class="hang-nut kt-sat"><button class="nut nut-chinh nut-nho" data-nut="thu-buoc">Kiểm tra</button></div><div data-kq="buoc" aria-live="polite"></div>') + "</div>";

      h += '<div class="the"><h2>b. Code <small>0.5 điểm</small></h2><p class="kt-de">Viết hàm <b>' + t.ten + '</b> bằng C/C++. Khi chấm, web chạy thật code của bạn trên nhiều dãy số.</p><div class="khung-viet-code"><textarea class="kt-code" data-code spellcheck="false" autocomplete="off" aria-label="Ô viết code"' + (kq ? " readonly" : "") + ">" + thoat(S.code) + "</textarea></div>" +
        (kq ? ketQua(kq.code.diem, 0.5, loiCode(kq.code)) : '<div class="hang-nut kt-sat"><button class="nut nut-chinh nut-nho" data-nut="thu-code">Chạy và kiểm tra</button><button class="nut nut-nho" data-nut="khung-code">Viết lại từ đầu</button></div><div data-kq="code" aria-live="polite"></div>') + "</div>";
      h += '<div class="hang-nut">' + (kq ? '<button class="nut nut-chinh" data-nut="lam-lai">Làm lại đề này</button><a class="nut" href="hoc.html?thuat-toan=' + S.de.alg + '">Xem ' + t.ten + " chạy từng bước</a>" : '<button class="nut nut-chinh" data-nut="cham">Chấm câu 1</button>') + "</div>";
      khung.innerHTML = h;
      oSoan = window.AlgoViet.soanCode.gan(khung.querySelector("[data-code]"), function () { if (!S.kq) thuCode(); });
    }
    function loiCode(c) { return c.loi ? thoat(c.loi) : "Đúng " + c.dung + "/" + c.tong + " dãy." + (c.sai ? " Ví dụ sai: [" + thoat(c.sai.vao) + "] ra [" + thoat(c.sai.nhan) + "]. " + thoat(c.sai.loi) : ""); }
    function bao(o, dung, chu) { khung.querySelector('[data-kq="' + o + '"]').classList.remove("kq-cu"); khung.querySelector('[data-kq="' + o + '"]').innerHTML = '<div class="kq ' + (dung ? "dung" : "sai") + '">' + chu + "</div>"; }
    function thuCode() { var c = chamCode(); bao("code", !c.loi && !c.sai, loiCode(c)); }
    // chỉ báo dòng nào sai, không lộ đáp án
    function thuBuoc() {
      var k = D.chamBuoc(S.de, S.tra), sai = k.dong.filter(function (d) { return !d.dung; });
      k.dong.forEach(function (d, i) { var o = khung.querySelector('[data-buoc="' + i + '"]'); o.classList.remove("kt-dung", "kt-sai"); if (S.tra[i]) o.classList.add(d.dung ? "kt-dung" : "kt-sai"); });
      bao("buoc", !sai.length, sai.length ? "Đúng " + k.dung + "/" + k.tong + " bước. Xem lại từ <b>" + sai[0].ten + "</b>." : "<b>Đúng hết rồi.</b>");
    }
    function ketQua(diem, toiDa, chu) { return window.AlgoViet.cauTuLuan.oKetQua(diem, toiDa, chu); }

    khung.addEventListener("input", function (e) {
      var t = e.target;
      if (t.dataset.buoc !== undefined) { S.tra[+t.dataset.buoc] = t.value; t.classList.remove("kt-dung", "kt-sai"); }
      else if (t.dataset.code !== undefined) {
        S.code = t.value;
        var cu = khung.querySelector('[data-kq="code"]');      // kết quả lần chạy trước đã cũ
        if (cu && cu.innerHTML) cu.classList.add("kq-cu");
      }
      else return;
      kho.ghi(S);
    });
    khung.addEventListener("change", function (e) { if (e.target.dataset.chon !== undefined) deMoi(e.target.value); });
    khung.addEventListener("keydown", function (e) {      // Enter: sang dòng kế
      if (e.key !== "Enter" || e.isComposing || e.target.dataset.buoc === undefined) return;
      var ke = khung.querySelector('[data-buoc="' + (+e.target.dataset.buoc + 1) + '"]');
      e.preventDefault(); (ke || khung.querySelector("[data-code]")).focus();
    });
    khung.addEventListener("click", function (e) {
      var b = e.target.closest("[data-nut]"); if (!b) return;
      if (b.dataset.nut === "cham") cham();
      if (b.dataset.nut === "thu-buoc") thuBuoc();
      if (b.dataset.nut === "thu-code") thuCode();
      if (b.dataset.nut === "khung-code") { S.code = TV.CAU_HINH[S.de.alg].khung; khung.querySelector("[data-code]").value = S.code; oSoan.veLai(); khung.querySelector('[data-kq="code"]').innerHTML = ""; kho.ghi(S); }
      if (b.dataset.nut === "de-khac") deMoi(S.chon);
      if (b.dataset.nut === "lam-lai") { S.kq = null; S.tra = []; ve(); kho.ghi(S); }
      if (b.dataset.nut === "dung-day") {
        var ds = D.docSo(khung.querySelector("[data-day]").value), loi = khung.querySelector("[data-loi]");
        if (ds.length < 3 || ds.length > 10) loi.textContent = "Nhập từ 3 đến 10 số.";
        else if (ds.some(function (x) { return x < 0 || x > 9999; })) loi.textContent = "Mỗi số từ 0 đến 9999.";
        else deMoi(S.de.alg, ds);
      }
    });

    return {
      khoiDong: function () { S = kho.doc(); if (S && S.de && D.SAP_XEP[S.de.alg]) ve(); else deMoi(); },
      deMoi: function () { deMoi(S.chon); }, cham: cham,
      diem: function () { return S && S.kq ? S.kq.buoc.diem + S.kq.code.diem : null; }
    };
  };

  // Ô báo điểm, dùng chung cho cả ba câu
  window.AlgoViet.cauTuLuan.oKetQua = function (diem, toiDa, chu) {
    return '<div class="kq ' + (diem >= toiDa - 1e-9 ? "dung" : diem > 0 ? "goi-y" : "sai") + '"><b>' + Math.round(diem * 100) / 100 + "/" + toiDa + " điểm.</b> " + chu + "</div>";
  };
})();
