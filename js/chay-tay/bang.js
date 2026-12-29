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
      if (trong) return dap.so === dap.cu ? "dung" : "trong";   // số không đổi thì khỏi ghi lại
      return +chu === dap.so || +chu === dap.them ? "dung" : "sai";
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
    if (loai === "so") return /^\d+$/.test(chu.trim()) && +chu === dap ? "dung" : "sai";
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
    if (loai === "day" || loai === "tap") return ten(d);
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
    var mo = "", khoaO = false;                             // Dijkstra: số mờ là số cũ, đỉnh đã chốt thì khóa ô
    if (loai === "kc") {
      var cu = i ? bai.dong[i - 1].o[j] : null;
      khoaO = !!cu && cu.so === undefined && cu.chot !== null;
      mo = khoaO ? "✓" : cu && cu.so !== undefined ? String(cu.so) : i ? "∞" : bai.dau[j];
    }
    return '<input class="o-nhap" data-loai="' + loai + '" data-o="' + ma + '" value="' + thoat(v) + '" aria-label="' + nhan + '" autocomplete="off" autocapitalize="off" spellcheck="false"' + (/^(so|kc)$/.test(loai) ? ' inputmode="numeric"' : "") + (mo ? ' placeholder="' + mo + '"' : "") + (khoaO ? ' tabindex="-1"' : "") + (lo || khoaO ? " readonly" : "") + ">";
  }
  // ---------- Bước đã đúng thì thu gọn. Bấm vào để mở ra, hình chạy lại đúng thay đổi của bước đó ----------
  function theBuoc(i) { return document.querySelector('#khu-do-thi [data-buoc="' + i + '"]'); }
  function capGon() {
    veVo();
    document.querySelectorAll("#khu-do-thi [data-buoc]").forEach(function (t) {
      var i = +t.dataset.buoc, xong = i < xongDen, gon = xong && i !== moXem, n = t.querySelector("[data-xem]"), d = bai.dong[i];
      if (t.hidden && i < hien) t.classList.add("vao");
      t.hidden = i >= hien; t.classList.toggle("xong", xong); t.classList.toggle("gon", gon); t.classList.toggle("xem", i === moXem);
      n.disabled = !xong; if (xong) n.setAttribute("aria-expanded", !gon); else n.removeAttribute("aria-expanded");
      n.title = xong ? (gon ? "Xem lại bước này" : "Thu gọn") : "";
      t.querySelectorAll("input, .dt-tha, [data-lay]").forEach(function (m) { m.tabIndex = gon || m.readOnly && !lo ? -1 : 0; });
    });
  }
  function anKetLuan() { $("dt-cuoi").hidden = !bai.cuoi.length || !lo && xongDen < bai.dong.length; }   // phần kết luận chỉ hiện khi xong mọi bước
  function oHien() { return [].slice.call(document.querySelectorAll("#khu-do-thi input[data-o]")).filter(function (m) { return !m.closest("[hidden], .gon") && (lo || !m.readOnly); }); }
  function hinhNay() {                                     // hình của chỗ đang làm
    clearTimeout(henHinh); var n = bai.dong.length, het = n > 0 && xongDen === n && !lo && cham(bai, ds, tra).sai < 0;
    veHinh(xongDen, het);
  }
  function boGiai() { document.querySelectorAll("#dt-bang .dt-giai").forEach(function (t) { t.classList.remove("hien"); setTimeout(function () { t.remove(); }, 280); }); }
  function dongXem() { if (moXem < 0) return; moXem = -1; boGiai(); capGon(); hinhNay(); }
  function xem(i) {
    if (i === moXem) { dongXem(); return; }
    boGiai(); moXem = i; dongDang = -1; capGon();
    var t = document.createElement("tr"); t.className = "dt-giai";
    t.innerHTML = '<td colspan="' + (bai.cot.length + 1) + '"><div class="mo-gon"><div><p>' + bai.dong[i].giai + "</p></div></div></td>";
    theBuoc(i).after(t); t.offsetHeight; t.classList.add("hien");
    clearTimeout(henHinh); veHinh(i, false);   // hình trước bước này, rồi đổi sang sau bước này
    henHinh = setTimeout(function () { veHinh(i + 1, false); }, 550);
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
    if (!m || lo || e.button || m.disabled) return;
    keo = { v: m.dataset.canh || tra[+m.dataset.o.split(":")[0]][0], tu: m.dataset.o ? +m.dataset.o.split(":")[0] : -1, x: e.clientX, y: e.clientY, bong: null };
  });
  function oDuoi(e) { var m = document.elementFromPoint(e.clientX, e.clientY), d = m && m.closest("#dt-bang tbody tr:not(.dt-dau)"); return d ? d.querySelector(".dt-tha") : null; }
  function boKeo() { if (keo && keo.bong) keo.bong.remove(); document.querySelectorAll(".dt-tha.den").forEach(function (m) { m.classList.remove("den"); }); keo = null; }
  window.addEventListener("pointermove", function (e) {
    if (!keo) return;
    if (!keo.bong) {
      if (Math.hypot(e.clientX - keo.x, e.clientY - keo.y) < 6) return;
      keo.bong = document.createElement("div"); keo.bong.className = "dt-bong"; keo.bong.innerHTML = chuCanh(keo.v); document.body.appendChild(keo.bong);
    }
    keo.bong.style.left = e.clientX + "px"; keo.bong.style.top = e.clientY + "px";
    var den = oDuoi(e); document.querySelectorAll(".dt-tha").forEach(function (m) { m.classList.toggle("den", m === den); });
  });
  window.addEventListener("pointerup", function (e) {
    if (!keo) return;
    var k = keo, den = k.bong && oDuoi(e); boKeo();
    if (!k.bong) return;
    vuaKeo = true; setTimeout(function () { vuaKeo = false; }, 0);
    if (den) { var i = +den.dataset.o.split(":")[0], cu = (tra[i] || [])[0] || ""; if (i === k.tu) return; datCanh(i, k.v); if (k.tu >= 0) datCanh(k.tu, cu); }   // kéo từ dòng khác sang thì đổi chỗ
    else if (k.tu >= 0) datCanh(k.tu, "");                 // kéo ra ngoài bảng là bỏ
  });
  window.addEventListener("pointercancel", boKeo);

  // ---------- Bảng ghi vở: trình bày giống file Excel trên lớp, làm đúng bước nào thì hiện dòng đó ----------
  function veVo() {
    var v = bai.vo, k = $("dt-vo"); k.hidden = !v; if (!v) return;
    var h = "<h3>Ghi vào vở</h3><div class=\"dt-vo-cuon\"><table><tr>" + v.cot.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr>";
    v.dong.forEach(function (d) { if (lo || d.tu <= xongDen) h += "<tr>" + d.o.map(function (x) { return "<td>" + thoat(x) + "</td>"; }).join("") + "</tr>"; });
    k.innerHTML = h + "</table></div>";
  }

  // ---------- Bấm vào hình: đỉnh thì điền vào ô đang gõ, cạnh thì đưa vào bảng ----------
  function oDinh() {
    var m = oDang && document.querySelector('#khu-do-thi input[data-o="' + oDang + '"]'), hop = /^(dinh|day|tap|duong)$/;
    if (m && hop.test(m.dataset.loai)) return m;
    return oHien().filter(function (x) { return hop.test(x.dataset.loai) && !x.value.trim(); })[0];
  }
  $("dt-san").addEventListener("mousedown", function (e) { e.preventDefault(); });   // giữ con trỏ ở ô đang gõ
  $("dt-san").addEventListener("click", function (e) {
    var h = this._dohoa; if (!h || lo || vuaKeo) return;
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
    hien = !lo && k >= 0 ? Math.min(k + 1, cuoi) : cuoi; oDang = ""; moXem = -1; clearTimeout(henHinh);
    xongDen = lo ? 0 : k < 0 ? cuoi : k;
    veKhay();
    $("dt-hoi").innerHTML = bai.hoi;
    $("dt-bang").className = "dt-bang" + (bai.hinhDau || bai.cot.length > 5 ? " dt-nhieu" : "") + (bai.dong.some(function (d) { return d.ten && d.ten.length > 2; }) ? " dt-ten" : "") + (bai.khay ? " dt-keo" : "");
    $("dt-bang").innerHTML = "<thead><tr><th>Bước</th>" + bai.cot.map(function (c) { return "<th>" + c[0] + "</th>"; }).join("") + '</tr></thead><tbody><tr class="dt-dau"><th>' + (bai.hinhDau ? "Đầu" : "0") + '</th>' + bai.dau.map(function (v) { return "<td>" + (v || "–") + "</td>"; }).join("") + "</tr>" +
      bai.dong.map(function (d, i) { return '<tr data-buoc="' + i + '"><th><button type="button" data-xem="' + i + '" disabled>' + (d.ten || i + 1) + "</button></th>" + bai.cot.map(function (c, j) { return "<td>" + oNhap(c[1], i, j, "Bước " + (i + 1) + ", " + c[0]) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>";
    $("dt-cuoi").innerHTML = bai.cuoi.map(function (c, j) { return "<label><span>" + c.nhan + "</span>" + oNhap(c.loai, cuoi, j, c.nhan) + "</label>"; }).join("");
    $("dt-kq").innerHTML = "";
    $("dt-dap-an").disabled = lo; $("dt-chep").hidden = !bai.hinhDau; $("dt-chep").disabled = lo; dongDang = -1;
    $("dt-san").hidden = !!bai.hinhDau; $("dt-day").hidden = !bai.hinhDau;
    if (bai.hinhDau) dungSan();
    capGon(); anKetLuan(); document.querySelectorAll("#khu-do-thi .vao").forEach(function (t) { t.classList.remove("vao"); });
    veHinh(xongDen, !lo && k < 0);
    if (!cuoi) bao("dung", "Đề này không cần bước nào. " + bai.ket);
    else if (!lo && k >= 0) bao("goi-y", "Làm " + b(tenDong(k)) + " rồi bấm " + b("Kiểm tra") + "." + (k < cuoi ? " Đúng thì bước này thu lại và bước kế hiện ra." : ""));
  }
  // hình tô theo những bước đã đúng liền nhau từ đầu
  function veHinh(soBuoc, xong) {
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
  function tenDong(i) { return i === bai.dong.length ? "Phần kết luận" : "Bước " + (i + 1) + (bai.dong[i].ten && bai.dong[i].ten !== String(i + 1) ? " (" + bai.dong[i].ten + ")" : ""); }

  // Chỉ tô đúng / sai, chưa lộ đáp án. Ô để trống chỉ tô khi dòng đó đã điền.
  function kiemTra() {
    var k = cham(bai, ds, tra), n = bai.dong.length;
    k.o.forEach(function (d, i) { d.forEach(function (x, j) { if (i >= hien && i < n) return; o(i, j).classList.remove("kt-dung", "kt-sai"); if (daDien(i)) o(i, j).classList.add(x === "dung" ? "kt-dung" : "kt-sai"); }); });
    moXem = -1; boGiai(); xongDen = k.sai < 0 ? n : Math.min(k.sai, n);
    var mo = k.sai >= hien && k.sai < n;                   // vừa làm đúng một bước: mở bước kế
    if (mo) { hien = k.sai + 1; setTimeout(function () { var m = theBuoc(hien - 1); if (m) m.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 340); }
    capGon(); anKetLuan(); veKhay(); hinhNay();
    if (k.sai < 0) { bao("dung", "<b>Đúng hết rồi.</b> " + bai.ket); return; }
    var dem = k.sai ? "Đúng " + k.sai + " bước. " : "";
    if (!daDien(k.sai)) { bao(k.sai ? "dung" : "goi-y", dem + (k.sai ? "Làm tiếp " : "Làm ") + b(tenDong(k.sai)) + "."); return; }
    var d = bai.dong[k.sai], chu = (tra[k.sai] || [])[0] || "", hoa = d && (d.gan || []).some(function (c) { return Array.isArray(c) ? cungCanh(chu, c, ds) : gon(c) === gon(chu); });
    bao("sai", dem + "Xem lại từ " + b(tenDong(k.sai)) + "." + (hoa ? " Lựa chọn của bạn cũng nhỏ nhất, nhưng đề yêu cầu bằng nhau thì theo thứ tự tên." : ""));
  }
  function goiY() {
    var k = cham(bai, ds, tra);
    if (k.sai < 0) { kiemTra(); return; }
    if (k.sai >= hien && k.sai < bai.dong.length || k.sai === bai.dong.length && xongDen < k.sai) { kiemTra(); return; }
    var j = k.o[k.sai].findIndex(function (x) { return x !== "dung"; }), giai = k.sai === bai.dong.length ? bai.ket : bai.dong[k.sai].giai;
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
    bao("goi-y", "Bạn làm đúng " + k.buocDung + "/" + bai.dong.length + " bước." + " Chữ xanh là đáp án. " + bai.ket);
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
    tra[i][j] = v; o(i, j).classList.remove("kt-dung", "kt-sai"); luu(); if (i < xongDen) { xongDen = i; if (moXem >= 0) { moXem = -1; boGiai(); } capGon(); }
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
  });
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
