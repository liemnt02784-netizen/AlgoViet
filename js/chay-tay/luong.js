// =====================================================================
// LUỒNG CỰC ĐẠI trên trang Step by step. Mỗi lần lặp có 4 việc nhỏ, mỗi lúc chỉ hiện một việc:
//   1. Tìm đường: bấm đỉnh trên hình đi từ nguồn tới đích
//   2. Tìm số nhỏ nhất trên đường
//   3. Trừ số đó trên đường đi, cộng vào chiều ngược lại (chỉ hiện các cạnh của đường)
//   4. Cộng vào tổng luồng
// Hết đường thì bấm "Hết đường".
//
// Đáp án lấy từ AlgoViet.tuLam.giai["luong-cuc-dai"] (do-thi.js):
//   dong[i].o = [dãy BFS, đường, số nhỏ nhất, tổng, rồi mỗi cạnh một ô { so: số mới, cu: số cũ }]
// Cách đọc file: 1. Trạng thái  2. Vẽ  3. Chấm  4. Nối nút
// =====================================================================
(function () {
  var AV = window.AlgoViet, DT = AV.doThi, DH = AV.DoHoa;
  var KHOA = "algoviet-tu-lam-luong";
  var TEN_VIEC = ["Tìm đường", "Số nhỏ nhất", "Trừ và cộng", "Tổng luồng"];

  function $(id) { return document.getElementById(id); }
  function b(s) { return "<b>" + s + "</b>"; }

  // ---------------------------------------------------------------
  // 1. TRẠNG THÁI
  // ---------------------------------------------------------------
  var bai, s, t;              // lời giải, đỉnh nguồn, đỉnh đích
  var lan = 0;                // số lần lặp đã làm xong
  var viec = 0;               // việc đang làm trong lần này: 0, 1, 2, 3
  var duong = [];             // các đỉnh đang chọn, bắt đầu từ s
  var maLuu = "";

  function docKho() { try { return JSON.parse(localStorage.getItem(KHOA)) || {}; } catch (e) { return {}; } }
  function luu() {
    if (!maLuu) return;
    var k = docKho();
    k[maLuu] = lan;
    try { localStorage.setItem(KHOA, JSON.stringify(k)); } catch (e) { /* trình duyệt chặn lưu thì thôi */ }
  }
  function het() { return lan >= bai.dong.length; }
  function dapDuong() { return bai.dong[lan].o[1]; }
  function nhoNhat() { return bai.dong[lan].o[2]; }
  function tongCu() { return lan ? bai.dong[lan - 1].o[3] : 0; }

  // Ô của cạnh u → v ở lần này: { so: số mới, cu: số cũ }. Không có cạnh thì trả về null.
  function canh(u, v) {
    for (var j = 4; j < bai.cot.length; j++) if (bai.cot[j][0] === u + "→" + v) return bai.dong[lan].o[j];
    return null;
  }

  // ---------------------------------------------------------------
  // 2. VẼ
  // ---------------------------------------------------------------
  function veHinh() {
    var h, tt;
    if (het()) h = bai.veCuoi;
    else if (viec === 3) h = bai.dong[lan].ve;                  // đã trừ xong: hình có số mới
    else if (viec > 0) h = bai.dong[lan].veDuong;
    else h = lan ? bai.dong[lan - 1].ve : bai.veDau;
    tt = DT.saoTT(h.tt);
    if (!het() && viec === 0) {
      for (var i = 0; i < duong.length; i++) {
        if (duong[i] !== s && duong[i] !== t) tt.dinh[duong[i]] = "dang";
        if (i) tt.canh[duong[i - 1] + ">" + duong[i]] = "duong";
      }
    }
    DH.veMangLuong($("lu-san"), h.g, tt, "", 600, 460);
  }

  function o(ma, nhan) { return '<input class="o-nhap" data-lu="' + ma + '" type="text" inputmode="numeric" autocomplete="off" aria-label="' + nhan + '">'; }

  // Hàng ô vuông: 0 → 1 → 3 → 5
  function veDuong(ds, thieu) {
    var h = '<div class="lu-duong">';
    for (var i = 0; i < ds.length; i++) h += (i ? "<i>→</i>" : "") + "<b>" + ds[i] + "</b>";
    return h + (thieu ? '<i>→</i><b class="trong">?</b>' : "") + "</div>";
  }

  function veViec() {
    var h = "", i, u, v, d;
    if (het()) { $("lu-viec").innerHTML = ""; return; }
    d = dapDuong();
    if (viec === 0) {
      h = "<p>Bấm các đỉnh trên hình để đi từ " + b(s) + " tới " + b(t) + ". Chỉ đi được cạnh còn số <b>lớn hơn 0</b>.</p>" + veDuong(duong, duong[duong.length - 1] !== t);
    } else if (viec === 1) {
      h = "<p>Các số trên đường vừa tìm. Số nào nhỏ nhất?</p><div class=\"lu-so\">";
      for (i = 1; i < d.length; i++) h += "<span>" + d[i - 1] + " → " + d[i] + "<b>" + canh(d[i - 1], d[i]).cu + "</b></span>";
      h += '</div><label class="lu-dong"><span>Số nhỏ nhất =</span>' + o("nho", "Số nhỏ nhất") + "</label>";
    } else if (viec === 2) {
      h = "<p>Đường đi thì <b>trừ " + nhoNhat() + "</b>, chiều ngược lại thì <b>cộng " + nhoNhat() + "</b>.</p><div class=\"lu-tru\"><strong>Đường đi</strong><strong>Chiều ngược</strong>";
      for (i = 1; i < d.length; i++) {
        u = d[i - 1]; v = d[i];
        h += "<label><small>" + u + " → " + v + "</small><span>" + canh(u, v).cu + " − " + nhoNhat() + " =</span>" + o(u + ">" + v, u + " tới " + v) + "</label>";
        h += "<label><small>" + v + " → " + u + "</small><span>" + canh(v, u).cu + " + " + nhoNhat() + " =</span>" + o(v + ">" + u, v + " tới " + u) + "</label>";
      }
      h += "</div>";
    } else {
      h = "<p>Cộng số nhỏ nhất của lần này vào tổng.</p><label class=\"lu-dong\"><span>Tổng luồng = " + tongCu() + " + " + nhoNhat() + " =</span>" + o("tong", "Tổng luồng") + "</label>";
    }
    $("lu-viec").innerHTML = h;
  }

  function veVo() {
    var h = "<tr><th>Lần</th><th>Đường đi</th><th>Nhỏ nhất</th><th>Tổng</th></tr>";
    for (var i = 0; i < lan; i++) {
      var d = bai.dong[i].o;
      h += "<tr><td>" + (i + 1) + "</td><td>" + (d[1].length ? d[1].join(" → ") : "Hết đường") + "</td><td>" + (d[1].length ? d[2] : "–") + "</td><td>" + d[3] + "</td></tr>";
    }
    $("lu-vo").innerHTML = h;
    $("lu-ghi").hidden = $("lu-vo").hidden = lan === 0;
  }

  function ve() {
    var h = "", xong = het();
    for (var i = 0; i < 4; i++) h += '<li class="' + (i === viec ? "dang" : i < viec ? "xong" : "") + '"' + (i === viec ? ' aria-current="step"' : "") + "><b>" + (i + 1) + "</b>" + TEN_VIEC[i] + "</li>";
    $("lu-buoc").innerHTML = h;
    $("lu-buoc").hidden = xong;
    $("lu-ten").textContent = xong ? "Kết quả" : "Lần " + (lan + 1);
    $("lu-kiem-tra").hidden = $("lu-goi-y").hidden = $("lu-dap-an").hidden = xong;
    $("lu-het").hidden = xong || viec !== 0;
    $("lu-lui").disabled = !lan && !viec && duong.length === 1;
    veHinh(); veViec(); veVo();
    var dau = $("lu-viec").querySelector("input");
    if (dau && window.innerWidth > 900) dau.focus({ preventScroll: true });   // máy tính: gõ được luôn
  }
  function bao(loai, chu) { $("lu-kq").innerHTML = '<div class="kq ' + loai + '">' + chu + "</div>"; }

  // ---------------------------------------------------------------
  // 3. CHẤM
  // ---------------------------------------------------------------
  function dung(chu) {                                          // xong một việc thì sang việc kế
    viec++;
    if (viec === 4) { viec = 0; lan++; duong = [s]; luu(); }
    ve();
    bao("dung", "<b>Đúng.</b> " + chu);
  }
  function xongHet() { bao("dung", "<b>Xong.</b> " + bai.ket); }

  function chamDuong() {
    var d = dapDuong();
    if (duong[duong.length - 1] !== t) { bao("sai", "Chưa tới " + b(t) + ". Đi tiếp, hoặc bấm " + b("Hết đường") + " nếu không còn đường nào."); return; }
    if (duong.join(" ") === d.join(" ")) { dung("Đường " + d.join(" → ") + ". Giờ tìm số nhỏ nhất trên đường này."); return; }
    bao("sai", duong.length > d.length
      ? "Đường này đi được nhưng chưa ngắn nhất. BFS tìm đường <b>ít cạnh nhất</b>. Bấm " + b("Hoàn tác") + " để đi lại."
      : "Đường này đi được, nhưng BFS xét <b>đỉnh nhỏ trước</b> nên ra đường khác. Bấm " + b("Hoàn tác") + " để đi lại.");
  }

  // Chấm một ô số, tô xanh hoặc đỏ. Trả về true nếu đúng.
  function chamO(n, dap) {
    var chu = n.value.trim(), ok = /^\d+$/.test(chu) && +chu === dap;
    n.classList.remove("kt-dung", "kt-sai");
    if (chu) n.classList.add(ok ? "kt-dung" : "kt-sai");
    return ok;
  }

  function kiemTra() {
    if (het()) return;
    if (viec === 0) { chamDuong(); return; }
    var ds = $("lu-viec").querySelectorAll("input"), sai = 0, trong = 0, m = nhoNhat();
    for (var i = 0; i < ds.length; i++) {
      var ma = ds[i].dataset.lu, p = ma.split(">"), dap = ma === "nho" ? m : ma === "tong" ? tongCu() + m : canh(p[0], p[1]).so;
      if (!ds[i].value.trim()) trong++;
      else if (!chamO(ds[i], dap)) sai++;
    }
    if (sai) { bao("sai", viec === 1 ? "Chưa đúng, nhìn lại các số ở trên." : "Ô đỏ tính sai, tính lại nhé."); return; }
    if (trong) { bao("goi-y", viec === 2 ? "Còn " + trong + " ô chưa điền." : "Điền số vào ô rồi bấm " + b("Kiểm tra") + "."); return; }
    if (viec === 1) dung("Đường này đưa thêm được nhiều nhất " + b(m) + ".");
    else if (viec === 2) dung("Số trên hình đã đổi theo. Cạnh còn 0 thì không đi được nữa.");
    else dung("Tổng luồng là " + b(tongCu() + m) + ". Tìm đường khác trên hình mới.");
  }

  function hetDuong() {
    if (dapDuong().length) { bao("sai", "Vẫn còn đường từ " + b(s) + " tới " + b(t) + ". Tìm các cạnh còn số lớn hơn 0."); return; }
    lan++;
    luu();
    ve();
    xongHet();
  }

  // ---------------------------------------------------------------
  // 4. NỐI NÚT
  // ---------------------------------------------------------------
  function diToi(v) {                                           // bấm một đỉnh trên hình
    if (het() || viec !== 0) return;
    var u = duong[duong.length - 1];
    if (u === t || v === u) return;
    if (duong.indexOf(v) >= 0) { bao("sai", b(v) + " đã đi qua rồi."); return; }
    var c = canh(u, v);
    if (!c || !c.cu) { bao("sai", c ? "Từ " + b(u) + " tới " + b(v) + " đang là <b>0</b> nên không đi được." : "Không có cạnh từ " + b(u) + " tới " + b(v) + "."); return; }
    duong.push(v);
    $("lu-kq").innerHTML = "";
    ve();
    if (v === t) chamDuong();
  }
  $("lu-san").addEventListener("click", function (e) {
    var h = this._dohoa;
    if (!h) return;
    var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(h.svg.getScreenCTM().inverse());
    for (var v in h.nut) if (Math.hypot(h.nut[v].x - p.x, h.nut[v].y - p.y) < h.r + 5) { diToi(v); return; }
  });
  $("lu-viec").addEventListener("keydown", function (e) {       // Enter: sang ô trống kế, hết ô thì chấm
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    var ds = this.querySelectorAll("input");
    for (var i = 0; i < ds.length; i++) if (!ds[i].value.trim()) { ds[i].focus(); return; }
    kiemTra();
  });
  $("lu-viec").addEventListener("input", function (e) { e.target.classList.remove("kt-dung", "kt-sai"); });
  $("lu-kiem-tra").onclick = kiemTra;
  $("lu-het").onclick = hetDuong;
  $("lu-goi-y").onclick = function () {
    var d = dapDuong(), chu;
    if (viec === 0) chu = bai.dong[lan].giai[0] + (d.length ? "" : " Bấm " + b("Hết đường") + ".");
    else if (viec === 1) chu = "So từng số ở trên, lấy số bé nhất.";
    else if (viec === 2) chu = "Ví dụ " + d[0] + " → " + d[1] + ": " + canh(d[0], d[1]).cu + " − " + nhoNhat() + " = " + canh(d[0], d[1]).so + ".";
    else chu = bai.dong[lan].giai[3];
    bao("goi-y", chu);
  };
  $("lu-lui").onclick = function () {
    if (viec) { viec--; duong = dapDuong().slice(); }
    else if (duong.length > 1) duong.pop();
    else if (lan) { lan--; viec = dapDuong().length ? 3 : 0; duong = viec ? dapDuong().slice() : [s]; luu(); }
    $("lu-kq").innerHTML = "";
    ve();
  };
  $("lu-dap-an").onclick = function () { lan = bai.dong.length; viec = 0; duong = [s]; ve(); xongHet(); };   // chỉ xem, không lưu là đã làm
  $("lu-lam-lai").onclick = function () { lan = 0; viec = 0; duong = [s]; luu(); $("lu-kq").innerHTML = ""; ve(); };

  // Bài luồng mở ở đây, các bài khác mở như cũ
  var moCu = AV.tuLam.mo;
  AV.tuLam.mo = function (id, du, ma) {
    var laLuong = id === "luong-cuc-dai";
    $("khu-luong").hidden = !laLuong;
    if (!laLuong) { moCu(id, du, ma); return; }
    $("khu-do-thi").hidden = $("khu-duyet").hidden = true;
    bai = AV.tuLam.giai[id](du);
    s = String(du.s); t = String(du.t);
    maLuu = ma || "";
    lan = Math.min(docKho()[maLuu] || 0, bai.dong.length);
    viec = 0;
    duong = [s];
    $("lu-kq").innerHTML = "";
    ve();
    if (het()) xongHet();
  };
})();
