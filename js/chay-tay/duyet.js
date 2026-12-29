// =====================================================================
// BFS và DFS trên trang Step by step:
//   - Trên: hình stack (thùng đứng, hở miệng) hoặc queue (hàng ngang, hở hai đầu) đang làm.
//   - Dưới: bảng ghi vở. BFS: mỗi bước một DÒNG, queue nằm ngang. DFS giống file Excel trên lớp: mỗi CỘT là stack (hoặc queue) sau một bước. Ô trên cùng, tô vàng, là đỉnh lấy ra tiếp theo.
//   - Dưới mỗi cột ghi đỉnh vừa duyệt, đọc ngang là thứ tự duyệt.
// Người học tự làm bằng tay: bấm ô đầu của stack / queue để lấy ra, bấm (hoặc kéo) đỉnh trên hình để bỏ vào.
// Lấy đỉnh kế tiếp ra thì web chấm luôn bước vừa làm, sai thì chưa cho lấy.
//
// Đáp án lấy từ AlgoViet.tuLam.giai.bfs / dfs (do-thi.js): dong[i].o = [đỉnh lấy ra, các đỉnh bỏ vào, stack sau bước đó]
// Cách đọc file: 1. Trạng thái  2. Vẽ  3. Chấm  4. Nối nút
// =====================================================================
(function () {
  var AV = window.AlgoViet, DT = AV.doThi, DH = AV.DoHoa;
  var KHOA = "algoviet-tu-lam-duyet";

  function $(id) { return document.getElementById(id); }
  function b(s) { return "<b>" + s + "</b>"; }

  // ---------------------------------------------------------------
  // 1. TRẠNG THÁI
  // ---------------------------------------------------------------
  var bai, g, ds;             // lời giải, đồ thị, danh sách đỉnh
  var laStack;                // true: DFS (stack), false: BFS (queue)
  var xong = 0;               // số bước đã làm đúng
  var daLay = false;          // bước này đã lấy đỉnh ra chưa
  var chon = [];              // các đỉnh đã bỏ vào ở bước này, theo đúng thứ tự bỏ
  var maLuu = "";             // tên để nhớ bài làm

  function docKho() { try { return JSON.parse(localStorage.getItem(KHOA)) || {}; } catch (e) { return {}; } }
  function luu() {
    if (!maLuu) return;
    var k = docKho();
    k[maLuu] = xong;
    try { localStorage.setItem(KHOA, JSON.stringify(k)); } catch (e) { /* trình duyệt chặn lưu thì thôi */ }
  }

  // Cột thứ i: stack / queue sau i bước (cột 0 là lúc đầu)
  function cot(i) { return i === 0 ? [bai.dau[2]] : bai.dong[i - 1].o[2]; }

  // Các đỉnh đã duyệt sau i bước, theo thứ tự, không lặp
  function daDuyet(i) {
    var r = [];
    for (var k = 0; k < i; k++) if (r.indexOf(bai.dong[k].o[0]) < 0) r.push(bai.dong[k].o[0]);
    return r;
  }

  // Đỉnh không được bỏ vào nữa. DFS: đã duyệt (kể cả đỉnh vừa lấy). BFS: đã từng vào queue.
  function khongDuocThem() {
    var r = daDuyet(xong + 1);
    if (!laStack) {
      r = [bai.dau[2]];
      for (var k = 0; k < xong; k++) r = r.concat(bai.dong[k].o[1]);
    }
    return r;
  }

  function dinhKe(u) {
    var ke = DT.ke(g, u), r = [];
    for (var i = 0; i < ke.length; i++) if (r.indexOf(ke[i][0]) < 0) r.push(ke[i][0]);
    return r;
  }

  // Stack / queue đang làm. tu, den: chỗ của các đỉnh mới bỏ vào. Stack: bỏ sau nằm trên. Queue: bỏ sau đứng cuối.
  function dangCo() {
    if (!daLay) return { o: cot(xong), tu: 0, den: 0 };
    var con = cot(xong).slice(1);
    return laStack ? { o: chon.slice().reverse().concat(con), tu: 0, den: chon.length } : { o: con.concat(chon), tu: con.length, den: con.length + chon.length };
  }

  // ---------------------------------------------------------------
  // 2. VẼ
  // ---------------------------------------------------------------
  function veHinh() {
    var n = bai.dong.length, tt = DT.saoTT(xong ? bai.dong[xong - 1].tt : bai.ttDau);
    if (daLay) {
      var u = bai.dong[xong].o[0];
      for (var v in tt.dinh) if (tt.dinh[v] === "dang") tt.dinh[v] = "xong";
      tt.dinh[u] = "dang";                                      // đỉnh vừa lấy ra
      tt.canh = DT.saoTT(bai.dong[xong].tt).canh;               // cạnh đã đi qua để tới u
      for (var i = 0; i < chon.length; i++) tt.dinh[chon[i]] = "cho";
    } else if (xong === n) {
      for (var x in tt.dinh) tt.dinh[x] = "xong";
    }
    DH.veDoThi($("du-san"), g, tt, "", { rong: 440, cao: 310 });
  }

  // Hình stack / queue. vuaThem: đỉnh vừa bỏ vào, vuaLay: vừa lấy một đỉnh ra (để chạy hiệu ứng)
  function veKho(vuaThem, vuaLay) {
    var n = bai.dong.length, lam = xong < n, c = dangCo(), i, cao = c.o.length;
    for (i = 0; i <= n; i++) cao = Math.max(cao, cot(i).length);     // thùng cao bằng lúc đầy nhất nên không bị nhảy
    var o = "";
    for (i = 0; i < c.o.length; i++) {
      var moi = i >= c.tu && i < c.den;
      o += '<button type="button" data-cho="' + i + '" aria-label="Lấy ' + c.o[i] + ' ra" class="' + (moi ? "moi" : "") + (moi && c.o[i] === vuaThem ? " vao" : "") + '"' + (lam ? "" : " disabled") + ">" + c.o[i] + "</button>";
    }
    if (!o) o = "<i>rỗng</i>";
    var ra = '<div class="kho-ra"><small>Lấy ra</small><b class="' + (daLay ? "co" : "") + (vuaLay ? " vao" : "") + '">' + (daLay ? bai.dong[xong].o[0] : "") + "</b></div>";
    var than = '<div class="kho-than" id="du-than" style="--cao:' + cao + '">' + o + "</div>";
    $("du-kho").className = "du-kho " + (laStack ? "stack" : "queue") + (lam ? "" : " het");
    $("du-kho").innerHTML = laStack
      ? ra + '<div class="kho-giua"><small>Miệng stack</small>' + than + "<strong>Stack</strong></div>"
      : ra + '<div class="kho-giua"><div class="kho-nhan"><small>Đầu hàng</small><strong>Queue</strong><small>Cuối hàng</small></div>' + than + "</div>";
  }

  // BFS: mỗi bước một dòng, đỉnh lấy ra rồi tới queue còn lại nằm ngang
  function veBangNgang() {
    var cao = 1, i, k, hang = [], da = [];
    for (i = 0; i <= xong; i++) hang.push({ lay: i ? bai.dong[i - 1].o[0] : "", o: cot(i), moi: i ? cot(i).length - bai.dong[i - 1].o[1].length : 0 });
    if (daLay) { var d = dangCo(); hang.push({ lay: bai.dong[xong].o[0], o: d.o, moi: d.tu, dang: true }); }
    for (i = 0; i < hang.length; i++) cao = Math.max(cao, hang[i].o.length);
    var h = '<tr><th scope="col">Bước</th><th scope="col">Lấy ra</th><th scope="col" colspan="' + cao + '">Queue, đầu hàng bên trái</th></tr>';
    for (i = 0; i < hang.length; i++) {
      h += '<tr><th scope="row">' + (i ? i : "Đầu") + '</th><td class="lay">' + hang[i].lay + "</td>";
      for (k = 0; k < cao; k++) {
        var v = hang[i].o[k];
        h += '<td class="' + (v === undefined ? "" : "co") + (hang[i].dang ? " dang" : "") + (v !== undefined && k >= hang[i].moi ? " moi" : "") + '">' + (v !== undefined ? v : k || hang[i].dang ? "" : "rỗng") + "</td>";
      }
      h += "</tr>";
      if (i) da.push(hang[i].lay);
    }
    $("du-bang").className = "du-bang ngang";
    $("du-bang").innerHTML = h;
    $("du-thu-tu").innerHTML = "Thứ tự duyệt: <b>" + (da.length ? da.join(" → ") : "–") + "</b>";
  }

  // DFS: bảng cột dọc giống Excel
  function veBang() {
    if (!laStack) { veBangNgang(); return; }
    $("du-bang").className = "du-bang";
    $("du-thu-tu").innerHTML = "";
    var n = bai.dong.length, cacCot = [], i, k;
    for (i = 0; i <= xong; i++) cacCot.push({ o: cot(i), loai: "" });
    if (daLay) {
      var dang = dangCo();
      cacCot.push({ o: dang.o, loai: "dang", tu: dang.tu, den: dang.den });
    } else if (xong === n) {                                      // duyệt đủ đỉnh rồi: lấy nốt phần còn lại ra
      for (var con = cot(n).slice(1); con.length; con = con.slice(1)) cacCot.push({ o: con, loai: "thua" });
    }

    var cao = 1;
    for (i = 0; i < cacCot.length; i++) cao = Math.max(cao, cacCot[i].o.length);

    var h = '<tr><th scope="row">Bước</th>';
    for (i = 0; i < cacCot.length; i++) h += '<th scope="col" class="' + cacCot[i].loai + '">' + (i === 0 ? "Đầu" : i) + "</th>";
    h += "</tr>";
    for (k = 0; k < cao; k++) {
      h += "<tr>" + (k === 0 ? '<th scope="rowgroup" rowspan="' + cao + '">' + "Stack</th>" : "");
      for (i = 0; i < cacCot.length; i++) {
        var c = cacCot[i], v = c.o[k], lop = c.loai;
        if (v !== undefined) {
          lop += " co";
          if (k === 0 && c.loai !== "dang") lop += i < xong || xong === n ? " da-lay" : daLay ? " sap-lay" : "";
          if (c.loai === "dang" && k >= c.tu && k < c.den) lop += " moi";
        }
        h += '<td class="' + lop + '">' + (v === undefined ? "" : v) + "</td>";
      }
      h += "</tr>";
    }
    // Dòng thứ tự duyệt: đỉnh trên cùng của cột đó, nếu chưa có thì ghi, có rồi thì gạch
    var da = [];
    h += '<tr class="du-thu-tu"><th scope="row">Duyệt</th>';
    for (i = 0; i < cacCot.length; i++) {
      var dinh = cacCot[i].o[0], chu = "";
      if (cacCot[i].loai !== "dang" && (i < xong || xong === n || daLay) && dinh !== undefined) {
        chu = da.indexOf(dinh) < 0 ? dinh : "–";
        da.push(dinh);
      }
      h += "<td>" + chu + "</td>";
    }
    $("du-bang").innerHTML = h + "</tr>";
    $("du-cuon").scrollLeft = $("du-cuon").scrollWidth;         // bảng dài thì luôn thấy cột đang làm
  }

  function ve(vuaThem, vuaLay) {
    var lam = xong < bai.dong.length;
    $("du-kiem-tra").hidden = $("du-goi-y").hidden = $("du-dap-an").hidden = !lam;
    $("du-lui").disabled = !xong && !daLay;
    veHinh(); veKho(vuaThem, vuaLay); veBang();
  }
  function bao(loai, chu) { $("du-kq").innerHTML = '<div class="kq ' + loai + '">' + chu + "</div>"; }

  // ---------------------------------------------------------------
  // 3. CHẤM
  // ---------------------------------------------------------------
  // "1 nối với: 2 (đã duyệt), 8."
  function keLai(u) {
    var ke = dinhKe(u), cam = khongDuocThem(), r = [];
    for (var i = 0; i < ke.length; i++) r.push(ke[i] + (cam.indexOf(ke[i]) >= 0 ? (laStack ? " (đã duyệt)" : " (đã vào queue)") : ""));
    return u + (g.coHuong ? " đi tới được: " : " nối với: ") + (r.length ? r.join(", ") : "không đỉnh nào") + ".";
  }
  function daDuyetTruoc(u) { return daDuyet(xong).indexOf(u) >= 0; }

  // Chấm bước đang làm. Trả về true nếu đúng.
  function kiemTra() {
    if (!daLay) { bao("goi-y", "Bấm " + (laStack ? "ô trên cùng của stack" : "ô đầu hàng của queue") + " để lấy ra trước."); return false; }
    var u = bai.dong[xong].o[0], dap = bai.dong[xong].o[1], ke = dinhKe(u), cam = khongDuocThem(), loi = [];
    if (laStack && daDuyetTruoc(u) && chon.length) { bao("sai", b(u) + " đã có ở dòng Duyệt rồi nên bỏ qua, không bỏ gì vào. Bấm " + b("Hoàn tác") + "."); return false; }
    for (var i = 0; i < chon.length; i++) {
      var v = chon[i];
      if (dap.indexOf(v) >= 0) continue;
      if (v === u) loi.push(b(v) + " là đỉnh vừa lấy ra");
      else if (ke.indexOf(v) < 0) loi.push(b(v) + (g.coHuong ? " không có mũi tên từ " + u + " tới" : " không nối với " + u));
      else if (cam.indexOf(v) >= 0) loi.push(b(v) + (laStack ? " đã duyệt rồi" : " đã vào queue rồi"));
    }
    if (loi.length) { bao("sai", loi.join("; ") + ". Bấm " + b("Hoàn tác") + " để bỏ ra."); return false; }
    if (chon.length < dap.length) { bao("sai", "Còn thiếu đỉnh. Nhìn các cạnh đi ra từ " + b(u) + " trên hình."); return false; }
    if (chon.join(" ") !== dap.join(" ")) {
      bao("sai", "Đủ đỉnh rồi nhưng sai thứ tự. " + (laStack ? "Đỉnh nhỏ phải nằm trên cùng, nên bỏ đỉnh <b>lớn vào trước</b>." : "Bỏ đỉnh <b>nhỏ vào trước</b>.")); return false;
    }

    var chu = laStack && daDuyetTruoc(u) ? b(u) + " đã duyệt rồi nên bỏ qua." : keLai(u) + " " + (dap.length
      ? "Thêm " + b(dap.slice().sort(DT.soSanhTen).join(", ")) + (laStack ? " lên trên, đỉnh nhỏ nằm trên cùng." : " vào cuối queue, đỉnh nhỏ trước.") : "Không thêm đỉnh nào.");
    xong++;
    daLay = false;
    chon = [];
    luu();
    ve();
    if (xong === bai.dong.length) baoXong(); else bao("dung", "<b>Bước " + xong + " đúng.</b> " + chu);
    return true;
  }
  function baoXong() {
    var con = cot(bai.dong.length).length;
    bao("dung", "<b>Xong.</b> " + bai.ket + (laStack && con ? " Các ô còn lại trong stack đều đã duyệt, lấy ra bỏ hết." : ""));
  }

  // ---------------------------------------------------------------
  // 4. NỐI NÚT
  // ---------------------------------------------------------------
  function layRa(cho) {                                         // bấm vào ô thứ mấy trong stack / queue
    if (cho > 0) { bao("sai", laStack ? "Stack chỉ lấy được <b>ô trên cùng</b>." : "Queue chỉ lấy được <b>ô đầu hàng</b>."); return; }
    if (daLay && !kiemTra()) return;                            // chấm bước vừa làm rồi mới lấy tiếp
    if (xong >= bai.dong.length) return;
    daLay = true;
    ve(null, true);
    if (xong === bai.dong.length - 1) kiemTra();                // đỉnh cuối cùng: không còn gì để bỏ vào nên xong luôn
  }
  function boVao(v) {
    if (xong >= bai.dong.length) return;
    if (!daLay) { kiemTra(); return; }
    if (chon.indexOf(v) >= 0) { bao("goi-y", b(v) + " vừa bỏ vào rồi."); return; }
    chon.push(v);
    $("du-kq").innerHTML = "";
    ve(v);
  }
  $("du-kho").addEventListener("click", function (e) {
    var n = e.target.closest("[data-cho]");
    if (n) layRa(+n.dataset.cho);
  });

  // Đỉnh trên hình: bấm hoặc kéo vào stack / queue
  var keo = null;               // { v: đỉnh, x, y: chỗ bắt đầu, bong: ô tròn đi theo con trỏ }
  function dinhTai(e) {
    var h = $("du-san")._dohoa;
    if (!h) return null;
    var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(h.svg.getScreenCTM().inverse());
    for (var v in h.nut) if (Math.hypot(h.nut[v].x - p.x, h.nut[v].y - p.y) < h.r + 5) return v;
    return null;
  }
  function trenKho(e) { var m = document.elementFromPoint(e.clientX, e.clientY); return !!(m && m.closest("#du-kho")); }
  function boKeo() {
    if (keo && keo.bong) keo.bong.remove();
    keo = null;
    $("du-kho").classList.remove("den");
  }
  $("du-san").addEventListener("pointerdown", function (e) {
    var v = e.button ? null : dinhTai(e);
    if (v !== null) { keo = { v: v, x: e.clientX, y: e.clientY, bong: null }; e.preventDefault(); }
  });
  window.addEventListener("pointermove", function (e) {
    if (!keo) return;
    if (!keo.bong) {
      if (Math.hypot(e.clientX - keo.x, e.clientY - keo.y) < 6) return;
      keo.bong = document.createElement("div");
      keo.bong.className = "dt-bong tron";
      keo.bong.textContent = keo.v;
      document.body.appendChild(keo.bong);
    }
    keo.bong.style.left = e.clientX + "px";
    keo.bong.style.top = e.clientY + "px";
    $("du-kho").classList.toggle("den", trenKho(e));
  });
  window.addEventListener("pointerup", function (e) {
    if (!keo) return;
    var v = keo.v, vao = !keo.bong || trenKho(e);               // không kéo đi đâu thì là bấm
    boKeo();
    if (vao) boVao(v);
  });
  window.addEventListener("pointercancel", boKeo);

  $("du-kiem-tra").onclick = kiemTra;
  $("du-goi-y").onclick = function () {
    if (!daLay) { kiemTra(); return; }
    var u = bai.dong[xong].o[0];
    bao("goi-y", laStack && daDuyetTruoc(u) ? b(u) + " đã có ở dòng Duyệt nên bỏ qua. Lấy tiếp ô trên cùng." : keLai(u) + " Đỉnh nào không có chú thích thì bỏ vào, " + (laStack ? "lớn" : "nhỏ") + " trước.");
  };
  $("du-lui").onclick = function () {                           // lùi đúng một thao tác
    if (chon.length) chon.pop();
    else if (daLay) daLay = false;
    else if (xong) { xong--; daLay = true; chon = bai.dong[xong].o[1].slice(); luu(); }
    $("du-kq").innerHTML = "";
    ve();
  };
  $("du-dap-an").onclick = function () { xong = bai.dong.length; daLay = false; chon = []; ve(); baoXong(); };   // chỉ xem, không lưu là đã làm
  $("du-lam-lai").onclick = function () { xong = 0; daLay = false; chon = []; luu(); $("du-kq").innerHTML = ""; ve(); };

  // BFS và DFS mở ở đây, các bài khác vẫn mở bằng bang.js
  var moBang = AV.tuLam.mo;
  AV.tuLam.mo = function (id, du, ma) {
    var laDuyet = id === "bfs" || id === "dfs";
    $("khu-duyet").hidden = !laDuyet;
    $("khu-do-thi").hidden = laDuyet;
    if (!laDuyet) { moBang(id, du, ma); return; }
    laStack = id === "dfs";
    bai = AV.tuLam.giai[id](du);
    g = DT.mau[du.g];
    ds = DT.dsDinh(g);
    maLuu = ma ? id + ":" + ma : "";
    xong = Math.min(docKho()[maLuu] || 0, bai.dong.length);
    daLay = false;
    chon = [];
    $("du-luat").innerHTML = laStack
      ? "<li>Bấm <b>ô trên cùng</b> của stack để lấy ra.</li><li>Bấm hoặc kéo đỉnh trên hình để <b>bỏ vào</b>, đỉnh lớn vào trước.</li>"
      : "<li>Bấm <b>ô đầu hàng</b> của queue để lấy ra.</li><li>Bấm hoặc kéo đỉnh trên hình để <b>bỏ vào</b>, đỉnh nhỏ vào trước.</li>";
    $("du-ghi").innerHTML = "Ghi vào vở <small>" + (laStack ? "mỗi cột là stack sau một bước, ô trên cùng lấy ra trước" : "mỗi dòng là một bước, ô xanh là đỉnh mới thêm") + "</small>";
    $("du-kq").innerHTML = "";
    ve();
    if (xong === bai.dong.length) baoXong();
  };
})();
