// =====================================================================
// SÁU BÀI SẮP XẾP, TỰ ĐIỀN CẢ MẢNG SAU MỖI LẦN ĐỔI PHẦN TỬ (trang stepbystep/)
// Một bước = một lần đổi chỗ hai số. Radix gom một lượt, Merge trộn xong một cặp là một bước, vì chỉ lúc đó mảng mới đổi.
//
// AlgoViet.chayTay[id]     = { ten, viDu, max, soLuong, cach: { tên cách: { ten } } }  để trang.js vẽ nút chọn
// AlgoViet.tuLam.giai[id](du), du = { so: [dãy số], cach }  làm sẵn bài, trả về
//   { hoi, cot: [[tên cột, loại]], dau: [...], hinhDau, dong: [{ ten, o: [đáp án], giai: lời giải thích, hinh }], cuoi: [], ket }
//   hinh = { o: [{ k: mã riêng, v: số, l: màu }], khung: [[đầu, cuối]], cay: số nút trong cây (chỉ Heap Sort) }
// Tên cách làm và thứ tự các bước giống js/thuat-toan/*.js. Việc chấm và vẽ nằm ở bang.js.
// =====================================================================
(function () {
  var AV = window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  AV.tuLam = { giai: {} }; AV.chayTay = {};

  // Quyển vở: giữ dãy số và ghi lại từng dòng. them = các ô đứng trước dãy số (pivot, d...).
  function vo(ds) {
    var q = { n: ds.length, o: ds.map(function (v, i) { return { k: "s" + i, v: v }; }), dong: [], mau: {}, khung: [], cay: undefined, vua: [], bo: [] };   // vua: mã các số vừa đổi chỗ; bo: lời kể những chỗ không phải đổi, gắn vào bước kế
    q.v = function (i) { return q.o[i].v; };
    q.doi = function (i, j) { var t = q.o[i]; q.o[i] = q.o[j]; q.o[j] = t; };
    q.doan = function (l, r) { return q.o.slice(l, r + 1).map(function (o) { return o.v; }).join(" "); };
    q.xepDoan = function (vt) {                            // xếp tăng dần các ô ở những vị trí vt, số bằng nhau giữ thứ tự
      var con = vt.map(function (i) { return q.o[i]; }).sort(function (a, b) { return a.v - b.v; });
      vt.forEach(function (i, t) { q.o[i] = con[t]; });
    };
    q.hinh = function () { return { o: q.o.map(function (o, i) { return { k: o.k, v: o.v, l: (q.mau[i] || "") + (q.vua.indexOf(o.k) >= 0 ? " doi" : "") }; }), khung: q.khung.slice(), cay: q.cay }; };
    q.hinhDau = q.hinh();
    q.ghi = function (ten, them, giai, vt) { q.vua = (vt || []).map(function (i) { return q.o[i].k; }); giai = q.bo.concat(giai).join(" "); q.bo = []; q.dong.push({ ten: ten, o: them.concat(q.o.map(function (o) { return o.v; })), giai: giai, hinh: q.hinh() }); };
    q.xong = function (hoi, cotThem) {
      var cuoi = q.dong[q.dong.length - 1]; if (cuoi) { cuoi.giai = [cuoi.giai].concat(q.bo).join(" "); cuoi.hinh = q.hinh(); }
      return {
        ban: "-doi", hoi: hoi, cotDay: cotThem.length, cot: cotThem.map(function (c) { return [c, "so"]; }).concat(ds.map(function (_, i) { return [String(i), "so"]; })),
        dau: cotThem.map(function () { return ""; }).concat(ds.map(String)), hinhDau: q.hinhDau, dong: q.dong, cuoi: [], ket: "Dãy đã tăng dần: " + q.doan(0, q.n - 1) + "."
      };
    };
    return q;
  }
  function to(q, l, r, mau) { for (var i = l; i <= r; i++) q.mau[i] = mau; }

  // ---------------------------------------------------------------
  function chen(ds) {
    var q = vo(ds); q.mau[0] = "xep"; q.hinhDau = q.hinh();
    for (var i = 1; i < q.n; i++) {
      var x = q.v(i), k = i;
      while (k > 0 && q.v(k - 1) > x) {
        var y = q.v(k - 1); q.doi(k, k - 1); k--;
        var dung = !(k > 0 && q.v(k - 1) > x); if (dung) to(q, 0, i, "xep");
        q.ghi("i = " + i, [], "Đang chèn " + x + ". " + y + " lớn hơn " + x + " nên " + y + " sang phải một ô, " + x + " sang trái một ô." + (dung ? k ? " Bên trái là " + q.v(k - 1) + ", không lớn hơn " + x + " nên dừng." : " " + x + " đã ở đầu dãy nên dừng." : ""), [k, k + 1]);
      }
      if (k === i) { to(q, 0, i, "xep"); q.bo.push("i = " + i + ": " + x + " không nhỏ hơn số bên trái nên đứng yên."); }
    }
    return q.xong("Lấy từng số ở vị trí i chèn vào phần bên trái đã xếp. Mỗi lần số đó <b>đổi chỗ với số lớn hơn đứng ngay bên trái</b> là một bước, ghi lại cả mảng. Số nào đứng yên thì bỏ qua.", []);
  }

  function shell(ds) {
    var q = vo(ds), truoc = q.n;
    for (var d = Math.floor(q.n / 2); d > 0; d = Math.floor(d / 2)) {
      var loi = "d = " + truoc + " chia 2 = " + d + ". ", co = false;
      for (var i = d; i < q.n; i++) {
        var x = q.v(i);
        for (var j = i; j >= d && q.v(j - d) > x; j -= d) {
          var y = q.v(j - d); q.doi(j, j - d);
          q.ghi(String(q.dong.length + 1), [d], (co ? "" : loi) + "Đang chèn " + x + ". Cách " + d + " ô về bên trái là " + y + ", lớn hơn " + x + " nên hai số đổi chỗ.", [j - d, j]); co = true;
        }
      }
      if (!co) q.bo.push(loi + "Không có số nào phải đổi.");
      truoc = d;
    }
    return q.xong("Khoảng cách d lần lượt là n/2, n/4, … tới 1, bỏ phần dư. Với mỗi d, xét i từ d tới cuối dãy, so với số cách d ô bên trái. Mỗi lần <b>đổi chỗ hai số</b> là một bước, ghi d rồi ghi lại cả mảng.", ["d"]);
  }

  function heap(ds) {
    var q = vo(ds), size = q.n; q.cay = size; q.hinhDau = q.hinh();
    function chim(i, ten) {                                // cho số ở vị trí i chìm xuống, mỗi lần đổi chỗ là một bước
      var x = q.v(i), dau = i;
      while (true) {
        var t = 2 * i + 1, lon = i;
        if (t < size && q.v(t) > q.v(lon)) lon = t;
        if (t + 1 < size && q.v(t + 1) > q.v(lon)) lon = t + 1;
        if (lon === i) break;
        var y = q.v(lon); q.doi(i, lon);
        q.ghi(ten, [], x + " nhỏ hơn con lớn nhất là " + y + " nên hai số đổi chỗ, " + x + " chìm xuống.", [i, lon]); i = lon;
      }
      if (i === dau) q.bo.push(x + " không có con nào lớn hơn nên đứng yên.");
    }
    for (var i = Math.floor(q.n / 2) - 1; i >= 0; i--) chim(i, "Dựng");
    while (size > 1) {
      var lay = q.v(0), cuoi = q.v(size - 1);
      q.doi(0, --size); q.cay = size; q.mau[size] = "xong"; if (size === 1) q.mau[0] = "xong";
      q.ghi("Lấy", [], "Số ở gốc là " + lay + ", đổi chỗ với " + cuoi + " ở cuối rồi tách " + lay + " ra khỏi cây.", [0, size]);
      if (size > 1) chim(0, "Chìm");
    }
    return q.xong("Mỗi lần <b>đổi chỗ hai số</b> là một bước, ghi lại cả mảng. <b>Dựng</b>: xét từ số cuối cùng có con ngược về gốc, số nhỏ hơn thì đổi với con lớn nhất. <b>Lấy</b>: đổi gốc với số cuối cây. <b>Chìm</b>: đưa số ở gốc xuống đúng chỗ.", []);
  }

  function radix(ds) {
    var q = vo(ds), max = Math.max.apply(null, ds), TEN = ["Đơn vị", "Chục", "Trăm"];
    for (var v = 1, t = 0; Math.floor(max / v) > 0; v *= 10, t++) {
      var xo = [[], [], [], [], [], [], [], [], [], []];
      q.o.forEach(function (o) { xo[Math.floor(o.v / v) % 10].push(o); });
      q.o = Array.prototype.concat.apply([], xo);
      q.ghi(TEN[t], [], "Bỏ vào ô theo hàng " + TEN[t].toLowerCase() + ": " + xo.map(function (o, c) { return o.length ? "ô " + c + " có " + o.map(function (p) { return p.v; }).join(", ") : ""; }).filter(Boolean).join("; ") + ". Gom từ ô 0 đến ô 9, trong mỗi ô giữ thứ tự cũ.");
    }
    to(q, 0, q.n - 1, "xong");
    return q.xong("Mỗi bước xếp theo một chữ số, từ hàng đơn vị trở lên, rồi ghi cả dãy. Số nào không có hàng đó thì coi như 0. Chữ số bằng nhau thì giữ thứ tự cũ.", []);
  }

  function quick(ds) {
    var q = vo(ds);
    function chia(l, r) {
      var p = q.v((l + r) >> 1), i = l, j = r, loi = "Xét đoạn " + q.doan(l, r) + ", pivot ở giữa là " + p + ". ", co = false;
      while (i < j) {
        while (q.v(i) < p) i++;
        while (q.v(j) > p) j--;
        if (i <= j) {
          if (i < j) {
            var x = q.v(i), y = q.v(j); q.doi(i, j);
            q.ghi(String(q.dong.length + 1), [p], (co ? "Vẫn pivot " + p + ". " : loi) + "Từ trái dừng ở " + x + ", từ phải dừng ở " + y + ", hai số đổi chỗ." + (x === y ? " Hai số bằng nhau nên mảng nhìn không đổi." : ""), [i, j]); co = true;
          }
          i++; j--;
        }
      }
      q.khung = q.khung.filter(function (k) { return k[0] !== l || k[1] !== r; });
      if (l < j) q.khung.push([l, j]);
      if (i < r) q.khung.push([i, r]);
      for (var t = l; t <= r; t++) if (!q.khung.some(function (k) { return k[0] <= t && t <= k[1]; })) q.mau[t] = "xong";
      var con = i < r || l < j ? "Chia xong, còn " + [i < r ? "bên phải " + q.doan(i, r) : "", l < j ? "bên trái " + q.doan(l, j) : ""].filter(Boolean).join(", ") + "." : "Đoạn này đã xong.";
      if (co) { var c = q.dong[q.dong.length - 1]; c.giai += " " + con; c.hinh = q.hinh(); }
      else q.bo.push(loi + "Không phải đổi chỗ số nào. " + con);
      if (i < r) chia(i, r);                               // bên phải trước, như code của thầy
      if (l < j) chia(l, j);
    }
    chia(0, q.n - 1);
    return q.xong("Pivot là số ở giữa đoạn, a[(l+r)/2]. Mỗi lần <b>đổi chỗ hai số</b> là một bước, ghi pivot rồi ghi lại cả mảng. Chia xong thì làm đoạn bên phải trước, bên trái sau. Đoạn không phải đổi thì bỏ qua. Các đoạn còn phải làm có khung nét đứt.", ["Pivot"]);
  }

  // ---------------------------------------------------------------
  function day(l, r) { var t = []; for (var i = l; i <= r; i++) t.push(i); return t; }
  function tronDeQuy(ds) {
    var q = vo(ds);
    (function chay(l, r) {
      if (l >= r) return;
      var m = (l + r) >> 1; chay(l, m); chay(m + 1, r);
      var ke = "Trộn " + q.doan(l, m) + " với " + q.doan(m + 1, r);
      q.xepDoan(day(l, r)); q.khung = q.khung.filter(function (k) { return k[0] < l || k[1] > r; }).concat([[l, r]]); to(q, l, r, "xep");
      q.ghi(String(q.dong.length + 1), [], ke + " thành " + q.doan(l, r) + ".", day(l, r));
    })(0, q.n - 1);
    return q.xong("Chia đôi ở giữa, lẻ thì nửa trái nhiều hơn một số. Làm nửa trái trước, nửa phải sau, rồi trộn hai nửa. <b>Mỗi lần trộn</b> là một bước, ghi lại cả mảng.", []);
  }
  function tronLuot(ds, chiaDoan, ten, hoi) {
    var q = vo(ds), luot = 0, doan = chiaDoan(q, 0);
    while (doan.length > 1) {
      var ke = "Lượt " + (luot + 1) + ". " + ten(luot) + doan.map(function (d) { return q.doan(d[0], d[1]); }).join(" | ") + ". ";
      q.khung = doan.slice();
      for (var i = 0; i + 1 < doan.length; i += 2) {       // mỗi cặp trộn xong là một bước
        var l = doan[i][0], r = doan[i + 1][1], loi = "Trộn " + q.doan(l, doan[i][1]) + " với " + q.doan(doan[i + 1][0], r);
        q.xepDoan(day(l, r)); q.khung = q.khung.filter(function (k) { return k[0] < l || k[1] > r; }).concat([[l, r]]);
        q.ghi(l + ".." + r, [], (i ? "" : ke) + loi + " thành " + q.doan(l, r) + "." + (i + 3 === doan.length ? " Đoạn lẻ cuối cùng giữ nguyên." : ""), day(l, r));
      }
      doan = chiaDoan(q, ++luot);
    }
    return q.xong(hoi, []);
  }
  function tronKhongDeQuy(ds) {
    return tronLuot(ds, function (q, luot) { var dai = Math.pow(2, luot), r = []; for (var i = 0; i < q.n; i += dai) r.push([i, Math.min(i + dai, q.n) - 1]); return r; },
      function (luot) { return "Các đoạn dài " + Math.pow(2, luot) + " số: "; }, "Lượt đầu mỗi đoạn dài 1 số, mỗi lượt sau dài gấp đôi. Trộn xong <b>mỗi cặp đoạn cạnh nhau</b> là một bước, ghi lại cả mảng. Tên dòng 0..3 nghĩa là trộn từ vị trí 0 đến 3.");
  }
  function tronNatural(ds) {
    return tronLuot(ds, function (q) { var r = [], l = 0; for (var i = 1; i <= q.n; i++) if (i === q.n || q.v(i - 1) > q.v(i)) { r.push([l, i - 1]); l = i; } return r; },
      function () { return "Các đoạn tăng: "; }, "Mỗi lượt tìm các đoạn đang tăng sẵn, rồi trộn từng cặp đoạn cạnh nhau. Trộn xong <b>mỗi cặp</b> là một bước, ghi lại cả mảng. Tên dòng 0..3 nghĩa là trộn từ vị trí 0 đến 3. Hai số bằng nhau vẫn cùng một đoạn.");
  }

  function them(id, ten, viDu, cach, gioiHan) {
    var ds = {}; Object.keys(cach).forEach(function (k) { ds[k] = { ten: cach[k][0] }; });
    AV.chayTay[id] = { ten: ten, viDu: viDu, max: gioiHan ? gioiHan.max : 99, soLuong: gioiHan ? gioiHan.soLuong : 10, cach: ds };
    AV.tuLam.giai[id] = function (du) { return cach[du.cach][1](du.so); };
  }
  them("insertion-sort", "Insertion Sort", [5, 2, 4, 6, 1, 3], { chen: ["Chèn", chen] });
  them("shell-sort", "Shell Sort", [8, 5, 7, 3, 2, 6, 4, 1], { shell: ["Shell", shell] });
  them("heap-sort", "Heap Sort", [2, 7, 4, 9, 1, 5], { heap: ["Heap", heap] });
  them("radix-sort", "Radix Sort", [720, 355, 436, 457, 657, 329, 839], { theoChuSo: ["Theo chữ số", radix] }, { max: 999, soLuong: 8 });
  them("quick-sort", "Quick Sort", [7, 3, 15, 9, 1, 18, 12, 5], { chiaDeTri: ["Pivot giữa", quick] });
  them("merge-sort", "Merge Sort", [12, 2, 8, 5, 1, 6, 4, 15], { deQuy: ["Đệ quy", tronDeQuy], khongDeQuy: ["Không đệ quy", tronKhongDeQuy], natural: ["Natural", tronNatural] });
})();
