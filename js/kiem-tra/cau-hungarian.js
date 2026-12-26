// CÂU 3. HUNGARIAN 4 người 4 việc: điền từng bảng, bấm vào đầu dòng / đầu cột để gạch
(function () {
  window.AlgoViet.cauTuLuan = window.AlgoViet.cauTuLuan || {};
  var D = window.AlgoViet.deTuLuan;
  function trong(n) { var m = []; for (var i = 0; i < n; i++) { m.push([]); for (var j = 0; j < n; j++) m[i].push(null); } return m; }

  window.AlgoViet.cauTuLuan.hungarian = function (khung, kho) {
    var S, N = 4, thu = {};   // thu[i]: đang xem kết quả kiểm tra của bước i   // S = { m, lam: { dong, cot, vong: [{hang, cot, bang}], chon, tong }, kq }

    function lamMoi(m) {
      var so = D.giaiHung(m).vong.length, vong = [];
      for (var i = 0; i < so; i++) vong.push({ hang: [false, false, false, false], cot: [false, false, false, false], min: null, bang: trong(N) });
      return { minDong: [null, null, null, null], minCot: [null, null, null, null], dong: trong(N), cot: trong(N), vong: vong, chon: [null, null, null, null], tong: null };
    }
    function deMoi(m) { m = m || D.deHung().m; S = { m: m, lam: lamMoi(m), kq: null }; thu = {}; ve(); kho.ghi(S); }
    function cham() { S.kq = D.chamHung(S.m, S.lam); ve(); kho.ghi(S); }
    // bảng người học đang có ngay trước bước t của phần "min chưa phủ"
    function truocVong(t) { return t ? S.lam.vong[t - 1].bang : S.lam.cot; }
    function layBang(ma) { return ma === "dong" ? S.lam.dong : ma === "cot" ? S.lam.cot : S.lam.vong[+ma].bang; }
    function bangTruoc(ma) { return ma === "dong" ? S.m : ma === "cot" ? S.lam.dong : truocVong(+ma); }

    function oMin(loai, i, ten) { var v = S.lam[loai][i]; return '<td class="kt-min"><input data-min="' + loai + ":" + i + '" value="' + (v === null ? "" : v) + '" inputmode="numeric" autocomplete="off" aria-label="' + ten + '"' + (S.kq ? " readonly" : "") + "></td>"; }
    function bang(m, o) {       // o = { ma: ô nhập, phu: { hang, cot }, vong: thứ tự để bấm gạch, dung: bảng đáp án }
      var s = '<div class="kt-cuon"><table class="dh-bang"><tr><th></th>';
      function dau(ten, loai, i) {
        var g = o.phu && o.phu[loai][i];
        return o.vong === undefined ? ten : '<button type="button" class="kt-gach' + (g ? " co" : "") + '" data-gach="' + o.vong + ":" + loai + ":" + i + '" aria-pressed="' + !!g + '"' + (S.kq ? " disabled" : "") + ">" + ten + "</button>";
      }
      for (var j = 0; j < N; j++) s += "<th>" + dau("Việc " + (j + 1), "cot", j) + "</th>";
      if (o.minDong) s += '<th class="kt-ten-min">Min dòng</th>';
      s += "</tr>";
      for (var i = 0; i < N; i++) {
        s += "<tr><th>" + dau("P" + (i + 1), "hang", i) + "</th>";
        for (var k = 0; k < N; k++) {
          var v = m[i][k], lan = o.phu ? (o.phu.hang[i] ? 1 : 0) + (o.phu.cot[k] ? 1 : 0) : 0, lop = "o-hung" + (lan ? " gach" + lan : "") + (v === 0 && !lan ? " khong" : "") + (o.chon && o.chon[i] === k ? " kt-chon" : "");
          if (o.ma !== undefined && !o.xem) s += '<td class="' + lop + ' kt-o"><input data-o="' + o.ma + ":" + i + ":" + k + '" value="' + (v === null ? "" : v) + '" inputmode="numeric" autocomplete="off" aria-label="Dòng ' + (i + 1) + " cột " + (k + 1) + '"' + (S.kq ? " readonly" : "") + "></td>";
          else s += '<td class="' + lop + '">' + (v === null ? "" : v) + "</td>";
        }
        if (o.minDong) s += oMin("minDong", i, "Min dòng " + (i + 1));
        s += "</tr>";
      }
      if (o.minCot) { s += '<tr><th class="kt-ten-min">Min cột</th>'; for (var c = 0; c < N; c++) s += oMin("minCot", c, "Min cột " + (c + 1)); s += "</tr>"; }
      return s + "</table></div>";
    }
    function ketQua(i) {
      if (S.kq) return hopKQ(i);
      return '<div data-kq="' + i + '">' + (thu[i] ? hopThu(i) : "") + "</div>";
    }
    function hopThu(i) { var p = D.chamHung(S.m, S.lam).phan[i]; return '<div class="kq ' + (p.dung ? "dung" : "sai") + '">' + (p.dung ? "<b>Đúng rồi.</b>" : p.loi) + "</div>"; }
    function nutThu(ds) { return S.kq ? "" : '<button class="nut nut-chinh nut-nho" data-thu="' + ds + '">Kiểm tra</button>'; }
    function hopKQ(i) { var p = S.kq && S.kq.phan[i]; return p ? window.AlgoViet.cauTuLuan.oKetQua(p.diem, Math.round(p.toiDa * 100) / 100, p.dung ? "Đúng." : p.loi) : ""; }
    function dapAn(i, m, phu, chu) { return S.kq && !S.kq.phan[i].dung ? "<details class=\"kt-xem\"><summary>Xem đáp án</summary>" + (chu ? "<p>" + chu + "</p>" : "") + bang(m, { phu: phu }) + "</details>" : ""; }
    function nutChep(ma) { return S.kq ? "" : '<button class="nut nut-nho" data-chep="' + ma + '">Chép bảng bên trái sang</button>'; }

    function ve() {
      var L = S.lam, da = S.kq ? D.giaiHung(S.m) : null, so = L.vong.length, moi = Math.round(100 / (2 + so)) / 100, h = "";
      h += '<div class="the"><p class="kt-de">Giao 4 việc cho 4 người, mỗi người một việc, sao cho tổng chi phí nhỏ nhất.</p>' + bang(S.m, {}) +
        '<details class="kt-xem"><summary>Tự nhập bảng</summary><textarea class="o-nhap" data-nhap rows="4" spellcheck="false" aria-label="Bảng chi phí, mỗi dòng 4 số">' + S.m.map(function (r) { return r.join(" "); }).join("\n") + '</textarea><button class="nut nut-nho" data-nut="dung-bang">Dùng bảng này</button><p class="loi" data-loi role="alert"></p></details><div class="hang-nut kt-sat"><button class="nut" data-nut="de-khac">Đề khác</button></div></div>';
      function khoi(so, ten, diem, trai, phai, i, xem) {
        h += '<div class="the"><h2>' + so + ". " + ten + " <small>" + diem + ' điểm</small></h2><div class="kt-hai"><div>' + trai + "</div><div>" + phai + '</div></div><div class="hang-nut kt-sat">' + nutThu(i) + nutChep(i < 2 ? ["dong", "cot"][i] : String(i - 2)) + "</div>" + ketQua(i) + (xem || "") + "</div>";
      }
      khoi(1, "Min dòng", moi, '<p class="kt-de">Ghi số nhỏ nhất của mỗi dòng vào cột bên phải.</p>' + bang(S.m, { minDong: true }), '<p class="kt-de">Bảng sau khi trừ min dòng.</p>' + bang(L.dong, { ma: "dong" }), 0, da && dapAn(0, da.dong));
      khoi(2, "Min cột", moi, '<p class="kt-de">Ghi số nhỏ nhất của mỗi cột vào hàng dưới cùng.</p>' + bang(L.dong, { minCot: true }), '<p class="kt-de">Bảng sau khi trừ min cột.</p>' + bang(L.cot, { ma: "cot" }), 1, da && dapAn(1, da.cot));
      L.vong.forEach(function (v, t) {
        khoi(t + 3, "Min chưa phủ" + (so > 1 ? ", lần " + (t + 1) : ""), moi,
          '<p class="kt-de">Bấm tên dòng hoặc tên cột để gạch, phủ hết số 0 bằng ít đường nhất.</p>' + bang(truocVong(t), { phu: v, vong: t }) + '<label class="kt-min-phu">Min chưa phủ <input class="o-nhap kt-ngan" data-min="vong:' + t + '" value="' + (v.min === null ? "" : v.min) + '" inputmode="numeric" autocomplete="off"' + (S.kq ? " readonly" : "") + "></label>",
          '<p class="kt-de">Chưa phủ thì trừ min, phủ hai lần thì cộng min.</p>' + bang(v.bang, { ma: String(t) }), t + 2,
          da && dapAn(t + 2, da.vong[t].sau, null, "Một cách phủ đúng: " + tenPhu(da.vong[t].phu) + ". Min chưa phủ = " + da.vong[t].min + "."));
      });
      h += '<div class="the"><h2>' + (so + 3) + '. Kết luận <small>0.5 điểm</small></h2><div class="kt-hang">' + L.chon.map(function (c, i) {
        return '<label class="kt-nhan">P' + (i + 1) + ' làm <select class="o-nhap" data-chon="' + i + '"' + (S.kq ? " disabled" : "") + '><option value="">…</option>' + [0, 1, 2, 3].map(function (j) { return '<option value="' + j + '"' + (c === j ? " selected" : "") + ">Việc " + (j + 1) + "</option>"; }).join("") + "</select></label>";
      }).join("") + '<label class="kt-nhan">Tổng chi phí <input class="o-nhap kt-ngan" data-tong value="' + (L.tong === null ? "" : L.tong) + '" inputmode="numeric" autocomplete="off"' + (S.kq ? " readonly" : "") + "></label></div>" + (S.kq ? "" : '<div class="hang-nut kt-sat">' + nutThu((so + 2) + "," + (so + 3)) + "</div>") + ketQua(so + 2) + ketQua(so + 3) +
        (da && S.kq.phan.slice(-2).some(function (p) { return !p.dung; }) ? '<details class="kt-xem"><summary>Xem đáp án</summary><p>' + da.tot.chon.map(function (j, i) { return "P" + (i + 1) + " làm việc " + (j + 1) + " (" + S.m[i][j] + ")"; }).join(", ") + ". Tổng = <b>" + da.tot.tong + "</b>.</p>" + bang(S.m, { chon: da.tot.chon }) + "</details>" : "") + "</div>";
      h += '<div class="hang-nut">' + (S.kq ? '<button class="nut nut-chinh" data-nut="lam-lai">Làm lại đề này</button><a class="nut" href="hoc.html?thuat-toan=hungarian">Xem Hungarian chạy từng bước</a>' : '<button class="nut nut-chinh" data-nut="cham">Chấm câu 3</button>') + "</div>";
      khung.innerHTML = h;
    }
    function tenPhu(p) {
      var ds = []; p.hang.forEach(function (x, i) { if (x) ds.push("dòng P" + (i + 1)); }); p.cot.forEach(function (x, j) { if (x) ds.push("cột việc " + (j + 1)); }); return ds.join(", ");
    }
    // vẽ lại mà giữ con trỏ đang gõ
    function veGiuCho() {
      var o = document.activeElement, loai = o && o.dataset && ["o", "gach", "min", "tong", "chon", "thu", "chep"].filter(function (t) { return o.dataset[t] !== undefined; })[0], ma = loai && o.dataset[loai];
      ve(); if (loai) { var m = khung.querySelector("[data-" + loai + '="' + ma + '"]'); if (m) m.focus({ preventScroll: true }); }
    }

    khung.addEventListener("input", function (e) {
      var t = e.target.dataset;
      if (t.o !== undefined) { var p = t.o.split(":"), so = D.docSo(e.target.value); layBang(p[0])[+p[1]][+p[2]] = so.length ? so[0] : null; }
      else if (t.min !== undefined) { var q = t.min.split(":"), m = D.docSo(e.target.value), gt = m.length ? m[0] : null; if (q[0] === "vong") S.lam.vong[+q[1]].min = gt; else S.lam[q[0]][+q[1]] = gt; }
      else if (t.tong !== undefined) { var s = D.docSo(e.target.value); S.lam.tong = s.length ? s[0] : null; }
      else return;
      xoaThu(); kho.ghi(S);
    });
    // sửa bài thì bỏ kết quả kiểm tra cũ
    function xoaThu() { thu = {}; khung.querySelectorAll("[data-kq]").forEach(function (o) { o.innerHTML = ""; }); }
    khung.addEventListener("focusin", function (e) { if (e.target.dataset.o !== undefined || e.target.dataset.min !== undefined) e.target.select(); });
    khung.addEventListener("change", function (e) {
      var t = e.target.dataset;
      if (t.chon !== undefined) { S.lam.chon[+t.chon] = e.target.value === "" ? null : +e.target.value; xoaThu(); kho.ghi(S); }
      if (t.o !== undefined) setTimeout(veGiuCho);        // bảng bên cạnh hiện lại số vừa sửa
    });
    khung.addEventListener("keydown", function (e) {        // mũi tên và Enter: đi giữa các ô
      if (e.target.dataset.o === undefined) return;
      var p = e.target.dataset.o.split(":"), i = +p[1], j = +p[2];
      if (e.key === "ArrowDown") i++; else if (e.key === "ArrowUp") i--; else if (e.key === "Enter") { j++; if (j === N) { j = 0; i++; } } else return;
      var o = khung.querySelector('[data-o="' + p[0] + ":" + i + ":" + j + '"]');
      e.preventDefault(); if (o) o.focus();
    });
    khung.addEventListener("click", function (e) {
      var g = e.target.closest("[data-gach]"), c = e.target.closest("[data-chep]"), b = e.target.closest("[data-nut]");
      var th = e.target.closest("[data-thu]");
      if (th) th.dataset.thu.split(",").forEach(function (i) { thu[i] = true; khung.querySelector('[data-kq="' + i + '"]').innerHTML = hopThu(+i); });
      if (g) { thu = {}; var p = g.dataset.gach.split(":"), v = S.lam.vong[+p[0]]; v[p[1]][+p[2]] = !v[p[1]][+p[2]]; veGiuCho(); kho.ghi(S); }
      if (c) { thu = {}; var dich = layBang(c.dataset.chep); bangTruoc(c.dataset.chep).forEach(function (r, i) { dich[i] = r.slice(); }); ve(); kho.ghi(S); }
      if (!b) return;
      if (b.dataset.nut === "cham") cham();
      if (b.dataset.nut === "de-khac") deMoi();
      if (b.dataset.nut === "lam-lai") deMoi(S.m);
      if (b.dataset.nut === "dung-bang") {
        var ds = D.docSo(khung.querySelector("[data-nhap]").value);
        if (ds.length !== 16 || ds.some(function (x) { return x < 0 || x > 9999; })) khung.querySelector("[data-loi]").textContent = "Cần đúng 16 số từ 0 đến 9999, mỗi dòng 4 số.";
        else deMoi([ds.slice(0, 4), ds.slice(4, 8), ds.slice(8, 12), ds.slice(12)]);
      }
    });

    return {
      khoiDong: function () { S = kho.doc(); if (S && S.m && S.lam) ve(); else deMoi(); },
      deMoi: function () { deMoi(); }, cham: cham,
      diem: function () { return S && S.kq ? S.kq.diem : null; }
    };
  };
})();
