// CÂU 2. CÂY AVL: tự vẽ cây. Kéo node từ khay vào khung, kéo node này thả lên node kia để nối.
//   a. dựng cây rồi ghi số lần xoay   b. xóa x, vẽ lại cây   c. xóa y, vẽ lại cây
(function () {
  window.AlgoViet.cauTuLuan = window.AlgoViet.cauTuLuan || {};
  var D = window.AlgoViet.deTuLuan, DH = window.AlgoViet.DoHoa, R = 22;

  // ==================================================================
  // KHUNG VẼ. v = { nut: { "40": {x, y} }, canh: [[40, 20]] }, x và y từ 0 tới 1 theo khung
  //   o.khoa: các số được dùng   o.khoaLai: chỉ xem   o.khiDoi(): gọi sau mỗi thay đổi
  // ==================================================================
  function khungVe(goc, v, o) {
    goc.classList.add("kt-ve");
    goc.innerHTML = '<div class="kt-bang' + (o.khoaLai ? " kt-khoa" : "") + '"><svg role="group" aria-label="Khung vẽ cây"></svg></div><div class="kt-khay"><p>Kéo node vào khung</p><div class="kt-chip-ds"></div></div>';
    var svg = goc.querySelector("svg"), khay = goc.querySelector(".kt-khay"), chon = null, keo = null;

    function co() { var r = svg.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width || 700, h: r.height || 420 }; }
    function kep(p, c) { return { x: Math.max(R + 4, Math.min(c.w - R - 4, p.x)) / c.w, y: Math.max(R + 4, Math.min(c.h - R - 4, p.y)) / c.h }; }
    function trong(e, c) { return e.clientX > c.x && e.clientX < c.x + c.w && e.clientY > c.y && e.clientY < c.y + c.h; }
    function nodeTai(x, y, c, tru) {                       // node gần con trỏ nhất
      var gan = null, d = R + 12;
      Object.keys(v.nut).forEach(function (k) { var n = v.nut[k], t = Math.hypot(n.x * c.w - x, n.y * c.h - y); if (+k !== tru && t < d) { d = t; gan = +k; } });
      return gan;
    }
    function noi(a, b) {
      var i = v.canh.findIndex(function (c) { return (c[0] === a && c[1] === b) || (c[0] === b && c[1] === a); });
      if (i >= 0) return; o.truocDoi(); v.canh.push([a, b]); doi();
    }
    function bo(k) { o.truocDoi(); delete v.nut[k]; v.canh = v.canh.filter(function (c) { return c[0] !== k && c[1] !== k; }); chon = null; doi(); }
    function dat(k, p) { o.truocDoi(); v.nut[k] = p; doi(); }
    function doi() { ve(); o.khiDoi(); }

    function ve(tam) {                                     // tam = { k, x, y, den }: đang kéo từ node k tới (x, y), den là node sắp được nối
      var c = co(), h = "";
      v.canh.forEach(function (n, i) {
        var a = v.nut[n[0]], b = v.nut[n[1]], t = 'x1="' + a.x * c.w + '" y1="' + a.y * c.h + '" x2="' + b.x * c.w + '" y2="' + b.y * c.h + '"';
        h += '<g class="kt-noi"><line class="kt-day-noi" ' + t + '/><line class="kt-day-bam" data-canh="' + i + '" ' + t + "><title>Bấm để bỏ đường này</title></line></g>";
      });
      if (tam && tam.x !== undefined) h += '<line class="kt-day-keo" x1="' + v.nut[tam.k].x * c.w + '" y1="' + v.nut[tam.k].y * c.h + '" x2="' + tam.x + '" y2="' + tam.y + '"/>';
      Object.keys(v.nut).forEach(function (k) {
        var n = v.nut[k];
        h += '<g class="kt-node' + (+k === chon || (tam && tam.k === +k) ? " chon" : "") + (tam && tam.den === +k ? " dich" : "") + '" data-node="' + k + '" tabindex="0" role="button" aria-label="Node ' + k + '" transform="translate(' + n.x * c.w + "," + n.y * c.h + ')"><circle r="' + R + '"/><text>' + k + "</text></g>";
      });
      svg.innerHTML = h;
      if (tam) return;
      khay.hidden = !!o.khoaLai; goc.style.gridTemplateColumns = o.khoaLai ? "minmax(0, 1fr)" : "";
      var con = o.khoa.filter(function (k) { return !v.nut[k]; });
      khay.querySelector("p").textContent = con.length ? "Kéo node vào khung" : "Hết node. Kéo node qua đây để cất lại.";
      khay.querySelector(".kt-chip-ds").innerHTML = con.map(function (k) { return '<button type="button" class="kt-chip" data-chip="' + k + '">' + k + "</button>"; }).join("");
    }

    // ---------- kéo từ khay ----------
    khay.addEventListener("pointerdown", function (e) {
      var b = e.target.closest("[data-chip]"); if (!b || e.button) return;
      e.preventDefault();
      var k = +b.dataset.chip, bong = null, x0 = e.clientX, y0 = e.clientY;
      function di(ev) {
        if (!bong) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return; bong = document.createElement("div"); bong.className = "kt-bong"; bong.textContent = k; document.body.appendChild(bong); }
        bong.style.left = ev.clientX + "px"; bong.style.top = ev.clientY + "px";
        var c = co(); ve({ den: trong(ev, c) ? nodeTai(ev.clientX - c.x, ev.clientY - c.y, c) : null });
      }
      function tha(ev) {
        window.removeEventListener("pointermove", di); window.removeEventListener("pointerup", tha); window.removeEventListener("pointercancel", tha);
        var c = co();
        if (bong) bong.remove();
        if (ev.type === "pointercancel") { ve(); return; }
        if (!bong) { datTuDong(k); return; }
        if (!trong(ev, c)) { ve(); return; }
        var x = ev.clientX - c.x, y = ev.clientY - c.y, den = nodeTai(x, y, c);
        if (den === null) dat(k, kep({ x: x, y: y }, c)); else datDuoi(k, den, x < v.nut[den].x * c.w ? -1 : 1, c);
      }
      window.addEventListener("pointermove", di); window.addEventListener("pointerup", tha); window.addEventListener("pointercancel", tha);
    });
    khay.addEventListener("click", function (e) { var b = e.target.closest("[data-chip]"); if (b && e.detail === 0) datTuDong(+b.dataset.chip); });   // bấm bằng bàn phím
    // thả node từ khay lên node cha: nối luôn, đặt ở dưới, bên trái hay phải tùy chỗ thả
    function datDuoi(k, cha, ben, c) {
      var p = v.nut[cha], lech = Math.max(R * 1.4, c.w * 0.22 * Math.pow(0.55, Math.round(p.y * c.h / 75))), x = p.x * c.w + ben * lech, y = p.y * c.h + 75, i;
      for (i = 0; i < 6 && nodeTai(x, y, c) !== null; i++) x += ben * 20;
      o.truocDoi(); v.nut[k] = kep({ x: x, y: y }, c); v.canh.push([cha, k]); doi();
    }
    // chỉ bấm, không kéo: đặt vào chỗ còn trống đầu tiên
    function datTuDong(k) {
      var c = co(), x, y;
      for (y = 40; y < c.h - 30; y += 62) for (x = 40; x < c.w - 30; x += 62) if (nodeTai(x, y, { w: c.w, h: c.h }) === null) { dat(k, kep({ x: x, y: y }, c)); return; }
      dat(k, { x: .5, y: .5 });
    }

    // ---------- kéo trên khung: thả lên node khác = nối (nét đứt chạy theo tay), thả chỗ trống = dời, thả vào khay = cất node về khay ----------
    function trongKhay(e) { var r = khay.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }
    function boBong() { if (keo && keo.bong) { keo.bong.remove(); keo.bong = null; } khay.classList.remove("kt-nhan-node"); }
    svg.addEventListener("pointerdown", function (e) {
      if (o.khoaLai || e.button || keo) return;
      var n = e.target.closest("[data-node]"), l = e.target.closest("[data-canh]");
      if (l && !n) { o.truocDoi(); v.canh.splice(+l.dataset.canh, 1); chon = null; doi(); return; }
      if (!n) { if (chon !== null) { chon = null; ve(); } return; }
      e.preventDefault();
      keo = { k: +n.dataset.node, id: e.pointerId, x: e.clientX, y: e.clientY, di: false };
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener("pointermove", function (e) {
      if (!keo || e.pointerId !== keo.id) return;
      if (!keo.di && Math.hypot(e.clientX - keo.x, e.clientY - keo.y) < 6) return;
      keo.di = true;
      var c = co(), x = e.clientX - c.x, y = e.clientY - c.y;
      if (trong(e, c)) { boBong(); ve({ k: keo.k, x: x, y: y, den: nodeTai(x, y, c, keo.k) }); return; }
      // ra khỏi khung: hết nét đứt, node chạy theo tay để cất vào khay
      if (!keo.bong) { keo.bong = document.createElement("div"); keo.bong.className = "kt-bong"; keo.bong.textContent = keo.k; document.body.appendChild(keo.bong); }
      keo.bong.style.left = e.clientX + "px"; keo.bong.style.top = e.clientY + "px";
      khay.classList.toggle("kt-nhan-node", trongKhay(e));
      ve({ k: keo.k });
    });
    svg.addEventListener("pointerup", function (e) {
      if (!keo || e.pointerId !== keo.id) return;
      var q = keo, c = co(), x = e.clientX - c.x, y = e.clientY - c.y; boBong(); keo = null;
      if (!q.di) { bamNode(q.k); return; }
      chon = null;
      var den = nodeTai(x, y, c, q.k);
      if (!trong(e, c)) { if (trongKhay(e)) bo(q.k); else ve(); } else if (den !== null) { noi(q.k, den); ve(); } else dat(q.k, kep({ x: x, y: y }, c));
    });
    svg.addEventListener("pointercancel", function () { boBong(); keo = null; ve(); });
    // cách không cần kéo: bấm node này rồi bấm node kia
    function bamNode(k) { if (chon === null) chon = k; else if (chon === k) chon = null; else { var a = chon; chon = null; noi(a, k); } ve(); }
    svg.addEventListener("keydown", function (e) {
      var n = e.target.closest("[data-node]"); if (!n || o.khoaLai) return;
      var k = +n.dataset.node;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bamNode(k); } else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); bo(k); return; } else return;
      var m = svg.querySelector('[data-node="' + k + '"]'); if (m) m.focus();
    });
    return { ve: function () { ve(); } };
  }

  // Cây đáp án -> hình vẽ được trong khung
  function xepCay(cay) {
    var v = { nut: {}, canh: [] }; if (!cay) return v;
    var bc = DH.bocCucCay(cay, 640, 420), vt = bc.vt;
    Object.keys(vt).forEach(function (k) { v.nut[k] = { x: vt[k].x / 640, y: vt[k].y / 420 }; });
    v.canh = bc.canh.map(function (c) { return [c[0], c[1]]; });
    return v;
  }
  function saoVe(v) { return JSON.parse(JSON.stringify(v)); }

  window.AlgoViet.cauTuLuan.avl = function (khung, kho) {
    var S, khungDangMo = [];   // S = { de, ve: { a, b, c }, xoay, kq }
    var lui = { a: [], b: [], c: [] };
    function oKQ(a, b, c) { return window.AlgoViet.cauTuLuan.oKetQua(a, b, c); }

    function deMoi(de) {
      de = de || D.deAVL();
      S = { de: de, ve: { a: { nut: {}, canh: [] }, b: { nut: {}, canh: [] }, c: { nut: {}, canh: [] } }, xoay: null, kq: null };
      lui = { a: [], b: [], c: [] }; ve(); kho.ghi(S);
    }
    function khoa(y) { return S.de.ds.filter(function (k) { return y === "a" || (k !== S.de.x && (y === "b" || k !== S.de.y)); }); }
    function chamHet() {
      var a = D.chamDung(S.de.ds, S.ve.a, S.xoay), cayA = a.dapAn[a.dapAn.length - 1].cay, b = D.chamXoa(cayA, S.de.x, S.ve.b), c = D.chamXoa(b.dapAn.cay, S.de.y, S.ve.c);
      return { a: a, b: b, c: c };
    }
    function cham() { var k = chamHet(); S.kq = { diem: k.a.diem + k.b.diem + k.c.diem }; ve(); kho.ghi(S); }

    function loiXoay(a) {
      if (a.dungXoay) return "Số lần xoay đúng.";
      if (S.xoay === null) return "Chưa ghi số lần xoay.";
      return "Số lần xoay chưa đúng." + (S.xoay === a.demCap && a.demCap !== a.tong ? " LR và RL tính là 2 lần xoay." : "");
    }
    function kiemTra(y) {
      var k = chamHet()[y], o = khung.querySelector('[data-kq="' + y + '"]'), dung, chu;
      if (y !== "a") { dung = k.dung; chu = dung ? "<b>Đúng rồi.</b>" : k.loi; }
      else if (k.dangDo) { dung = true; chu = k.loi; }
      else { dung = k.dungCay && k.dungXoay; chu = dung ? "<b>Đúng rồi.</b> Cây và số lần xoay đều đúng." : (k.dungCay ? "Cây vẽ đúng. " + loiXoay(k) : k.loi); }
      o.innerHTML = '<div class="kq ' + (dung ? "dung" : k.dungCay ? "goi-y" : "sai") + '">' + chu + "</div>";
    }

    function moTaLan(ds) { return ds.length ? ds.map(function (l) { return "<b>" + l.loai + "</b> xoay " + (l.huong === "phai" ? "phải" : "trái") + " tại " + l.k; }).join(", ") : "không phải xoay"; }

    function ve() {
      var de = S.de, kq = S.kq ? chamHet() : null, h = '<div class="the"><div class="kt-hang"><label class="kt-nhan">Dãy chèn <input class="o-nhap kt-dai" data-day value="' + de.ds.join(" ") + '" inputmode="numeric"></label><label class="kt-nhan">Xóa x <input class="o-nhap kt-ngan" data-x value="' + de.x + '" inputmode="numeric"></label><label class="kt-nhan">Xóa y <input class="o-nhap kt-ngan" data-y value="' + de.y + '" inputmode="numeric"></label><button class="nut" data-nut="dung-de">Dùng đề này</button><button class="nut" data-nut="de-khac">Đề khác</button></div><p class="loi" data-loi role="alert"></p>' +
        '<p class="kt-de">Kéo node sang node khác để nối, ra chỗ trống để dời, vào khay để cất. Bấm vào đường để bỏ. Node cha nằm cao hơn node con.</p></div>';
      [["a", "Chèn lần lượt <b>" + de.ds.join(", ") + "</b>, vẽ cây AVL", "1 điểm", 1], ["b", "Xóa node <b>" + de.x + "</b> khỏi cây câu a, vẽ lại cây", "0.25 điểm", 0.25], ["c", "Từ cây câu b, xóa node <b>" + de.y + "</b>, vẽ lại cây", "0.25 điểm", 0.25]].forEach(function (m) {
        var y = m[0];
        h += '<div class="the"><h2>' + y + ". " + m[1] + " <small>" + m[2] + "</small></h2>" + '<div data-khung="' + y + '"></div>';
        if (y === "a") h += '<div class="hang-nut kt-sat"><label class="kt-xoay">Số lần xoay <input class="o-nhap kt-ngan" data-xoay value="' + (S.xoay === null ? "" : S.xoay) + '" inputmode="numeric" autocomplete="off"' + (kq ? " readonly" : "") + '></label><span class="ghi-chu-nho">LR và RL tính là 2 lần xoay</span></div>';
        if (!kq) h += '<div class="hang-nut kt-sat"><button class="nut nut-chinh" data-thu="' + y + '">Kiểm tra</button>' + (y === "a" ? "" : '<button class="nut" data-chep="' + y + '">Chép cây câu ' + (y === "b" ? "a" : "b") + " xuống</button>") + '<button class="nut" data-xep="' + y + '">Xếp thẳng cây</button><button class="nut" data-lui="' + y + '">Hoàn tác</button><button class="nut" data-xoa="' + y + '">Xóa hết</button></div><div data-kq="' + y + '" aria-live="polite"></div>';
        else h += ketQua(y, kq[y], m[3]);
        h += "</div>";
      });
      h += '<div class="hang-nut">' + (kq ? '<button class="nut nut-chinh" data-nut="lam-lai">Làm lại đề này</button><a class="nut" href="hoc.html?thuat-toan=avl">Xem cây AVL chạy từng bước</a>' : '<button class="nut nut-chinh" data-nut="cham">Chấm câu 2 và xem đáp án</button>') + "</div>";
      khung.innerHTML = h; khungDangMo = [];
      khung.querySelectorAll("[data-khung]").forEach(function (g) {
        var y = g.dataset.khung;
        khungDangMo.push(khungVe(g, S.ve[y], { khoa: khoa(y), khoaLai: !!kq,
          truocDoi: function () { lui[y].push(saoVe(S.ve[y])); if (lui[y].length > 50) lui[y].shift(); },
          khiDoi: function () { var o = khung.querySelector('[data-kq="' + y + '"]'); if (o) o.innerHTML = ""; kho.ghi(S); } }));
      });
      if (kq) khung.querySelectorAll("[data-dap-an]").forEach(function (g) {
        var y = g.dataset.dapAn, cay = y === "a" ? kq.a.dapAn[kq.a.dapAn.length - 1].cay : kq[y].dapAn.cay;
        khungDangMo.push(khungVe(g, xepCay(cay), { khoa: [], khoaLai: true }));
      });
      veKhung();
    }
    function ketQua(y, k, toiDa) {
      var h, da = k.dapAn, cayDung = y === "a" ? k.dungCay : k.dung;
      if (y === "a") h = oKQ(k.diem, toiDa, (k.dungCay ? "Cây vẽ đúng. " : k.dangDo ? "Mới vẽ một phần, đúng tới chỗ đang vẽ. " : k.loi + " ") + loiXoay(k) + " Đáp án: <b>" + k.tong + "</b> lần xoay.");
      else h = oKQ(k.diem, toiDa, (k.dung ? "" : k.loi + " ") + (da.the !== undefined ? "Node " + da.x + " có hai con, thế bằng số nhỏ nhất của cây con phải là <b>" + da.the + "</b>. " : "Node " + da.x + " có nhiều nhất một con nên bỏ thẳng. ") + "Sau đó " + moTaLan(da.lan) + ".");
      if (y !== "a") h += '<div class="hang-nut kt-sat"><a class="nut nut-nho" href="hoc.html?thuat-toan=avl&amp;cach=xoa&amp;day=' + S.de.ds.join("+") + "&amp;xoa=" + (y === "b" ? S.de.x : S.de.x + "+" + S.de.y) + '">Xem cách xóa từng bước</a></div>';
      if (!cayDung) h += '<h3 class="kt-ten-da">Đáp án</h3><div data-dap-an="' + y + '"></div>';
      if (y === "a") h += '<details class="kt-xem" open><summary>Từng lần chèn</summary><table class="bang-test"><tr><th>Chèn</th><th>Xử lý</th></tr>' + da.map(function (x) { return "<tr><td>" + x.x + "</td><td>" + moTaLan(x.lan) + "</td></tr>"; }).join("") + "</table></details>";
      return h;
    }
    function veKhung() { khungDangMo.forEach(function (k) { k.ve(); }); }
    window.addEventListener("resize", function () { if (!khung.hidden) veKhung(); });
    // thay hình của một câu (chép, hoàn tác…) mà vẫn giữ đối tượng đang gắn với khung vẽ
    function thayHinh(y, moi) { S.ve[y].nut = moi.nut; S.ve[y].canh = moi.canh; khung.querySelector('[data-kq="' + y + '"]').innerHTML = ""; veKhung(); kho.ghi(S); }
    function nho(y) { lui[y].push(saoVe(S.ve[y])); }

    khung.addEventListener("input", function (e) {
      if (e.target.dataset.xoay === undefined) return;
      var s = D.docSo(e.target.value); S.xoay = s.length ? s[0] : null; khung.querySelector('[data-kq="a"]').innerHTML = ""; kho.ghi(S);
    });
    khung.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.dataset.xoay !== undefined && !S.kq) kiemTra("a"); });
    khung.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var d = b.dataset;
      if (d.thu) kiemTra(d.thu);
      if (d.lui && lui[d.lui].length) thayHinh(d.lui, lui[d.lui].pop());
      if (d.xoa) { nho(d.xoa); thayHinh(d.xoa, { nut: {}, canh: [] }); }
      if (d.xep) {
        var c = D.docCay(S.ve[d.xep]);
        if (c.loi) khung.querySelector('[data-kq="' + d.xep + '"]').innerHTML = '<div class="kq sai">' + c.loi + "</div>"; else { nho(d.xep); thayHinh(d.xep, xepCay(c.cay)); }
      }
      if (d.chep) {                                       // bỏ sẵn node không còn dùng ở câu dưới
        var v = saoVe(S.ve[d.chep === "b" ? "a" : "b"]);
        nho(d.chep);
        var dung = khoa(d.chep); Object.keys(v.nut).forEach(function (k) { if (dung.indexOf(+k) < 0) delete v.nut[k]; });
        v.canh = v.canh.filter(function (x) { return v.nut[x[0]] && v.nut[x[1]]; }); thayHinh(d.chep, v);
      }
      if (d.nut === "cham") cham();
      if (d.nut === "de-khac") deMoi();
      if (d.nut === "lam-lai") deMoi(S.de);
      if (d.nut === "dung-de") {
        var ds = D.docSo(khung.querySelector("[data-day]").value), x = D.docSo(khung.querySelector("[data-x]").value)[0], y = D.docSo(khung.querySelector("[data-y]").value)[0], loi = "";
        if (ds.length < 3 || ds.length > 12) loi = "Dãy chèn cần từ 3 đến 12 số.";
        else if (ds.some(function (k, i) { return k < 0 || k > 999 || ds.indexOf(k) !== i; })) loi = "Các số phải khác nhau, từ 0 đến 999.";
        else if (ds.indexOf(x) < 0 || ds.indexOf(y) < 0 || x === y) loi = "x và y phải là hai số khác nhau có trong dãy chèn.";
        if (loi) khung.querySelector("[data-loi]").textContent = loi; else deMoi({ ds: ds, x: x, y: y });
      }
    });

    return {
      khoiDong: function () { S = kho.doc(); if (S && S.de && S.ve) ve(); else deMoi(); },
      hien: veKhung, deMoi: function () { deMoi(); }, cham: cham,
      diem: function () { return S && S.kq ? S.kq.diem : null; }
    };
  };
})();
