// =====================================================================
// KIỂM TRA TỰ LUẬN, phần tính toán: ra đề, tính đáp án, chấm điểm.
// File này không đụng tới giao diện. Thang điểm theo đề thi cuối kỳ:
//   Câu 1. Sắp xếp    1.0 = từng bước 0.5 + code 0.5
//   Câu 2. Cây AVL    1.5 = dựng cây 1.0 (cây 0.75 + số lần xoay 0.25) + xóa x 0.25 + xóa y 0.25
//   Câu 3. Hungarian  1.5 = min dòng 0.25 + min cột 0.25 + hai lần "min chưa phủ" 0.5 + kết luận 0.5
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };

  function ngauNhien(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function daySo(n, min, max) {              // n số khác nhau
    var ds = [];
    while (ds.length < n) { var x = ngauNhien(min, max); if (ds.indexOf(x) < 0) ds.push(x); }
    return ds;
  }

  // ==================================================================
  // CÂU 1. SẮP XẾP: mỗi hàm trả về [[tên bước, mảng sau bước đó], ...]
  // Cách chạy giống hệt code đang hiện ở trang học của từng thuật toán.
  // ==================================================================
  var SAP_XEP = {
    "insertion-sort": { ten: "Insertion Sort", soPhanTu: 7, hoi: "Ghi mảng sau mỗi lần chèn xong a[i].", buoc: function (a, ghi) {
      for (var i = 1; i < a.length; i++) {
        var x = a[i], k;
        for (k = i; k > 0 && a[k - 1] > x; k--) a[k] = a[k - 1];
        a[k] = x; ghi("i = " + i);
      }
    } },
    "shell-sort": { ten: "Shell Sort", soPhanTu: 8, hoi: "Khoảng cách d = n/2, n/4, …, 1. Ghi mảng sau mỗi giá trị d.", buoc: function (a, ghi) {
      for (var d = Math.floor(a.length / 2); d > 0; d = Math.floor(d / 2)) {
        for (var i = d; i < a.length; i++) {
          var x = a[i], j = i;
          while (j >= d && a[j - d] > x) { a[j] = a[j - d]; j -= d; }
          a[j] = x;
        }
        ghi("d = " + d);
      }
    } },
    "heap-sort": { ten: "Heap Sort", soPhanTu: 6, hoi: "Dựng Max Heap trước. Sau đó mỗi lần: đổi a[0] với phần tử cuối rồi heapify lại, ghi mảng sau khi heapify xong.", buoc: function (a, ghi) {
      function vun(n, i) {
        var lon = i, l = 2 * i + 1, r = l + 1;
        if (l < n && a[l] > a[lon]) lon = l;
        if (r < n && a[r] > a[lon]) lon = r;
        if (lon !== i) { doi(a, i, lon); vun(n, lon); }
      }
      var n = a.length, i;
      for (i = Math.floor(n / 2) - 1; i >= 0; i--) vun(n, i);
      ghi("Max Heap");
      for (i = n - 1; i >= 1; i--) { doi(a, 0, i); vun(i, 0); ghi("Lần " + (n - i)); }
    } },
    "quick-sort": { ten: "Quick Sort", soPhanTu: 7, hoi: "Pivot là phần tử giữa a[(l+r)/2]. Chia xong thì xử lý đoạn bên phải trước, đoạn bên trái sau. Ghi mảng sau mỗi lần chia.", buoc: function (a, ghi) {
      var lan = 0;
      (function chia(l, r) {
        var p = a[Math.floor((l + r) / 2)], i = l, j = r;
        while (i < j) {
          while (a[i] < p) i++;
          while (a[j] > p) j--;
          if (i <= j) { doi(a, i, j); i++; j--; }
        }
        ghi("Lần chia " + (++lan));
        if (i < r) chia(i, r);
        if (l < j) chia(l, j);
      })(0, a.length - 1);
    } },
    "merge-sort": { ten: "Merge Sort", soPhanTu: 7, hoi: "Bản đệ quy: chia ở giữa, làm nửa trái trước, nửa phải sau. Ghi cả mảng sau mỗi lần trộn.", buoc: function (a, ghi) {
      var lan = 0;
      (function tron(l, r) {
        if (l >= r) return;
        var m = Math.floor((l + r) / 2);
        tron(l, m); tron(m + 1, r);
        var doan = a.slice(l, r + 1).sort(function (x, y) { return x - y; });
        for (var t = 0; t < doan.length; t++) a[l + t] = doan[t];
        ghi("Lần trộn " + (++lan));
      })(0, a.length - 1);
    } },
    "radix-sort": { ten: "Radix Sort", soPhanTu: 8, max: 999, hoi: "Ghi mảng sau mỗi lần xếp theo một chữ số.", buoc: function (a, ghi) {
      var ten = ["Hàng đơn vị", "Hàng chục", "Hàng trăm", "Hàng nghìn", "Hàng chục nghìn"], max = Math.max.apply(null, a);
      for (var v = 1, t = 0; Math.floor(max / v) > 0; v *= 10, t++) {
        var xo = [[], [], [], [], [], [], [], [], [], []], ra = [];
        a.forEach(function (x) { xo[Math.floor(x / v) % 10].push(x); });
        xo.forEach(function (o) { ra = ra.concat(o); });
        for (var i = 0; i < ra.length; i++) a[i] = ra[i];
        ghi(ten[t] || "Chữ số thứ " + (t + 1));
      }
    } }
  };
  function doi(a, i, j) { var t = a[i]; a[i] = a[j]; a[j] = t; }

  function buocSapXep(alg, mang) {
    var a = mang.slice(), ds = [];
    SAP_XEP[alg].buoc(a, function (ten) { ds.push([ten, a.slice()]); });
    return ds;
  }
  function deSapXep(alg) {
    var cac = Object.keys(SAP_XEP);
    if (!SAP_XEP[alg]) alg = cac[ngauNhien(0, cac.length - 1)];
    var t = SAP_XEP[alg];
    return { alg: alg, a: daySo(t.soPhanTu, t.max ? 5 : 1, t.max || 60) };
  }
  function docSo(s) { return (String(s).match(/-?\d+/g) || []).map(Number); }
  // tra: các dòng người học gõ. Mỗi dòng đúng được chia đều 0.5 điểm
  function chamBuoc(de, tra) {
    var dapAn = buocSapXep(de.alg, de.a), dung = 0;
    var dong = dapAn.map(function (b, i) {
      var ok = docSo(tra[i] || "").join(" ") === b[1].join(" ");
      if (ok) dung++;
      return { ten: b[0], dung: ok, dapAn: b[1] };
    });
    return { diem: 0.5 * dung / dapAn.length, dung: dung, tong: dapAn.length, dong: dong };
  }

  // ==================================================================
  // CÂU 2. CÂY AVL. Nút: { k, l, r }
  // ==================================================================
  function cao(n) { return n ? 1 + Math.max(cao(n.l), cao(n.r)) : 0; }
  function bf(n) { return cao(n.l) - cao(n.r); }
  function sao(n) { return n ? { k: n.k, l: sao(n.l), r: sao(n.r) } : null; }
  function chuoi(n) { return n ? "(" + n.k + chuoi(n.l) + chuoi(n.r) + ")" : "-"; }   // để so sánh hai cây
  function trungTu(n) { return n ? trungTu(n.l).concat(n.k, trungTu(n.r)) : []; }
  function tim(n, k) { return !n ? null : n.k === k ? n : tim(n.l, k) || tim(n.r, k); }
  // Thay cả nhánh có gốc k bằng nhánh mới (không sửa cây cũ)
  function thay(n, k, f) { return !n ? null : n.k === k ? f(n) : { k: n.k, l: thay(n.l, k, f), r: thay(n.r, k, f) }; }

  function xoay(cay, k, huong) {              // huong: "trai" hoặc "phai". Không xoay được thì trả về null
    var n = tim(cay, k), p = n && (huong === "phai" ? n.l : n.r);
    if (!p) return null;
    return thay(cay, k, function (r) {
      return huong === "phai" ? { k: p.k, l: p.l, r: { k: r.k, l: p.r, r: r.r } } : { k: p.k, l: { k: r.k, l: r.l, r: p.l }, r: p.r };
    });
  }
  function laAVL(cay, khoa) {
    var ds = trungTu(cay), chuan = khoa.slice().sort(function (a, b) { return a - b; });
    return ds.join() === chuan.join() && (function can(n) { return !n || (Math.abs(bf(n)) <= 1 && can(n.l) && can(n.r)); })(cay);
  }
  // Tìm nút lệch thấp nhất rồi xoay, lặp tới khi cân bằng. Ghi lại từng lần xoay đơn.
  function canBang(cay) {
    var lan = [];
    function lech(n) { return !n ? null : lech(n.l) || lech(n.r) || (Math.abs(bf(n)) > 1 ? n : null); }
    function lam(k, huong, loai) { cay = xoay(cay, k, huong); lan.push({ k: k, huong: huong, loai: loai, cay: cay }); }
    for (var r = lech(cay); r; r = lech(cay)) {
      if (bf(r) > 1) {
        var lr = bf(r.l) < 0;
        if (lr) lam(r.l.k, "trai", "LR");
        lam(r.k, "phai", lr ? "LR" : "LL");
      } else {
        var rl = bf(r.r) > 0;
        if (rl) lam(r.r.k, "phai", "RL");
        lam(r.k, "trai", rl ? "RL" : "RR");
      }
    }
    return { cay: cay, lan: lan };
  }
  function chenThuong(n, x) { return !n ? { k: x, l: null, r: null } : x < n.k ? { k: n.k, l: chenThuong(n.l, x), r: n.r } : { k: n.k, l: n.l, r: chenThuong(n.r, x) }; }
  function chen(cay, x) { return canBang(chenThuong(cay, x)); }
  function dungCay(ds) {                      // đáp án câu a: từng số một
    var cay = null;
    return ds.map(function (x) { var kq = chen(cay, x); cay = kq.cay; return { x: x, cay: cay, lan: kq.lan }; });
  }
  // Bỏ nút k. Nút có hai con thì cần the = nút thế mạng (chép giá trị lên rồi bỏ nút đó)
  function boNut(cay, k, the) {
    var n = tim(cay, k);
    if (!n) return null;
    if (!n.l || !n.r) return { cay: thay(cay, k, function (r) { return r.l || r.r; }) };
    var m = the === undefined ? null : tim(cay, the);
    if (!m || m === n || (m.l && m.r)) return null;
    // bỏ nút thế mạng trước, rồi đổi giá trị nút k thành giá trị thế mạng
    return { cay: thay(thay(cay, the, function (r) { return r.l || r.r; }), k, function (r) { return { k: the, l: r.l, r: r.r }; }) };
  }
  function xoa(cay, x) {                      // theo slide: thế mạng là nút NHỎ NHẤT của cây con phải
    var n = tim(cay, x), the;
    if (n.l && n.r) { the = n.r; while (the.l) the = the.l; the = the.k; }
    var tho = boNut(cay, x, the).cay, kq = canBang(tho);
    return { x: x, the: the, cay: kq.cay, lan: kq.lan };
  }

  function deAVL() {
    for (var thu = 0; ; thu++) {
      var ds = daySo(9, 1, 99), buoc = dungCay(ds), so = demXoay(buoc), cay = buoc[ds.length - 1].cay;
      if (so < 4 || so > 7) continue;
      // câu b: xóa nút có hai con. Câu c: ưu tiên nút xóa xong phải xoay
      var haiCon = ds.filter(function (k) { var n = tim(cay, k); return n.l && n.r; });
      var x = haiCon[ngauNhien(0, haiCon.length - 1)], cayB = xoa(cay, x).cay;
      var phaiXoay = ds.filter(function (k) { return k !== x && xoa(cayB, k).lan.length; });
      if (phaiXoay.length) return { ds: ds, x: x, y: phaiXoay[ngauNhien(0, phaiXoay.length - 1)] };
    }
  }
  function demXoay(buoc) { return buoc.reduce(function (t, b) { return t + b.lan.length; }, 0); }

  // Đọc cây người học vẽ. v = { nut: { "40": {x, y} }, canh: [[40, 20], ...] }
  // Nút nằm cao hơn là cha, con nằm lệch trái là con trái. Trả về { cay } hoặc { loi }.
  function docCay(v) {
    var khoa = Object.keys(v.nut).map(Number), con = {}, cha = {}, loi = "";
    if (!khoa.length) return { loi: "Chưa có node nào trong khung." };
    khoa.forEach(function (k) { con[k] = { l: null, r: null }; });
    v.canh.forEach(function (c) {
      if (loi) return;
      var a = c[0], b = c[1], A = v.nut[a], B = v.nut[b];
      if (Math.abs(A.y - B.y) < 0.03) { loi = "Node " + a + " và " + b + " nằm ngang nhau, chưa rõ node nào là cha. Kéo node cha lên cao hơn."; return; }
      if (A.y > B.y) { var t = a; a = b; b = t; A = v.nut[a]; B = v.nut[b]; }
      if (cha[b] !== undefined) { loi = "Node " + b + " đang nối với hai node cha (" + cha[b] + " và " + a + ")."; return; }
      var ben = B.x < A.x ? "l" : "r";
      if (con[a][ben] !== null) { loi = "Node " + a + " đang có hai con cùng nằm bên " + (ben === "l" ? "trái" : "phải") + " (" + con[a][ben] + " và " + b + ")."; return; }
      cha[b] = a; con[a][ben] = b;
    });
    if (loi) return { loi: loi };
    var goc = khoa.filter(function (k) { return cha[k] === undefined; });
    if (goc.length > 1) return { loi: "Còn node chưa nối vào cây: các node " + goc.join(", ") + " đều không có cha." };
    return { cay: (function dung(k) { return k === null ? null : { k: k, l: dung(con[k].l), r: dung(con[k].r) }; })(goc[0]) };
  }
  // So cây đã vẽ với cây đúng. Trả về { dung, loi }, lời chỉ nói sai kiểu gì, không lộ đáp án
  function soCay(cay, da, viec) {
    if (chuoi(cay) === chuoi(da)) return { dung: true, loi: "" };
    var ds = trungTu(cay), can = trungTu(da), thieu = can.filter(function (k) { return ds.indexOf(k) < 0; }), du = ds.filter(function (k) { return can.indexOf(k) < 0; });
    if (thieu.length) return { dung: false, loi: "Còn thiếu node " + thieu.join(", ") + "." };
    if (du.length) return { dung: false, loi: "Node " + du.join(", ") + " không được có trong cây này." };
    for (var i = 1; i < ds.length; i++) if (ds[i] < ds[i - 1]) return { dung: false, loi: "Chưa phải cây tìm kiếm: " + ds[i - 1] + " đang nằm bên trái " + ds[i] + "." };
    var lech = (function f(n) { return !n ? null : f(n.l) || f(n.r) || (Math.abs(bf(n)) > 1 ? n : null); })(cay);
    if (lech) return { dung: false, loi: "Cây chưa cân bằng: node " + lech.k + " có bf = " + (bf(lech) > 0 ? "+" : "") + bf(lech) + "." };
    return { dung: false, loi: "Cây cân bằng nhưng chưa đúng với cách " + viec + ". Xem lại chỗ xoay." };
  }
  // Câu a: cây 0.75, số lần xoay 0.25. Vẽ mới tới số thứ mấy thì đối chiếu tới số đó.
  function chamDung(ds, v, soXoay) {
    var da = dungCay(ds), tong = demXoay(da), kq = { diem: 0, dungCay: false, dungXoay: soXoay === tong, tong: tong, dapAn: da, loi: "" };
    var d = docCay(v);
    if (d.loi) kq.loi = d.loi;
    else {
      var co = trungTu(d.cay), n = co.length;
      var phanDau = n < ds.length && ds.slice(0, n).every(function (k) { return co.indexOf(k) >= 0; });
      var r = soCay(d.cay, phanDau ? da[n - 1].cay : da[ds.length - 1].cay, "chèn lần lượt");
      if (phanDau) { kq.dangDo = r.dung; kq.loi = r.dung ? "Đúng tới lúc chèn " + ds[n - 1] + ". Chèn tiếp " + ds[n] + " nhé." : "Mới chèn tới " + ds[n - 1] + ". " + r.loi; }
      else { kq.dungCay = r.dung; kq.loi = r.loi; }
    }
    // số lần xoay chỉ có điểm khi đã vẽ cây, để không ăn điểm nhờ đoán số
    kq.diem = (kq.dungCay ? 0.75 : 0) + (kq.dungXoay && kq.dungCay ? 0.25 : 0);
    kq.demCap = da.reduce(function (t, b) { return t + (b.lan.length ? 1 : 0); }, 0);
    return kq;
  }
  function chamXoa(cayDau, x, v) {
    var da = xoa(cayDau, x), d = docCay(v), r = d.loi ? { dung: false, loi: d.loi } : soCay(d.cay, da.cay, "xóa " + x);
    return { diem: r.dung ? 0.25 : 0, dung: r.dung, loi: r.loi, dapAn: da };
  }

  // ==================================================================
  // CÂU 3. HUNGARIAN
  // ==================================================================
  function saoBang(m) { return m.map(function (h) { return h.slice(); }); }
  function truDong(m) { return m.map(function (h) { var mn = Math.min.apply(null, h); return h.map(function (v) { return v - mn; }); }); }
  function chuyen(m) { return m[0].map(function (_, j) { return m.map(function (h) { return h[j]; }); }); }
  function truCot(m) { return chuyen(truDong(chuyen(m))); }
  // Mọi cách phủ hết số 0 bằng ÍT đường nhất (bảng nhỏ nên thử hết)
  function cachPhu(m) {
    var n = m.length, it = 2 * n + 1, ds = [];
    for (var b = 0; b < 1 << (2 * n); b++) {
      var hang = [], cot = [], so = 0, du = true, i, j;
      for (i = 0; i < n; i++) { hang[i] = !!(b >> i & 1); cot[i] = !!(b >> (n + i) & 1); so += hang[i] + cot[i]; }
      if (so > it) continue;
      for (i = 0; i < n && du; i++) for (j = 0; j < n; j++) if (m[i][j] === 0 && !hang[i] && !cot[j]) { du = false; break; }
      if (!du) continue;
      if (so < it) { it = so; ds = []; }
      ds.push({ hang: hang, cot: cot });
    }
    return { so: it, ds: ds };
  }
  function minChuaPhu(m, p) {
    var mn = Infinity;
    m.forEach(function (h, i) { h.forEach(function (v, j) { if (!p.hang[i] && !p.cot[j]) mn = Math.min(mn, v); }); });
    return mn;
  }
  function dieuChinh(m, p) {
    var mn = minChuaPhu(m, p);
    return m.map(function (h, i) { return h.map(function (v, j) { var l = p.hang[i] + p.cot[j]; return l === 0 ? v - mn : l === 2 ? v + mn : v; }); });
  }
  function totNhat(goc) {                     // thử mọi hoán vị
    var n = goc.length, tot = { tong: Infinity };
    (function thu(i, dung, tong) {
      if (i === n) { if (tong < tot.tong) tot = { tong: tong, chon: dung.slice() }; return; }
      for (var j = 0; j < n; j++) if (dung.indexOf(j) < 0) thu(i + 1, dung.concat(j), tong + goc[i][j]);
    })(0, [], 0);
    return tot;
  }
  function giaiHung(goc) {
    var dong = truDong(goc), cot = truCot(dong), m = cot, vong = [];
    for (var p = cachPhu(m); p.so < goc.length; p = cachPhu(m)) {
      var sau = dieuChinh(m, p.ds[0]);
      vong.push({ truoc: m, phu: p.ds[0], min: minChuaPhu(m, p.ds[0]), sau: sau }); m = sau;
    }
    return { dong: dong, cot: cot, vong: vong, tot: totNhat(goc) };
  }
  function deHung() {                         // mọi cách phủ hợp lệ đều cần đúng 2 lần điều chỉnh
    function dung2(m, con) {
      var p = cachPhu(m);
      if (p.so >= m.length) return con === 0;
      return con > 0 && p.ds.every(function (x) { return dung2(dieuChinh(m, x), con - 1); });
    }
    for (;;) {
      var g = [0, 1, 2, 3].map(function () { return [0, 1, 2, 3].map(function () { return ngauNhien(2, 30); }); }), d = truDong(g), c = truCot(d);
      if (JSON.stringify(d) !== JSON.stringify(c) && dung2(c, 2)) return { m: g };
    }
  }
  function bang(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function duBang(m) { return !!m && m.every(function (h) { return h.every(function (v) { return typeof v === "number" && isFinite(v); }); }); }

  function phuDu(p, n) { var h = [], c = []; for (var i = 0; i < n; i++) { h.push(!!p.hang[i]); c.push(!!p.cot[i]); } return { hang: h, cot: c }; }
  function minMang(ds) { return Math.min.apply(null, ds); }
  function dayBang(a, b) { return !!a && a.length === b.length && b.every(function (v, i) { return a[i] === v; }); }
  // lam = { minDong, dong, minCot, cot, vong: [{ hang, cot, min, bang }], chon: [việc của từng người], tong }
  // Bước sau được chấm trên bảng người học đã ghi ở bước trước, nên sai một chỗ không mất hết điểm.
  function chamHung(goc, lam) {
    var da = giaiHung(goc), moi = 1 / (2 + da.vong.length), phan = [];
    var mDong = dayBang(lam.minDong, goc.map(minMang)), dDong = mDong && duBang(lam.dong) && bang(lam.dong, da.dong);
    phan.push({ ten: "Min dòng", dung: dDong, diem: dDong ? moi : 0, toiDa: moi, loi: dDong ? "" : !mDong ? "Ô min dòng chưa đúng hoặc chưa ghi đủ: ghi số nhỏ nhất của từng dòng." : "Min đúng rồi, bảng trừ chưa đúng: mỗi ô trừ đi min của dòng nó." });
    var nen = duBang(lam.dong) ? lam.dong : da.dong, dungCot = truCot(nen), mCot = dayBang(lam.minCot, chuyen(nen).map(minMang)), dCot = mCot && duBang(lam.cot) && bang(lam.cot, dungCot);
    phan.push({ ten: "Min cột", dung: dCot, diem: dCot ? moi : 0, toiDa: moi, loi: dCot ? "" : !mCot ? "Ô min cột chưa đúng hoặc chưa ghi đủ: ghi số nhỏ nhất của từng cột, tính trên bảng sau khi trừ dòng." : "Min đúng rồi, bảng trừ chưa đúng: mỗi ô trừ đi min của cột nó." });
    nen = duBang(lam.cot) ? lam.cot : da.cot;
    var sach = dDong && dCot;
    da.vong.forEach(function (_, t) {
      var l = lam.vong[t] || {}, p = cachPhu(nen), loi = "", ok = false;
      var phu = { hang: l.hang || [], cot: l.cot || [] }, so = phu.hang.concat(phu.cot).filter(Boolean).length;
      var conKhong = nen.some(function (h, i) { return h.some(function (v, j) { return v === 0 && !phu.hang[i] && !phu.cot[j]; }); });
      if (p.so >= goc.length) { ok = sach; loi = ok ? "" : "Bảng bạn ghi ở bước trước chưa đúng nên bước này không chấm tiếp được."; }
      else if (conKhong) loi = "Các đường gạch chưa phủ hết số 0.";
      else if (so > p.so) loi = "Phủ được bằng " + p.so + " đường, bạn dùng " + so + " đường.";
      else if (l.min !== minChuaPhu(nen, phuDu(phu, nen.length))) loi = "Đường gạch đúng. Min chưa phủ chưa đúng: tìm số nhỏ nhất trong các ô chưa bị gạch.";
      else if (!duBang(l.bang)) loi = "Đường gạch đúng. Bảng sau điều chỉnh chưa điền đủ.";
      else if (!bang(l.bang, dieuChinh(nen, phuDu(phu, nen.length))))
        loi = "Đường gạch và min đúng nhưng bảng tính sai. Ô chưa phủ thì trừ min, ô phủ hai lần thì cộng min, còn lại giữ nguyên.";
      else ok = true;
      phan.push({ ten: "Min chưa phủ lần " + (t + 1), dung: ok, diem: ok ? moi : 0, toiDa: moi, loi: loi });
      sach = sach && ok;
      if (duBang(l.bang)) nen = l.bang; else nen = da.vong[t].sau;
    });
    var chon = lam.chon || [], hopLe = chon.length === goc.length && chon.every(function (j, i) { return typeof j === "number" && chon.indexOf(j) === i; });
    var tongChon = hopLe ? chon.reduce(function (t, j, i) { return t + goc[i][j]; }, 0) : null, dChon = hopLe && tongChon === da.tot.tong;
    phan.push({ ten: "Giao việc", dung: dChon, diem: dChon ? 0.25 : 0, toiDa: 0.25, loi: dChon ? "" : !hopLe ? "Mỗi người phải nhận đúng một việc, không trùng nhau." : "Cách giao này tốn " + tongChon + ", chưa phải nhỏ nhất." });
    var dTong = lam.tong === da.tot.tong;
    phan.push({ ten: "Tổng chi phí", dung: dTong, diem: dTong ? 0.25 : 0, toiDa: 0.25, loi: dTong ? "" : "Lấy chi phí ở bảng GỐC tại các ô đã chọn rồi cộng lại." });
    return { diem: phan.reduce(function (t, p) { return t + p.diem; }, 0), phan: phan, dapAn: da };
  }

  window.AlgoViet.deTuLuan = {
    SAP_XEP: SAP_XEP, buocSapXep: buocSapXep, deSapXep: deSapXep, chamBuoc: chamBuoc, docSo: docSo,
    cao: cao, bf: bf, sao: sao, chuoi: chuoi, trungTu: trungTu, tim: tim, laAVL: laAVL, docCay: docCay,
    dungCay: dungCay, xoa: xoa, deAVL: deAVL, chamDung: chamDung, chamXoa: chamXoa,
    giaiHung: giaiHung, deHung: deHung, chamHung: chamHung, cachPhu: cachPhu, minChuaPhu: minChuaPhu, dieuChinh: dieuChinh
  };
})();
