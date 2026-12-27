// =====================================================================
// SÁU BÀI SẮP XẾP, TỰ ĐIỀN DÃY SỐ SAU TỪNG BƯỚC (trang stepbystep/)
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
    var q = { n: ds.length, o: ds.map(function (v, i) { return { k: "s" + i, v: v }; }), dong: [], mau: {}, khung: [], cay: undefined };
    q.v = function (i) { return q.o[i].v; };
    q.doi = function (i, j) { var t = q.o[i]; q.o[i] = q.o[j]; q.o[j] = t; };
    q.doan = function (l, r) { return q.o.slice(l, r + 1).map(function (o) { return o.v; }).join(" "); };
    q.xepDoan = function (vt) {                            // xếp tăng dần các ô ở những vị trí vt, số bằng nhau giữ thứ tự
      var con = vt.map(function (i) { return q.o[i]; }).sort(function (a, b) { return a.v - b.v; });
      vt.forEach(function (i, t) { q.o[i] = con[t]; });
    };
    q.hinh = function () { return { o: q.o.map(function (o, i) { return { k: o.k, v: o.v, l: q.mau[i] || "" }; }), khung: q.khung.slice(), cay: q.cay }; };
    q.hinhDau = q.hinh();
    q.ghi = function (ten, them, giai) { q.dong.push({ ten: ten, o: them.concat(q.o.map(function (o) { return o.v; })), giai: giai, hinh: q.hinh() }); };
    q.xong = function (hoi, cotThem, ban) {               // ban: đổi khi cách chia bước thay đổi, để không đọc nhầm bài đã lưu kiểu cũ
      return {
        ban: ban, hoi: hoi, cotDay: cotThem.length, cot: cotThem.map(function (c) { return [c, "so"]; }).concat(ds.map(function (_, i) { return [String(i), "so"]; })),
        dau: cotThem.map(function () { return ""; }).concat(ds.map(String)), hinhDau: q.hinhDau, dong: q.dong, cuoi: [], ket: "Dãy đã tăng dần: " + q.doan(0, q.n - 1) + "."
      };
    };
    return q;
  }
  function to(q, l, r, mau) { for (var i = l; i <= r; i++) q.mau[i] = mau; }

  // ---------------------------------------------------------------
  function chen(ds) {
    var q = vo(ds);
    for (var i = 1; i < q.n; i++) {
      var x = q.v(i), k = i, dich = [];
      while (k > 0 && q.v(k - 1) > x) { dich.unshift(q.v(k - 1)); q.doi(k, k - 1); k--; }
      to(q, 0, i, "xep");
      q.ghi("i = " + i, [], "Chèn " + x + ". " + (dich.length ? "Bên trái có " + dich.join(", ") + " lớn hơn " + x + " nên dời sang phải một ô, " + x + " vào chỗ trống." : "Số bên trái không lớn hơn " + x + " nên " + x + " đứng yên."));
    }
    return q.xong("Mỗi bước lấy số ở vị trí i, chèn vào phần bên trái đã xếp. Ghi cả dãy sau khi chèn xong.", []);
  }

  function shell(ds) {
    var q = vo(ds), truoc = q.n;
    for (var d = Math.floor(q.n / 2); d > 0; d = Math.floor(d / 2)) {
      var nhom = [];
      for (var g = 0; g < d; g++) {
        var vt = []; for (var i = g; i < q.n; i += d) vt.push(i);
        var cu = vt.map(q.v).join(" "); q.xepDoan(vt); nhom.push(cu + " thành " + vt.map(q.v).join(" "));
      }
      q.ghi(String(q.dong.length + 1), [d], "d = " + truoc + " chia 2 = " + d + ". " + (d > 1 ? "Các số cách nhau " + d + " ô là một nhóm, xếp từng nhóm: " + nhom.join("; ") + "." : "Cả dãy là một nhóm, làm như Insertion Sort."));
      truoc = d;
    }
    return q.xong("Khoảng cách d lần lượt là n/2, n/4, … tới 1, bỏ phần dư. Mỗi bước ghi d, rồi ghi cả dãy sau khi xếp xong các nhóm cách nhau d ô.", ["d"]);
  }

  function heap(ds) {
    var q = vo(ds), size = q.n; q.cay = size; q.hinhDau = q.hinh();
    function chim(i) {                                     // cho số ở vị trí i chìm xuống, trả về lời kể
      var x = q.v(i), qua = [];
      while (true) {
        var t = 2 * i + 1, lon = i;
        if (t < size && q.v(t) > q.v(lon)) lon = t;
        if (t + 1 < size && q.v(t + 1) > q.v(lon)) lon = t + 1;
        if (lon === i) break;
        qua.push(q.v(lon)); q.doi(i, lon); i = lon;
      }
      return qua.length ? x + " đổi chỗ với con lớn hơn: " + qua.join(", rồi ") + "." : x + " không có con nào lớn hơn nên đứng yên.";
    }
    for (var i = Math.floor(q.n / 2) - 1; i >= 0; i--) { var x = q.v(i), ke = chim(i); q.ghi("Dựng", [x], "Xét " + x + ", số có con đứng gần cuối nhất mà chưa xét. " + ke); }
    while (size > 1) {
      var lay = q.v(0), cuoi = q.v(size - 1);
      q.doi(0, --size); q.cay = size; q.mau[size] = "xong"; if (size === 1) q.mau[0] = "xong";
      ke = size > 1 ? " " + chim(0) : "";
      q.ghi("Lấy", [lay], "Số ở gốc là " + lay + ", đổi chỗ với " + cuoi + " ở cuối rồi tách ra khỏi cây." + ke);
    }
    return q.xong("Dòng <b>Dựng</b>: xét từ số cuối cùng có con ngược về gốc, ghi số đang xét, cho nó chìm xuống đúng chỗ rồi ghi cả dãy. Dòng <b>Lấy</b>: ghi số ở gốc được đưa về cuối, rồi ghi cả dãy sau khi sửa lại heap.", ["Số"]);
  }

  function radix(ds) {
    var q = vo(ds), max = Math.max.apply(null, ds), TEN = ["Đơn vị", "Chục", "Trăm"];
    for (var v = 1, t = 0; Math.floor(max / v) > 0; v *= 10, t++) {
      var xo = [[], [], [], [], [], [], [], [], [], []];
      q.o.forEach(function (o) { xo[Math.floor(o.v / v) % 10].push(o); });
      q.o = Array.prototype.concat.apply([], xo);
      q.ghi(TEN[t], [], "Bỏ vào ô theo hàng " + TEN[t].toLowerCase() + ": " + xo.map(function (o, c) { return o.length ? "ô " + c + " có " + o.map(function (p) { return p.v; }).join(", ") : ""; }).filter(Boolean).join("; ") + ". Gom từ ô 0 đến ô 9, trong mỗi ô giữ thứ tự cũ.");
    }
    to(q, 0, q.n - 1, "xong"); q.dong[q.dong.length - 1].hinh = q.hinh();
    return q.xong("Mỗi bước xếp theo một chữ số, từ hàng đơn vị trở lên, rồi ghi cả dãy. Số nào không có hàng đó thì coi như 0. Chữ số bằng nhau thì giữ thứ tự cũ.", []);
  }

  function quick(ds) {
    var q = vo(ds);
    function chia(l, r) {
      var p = q.v((l + r) >> 1), i = l, j = r, doan = q.doan(l, r), da = [];
      while (i < j) {
        while (q.v(i) < p) i++;
        while (q.v(j) > p) j--;
        if (i <= j) { if (i < j) da.push(q.v(i) + " với " + q.v(j)); q.doi(i, j); i++; j--; }
      }
      q.khung = q.khung.filter(function (k) { return k[0] !== l || k[1] !== r; });
      if (l < j) q.khung.push([l, j]);
      if (i < r) q.khung.push([i, r]);
      for (var t = l; t <= r; t++) if (!q.khung.some(function (k) { return k[0] <= t && t <= k[1]; })) q.mau[t] = "xong";
      q.ghi(String(q.dong.length + 1), [p], "Xét đoạn " + doan + ", pivot ở giữa là " + p + ". " + (da.length ? "Đổi chỗ " + da.join("; ") + ". " : "Không phải đổi chỗ số nào. ") + (i < r || l < j ? "Còn lại: " + [i < r ? "bên phải " + q.doan(i, r) : "", l < j ? "bên trái " + q.doan(l, j) : ""].filter(Boolean).join(", ") + "." : "Đoạn này đã xong."));
      if (i < r) chia(i, r);                               // bên phải trước, như code của thầy
      if (l < j) chia(l, j);
    }
    chia(0, q.n - 1);
    return q.xong("Pivot là số ở giữa đoạn, a[(l+r)/2]. Chia xong thì làm đoạn bên phải trước, bên trái sau. Mỗi lần chia ghi pivot, rồi ghi cả dãy. Các đoạn còn phải làm có khung nét đứt.", ["Pivot"]);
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
      q.ghi(String(q.dong.length + 1), [], ke + " thành " + q.doan(l, r) + ".");
    })(0, q.n - 1);
    return q.xong("Chia đôi ở giữa, lẻ thì nửa trái nhiều hơn một số. Làm nửa trái trước, nửa phải sau, rồi trộn hai nửa. Ghi cả dãy sau mỗi lần trộn.", []);
  }
  function tronLuot(ds, chiaDoan, ten, hoi) {
    var q = vo(ds), luot = 0, doan = chiaDoan(q, 0);
    while (doan.length > 1) {
      var ke = "Lượt " + (luot + 1) + ". " + ten(luot) + doan.map(function (d) { return q.doan(d[0], d[1]); }).join(" | ") + ". ";
      for (var i = 0; i + 1 < doan.length; i += 2) {       // mỗi lần trộn là một bước, đoạn lẻ cuối cùng giữ nguyên
        var l = doan[i][0], r = doan[i + 1][1], cu = "Trộn " + q.doan(l, doan[i][1]) + " với " + q.doan(doan[i + 1][0], r);
        q.xepDoan(day(l, r)); q.khung = [[l, r]];
        q.ghi(l + ".." + r, [], ke + cu + " thành " + q.doan(l, r) + ". Các số khác giữ nguyên.");
      }
      luot++;
      doan = chiaDoan(q, luot);
    }
    return q.xong(hoi, [], "2");
  }
  function tronKhongDeQuy(ds) {
    return tronLuot(ds, function (q, luot) { var dai = Math.pow(2, luot), r = []; for (var i = 0; i < q.n; i += dai) r.push([i, Math.min(i + dai, q.n) - 1]); return r; },
      function (luot) { return "Các đoạn dài " + Math.pow(2, luot) + " số: "; }, "Lượt đầu mỗi đoạn dài 1 số, mỗi lượt sau dài gấp đôi. Mỗi lượt trộn từng cặp đoạn cạnh nhau. Mỗi dòng là một lần trộn: tên dòng 0..3 nghĩa là trộn từ vị trí 0 đến 3, xếp lại các số đó rồi ghi cả dãy.");
  }
  function tronNatural(ds) {
    return tronLuot(ds, function (q) { var r = [], l = 0; for (var i = 1; i <= q.n; i++) if (i === q.n || q.v(i - 1) > q.v(i)) { r.push([l, i - 1]); l = i; } return r; },
      function () { return "Các đoạn tăng: "; }, "Mỗi lượt tìm các đoạn đang tăng sẵn rồi trộn từng cặp cạnh nhau. Mỗi dòng là một lần trộn: tên dòng 0..3 nghĩa là trộn từ vị trí 0 đến 3, xếp lại các số đó rồi ghi cả dãy. Hai số bằng nhau vẫn cùng một đoạn.");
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
