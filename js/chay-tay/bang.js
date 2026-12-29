// =====================================================================
// BẢNG TỰ ĐIỀN của trang stepbystep/, dùng chung cho mọi bài: chấm từng ô, vẽ bảng, vẽ hình, nối nút.
// Đáp án lấy từ AlgoViet.tuLam.giai (sap-xep.js và do-thi.js).
// =====================================================================
(function () {
  var AV = window.AlgoViet, DT = AV.doThi, DH = AV.DoHoa;
  function b(s) { return "<b>" + s + "</b>"; }
  function ten(ds) { return ds.length ? ds.join(" ") : "rỗng"; }

  // ---------------------------------------------------------------
  // 1. Chấm một ô: "dung", "sai", hoặc "trong" (chưa điền)
  // ---------------------------------------------------------------
  function gon(s) { return String(s).trim().toLowerCase(); }
  function tachDinh(chu, ds) {                             // "1 3 5", "1,3,5", "1 → 3 → 5", và "135" khi mọi tên đỉnh chỉ có một chữ
    var r = gon(chu).split(/[^\p{L}\p{N}_]+/u).filter(Boolean);
    return ds.every(function (v) { return v.length === 1; }) ? r.join("").split("") : r;
  }
  function cungCanh(chu, c, ds) {                          // "AB", "A-B", hoặc "A-B:4" khi kéo cạnh từ khay
    var w = /:(\d+)$/.exec(chu);
    if (w) { if (c[2] !== undefined && +w[1] !== c[2]) return false; chu = chu.slice(0, w.index); }
    var p = tachDinh(chu, ds), x = gon(c[0]), y = gon(c[1]), lien = gon(chu).replace(/[^\p{L}\p{N}_]/gu, "");
    return p.length === 2 ? p[0] === x && p[1] === y || p[0] === y && p[1] === x : lien === x + y || lien === y + x;
  }
  function chamO(loai, dap, chu, ds, them) {
    var trong = !gon(chu === undefined ? "" : chu); chu = chu === undefined ? "" : chu;
    if (loai === "kc") {
      if (dap.so === undefined) return trong || chu.trim() === "∞" && dap.chot === null || dap.chot !== null && +chu === dap.chot ? "dung" : "sai";
      return trong ? "trong" : +chu === dap.so || +chu === dap.them ? "dung" : "sai";
    }
    if (loai === "min" && dap === null) return trong || +chu === 0 ? "dung" : "sai";
    if (loai === "con") return trong ? (dap.so === dap.cu ? "dung" : "trong") : /^\d+$/.test(chu.trim()) && +chu === dap.so ? "dung" : "sai";
    if (loai === "bfs") {                                  // thứ tự vào hàng đợi, có ghi đỉnh đích hay không đều được
      var p0 = tachDinh(chu, ds).join(" "), d0 = dap.map(gon);
      return trong ? "trong" : p0 === d0.join(" ") || p0 === dap.khac.map(gon).join(" ") || dap.length > dap.khac.length && p0 === d0.slice(0, -1).join(" ") ? "dung" : "sai";
    }
    if (loai === "tap") {
      if (!dap.length) return trong || /^r[ỗo]ng$/.test(gon(chu)) ? "dung" : "sai";
      return trong ? "trong" : tachDinh(chu, ds).sort().join(" ") === dap.map(gon).sort().join(" ") ? "dung" : "sai";
    }
    if (loai === "day") {
      if (!dap.length) return trong || /^r[ỗo]ng$/.test(gon(chu)) ? "dung" : "sai";
      return trong ? "trong" : tachDinh(chu, ds).join(" ") === dap.map(gon).join(" ") ? "dung" : "sai";
    }
    if (trong) return "trong";
    if (loai === "canh") return cungCanh(chu, dap, ds) ? "dung" : "sai";
    if (loai === "so" || loai === "min") return /^\d+$/.test(chu.trim()) && +chu === dap ? "dung" : "sai";
    if (loai === "duong") {                                // có nhiều đường cùng dài nhất thì đường nào cũng được
      var p = tachDinh(chu, ds), dai = 0;
      if (p[0] !== gon(dap[0]) || p[p.length - 1] !== gon(dap[dap.length - 1])) return "sai";
      for (var i = 1; i < p.length; i++) {
        var tu = ds.filter(function (v) { return gon(v) === p[i - 1]; })[0], k = tu === undefined ? [] : DT.ke(them.g, tu).filter(function (q) { return gon(q[0]) === p[i]; });
        if (!k.length) return "sai";
        dai += Math.min.apply(null, k.map(function (q) { return q[1]; }));
      }
      return dai === them.dai ? "dung" : "sai";
    }
    return gon(chu) === gon(dap) ? "dung" : "sai";
  }
  function chuDapAn(loai, d) {
    if (loai === "kc") return d.so === undefined ? "để trống" : String(d.so);
    if (loai === "day" || loai === "bfs" || loai === "tap") return ten(d);
    if (loai === "min" && d === null) return "để trống";
    if (loai === "con") return String(d.so);
    return loai === "canh" ? d.slice(0, 2).join("") : loai === "duong" ? d.join(" ") : String(d);
  }
  // tra[i][j] là chữ người học điền; các ô kết luận nằm ở dòng cuối cùng
  function cham(bai, ds, tra) {
    var o = bai.dong.map(function (d, i) { return d.o.map(function (dap, j) { return chamO(bai.cot[j][1], dap, (tra[i] || [])[j], ds); }); });
    var cuoi = bai.cuoi.map(function (c, j) { return chamO(c.loai, c.o, (tra[bai.dong.length] || [])[j], ds, c); });
    var het = o.concat([cuoi]), sai = -1;
    het.forEach(function (d, i) { if (sai < 0 && d.some(function (x) { return x !== "dung"; })) sai = i; });
    return { o: het, sai: sai, buocDung: o.filter(function (d) { return d.every(function (x) { return x === "dung"; }); }).length };
  }
  AV.tuLam.cham = cham;

  // ---------------------------------------------------------------
  // 2. Bảng điền. Bài đang làm được nhớ trong trình duyệt theo từng đề.
  // ---------------------------------------------------------------
  var KHOA = "algoviet-tu-lam-do-thi", NHO = 60, bai, du, ds, tra, khoa, lo, dongDang = -1, oDang = "", hien = 0, xongDen = 0, moXem = -1, henHinh = 0;   // xongDen: số bước đầu đã chấm đúng; moXem: bước đã xong đang mở ra xem lại; lo: đang xem đáp án; dongDang, oDang: dòng và ô vừa đặt con trỏ; hien: số bước đã mở, làm đúng một bước thì mở bước kế
  function $(id) { return document.getElementById(id); }
  function thoat(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function kho() { try { return JSON.parse(localStorage.getItem(KHOA)) || {}; } catch (e) { return {}; } }
  function luu() { if (!khoa) return; var k = kho(); delete k[khoa]; k[khoa] = tra; Object.keys(k).slice(0, -NHO).forEach(function (c) { delete k[c]; }); try { localStorage.setItem(KHOA, JSON.stringify(k)); } catch (e) { /* trình duyệt chặn lưu thì thôi */ } }

  function oNhap(loai, i, j, nhan) {
    var v = (tra[i] || [])[j] || "", ma = i + ":" + j;
    if (loai === "lay") return '<span class="dt-lay" data-o="' + ma + '" role="group" aria-label="' + nhan + '">' + ["Lấy", "Bỏ"].map(function (c) { return '<button type="button" data-lay="' + c + '" aria-pressed="' + (v === c) + '"' + (lo ? " disabled" : "") + ">" + c + "</button>"; }).join("") + "</span>";
    if (loai === "canh") return '<button type="button" class="dt-tha' + (v ? " co" : "") + '" data-o="' + ma + '" aria-label="' + nhan + '"' + (lo ? " disabled" : "") + ">" + chuCanh(v) + "</button>";
    return '<input class="o-nhap" data-loai="' + loai + '" data-o="' + ma + '" value="' + thoat(v) + '" aria-label="' + nhan + '" autocomplete="off" autocapitalize="off" spellcheck="false"' + (/^(so|kc|min|con)$/.test(loai) ? ' inputmode="numeric"' : "") + (lo ? " readonly" : "") + ">";
  }
  // Một lần của bài luồng: dãy BFS, đường, số nhỏ nhất, trừ cạnh, tổng
  function veLan(i) {
    function dong(so, j, loi) { return "<label><span><b>" + so + ".</b> " + loi + "</span>" + oNhap(bai.cot[j][1], i, j, "Lần " + (i + 1) + ", " + bai.cot[j][0]) + "</label>"; }
    var h = '<section class="dt-lan" data-buoc="' + i + '"><h3><button type="button" data-xem="' + i + '" disabled><span>Lần ' + (i + 1) + '</span><em></em></button></h3><div class="mo-gon"><div>' + dong(1, 0, "Dãy BFS <small>thứ tự vào hàng đợi</small>") + dong(2, 1, "Đường đi <small>hết đường thì để trống</small>") + dong(3, 2, "Số nhỏ nhất trên đường") +
      '<div class="dt-tru-dau"><b>4.</b> Trừ cạnh, cộng chiều ngược <small>chỉ ghi ô thay đổi</small></div><div class="dt-tru">';
    for (var j = 4; j < bai.cot.length; j += 2) h += "<div>" + [j, j + 1].map(function (k) { return "<label><span>" + bai.cot[k][0] + "</span>" + oNhap("con", i, k, "Lần " + (i + 1) + ", cạnh " + bai.cot[k][0]) + "</label>"; }).join("") + "</div>";
    return h + "</div>" + dong(5, 3, "Tổng luồng tới lúc này") + "</div></div></section>";
  }
  // số mờ trong ô cạnh: số của lần trước, để biết đang trừ từ bao nhiêu
  function soMo() {
    document.querySelectorAll("#dt-lan [data-loai=con]").forEach(function (m) {
      var p = m.dataset.o.split(":"), v = "";
      for (var i = p[0] - 1; i >= 0 && !v; i--) v = ((tra[i] || [])[p[1]] || "").trim();
      m.placeholder = v || bai.dau[p[1]];
    });
  }

  // ---------- Bước đã đúng thì thu gọn. Bấm vào để mở ra, hình chạy lại đúng thay đổi của bước đó ----------
  function theBuoc(i) { return document.querySelector('#khu-do-thi [data-buoc="' + i + '"]'); }
  function capGon() {
    document.querySelectorAll("#khu-do-thi [data-buoc]").forEach(function (t) {
      var i = +t.dataset.buoc, xong = i < xongDen, gon = xong && i !== moXem, n = t.querySelector("[data-xem]"), d = bai.dong[i];
      if (t.hidden && i < hien) t.classList.add("vao");
      t.hidden = i >= hien; t.classList.toggle("xong", xong); t.classList.toggle("gon", gon); t.classList.toggle("xem", i === moXem);
      n.disabled = !xong; if (xong) n.setAttribute("aria-expanded", !gon); else n.removeAttribute("aria-expanded");
      n.title = xong ? (gon ? "Xem lại bước này" : "Thu gọn") : "";
      t.querySelectorAll("input, .dt-tha, [data-lay]").forEach(function (m) { m.tabIndex = gon ? -1 : 0; });
      if (bai.chia) t.querySelector("em").textContent = !xong ? "" : d.o[1].length ? d.o[1].join(" → ") + ", trừ " + d.o[2] : "hết đường, luồng " + d.o[3];
    });
  }
  function anKetLuan() { $("dt-cuoi").hidden = !bai.cuoi.length || !lo && xongDen < bai.dong.length; }   // phần kết luận chỉ hiện khi xong mọi bước
  function oHien() { return [].slice.call(document.querySelectorAll("#khu-do-thi input[data-o]")).filter(function (m) { return !m.closest("[hidden], .gon"); }); }
  function hinhNay() {                                     // hình của chỗ đang làm
    clearTimeout(henHinh); var n = bai.dong.length, het = n > 0 && xongDen === n && !lo && cham(bai, ds, tra).sai < 0;
    veHinh(xongDen, het, bai.chia && xongDen < n && dungDuong);
  }
  var dungDuong = false;                                   // lần đang làm (bài luồng) đã ghi đúng đường đi
  function boGiai() { document.querySelectorAll("#dt-bang .dt-giai").forEach(function (t) { t.classList.remove("hien"); setTimeout(function () { t.remove(); }, 280); }); }
  function dongXem() { if (moXem < 0) return; moXem = -1; boGiai(); capGon(); hinhNay(); }
  function xem(i) {
    if (i === moXem) { dongXem(); veKho(); return; }
    boGiai(); moXem = i; dongDang = -1; capGon(); veKho();
    if (!bai.chia) {
      var t = document.createElement("tr"); t.className = "dt-giai";
      t.innerHTML = '<td colspan="' + (bai.cot.length + 1) + '"><div class="mo-gon"><div><p>' + bai.dong[i].giai + "</p></div></div></td>";
      theBuoc(i).after(t); t.offsetHeight; t.classList.add("hien");
    }
    clearTimeout(henHinh); veHinh(i, false, bai.chia && bai.dong[i].o[1].length > 0);   // hình trước bước này, rồi đổi sang sau bước này
    henHinh = setTimeout(function () { veHinh(i + 1, bai.chia && i === bai.dong.length - 1); }, bai.chia ? 1100 : 550);
  }

  // ---------- Khay cạnh của Prim và Kruskal: kéo (hoặc bấm) cạnh để đưa vào bảng ----------
  function chuCanh(v) {
    if (!v) return "<i>kéo cạnh</i>";
    var p = v.split(":"); return thoat(p[0].replace("-", "")) + (p[1] ? " <small>" + thoat(p[1]) + "</small>" : "");
  }
  function veKhay() {
    $("dt-khay").hidden = !bai.khay || lo; if (!bai.khay) return;
    var dem = {}; bai.dong.forEach(function (_, i) { var v = (tra[i] || [])[0]; if (v && i < hien) dem[v] = (dem[v] || 0) + 1; });
    $("dt-khay").innerHTML = bai.khay.map(function (c) {
      var v = c[0] + "-" + c[1] + ":" + c[2], het = dem[v] > 0; if (het) dem[v]--;
      return '<button type="button" data-canh="' + thoat(v) + '"' + (het ? " disabled" : "") + ">" + chuCanh(v) + "</button>";
    }).join("");
  }
  function datCanh(i, v) { var m = o(i, 0); ghi(i + ":0", v); m.innerHTML = chuCanh(v); m.classList.toggle("co", !!v); veKhay(); }
  function themCanh(v) {                                   // bấm một cạnh: vào ô trống đầu tiên
    for (var lan = 0; lan < 2; lan++) {
      for (var i = 0; i < hien; i++) if (!(tra[i] || [])[0]) { datCanh(i, v); return; }
      if (lan || hien >= bai.dong.length) return;
      kiemTra();                                           // hết ô trống: chấm bước vừa làm, đúng thì có ô mới
    }
  }
  var keo = null, vuaKeo = false;
  $("khu-do-thi").addEventListener("pointerdown", function (e) {
    var m = e.target.closest("[data-canh], .dt-tha.co"); vuaKeo = false;
    if (bai.kho && !lo && !e.button && e.target.closest("#dt-san")) { var v = dinhTai(e); if (v !== null) keo = { dinh: v, x: e.clientX, y: e.clientY, bong: null }; return; }
    if (!m || lo || e.button || m.disabled) return;
    keo = { v: m.dataset.canh || tra[+m.dataset.o.split(":")[0]][0], tu: m.dataset.o ? +m.dataset.o.split(":")[0] : -1, x: e.clientX, y: e.clientY, bong: null };
  });
  function oDuoi(e) { var m = document.elementFromPoint(e.clientX, e.clientY), d = m && m.closest("#dt-bang tbody tr:not(.dt-dau)"); return d ? d.querySelector(".dt-tha") : null; }
  function trenKho(e) { var m = document.elementFromPoint(e.clientX, e.clientY); return !!(m && m.closest("#dt-kho")); }
  function boKeo() { $("dt-kho").classList.remove("den"); if (keo && keo.bong) keo.bong.remove(); document.querySelectorAll(".dt-tha.den").forEach(function (m) { m.classList.remove("den"); }); keo = null; }
  window.addEventListener("pointermove", function (e) {
    if (!keo) return;
    if (!keo.bong) {
      if (Math.hypot(e.clientX - keo.x, e.clientY - keo.y) < 6) return;
      keo.bong = document.createElement("div"); keo.bong.className = "dt-bong"; if (keo.dinh) keo.bong.classList.add("tron"); keo.bong.innerHTML = keo.dinh ? thoat(keo.dinh) : chuCanh(keo.v); document.body.appendChild(keo.bong);
    }
    keo.bong.style.left = e.clientX + "px"; keo.bong.style.top = e.clientY + "px";
    if (keo.dinh) { $("dt-kho").classList.toggle("den", trenKho(e)); return; }
    var den = oDuoi(e); document.querySelectorAll(".dt-tha").forEach(function (m) { m.classList.toggle("den", m === den); });
  });
  window.addEventListener("pointerup", function (e) {
    if (!keo) return;
    var k = keo, den = k.bong && !k.dinh && oDuoi(e), kho = k.dinh && trenKho(e); boKeo();
    if (!k.bong) return;
    vuaKeo = true; setTimeout(function () { vuaKeo = false; }, 0);
    if (k.dinh) { if (kho) boVao(k.dinh); return; }
    if (den) { var i = +den.dataset.o.split(":")[0], cu = (tra[i] || [])[0] || ""; if (i === k.tu) return; datCanh(i, k.v); if (k.tu >= 0) datCanh(k.tu, cu); }   // kéo từ dòng khác sang thì đổi chỗ
    else if (k.tu >= 0) datCanh(k.tu, "");                 // kéo ra ngoài bảng là bỏ
  });
  window.addEventListener("pointercancel", boKeo);

  // ---------- Stack / queue của DFS và BFS. Bấm trên hình chỉ là cách ghi nhanh vào bảng, việc chấm vẫn theo bảng ----------
  function tachTen(chu) { return tachDinh(chu, ds).map(function (p) { return ds.filter(function (v) { return gon(v) === p; })[0] || p; }); }
  function dongCuoi() { for (var i = hien - 1; i >= 0 && !daDien(i); i--); return i; }
  function trongKho(i) { return i < 0 ? [bai.dau[2]] : lo ? bai.dong[i].o[2].slice() : tachTen((tra[i] || [])[2] || ""); }   // phần tử đầu là chỗ lấy ra
  function datO(i, j, v) { o(i, j).value = v; ghi(i + ":" + j, v); }
  function veKho(viec) {                                   // viec: "vao" / "ra" để chạy hiệu ứng cho ô vừa đổi
    var k = $("dt-kho"); k.hidden = !bai.kho; if (!bai.kho) return;
    var cuoi = dongCuoi(), i = moXem >= 0 ? moXem : dongDang >= 0 ? dongDang : lo ? 0 : cuoi, a = trongKho(i), st = bai.kho === "stack", ra = i < 0 ? "" : lo ? bai.dong[i].o[0] : (tra[i] || [])[0] || "", khoa = lo || i !== cuoi;
    k.className = "dt-kho " + bai.kho;
    k.innerHTML = '<div class="kho-ra"><small>Lấy ra</small><b class="' + (ra ? "co" : "") + (viec === "ra" ? " moi" : "") + '">' + thoat(ra) + '</b></div><div class="kho-than" aria-label="' + (st ? "Stack, trên cùng đứng đầu" : "Queue, đầu hàng đứng đầu") + '">' +
      (a.length ? a.map(function (v, n) { return '<button type="button" data-lay-ra="' + n + '" class="' + (viec === "vao" && n === (st ? 0 : a.length - 1) ? "moi" : "") + '" aria-label="Lấy ' + thoat(v) + ' ra"' + (khoa ? " disabled" : "") + ">" + thoat(v) + "</button>"; }).join("") : "<i>rỗng</i>") +
      '</div><div class="kho-ten"><span>' + (st ? "Stack" : "Queue") + (i < 0 ? " lúc đầu" : " bước " + (i + 1)) + '</span><button type="button" class="kho-lui"' + (khoa || i < 0 ? " disabled" : "") + ">Hoàn tác</button></div>";
    document.querySelectorAll("#dt-bang [data-buoc]").forEach(function (t) { t.classList.toggle("dang", +t.dataset.buoc === i); });
  }
  function boVao(v) {
    var i = dongCuoi(); if (i < 0) { bao("goi-y", "Lấy " + b(bai.dau[2]) + " ra trước, rồi mới bỏ các đỉnh kề của nó vào."); return; }
    var a = trongKho(i); if (bai.kho === "stack") a.unshift(v); else a.push(v);
    datO(i, 1, tachTen((tra[i] || [])[1] || "").concat(v).join(" ")); datO(i, 2, a.join(" ")); dongXem(); dongDang = -1; veKho("vao");
  }
  function layRa(n) {
    var i = dongCuoi() + 1, a = trongKho(i - 1), v = a.splice(n, 1)[0];
    if (i >= bai.dong.length) { bao("goi-y", "Đã đủ số bước. Ghi thứ tự duyệt ở dưới bảng rồi bấm " + b("Kiểm tra") + "."); return; }
    if (i >= hien) { kiemTra(); if (i >= hien) return; }   // sang bước kế thì chấm bước vừa làm trước, sai thì dừng lại
    datO(i, 0, v); datO(i, 2, a.join(" ")); $("dt-kq").innerHTML = ""; dongXem(); dongDang = -1; veKho("ra");
  }
  function hoanTac() {                                     // bỏ đỉnh vừa bỏ vào; không có thì bỏ luôn lần lấy ra
    var i = dongCuoi(), vao = tachTen((tra[i] || [])[1] || ""), a = trongKho(i), v = vao.pop();
    if (v === undefined) [0, 1, 2].forEach(function (j) { datO(i, j, ""); });
    else { var n = bai.kho === "stack" ? a.indexOf(v) : a.lastIndexOf(v); if (n >= 0) a.splice(n, 1); datO(i, 1, vao.join(" ")); datO(i, 2, a.join(" ")); }
    dongXem(); dongDang = -1; veKho();
  }
  $("dt-kho").addEventListener("mousedown", function (e) { e.preventDefault(); });   // Safari: ô đang gõ mất con trỏ thì hình vẽ lại, cú bấm bị mất
  $("dt-kho").addEventListener("click", function (e) {
    var n = e.target.closest("[data-lay-ra]"), lui = e.target.closest(".kho-lui"), dang = document.activeElement, ban = dang === e.target; if (lo) return;
    if (dang && dang.matches("#khu-do-thi input")) dang.blur();
    if (n) layRa(+n.dataset.layRa); else if (lui) hoanTac(); else return;
    var m = this.querySelector(n ? "[data-lay-ra]" : ".kho-lui"); if (ban && m) m.focus({ preventScroll: true });   // dùng bàn phím thì không mất chỗ
  });
  function dinhTai(e) {                                    // đỉnh nằm dưới con trỏ trên hình
    var h = $("dt-san")._dohoa; if (!h) return null;
    var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(h.svg.getScreenCTM().inverse());
    for (var v in h.nut) if (Math.hypot(h.nut[v].x - p.x, h.nut[v].y - p.y) < h.r + 5) return v;
    return null;
  }

  // ---------- Bấm vào hình: đỉnh thì điền vào ô đang gõ, cạnh thì đưa vào bảng ----------
  function oDinh() {
    var m = oDang && document.querySelector('#khu-do-thi input[data-o="' + oDang + '"]'), hop = /^(dinh|day|tap|bfs|duong)$/;
    if (m && hop.test(m.dataset.loai)) return m;
    return oHien().filter(function (x) { return hop.test(x.dataset.loai) && !x.value.trim(); })[0];
  }
  $("dt-san").addEventListener("mousedown", function (e) { e.preventDefault(); });   // giữ con trỏ ở ô đang gõ
  $("dt-san").addEventListener("click", function (e) {
    var h = this._dohoa; if (!h || lo || vuaKeo) return;
    if (bai.kho && !(document.activeElement && document.activeElement.matches("#khu-do-thi input"))) { var dv = dinhTai(e); if (dv !== null) boVao(dv); return; }
    var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(h.svg.getScreenCTM().inverse()), gan = null, xa = 15;
    for (var v in h.nut) if (Math.hypot(h.nut[v].x - p.x, h.nut[v].y - p.y) < h.r + 5) {
      var m = oDinh(); if (!m) return;
      m.value = m.dataset.loai !== "dinh" && m.value.trim() ? m.value.trim() + " " + v : v; ghi(m.dataset.o, m.value);
      if (m.dataset.loai === "dinh") { var ds2 = oHien(), ke = ds2[ds2.indexOf(m) + 1]; oDang = ke ? ke.dataset.o : ""; if (document.activeElement === m && ke) ke.focus({ preventScroll: true }); } else oDang = m.dataset.o;
      return;
    }
    if (!bai.khay) return;
    for (var k in h.canh) {
      var a = h.nut[h.canh[k].tu], c = h.nut[h.canh[k].den], dx = c.x - a.x, dy = c.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
      if (d < xa) { xa = d; gan = h.canh[k]; }
    }
    if (!gan) return;
    var n = [].slice.call(document.querySelectorAll("#dt-khay [data-canh]:not(:disabled)")).filter(function (x) { return cungCanh(x.dataset.canh, [gan.tu, gan.den], ds); })[0];
    if (n) themCanh(n.dataset.canh);
  });

  function ve() {
    var cuoi = bai.dong.length, k = cham(bai, ds, tra).sai;
    hien = !lo && k >= 0 ? Math.min(k + 1, cuoi) : cuoi; oDang = ""; moXem = -1; dungDuong = false; clearTimeout(henHinh);
    xongDen = lo ? 0 : k < 0 ? cuoi : k;
    $("dt-lan").innerHTML = ""; $("dt-lan").hidden = !bai.chia; $("dt-bang").hidden = !!bai.chia;
    if (bai.chia) { for (var l = 0; l < hien; l++) $("dt-lan").insertAdjacentHTML("beforeend", veLan(l)); soMo(); $("dt-bang").innerHTML = ""; }
    veKhay();
    $("dt-hoi").innerHTML = bai.hoi;
    $("dt-bang").className = "dt-bang" + (bai.hinhDau || bai.cot.length > 5 ? " dt-nhieu" : "") + (bai.dong.some(function (d) { return d.ten && d.ten.length > 2; }) ? " dt-ten" : "") + (bai.cot[1] && bai.cot[1][1] === "tap" ? " dt-duyet" : "") + (bai.khay ? " dt-keo" : "");
    if (!bai.chia) $("dt-bang").innerHTML = "<thead><tr><th>Bước</th>" + bai.cot.map(function (c) { return "<th>" + c[0] + "</th>"; }).join("") + '</tr></thead><tbody><tr class="dt-dau"><th>' + (bai.hinhDau ? "Đầu" : "0") + '</th>' + bai.dau.map(function (v) { return "<td>" + (v || "–") + "</td>"; }).join("") + "</tr>" +
      bai.dong.map(function (d, i) { return '<tr data-buoc="' + i + '"><th><button type="button" data-xem="' + i + '" disabled>' + (d.ten || i + 1) + "</button></th>" + bai.cot.map(function (c, j) { return "<td>" + oNhap(c[1], i, j, "Bước " + (i + 1) + ", " + c[0]) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>";
    $("dt-cuoi").innerHTML = bai.cuoi.map(function (c, j) { return "<label><span>" + c.nhan + "</span>" + oNhap(c.loai, cuoi, j, c.nhan) + "</label>"; }).join("");
    $("dt-kq").innerHTML = "";
    $("dt-dap-an").disabled = lo; $("dt-chep").hidden = !bai.hinhDau; $("dt-chep").disabled = lo; dongDang = -1;
    $("dt-san").hidden = !!bai.hinhDau; $("dt-day").hidden = !bai.hinhDau;
    if (bai.hinhDau) dungSan();
    capGon(); anKetLuan(); document.querySelectorAll("#khu-do-thi .vao").forEach(function (t) { t.classList.remove("vao"); });
    veHinh(xongDen, !lo && k < 0); veKho();
    if (!cuoi) bao("dung", "Đề này không cần bước nào. " + bai.ket);
    else if (!lo && k >= 0) bao("goi-y", "Làm " + b(tenDong(k)) + " rồi bấm " + b("Kiểm tra") + "." + (k < cuoi ? " Đúng thì bước này thu lại và bước kế hiện ra." : ""));
  }
  // hình tô theo những bước đã đúng liền nhau từ đầu
  function veHinh(soBuoc, xong, duong) {                   // duong: lần đang làm đã ghi đúng đường, tô cam đường đó
    if (bai.chia) {
      var h = xong ? bai.veCuoi : duong ? bai.dong[soBuoc].veDuong : soBuoc ? bai.dong[soBuoc - 1].ve : bai.veDau;
      DH.veDoThi($("dt-san"), h.g, h.tt, "", { rong: 440, cao: 310 }); return;
    }
    if (bai.hinhDau) { veDay(soBuoc ? bai.dong[soBuoc - 1].hinh : bai.hinhDau); return; }
    DH.veDoThi($("dt-san"), DT.mau[du.g], xong && bai.ttCuoi || (soBuoc ? bai.dong[soBuoc - 1].tt : bai.ttDau), "", { rong: 440, cao: 310 });
  }

  // Hình của bài sắp xếp: mỗi số là một ô giữ nguyên suốt bài nên khi sang bước mới nhìn thấy số chạy.
  // Heap Sort có thêm cây ở trên, mỗi số hiện hai lần.
  var the = {};
  function dungSan() {
    var n = bai.hinhDau.o.length, tang = bai.hinhDau.cay ? Math.floor(Math.log(n) / Math.LN2 + 1e-9) * 1.35 + 1.5 : 0, san = $("dt-o");
    san.style.setProperty("--cot", n); san.style.setProperty("--cao", tang + 1); san.dataset.tang = tang;
    san.innerHTML = '<svg viewBox="0 0 1 ' + (tang + 1) + '" preserveAspectRatio="none" aria-hidden="true"></svg><div class="st-hop"></div>'; the = {};
    bai.hinhDau.o.forEach(function (o) { (tang ? ["", "c"] : [""]).forEach(function (t) { var m = document.createElement("span"); m.textContent = o.v; the[t + o.k] = m; san.appendChild(m); }); });
  }
  function veDay(h) {
    var san = $("dt-o"), n = h.o.length, tang = +san.dataset.tang, duong = "";
    function cho(i) { var t = Math.floor(Math.log(i + 1) / Math.LN2 + 1e-9), m = Math.pow(2, t); return { x: (i + 1 - m + .5) / m, y: t * 1.35 }; }
    function dat(m, x, y, lop) { m.className = "st-o " + lop; m.style.cssText = "left:" + x * 100 + "%;top:calc(" + y + " * var(--u))"; }
    h.o.forEach(function (o, i) {
      dat(the[o.k], (i + .5) / n, tang, o.l);
      if (!tang) return;
      var c = cho(i), p = cho((i - 1) >> 1); dat(the["c" + o.k], c.x, c.y, "tron " + o.l);
      if (i && i < h.cay) duong += '<line x1="' + p.x + '" y1="' + (p.y + .5) + '" x2="' + c.x + '" y2="' + (c.y + .5) + '"/>';
    });
    san.querySelector("svg").innerHTML = duong;
    san.querySelector(".st-hop").innerHTML = h.khung.map(function (k) { return '<i style="left:' + k[0] / n * 100 + "%;width:" + (k[1] - k[0] + 1) / n * 100 + '%"></i>'; }).join("");
  }
  function o(i, j) { return document.querySelector('#khu-do-thi [data-o="' + i + ":" + j + '"]'); }
  function daDien(i) { return (tra[i] || []).some(function (v) { return v && v.trim(); }); }
  function bao(loai, chu) { $("dt-kq").innerHTML = '<div class="kq ' + loai + '">' + chu + "</div>"; }
  function tenDong(i) { if (bai.chia) return "Lần " + (i + 1); return i === bai.dong.length ? "Phần kết luận" : "Bước " + (i + 1) + (bai.dong[i].ten && bai.dong[i].ten !== String(i + 1) ? " (" + bai.dong[i].ten + ")" : ""); }

  // Chỉ tô đúng / sai, chưa lộ đáp án. Ô để trống chỉ tô khi dòng đó đã điền.
  function kiemTra() {
    var k = cham(bai, ds, tra), n = bai.dong.length;
    k.o.forEach(function (d, i) { d.forEach(function (x, j) { if (i >= hien && i < n) return; o(i, j).classList.remove("kt-dung", "kt-sai"); if (daDien(i)) o(i, j).classList.add(x === "dung" ? "kt-dung" : "kt-sai"); }); });
    moXem = -1; boGiai(); xongDen = k.sai < 0 ? n : Math.min(k.sai, n);
    var mo = k.sai >= hien && k.sai < n;                   // vừa làm đúng một bước: mở bước kế
    if (mo) { hien = k.sai + 1; if (bai.chia) $("dt-lan").insertAdjacentHTML("beforeend", veLan(k.sai)); soMo(); setTimeout(function () { var m = theBuoc(hien - 1); if (m) m.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 340); }
    dungDuong = !!(bai.chia && k.sai >= 0 && bai.dong[k.sai].o[1].length && k.o[k.sai][1] === "dung");
    capGon(); anKetLuan(); veKhay(); hinhNay(); veKho();
    if (k.sai < 0) { bao("dung", "<b>Đúng hết rồi.</b> " + bai.ket); return; }
    var dem = k.sai ? "Đúng " + k.sai + (bai.chia ? " lần. " : " bước. ") : "";
    if (!daDien(k.sai)) { bao(k.sai ? "dung" : "goi-y", dem + (k.sai ? "Làm tiếp " : "Làm ") + b(tenDong(k.sai)) + "."); return; }
    if (bai.chia) {
      var hong = k.o[k.sai].findIndex(function (x) { return x !== "dung"; });
      bao("sai", dem + b(tenDong(k.sai)) + " chưa đúng ở " + b(["dãy BFS", "đường đi", "số nhỏ nhất", "tổng luồng", "phần trừ cạnh"][Math.min(hong, 4)]) + "."); return;
    }
    var d = bai.dong[k.sai], chu = (tra[k.sai] || [])[0] || "", hoa = d && (d.gan || []).some(function (c) { return Array.isArray(c) ? cungCanh(chu, c, ds) : gon(c) === gon(chu); });
    bao("sai", dem + "Xem lại từ " + b(tenDong(k.sai)) + "." + (hoa ? " Lựa chọn của bạn cũng nhỏ nhất, nhưng đề yêu cầu bằng nhau thì theo thứ tự tên." : ""));
  }
  function goiY() {
    var k = cham(bai, ds, tra);
    if (k.sai < 0) { kiemTra(); return; }
    if (k.sai >= hien && k.sai < bai.dong.length || k.sai === bai.dong.length && xongDen < k.sai) { kiemTra(); return; }
    var j = k.o[k.sai].findIndex(function (x) { return x !== "dung"; }), giai = k.sai === bai.dong.length ? bai.ket : bai.dong[k.sai].giai;
    if (Array.isArray(giai)) { if (j === 3 && k.o[k.sai].slice(4).some(function (x) { return x !== "dung"; })) j = k.o[k.sai].findIndex(function (x, c) { return c > 3 && x !== "dung"; }); giai = giai[Math.min(j, 4)]; }
    bao("goi-y", b(tenDong(k.sai) + ".") + " " + giai);
    var m = o(k.sai, j); if (m.focus) m.focus({ preventScroll: true });
  }
  function xemDapAn() {
    var k = cham(bai, ds, tra); lo = true; ve(); $("dt-khay").hidden = true;
    k.o.forEach(function (d, i) { d.forEach(function (x, j) {
      var m = o(i, j), loai = i < bai.dong.length ? bai.cot[j][1] : bai.cuoi[j].loai, dap = i < bai.dong.length ? bai.dong[i].o[j] : bai.cuoi[j].o;
      m.classList.add(x === "dung" ? "kt-dung" : "kt-sai");
      if (x !== "dung") m.insertAdjacentHTML("afterend", '<em class="kt-dap-an">' + chuDapAn(loai, dap) + "</em>");
    }); });
    veHinh(bai.dong.length, true);
    bao("goi-y", "Bạn làm đúng " + (bai.chia ? k.sai < 0 ? bai.dong.length : k.sai : k.buocDung) + "/" + bai.dong.length + (bai.chia ? " lần." : " bước.") + " Chữ xanh là đáp án. " + bai.ket);
  }

  // Chép dòng trên xuống dòng đang làm, để chỉ phải sửa những số thay đổi
  function chep() {
    var i = dongDang, c = bai.cotDay, n = bai.dong.length;
    if (xongDen >= n) return;                              // xong hết rồi thì không còn dòng nào để chép
    if (i < xongDen) i = xongDen;                          // con trỏ còn ở bước đã đúng: chép vào bước đang làm, không đè bước cũ
    for (var j = c; j < bai.cot.length; j++) { var v = i ? (tra[i - 1] || [])[j] || "" : bai.dau[j]; o(i, j).value = v; ghi(i + ":" + j, v); }
    dongDang = i; o(i, 0).focus({ preventScroll: true });
  }

  // mở một đề: ma = tên để nhớ bài làm (đồ thị tự nhập thì để trống, không nhớ)
  AV.tuLam.mo = function (id, duLieu, ma) {
    du = duLieu; ds = du.g ? DT.dsDinh(DT.mau[du.g]) : []; bai = AV.tuLam.giai[id](du); khoa = ma ? id + (bai.ban || "") + ":" + ma : ""; lo = false;
    tra = khoa && kho()[khoa] || []; ve();
  };
  $("dt-kiem-tra").onclick = kiemTra;
  $("dt-goi-y").onclick = goiY;
  $("dt-dap-an").onclick = xemDapAn;
  $("dt-chep").onclick = chep;
  $("dt-chep").onpointerdown = function (e) { e.preventDefault(); };   // giữ con trỏ ở ô đang gõ
  $("dt-lam-lai").onclick = function () { tra = []; lo = false; luu(); ve(); };
  function ghi(ma, v) {
    var p = ma.split(":"), i = +p[0], j = +p[1];
    while (tra.length <= i) tra.push([]);
    for (var k = 0; k <= j; k++) if (tra[i][k] === undefined) tra[i][k] = "";
    tra[i][j] = v; o(i, j).classList.remove("kt-dung", "kt-sai"); luu(); if (i < xongDen) { xongDen = i; if (moXem >= 0) { moXem = -1; boGiai(); } capGon(); } if (bai.chia && j > 3) soMo(); if (bai.kho) veKho();
  }
  $("khu-do-thi").addEventListener("input", function (e) { if (e.target.dataset.o) ghi(e.target.dataset.o, e.target.value); });
  $("khu-do-thi").addEventListener("click", function (e) {
    if (vuaKeo || lo) return;
    var nx = e.target.closest("[data-xem], tr.gon"); if (nx) { xem(+(nx.dataset.xem || nx.dataset.buoc)); return; }
    var c = e.target.closest("[data-canh]"), th = e.target.closest(".dt-tha.co");
    if (c) themCanh(c.dataset.canh); else if (th) datCanh(+th.dataset.o.split(":")[0], "");
    var t = e.target.closest("[data-lay]"); if (!t || lo) return;
    t.parentNode.querySelectorAll("button").forEach(function (n) { n.setAttribute("aria-pressed", n === t); });
    ghi(t.parentNode.dataset.o, t.dataset.lay);
  });
  // Bấm vào ô thì chọn hết số cũ để gõ đè. Enter sang ô kế; bài sắp xếp còn dùng được dấu cách và mũi tên lên xuống.
  $("khu-do-thi").addEventListener("focusin", function (e) {
    if (!e.target.matches("input[data-o]")) return;
    var bg = e.target.closest(".gon"); if (bg) xem(+bg.dataset.buoc);   // phím mũi tên đi vào bước đã thu gọn
    oDang = e.target.dataset.o; dongDang = +e.target.dataset.o.split(":")[0];
    if (bai.hinhDau) e.target.select();
    if (bai.kho) { if (dongDang >= bai.dong.length) dongXem(); dongDang = -1; veKho(); }   // đang ở dòng nào thì hình stack / queue hiện dòng đó
  });
  $("khu-do-thi").addEventListener("focusout", function (e) { if (bai.kho && e.target.matches("input[data-o]") && !(e.relatedTarget && e.relatedTarget.matches("input[data-o]"))) { dongDang = -1; if (!(e.relatedTarget && e.relatedTarget.closest("#dt-kho"))) veKho(); } });
  $("khu-do-thi").addEventListener("keydown", function (e) {
    if (e.isComposing || !e.target.matches("input[data-o]")) return;
    var p = e.target.dataset.o.split(":"), day = !!bai.hinhDau, ke;
    if (e.key === "Enter" || day && e.key === " ") { 
      var m = oHien(); ke = m[m.indexOf(e.target) + 1];
      if (!ke && e.key === "Enter") { var cu = xongDen; kiemTra(); if (xongDen > cu) ke = oHien()[0]; }   // đúng thì sang luôn bước kế
    }
    else if (day && e.key === "ArrowDown") ke = o(+p[0] + 1, p[1]);
    else if (day && e.key === "ArrowUp") ke = o(p[0] - 1, p[1]);
    else return;
    e.preventDefault(); if (ke) ke.focus();
  });
})();
