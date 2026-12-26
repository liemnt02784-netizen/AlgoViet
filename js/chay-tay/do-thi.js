// =====================================================================
// NĂM BÀI ĐỒ THỊ, TỰ ĐIỀN BẢNG TỪNG BƯỚC RỒI BẤM KIỂM TRA (trang stepbystep/)
//
// Phần 1. giai[id](du) làm sẵn bài, trả về
//   { hoi, cot: [[tên cột, loại]], dau: [ô của dòng Bắt đầu], dong: [{ o: [đáp án], giai: lời giải thích, gan, tt: màu hình }], cuoi: [{ nhan, loai, o }], ket }
//   loại ô: dinh (một đỉnh), day (nhiều đỉnh theo thứ tự), canh, so, lay (nút Lấy / Bỏ), kc (số, để trống nếu là ∞ hoặc đã chốt), duong
// Phần 2. chấm từng ô.   Phần 3. vẽ bảng và nối nút.
// Luật chọn (bằng nhau thì theo tên đỉnh) và đề mẫu giống js/thuat-toan/*.js.
// =====================================================================
(function () {
  var AV = window.AlgoViet, DT = AV.doThi, DH = AV.DoHoa, giai = {};
  function b(s) { return "<b>" + s + "</b>"; }
  function ten(ds) { return ds.length ? ds.join(" ") : "rỗng"; }

  // ---------------------------------------------------------------
  // 1. Giải bài
  // ---------------------------------------------------------------
  function duyet(du, laStack) {
    var g = DT.mau[du.g], tt = DT.ttMoi(), cho = [{ v: du.bd }], da = {}, thuTu = [], dong = [], n = DT.dsDinh(g).length, noi = g.coHuong ? "có mũi tên đi tới" : "kề";
    if (!laStack) da[du.bd] = true;
    function hang() { var r = cho.map(function (p) { return p.v; }); return laStack ? r.reverse() : r; }
    tt.dinh[du.bd] = "cho";
    var dau = DT.saoTT(tt);
    while (cho.length && !(laStack && thuTu.length === n)) {
      var p = laStack ? cho.pop() : cho.shift(), u = p.v, moi = [], loi;
      for (var k in tt.dinh) if (tt.dinh[k] === "dang") tt.dinh[k] = "xong";
      if (laStack && da[u]) loi = "Lấy " + u + " ở trên cùng. " + u + " đã duyệt rồi nên bỏ qua, không bỏ gì vào stack.";
      else {
        da[u] = true; thuTu.push(u); tt.dinh[u] = "dang";
        if (p.tu !== undefined) tt.canh[DH.khoaCanh(g, p.tu, u)] = "cay";
        DT.ke(g, u).forEach(function (q) { if (!da[q[0]] && moi.indexOf(q[0]) < 0) moi.push(q[0]); });
        if (laStack) moi.reverse();
        moi.forEach(function (v) { if (!laStack) da[v] = true; cho.push({ v: v, tu: u }); tt.dinh[v] = "cho"; });
        loi = "Lấy " + u + (laStack ? " ở trên cùng. " : " ở đầu hàng. ") + (moi.length
          ? "Các đỉnh " + noi + " chưa " + (laStack ? "duyệt" : "đánh dấu") + ", bỏ vào lần lượt: " + moi.join(", ") + "."
          : "Không còn đỉnh " + noi + " nào chưa " + (laStack ? "duyệt" : "đánh dấu") + " nên không bỏ thêm gì.");
      }
      dong.push({ o: [u, hang()], giai: loi + " Còn lại: " + ten(hang()) + ".", tt: DT.saoTT(tt) });
    }
    var kho = laStack ? "stack" : "queue";
    return {
      hoi: "Duyệt " + (laStack ? "DFS" : "BFS") + " từ đỉnh " + b(du.bd) + ". Mỗi bước ghi đỉnh lấy ra và những đỉnh còn trong " + kho + " sau khi bỏ các đỉnh kề vào. " +
        (laStack ? "Bỏ đỉnh lớn vào trước, ghi đỉnh trên cùng đầu tiên. Lấy trúng đỉnh đã duyệt vẫn tính một bước." : "Bỏ đỉnh nhỏ vào trước, ghi đỉnh đầu hàng đầu tiên.") + " Rỗng thì để trống.",
      cot: [["Lấy ra", "dinh"], [laStack ? "Stack (trên cùng trước)" : "Queue (đầu hàng trước)", "day"]], dau: ["", du.bd], ttDau: dau, dong: dong,
      cuoi: [{ nhan: "Thứ tự duyệt", loai: "day", o: thuTu }], ket: "Thứ tự duyệt: " + thuTu.join(" → ") + "."
    };
  }
  giai.bfs = function (du) { return duyet(du, false); };
  giai.dfs = function (du) { return duyet(du, true); };

  giai.prim = function (du) {
    var g = DT.mau[du.g], ds = DT.dsDinh(g), tt = DT.ttMoi(), trong = {}, tong = 0, dong = [], c;
    trong[du.bd] = true; tt.dinh[du.bd] = "nguon";
    var dau = DT.saoTT(tt);
    function ungVien() {
      var kq = [];
      ds.forEach(function (u) { if (trong[u]) DT.ke(g, u).forEach(function (p) { if (!trong[p[0]]) kq.push({ u: u, v: p[0], w: p[1] }); }); });
      return kq.sort(function (p, q) { return p.w - q.w || DT.soSanhTen(p.v, q.v) || DT.soSanhTen(p.u, q.u); });
    }
    while ((c = ungVien()).length) {
      var m = c[0]; trong[m.v] = true; tong += m.w; tt.dinh[m.v] = "xong"; tt.canh[DH.khoaCanh(g, m.u, m.v)] = "cay";
      dong.push({
        o: [[m.u, m.v], tong], tt: DT.saoTT(tt), gan: c.slice(1).filter(function (e) { return e.w === m.w; }).map(function (e) { return [e.u, e.v]; }),
        giai: "Các cạnh nối cây ra ngoài: " + c.map(function (e) { return e.u + e.v + "=" + e.w; }).join(", ") + ". Nhỏ nhất là " + m.u + m.v + ", tổng = " + (tong - m.w) + " + " + m.w + " = " + tong + "."
      });
    }
    return {
      hoi: "Tìm cây khung nhỏ nhất bằng Prim, bắt đầu từ " + b(du.bd) + ". Mỗi bước ghi cạnh được lấy và tổng trọng số tới lúc đó. Có nhiều cạnh nhỏ nhất thì lấy cạnh có đỉnh mới đứng trước theo tên.",
      cot: [["Cạnh lấy", "canh"], ["Tổng", "so"]], dau: ["", "0"], ttDau: dau, dong: dong, cuoi: [],
      ket: dong.length < ds.length - 1 ? "Đồ thị không liên thông, tổng trọng số phần nối được là " + tong + "." : "Cây khung nhỏ nhất có tổng trọng số " + tong + "."
    };
  };

  giai.kruskal = function (du) {
    var g = DT.mau[du.g], ds = DT.dsDinh(g), tt = DT.ttMoi(), nhom = {}, tong = 0, dem = 0, dong = [];
    ds.forEach(function (v) { nhom[v] = v; });
    var canh = g.canh.map(function (c) { var x = String(c[0]), y = String(c[1]), doi = DT.soSanhTen(x, y) > 0; return { u: doi ? y : x, v: doi ? x : y, w: c[2], k: DH.khoaCanh(g, x, y) }; });
    canh.sort(function (p, q) { return p.w - q.w || DT.soSanhTen(p.u, q.u) || DT.soSanhTen(p.v, q.v); });
    for (var i = 0; i < canh.length && dem < ds.length - 1; i++) {
      var e = canh[i], lay = nhom[e.u] !== nhom[e.v], cu = nhom[e.v], moi = nhom[e.u];
      if (lay) { tong += e.w; dem++; ds.forEach(function (v) { if (nhom[v] === cu) nhom[v] = moi; }); tt.dinh[e.u] = tt.dinh[e.v] = "vung"; }
      tt.canh[e.k] = lay ? "cay" : "bo";
      dong.push({
        o: [[e.u, e.v], lay ? "Lấy" : "Bỏ", tong], tt: DT.saoTT(tt), gan: canh.slice(i + 1).filter(function (c) { return c.w === e.w; }).map(function (c) { return [c.u, c.v]; }),
        giai: "Cạnh nhỏ nhất chưa xét là " + e.u + e.v + " = " + e.w + ". " + (lay ? e.u + " và " + e.v + " chưa nối với nhau nên lấy, tổng = " + tong + "." : e.u + " và " + e.v + " đã nối với nhau, thêm nữa sẽ tạo chu trình nên bỏ. Tổng vẫn là " + tong + ".")
      });
    }
    return {
      hoi: "Tìm cây khung nhỏ nhất bằng Kruskal. Mỗi bước ghi cạnh đang xét, lấy hay bỏ, và tổng tới lúc đó. Các cạnh bằng nhau thì xét theo thứ tự tên đỉnh. Đủ " + (ds.length - 1) + " cạnh thì dừng.",
      cot: [["Cạnh xét", "canh"], ["Lấy hay bỏ", "lay"], ["Tổng", "so"]], dau: ["", "", "0"], ttDau: DT.ttMoi(), dong: dong, cuoi: [],
      ket: dem < ds.length - 1 ? "Đồ thị không liên thông, tổng trọng số phần nối được là " + tong + "." : "Cây khung nhỏ nhất có tổng trọng số " + tong + "."
    };
  };

  giai.dijkstra = function (du) {
    var g = DT.mau[du.g], ds = DT.dsDinh(g), s = du.bd, dich = du.dich, tt = DT.ttMoi(), dist = {}, truoc = {}, xong = {}, dong = [], u;
    ds.forEach(function (v) { dist[v] = Infinity; tt.phu[v] = "∞"; }); dist[s] = 0; tt.phu[s] = "0"; tt.dinh[s] = "nguon"; if (dich) tt.dinh[dich] = "dich";
    var dau = DT.saoTT(tt);
    while (true) {
      u = null;
      ds.forEach(function (v) { if (!xong[v] && dist[v] < Infinity && (u === null || dist[v] < dist[u])) u = v; });
      if (u === null) break;
      var gan = ds.filter(function (v) { return !xong[v] && v !== u && dist[v] === dist[u]; }), loi = [], them = {};
      xong[u] = true; if (u !== s && u !== dich) tt.dinh[u] = "xong";
      if (truoc[u] !== undefined) tt.canh[DH.khoaCanh(g, truoc[u], u)] = "cay";
      DT.ke(g, u).forEach(function (p) {
        var v = p[0], moi = dist[u] + p[1]; if (xong[v]) return;
        if (u === dich) { if (moi < dist[v]) them[v] = Math.min(moi, them[v] || Infinity); return; }   // chốt đích là dừng, ai làm thêm một lượt cũng không sai
        loi.push(v + ": " + dist[u] + " + " + p[1] + " = " + moi + (moi < dist[v] ? "" : ", không nhỏ hơn " + dist[v] + " nên giữ nguyên"));
        if (moi < dist[v]) { dist[v] = moi; truoc[v] = u; if (v !== dich) tt.dinh[v] = "cho"; }
      });
      ds.forEach(function (v) { tt.phu[v] = dist[v] === Infinity ? "∞" : String(dist[v]); });
      dong.push({
        o: [u].concat(ds.map(function (v) { return xong[v] ? { chot: dist[v] } : dist[v] === Infinity ? { chot: null } : { so: dist[v], them: them[v] }; })), gan: gan, tt: DT.saoTT(tt),
        giai: "Đỉnh chưa chốt có số nhỏ nhất là " + u + " = " + dist[u] + ", chốt " + u + ". " + (u === dich ? "Đã tới đích nên dừng." : loi.length ? "Thử đi qua " + u + ": " + loi.join("; ") + "." : "Không còn đỉnh kề nào chưa chốt.")
      });
      if (u === dich) break;
    }
    var cuoi = [], ket = "Các số ở dưới mỗi đỉnh là khoảng cách ngắn nhất từ " + s + ".";
    if (dich && xong[dich]) {
      var duong = [dich], x = dich, cu = DT.saoTT(tt);
      for (var k in cu.canh) if (cu.canh[k] === "cay") delete cu.canh[k];
      while (truoc[x] !== undefined) { cu.canh[DH.khoaCanh(g, truoc[x], x)] = "duong"; x = truoc[x]; duong.unshift(x); }
      cuoi = [{ nhan: "Đường đi từ " + s + " đến " + dich, loai: "duong", o: duong, g: g, dai: dist[dich] }, { nhan: "Độ dài", loai: "so", o: dist[dich] }];
      ket = "Đường ngắn nhất: " + duong.join(" → ") + ", dài " + dist[dich] + ".";
    } else if (dich) ket = "Không có đường từ " + s + " đến " + dich + ".";
    return {
      hoi: "Tìm đường ngắn nhất từ " + b(s) + (dich ? " đến " + b(dich) : " đến mọi đỉnh") + ". Mỗi bước ghi đỉnh được chốt, rồi khoảng cách của các đỉnh còn lại sau khi thử đi qua nó. Đỉnh còn ∞ hoặc đã chốt thì để trống. Bằng nhau thì chốt theo thứ tự tên.",
      cot: [["Chốt", "dinh"]].concat(ds.map(function (v) { return [v, "kc"]; })), dau: [""].concat(ds.map(function (v) { return v === s ? "0" : "∞"; })), ttDau: dau, dong: dong, cuoi: cuoi, ket: ket, ttCuoi: cu
    };
  };

  // ---------------------------------------------------------------
  // 2. Chấm một ô: "dung", "sai", hoặc "trong" (chưa điền)
  // ---------------------------------------------------------------
  function gon(s) { return String(s).trim().toLowerCase(); }
  function tachDinh(chu, ds) {                             // "1 3 5", "1,3,5", "1 → 3 → 5", và "135" khi mọi tên đỉnh chỉ có một chữ
    var r = gon(chu).split(/[^\p{L}\p{N}_]+/u).filter(Boolean);
    return ds.every(function (v) { return v.length === 1; }) ? r.join("").split("") : r;
  }
  function cungCanh(chu, c, ds) {
    var p = tachDinh(chu, ds), x = gon(c[0]), y = gon(c[1]), lien = gon(chu).replace(/[^\p{L}\p{N}_]/gu, "");
    return p.length === 2 ? p[0] === x && p[1] === y || p[0] === y && p[1] === x : lien === x + y || lien === y + x;
  }
  function chamO(loai, dap, chu, ds, them) {
    var trong = !gon(chu === undefined ? "" : chu); chu = chu === undefined ? "" : chu;
    if (loai === "kc") {
      if (dap.so === undefined) return trong || chu.trim() === "∞" && dap.chot === null || dap.chot !== null && +chu === dap.chot ? "dung" : "sai";
      return trong ? "trong" : +chu === dap.so || +chu === dap.them ? "dung" : "sai";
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
    if (loai === "day") return ten(d);
    return loai === "canh" ? d.join("") : loai === "duong" ? d.join(" ") : String(d);
  }
  // tra[i][j] là chữ người học điền; các ô kết luận nằm ở dòng cuối cùng
  function cham(bai, ds, tra) {
    var o = bai.dong.map(function (d, i) { return d.o.map(function (dap, j) { return chamO(bai.cot[j][1], dap, (tra[i] || [])[j], ds); }); });
    var cuoi = bai.cuoi.map(function (c, j) { return chamO(c.loai, c.o, (tra[bai.dong.length] || [])[j], ds, c); });
    var het = o.concat([cuoi]), sai = -1;
    het.forEach(function (d, i) { if (sai < 0 && d.some(function (x) { return x !== "dung"; })) sai = i; });
    return { o: het, sai: sai, buocDung: o.filter(function (d) { return d.every(function (x) { return x === "dung"; }); }).length };
  }
  AV.tuLamDoThi = { giai: giai, cham: cham, chuDapAn: chuDapAn };

  // ---------------------------------------------------------------
  // 3. Bảng điền. Bài đang làm được nhớ trong trình duyệt theo từng đề.
  // ---------------------------------------------------------------
  var KHOA = "algoviet-tu-lam-do-thi", bai, du, ds, tra, khoa, lo;   // lo: đang xem đáp án
  function $(id) { return document.getElementById(id); }
  function thoat(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function kho() { try { return JSON.parse(localStorage.getItem(KHOA)) || {}; } catch (e) { return {}; } }
  function luu() { if (!khoa) return; var k = kho(); k[khoa] = tra; try { localStorage.setItem(KHOA, JSON.stringify(k)); } catch (e) { /* trình duyệt chặn lưu thì thôi */ } }

  function oNhap(loai, i, j, nhan) {
    var v = (tra[i] || [])[j] || "", ma = i + ":" + j;
    if (loai === "lay") return '<span class="dt-lay" data-o="' + ma + '" role="group" aria-label="' + nhan + '">' + ["Lấy", "Bỏ"].map(function (c) { return '<button type="button" data-lay="' + c + '" aria-pressed="' + (v === c) + '"' + (lo ? " disabled" : "") + ">" + c + "</button>"; }).join("") + "</span>";
    return '<input class="o-nhap" data-o="' + ma + '" value="' + thoat(v) + '" aria-label="' + nhan + '" autocomplete="off" autocapitalize="off" spellcheck="false"' + (loai === "so" || loai === "kc" ? ' inputmode="numeric"' : "") + (lo ? " readonly" : "") + ">";
  }
  function ve() {
    var cuoi = bai.dong.length;
    $("dt-hoi").innerHTML = bai.hoi;
    $("dt-bang").className = "dt-bang" + (bai.cot.length > 5 ? " dt-nhieu" : "");
    $("dt-bang").innerHTML = "<thead><tr><th>Bước</th>" + bai.cot.map(function (c) { return "<th>" + c[0] + "</th>"; }).join("") + '</tr></thead><tbody><tr class="dt-dau"><th>0</th>' + bai.dau.map(function (v) { return "<td>" + (v || "–") + "</td>"; }).join("") + "</tr>" +
      bai.dong.map(function (d, i) { return "<tr><th>" + (i + 1) + "</th>" + bai.cot.map(function (c, j) { return "<td>" + oNhap(c[1], i, j, "Bước " + (i + 1) + ", " + c[0]) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>";
    $("dt-cuoi").innerHTML = bai.cuoi.map(function (c, j) { return "<label><span>" + c.nhan + "</span>" + oNhap(c.loai, cuoi, j, c.nhan) + "</label>"; }).join("");
    $("dt-kq").innerHTML = "";
    $("dt-dap-an").disabled = lo;
    veHinh(0);
  }
  // hình tô theo những bước đã đúng liền nhau từ đầu
  function veHinh(soBuoc, xong) { DH.veDoThi($("dt-san"), DT.mau[du.g], xong && bai.ttCuoi || (soBuoc ? bai.dong[soBuoc - 1].tt : bai.ttDau), "", { rong: 440, cao: 310 }); }
  function o(i, j) { return document.querySelector('#khu-do-thi [data-o="' + i + ":" + j + '"]'); }
  function daDien(i) { return (tra[i] || []).some(function (v) { return v && v.trim(); }); }
  function bao(loai, chu) { $("dt-kq").innerHTML = '<div class="kq ' + loai + '">' + chu + "</div>"; }
  function tenDong(i) { return i === bai.dong.length ? "Phần kết luận" : "Bước " + (i + 1); }

  // Chỉ tô đúng / sai, chưa lộ đáp án. Ô để trống chỉ tô khi dòng đó đã điền.
  function kiemTra() {
    var k = cham(bai, ds, tra), n = bai.dong.length;
    k.o.forEach(function (d, i) { d.forEach(function (x, j) { o(i, j).classList.remove("kt-dung", "kt-sai"); if (daDien(i)) o(i, j).classList.add(x === "dung" ? "kt-dung" : "kt-sai"); }); });
    veHinh(k.sai < 0 ? n : Math.min(k.sai, n), k.sai < 0);
    if (k.sai < 0) { bao("dung", "<b>Đúng hết rồi.</b> " + bai.ket); return; }
    var dem = "Đúng " + k.buocDung + "/" + n + " bước. ";
    if (!daDien(k.sai)) { bao(k.sai ? "dung" : "goi-y", dem + "Điền tiếp " + b(tenDong(k.sai)) + "."); return; }
    var d = bai.dong[k.sai], chu = (tra[k.sai] || [])[0] || "", hoa = d && (d.gan || []).some(function (c) { return Array.isArray(c) ? cungCanh(chu, c, ds) : gon(c) === gon(chu); });
    bao("sai", dem + "Xem lại từ " + b(tenDong(k.sai)) + "." + (hoa ? " Lựa chọn của bạn cũng nhỏ nhất, nhưng đề yêu cầu bằng nhau thì theo thứ tự tên." : ""));
  }
  function goiY() {
    var k = cham(bai, ds, tra);
    if (k.sai < 0) { kiemTra(); return; }
    bao("goi-y", b(tenDong(k.sai) + ".") + " " + (k.sai === bai.dong.length ? bai.ket : bai.dong[k.sai].giai));
    var j = k.o[k.sai].findIndex(function (x) { return x !== "dung"; }), m = o(k.sai, j); if (m.focus) m.focus({ preventScroll: true });
  }
  function xemDapAn() {
    var k = cham(bai, ds, tra); lo = true; ve();
    k.o.forEach(function (d, i) { d.forEach(function (x, j) {
      var m = o(i, j), loai = i < bai.dong.length ? bai.cot[j][1] : bai.cuoi[j].loai, dap = i < bai.dong.length ? bai.dong[i].o[j] : bai.cuoi[j].o;
      m.classList.add(x === "dung" ? "kt-dung" : "kt-sai");
      if (x !== "dung") m.insertAdjacentHTML("afterend", '<em class="kt-dap-an">' + chuDapAn(loai, dap) + "</em>");
    }); });
    veHinh(bai.dong.length, true);
    bao("goi-y", "Bạn làm đúng " + k.buocDung + "/" + bai.dong.length + " bước. Chữ xanh là đáp án. " + bai.ket);
  }

  // mở một đề: ma = tên để nhớ bài làm (đồ thị tự nhập thì để trống, không nhớ)
  AV.tuLamDoThi.mo = function (id, duLieu, ma) {
    du = duLieu; ds = DT.dsDinh(DT.mau[du.g]); bai = giai[id](du); khoa = ma ? id + ":" + ma : ""; lo = false;
    tra = khoa && kho()[khoa] || []; ve();
  };
  $("dt-kiem-tra").onclick = kiemTra;
  $("dt-goi-y").onclick = goiY;
  $("dt-dap-an").onclick = xemDapAn;
  $("dt-lam-lai").onclick = function () { tra = []; lo = false; luu(); ve(); };
  function ghi(ma, v) {
    var p = ma.split(":"), i = +p[0], j = +p[1];
    while (tra.length <= i) tra.push([]);
    for (var k = 0; k <= j; k++) if (tra[i][k] === undefined) tra[i][k] = "";
    tra[i][j] = v; o(i, j).classList.remove("kt-dung", "kt-sai"); luu();
  }
  $("khu-do-thi").addEventListener("input", function (e) { if (e.target.dataset.o) ghi(e.target.dataset.o, e.target.value); });
  $("khu-do-thi").addEventListener("click", function (e) {
    var t = e.target.closest("[data-lay]"); if (!t || lo) return;
    t.parentNode.querySelectorAll("button").forEach(function (n) { n.setAttribute("aria-pressed", n === t); });
    ghi(t.parentNode.dataset.o, t.dataset.lay);
  });
  $("khu-do-thi").addEventListener("keydown", function (e) {   // Enter: sang ô kế
    if (e.key !== "Enter" || e.isComposing || !e.target.matches("input[data-o]")) return;
    var o = [].slice.call(document.querySelectorAll("#khu-do-thi input[data-o]")), ke = o[o.indexOf(e.target) + 1];
    e.preventDefault(); if (ke) ke.focus(); else kiemTra();
  });

  // Đăng ký vào danh sách bài của trang
  function them(id, tenBai) { var dv = AV.thuatToan[id].dauVao, cach = {}; cach[Object.keys(AV.thuatToan[id].cachLam)[0]] = { ten: tenBai }; AV.chayTay[id] = { ten: tenBai, doThi: true, mau: dv.mau, cach: cach }; }
  them("bfs", "BFS"); them("dfs", "DFS"); them("prim", "Prim"); them("kruskal", "Kruskal"); them("dijkstra", "Dijkstra");
})();
