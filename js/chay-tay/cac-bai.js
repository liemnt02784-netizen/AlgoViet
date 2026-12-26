// =====================================================================
// SÁU BÀI SẮP XẾP, NGƯỜI DÙNG TỰ LÀM TỪNG BƯỚC (trang stepbystep/)
//
// AlgoViet.chayTay["insertion-sort"] = { ten, y, viDu, cach: { chen: { ten, tao } } }
//   tao(ds) làm sẵn bài trên dãy ds và trả về danh sách tấm hình. Mỗi tấm hình:
//     o    : các ô số { k: mã riêng, v: số, x: giữa ô (0 tới 1 theo bề ngang), y: hàng, l: màu, cs: chữ số cần tô }
//     cho  : chỗ trống bấm được { k, x, y }        hop : khung bao quanh ô { x1, x2, y1, y2, l, chu, k }
//     canh : đường nối trong cây [x1, y1, x2, y2]
//     ghi  : { ten, a, sang } một dòng ghi ra giấy khi tới tấm hình này
//     hoi  : câu hỏi, trả lời đúng mới sang tấm sau. Không có hoi thì trang tự chuyển tiếp.
//       { cau, lua: mã các ô được bấm, nut: [[mã, chữ]], dung: [mã đúng], keo: ô kéo được, quyTac: nhắc khi sai, sau: giải thích khi đúng }
// Tên cách làm giống ở js/thuat-toan/*.js để hai trang chuyển qua lại được.
// File này không đụng tới trang web, việc vẽ và chấm nằm ở trang.js.
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var HANG = 1.2;   // khoảng cách giữa hai hàng ô

  // Quyển vở: giữ các ô số và chụp lại từng tấm. o[i] là ô đang đứng ở vị trí i của dãy.
  function vo(ds, soCot) {
    var n = ds.length, cot = soCot || n, le = (cot - n) / 2, cho = null;
    var q = {
      n: n, buoc: [], hop: [], canh: [], trong: [],
      o: ds.map(function (v, i) { return { k: "s" + i, v: v, x: 0, y: 0, l: "" }; }),
      x: function (i) { return (i + le + .5) / cot; },
      dat: function (i, o, y) { q.o[i] = o; o.x = q.x(i); if (y !== undefined) o.y = y; },
      mau: function (tu, den, l) { for (var i = tu; i <= den; i++) q.o[i].l = l; },
      so: function (tu, den) { return q.o.slice(tu, den + 1).map(function (o) { return o.v; }).join(" "); },
      ma: function (tu, den) { return q.o.slice(tu, den + 1).map(function (o) { return o.k; }); },
      khung: function (tu, den, y) { return { x1: (tu + le) / cot, x2: (den + 1 + le) / cot, y1: y, y2: y + 1, l: "" }; },
      ghi: function (ten, sang) { cho = { ten: ten, a: q.o.map(function (o) { return o.v; }), sang: sang || [] }; },   // hiện ra ở tấm hình kế tiếp
      chup: function (hoi, them) {
        q.buoc.push({
          o: q.o.concat(them || []).map(function (o) { return { k: o.k, v: o.v, x: o.x, y: o.y, l: o.l, cs: o.cs }; }),
          cho: q.trong.slice(), hop: q.hop.slice(), canh: q.canh.slice(), ghi: cho, hoi: hoi || null
        });
        cho = null;
      }
    };
    q.o.forEach(function (o, i) { q.dat(i, o, 0); });
    return q;
  }
  function b(s) { return "<b>" + s + "</b>"; }
  function day(tu, den) { var r = []; for (var i = tu; i <= den; i++) r.push(i); return r; }
  function nutSo(dung, khac) {                             // vài con số để chọn, xếp tăng dần
    var ds = [dung]; khac.forEach(function (v) { if (v > 0 && ds.indexOf(v) < 0 && ds.length < 4) ds.push(v); });
    return ds.sort(function (x, y) { return x - y; }).map(function (v) { return ["b" + v, String(v)]; });
  }
  function ketThuc(q) { q.mau(0, q.n - 1, "xong"); q.hop = []; q.chup(); return q.buoc; }

  // ---------------------------------------------------------------
  // Hỏi chỗ đứng của số thứ i trong phần bên trái đã xếp, rồi chèn vào. Trả về vị trí mới.
  function hoiChen(q, i, dau) {
    var x = q.o[i], k = i;
    while (k > 0 && q.o[k - 1].v > x.v) k--;
    x.y = 0; x.l = "cam"; q.mau(0, i - 1, "xep");
    q.trong = [{ k: "v" + i, x: q.x(i), y: HANG }];
    q.chup({
      cau: (dau || "") + "Chèn " + b(x.v) + ": nó sẽ đứng ở ô nào? Bấm vào ô đó, hoặc kéo " + b(x.v) + " thả vào.",
      lua: q.ma(0, i - 1).concat("v" + i), dung: [k === i ? "v" + i : q.o[k].k], keo: x.k,
      quyTac: "Đi từ phải sang trái: số nào lớn hơn " + x.v + " thì dời, gặp số không lớn hơn thì dừng.",
      sau: k === i ? q.o[i - 1].v + " không lớn hơn " + x.v + " nên " + x.v + " đứng yên." : "Các số lớn hơn " + x.v + " dời sang phải một ô."
    });
    q.trong = [];
    for (var t = i; t > k; t--) q.dat(t, q.o[t - 1]);
    q.dat(k, x, HANG); x.l = "xep";
    return k;
  }
  function chen(ds) {
    var q = vo(ds), k, x;
    q.o.forEach(function (o) { o.y = HANG; });
    for (var i = 1; i < q.n; i++) { x = q.o[i].v; k = hoiChen(q, i); q.ghi("Chèn " + x, [k]); }
    return ketThuc(q);
  }

  // ---------------------------------------------------------------
  function shell(ds) {
    var q = vo(ds), d, g, i, truocD = 0;
    q.o.forEach(function (o) { o.y = HANG; });
    for (d = Math.floor(q.n / 2); d > 0; d = Math.floor(d / 2)) {
      var cu = q.o.slice();
      q.mau(0, q.n - 1, "");
      q.chup({
        cau: truocD ? "Khoảng cách d tiếp theo bằng mấy?" : "Dãy có " + b(q.n) + " số. Khoảng cách d đầu tiên bằng mấy?",
        lua: [], nut: nutSo(d, truocD ? [truocD - 1, truocD, d + 1, d + 2] : [q.n, d + 1, d - 1, d + 2]), dung: ["b" + d],
        quyTac: truocD ? "Lấy d vừa rồi chia 2, bỏ phần dư." : "d đầu tiên là số phần tử chia 2, bỏ phần dư.",
        sau: d > 1 ? "Các số cách nhau " + d + " ô là một nhóm, tô cùng màu." : "Cả dãy là một nhóm, làm như Insertion Sort."
      });
      truocD = d;
      if (d > 1) {
        q.o.forEach(function (o, i) { o.l = "n" + i % d; });
        for (g = 0; g < d; g++) {
          var vt = []; for (i = g; i < q.n; i += d) vt.push(i);
          var con = vt.map(function (i) { return q.o[i]; }), xep = [];
          con.forEach(function (o) { o.y = 0; });
          while (con.length > 1) {
            var nho = Math.min.apply(null, con.map(function (o) { return o.v; }));
            q.trong = vt.slice(xep.length).map(function (i) { return { k: "v" + i, x: q.x(i), y: HANG }; });
            q.chup({
              cau: "Nhóm " + b(g + 1) + " đang nhấc lên. Số nào vào ô " + (xep.length ? "tiếp theo" : "đầu tiên") + " của nhóm?",
              lua: con.map(function (o) { return o.k; }), dung: con.filter(function (o) { return o.v === nho; }).map(function (o) { return o.k; }), keo: "lua",
              quyTac: "Xếp tăng dần trong nhóm: lấy số nhỏ nhất còn lại của nhóm.",
              sau: con.length > 2 ? nho + " nhỏ nhất trong nhóm." : "Nhóm " + (g + 1) + " đã xếp xong."
            });
            i = con.findIndex(function (o) { return o.v === nho; });
            xep.push(con.splice(i, 1)[0]);
            // các số còn trên tay dồn về các ô còn lại, để không che nhau
            xep.concat(con).forEach(function (o, t) { q.dat(vt[t], o, t < xep.length ? HANG : 0); });
          }
          con[0].y = HANG; q.trong = [];
        }
      } else for (i = 1; i < q.n; i++) hoiChen(q, i);
      q.ghi("d = " + d, day(0, q.n - 1).filter(function (i) { return q.o[i] !== cu[i]; }));
    }
    return ketThuc(q);
  }

  // ---------------------------------------------------------------
  function heap(ds) {
    var q = vo(ds), n = q.n, tang = Math.floor(Math.log(n) / Math.LN2 + 1e-9), GIAN = 1.4, yDay = tang * GIAN + 1.5, i, size = n;
    function cho(i) { var t = Math.floor(Math.log(i + 1) / Math.LN2 + 1e-9), m = Math.pow(2, t); return { x: (i + 1 - m + .5) / m, y: t * GIAN }; }
    // mỗi số hiện hai lần: trong cây (tròn, mã "c" + mã ô) và trong dãy ở dưới (vuông)
    function chup(hoi) {
      q.canh = [];
      for (var c = 1; c < size; c++) { var p = cho((c - 1) >> 1), t = cho(c); q.canh.push([p.x, p.y, t.x, t.y]); }
      q.chup(hoi, q.o.map(function (o, i) { var t = cho(i); return { k: "c" + o.k, v: o.v, x: t.x, y: t.y, l: "tron " + o.l }; }));
    }
    function ca(ds) { return ds.concat(ds.map(function (k) { return "c" + k; })); }
    function doi(i, j) { var t = q.o[i]; q.dat(i, q.o[j]); q.dat(j, t); }
    function sach() { for (var i = 0; i < size; i++) q.o[i].l = ""; }
    // cho số ở vị trí i chìm xuống, trả về các vị trí đã đổi
    function chim(i, dau) {
      var da = [];
      while (2 * i + 1 < size) {
        var t = 2 * i + 1, p = t + 1, lon = i, cha = q.o[i];
        if (q.o[t].v > q.o[lon].v) lon = t;
        if (p < size && q.o[p].v > q.o[lon].v) lon = p;
        sach(); cha.l = "cam";
        chup({
          cau: dau + "Xét " + b(cha.v) + ": đổi chỗ với số nào? Bấm số đó, hoặc bấm Giữ nguyên.",
          lua: ca(q.ma(0, size - 1).filter(function (k) { return k !== cha.k; })), nut: [["giu", "Giữ nguyên"]],
          dung: lon === i ? ["giu"] : ca([q.o[lon].k]), keo: cha.k,
          quyTac: "So " + cha.v + " với các con ngay dưới nó. Con lớn nhất mà lớn hơn " + cha.v + " thì đổi chỗ, không thì giữ nguyên. Hai con bằng nhau thì lấy con trái.",
          sau: lon === i ? "Không con nào lớn hơn " + cha.v + "." : q.o[lon].v + " là con lớn nhất và lớn hơn " + cha.v + "."
        });
        dau = "";
        if (lon === i) break;
        doi(i, lon); da.push(i, lon); i = lon;
      }
      sach(); return da;
    }
    q.o.forEach(function (o) { o.y = yDay; });
    for (i = (n >> 1) - 1; i >= 0; i--) { var ten = q.o[i].v; q.ghi.apply(null, ["Xét " + ten, chim(i, "")]); }
    while (size > 1) {
      var cuoi = size - 1, lay = q.o[0];
      sach();
      chup({
        cau: (size === n ? "Đã thành Max Heap. " : "") + "Số nào được đưa về cuối dãy?",
        lua: ca(q.ma(0, size - 1)), dung: ca([lay.k]), keo: "lua",
        quyTac: "Lấy số ở gốc cây, vì đó là số lớn nhất.", sau: lay.v + " đổi chỗ với " + q.o[cuoi].v + " rồi tách khỏi cây."
      });
      doi(0, cuoi); size--; q.o[cuoi].l = "xong";
      chim(0, ""); q.ghi("Lấy " + lay.v, [cuoi]);
    }
    q.o[0].l = "xong"; chup();
    return q.buoc;
  }

  // ---------------------------------------------------------------
  function radix(ds) {
    var q = vo(ds, 10), dai = String(Math.max.apply(null, ds)).length, TEN = ["đơn vị", "chục", "trăm"], cs, c, cao = 1;
    function chuSo(v) { return Math.floor(v / Math.pow(10, cs)) % 10; }
    // tính trước ô nào chứa nhiều nhất, để khung mười ô không đổi chiều cao giữa chừng
    for (cs = 0; cs < dai; cs++) { var dem = {}; ds.forEach(function (v) { c = chuSo(v); dem[c] = (dem[c] || 0) + 1; cao = Math.max(cao, dem[c]); }); }
    var muoi = day(0, 9).map(function (c) { return { x1: c / 10, x2: (c + 1) / 10, y1: 1.95, y2: 2 + cao, l: "xo", chu: c, k: "x" + c }; });
    var maO = muoi.map(function (h) { return h.k; });
    for (cs = 0; cs < dai; cs++) {
      var xo = day(0, 9).map(function () { return []; });
      q.o.forEach(function (o) { o.cs = cs; o.l = ""; });
      q.hop = muoi;
      q.o.forEach(function (o, i) {
        c = chuSo(o.v); o.l = "cam";
        var co = String(o.v).length > cs;
        q.chup({
          cau: "Xét hàng " + b(TEN[cs]) + ". Số " + b(o.v) + " bỏ vào ô nào? Bấm ô đó, hoặc kéo số thả vào.",
          lua: maO, dung: ["x" + c], keo: o.k,
          quyTac: co ? "Nhìn chữ số hàng " + TEN[cs] + " của " + o.v + ", chữ số đang được gạch chân." : o.v + " không có hàng " + TEN[cs] + " thì coi như 0.",
          sau: (co ? "Hàng " + TEN[cs] + " của " + o.v + " là " + c + "." : o.v + " không có hàng " + TEN[cs] + ", coi như 0.") + (i === q.n - 1 ? " Gom lại từ ô 0 đến ô 9, trong mỗi ô lấy từ trên xuống." : "")
        });
        o.x = (c + .5) / 10; o.y = 2 + xo[c].length; xo[c].push(o); o.l = "xep";
      });
      q.chup();
      Array.prototype.concat.apply([], xo).forEach(function (o, i) { q.dat(i, o, 0); });
      q.ghi("Hàng " + TEN[cs]);
    }
    q.o.forEach(function (o) { delete o.cs; });
    return ketThuc(q);
  }

  // ---------------------------------------------------------------
  function quick(ds) {
    var q = vo(ds), xong = {};
    function chay(l, r) {
      var pv = q.o[(l + r) >> 1], p = pv.v, i = l, j = r, da = [], lua = q.ma(l, r), lan = 0;
      // nền: ngoài đoạn thì mờ, đã đi qua thì xanh nhạt, pivot xanh đậm
      function nen(co) { q.o.forEach(function (o, t) { o.l = xong[t] ? "xong" : t < l || t > r ? "mo" : co && o === pv ? "cam" : co && (t < i || t > j) ? "xep" : ""; }); }
      nen(false); q.hop = [q.khung(l, r, 0)];
      q.chup({
        cau: "Xét đoạn " + b(q.so(l, r)) + ". Bấm số làm pivot.", lua: lua, dung: [pv.k],
        quyTac: "Pivot là số ở giữa đoạn. Đoạn có số lượng chẵn thì lấy số giữa bên trái.", sau: "Pivot là " + p + "."
      });
      while (i < j) {
        nen(true);
        var tiep = lan++ ? "Đi tiếp từ" : "Đi từ";
        while (q.o[i].v < p) i++;
        var A = q.o[i];
        q.chup({
          cau: tiep + " " + b("trái") + " sang: bấm số đầu tiên không nhỏ hơn pivot " + b(p) + ".", lua: lua, dung: [A.k],
          quyTac: "Bắt đầu từ số chưa xét ngoài cùng bên trái, bỏ qua các số nhỏ hơn " + p + ". Gặp chính pivot cũng dừng.", sau: A.v + " không nhỏ hơn " + p + "."
        });
        A.l = A === pv ? "cam vien" : "xet";
        while (q.o[j].v > p) j--;
        var B = q.o[j];
        q.chup({
          cau: tiep + " " + b("phải") + " sang: bấm số đầu tiên không lớn hơn pivot " + b(p) + ".", lua: lua, dung: [B.k],
          quyTac: "Bắt đầu từ số chưa xét ngoài cùng bên phải, bỏ qua các số lớn hơn " + p + ". Có thể gặp lại số vừa chọn.",
          sau: i < j ? B.v + " không lớn hơn " + p + ", nên đổi chỗ " + A.v + " và " + B.v + "." : "Hai bên đã gặp nhau nên không đổi nữa, chia đoạn làm hai."
        });
        if (i < j) {
          B.l = B === pv ? "cam vien" : "xet";
          q.dat(i, B); q.dat(j, A); da.push(i, j); q.chup();
        }
        if (i <= j) { i++; j--; }
      }
      for (var t = j + 1; t < i; t++) xong[t] = true;
      if (i === r) xong[r] = true;
      if (l === j) xong[l] = true;
      nen(false);
      q.hop = []; if (l <= j) q.hop.push(q.khung(l, j, 0)); if (i <= r) q.hop.push(q.khung(i, r, 0));
      q.ghi("Pivot " + p, da); q.chup();
      if (i < r) chay(i, r);                               // bên phải trước, như code của thầy
      if (l < j) chay(l, j);
    }
    chay(0, q.n - 1);
    return ketThuc(q);
  }

  // ---------------------------------------------------------------
  // Trộn hai đoạn liền nhau [l..m] và [m+1..r], mỗi câu hỏi lấy một số sang hàng y
  function tron(q, l, m, r, y) {
    var T = q.o.slice(l, m + 1), P = q.o.slice(m + 1, r + 1), k = l, ra = [];
    function lay(o) { o.y = y; o.x = q.x(k++); o.l = "xep"; ra.push(o); }
    while (T.length && P.length) {
      var t = T[0], p = P[0], o = t.v <= p.v ? t : p;
      t.l = p.l = "xet";
      var lua = T.concat(P).map(function (z) { return z.k; });
      (o === t ? T : P).shift();
      var con = T.length && P.length ? [] : T.concat(P);
      q.chup({
        cau: "Trộn hai đoạn: so hai số đầu, lấy số nào trước?", lua: lua, dung: [o.k], keo: "lua",
        quyTac: "So số đầu của hai đoạn (màu vàng), lấy số nhỏ hơn. Bằng nhau thì lấy bên trái.",
        sau: (t.v === p.v ? "Bằng nhau thì lấy bên trái." : o.v + " nhỏ hơn " + (o === t ? p : t).v + ".") + (con.length ? " Một bên đã hết, đưa nốt " + con.map(function (z) { return z.v; }).join(" ") + "." : "")
      });
      t.l = p.l = ""; lay(o);
      if (con.length) { con.forEach(lay); T = []; }
    }
    ra.forEach(function (o, i) { q.o[l + i] = o; });
  }

  function tronDeQuy(ds) {
    var q = vo(ds), doan = [{ l: 0, r: q.n - 1, d: 0 }];
    function veKhung() { q.hop = doan.map(function (s) { return q.khung(s.l, s.r, s.d * HANG); }); }
    function bo(l, r, d) { doan = doan.filter(function (s) { return !(s.l === l && s.r === r && s.d === d); }); }
    function chay(l, r, d) {
      if (l >= r) return;
      var m = (l + r) >> 1, i;
      if (r - l > 1) {
        q.mau(l, r, "xet");
        q.chup({
          cau: "Chia đôi " + b(q.so(l, r)) + ": bấm số cuối của nửa trái.", lua: q.ma(l, r), dung: [q.o[m].k],
          quyTac: "Hai nửa dài bằng nhau. Số lượng lẻ thì nửa trái nhiều hơn một số.", sau: "Chia thành " + q.so(l, m) + " và " + q.so(m + 1, r) + "."
        });
        q.mau(l, r, "");
      }
      bo(l, r, d); doan.push({ l: l, r: m, d: d + 1 }, { l: m + 1, r: r, d: d + 1 }); veKhung();
      for (i = l; i <= r; i++) q.o[i].y = (d + 1) * HANG;
      q.chup();
      chay(l, m, d + 1); chay(m + 1, r, d + 1);
      q.mau(l, r, "");
      doan.push({ l: l, r: r, d: d }); veKhung();
      tron(q, l, m, r, d * HANG);
      bo(l, m, d + 1); bo(m + 1, r, d + 1); veKhung();
      q.ghi("Trộn ô " + (l + 1) + "-" + (r + 1), day(l, r)); q.chup();
    }
    veKhung(); chay(0, q.n - 1, 0);
    return ketThuc(q);
  }

  // Trộn theo lượt từ trên xuống. hoiLuot(q, lượt, y) hỏi mở đầu lượt và trả về các đoạn [đầu, cuối].
  function tronTheoLuot(ds, hoiLuot) {
    var q = vo(ds), luot = 0, soDoan;
    do {
      var y = (luot + 1) * HANG, moi = [];
      q.mau(0, q.n - 1, ""); q.hop = [];
      var doan = hoiLuot(q, luot, luot * HANG); soDoan = doan.length;
      if (soDoan === 1) break;
      var cu = doan.map(function (s) { return q.khung(s[0], s[1], luot * HANG); });
      for (var i = 0; i < soDoan; i += 2) {
        if (i + 1 < soDoan) {
          moi.push(q.khung(doan[i][0], doan[i + 1][1], y)); q.hop = cu.slice(i).concat(moi);
          tron(q, doan[i][0], doan[i][1], doan[i + 1][1], y);
        } else {                                           // đoạn lẻ cuối cùng không có cặp: đưa thẳng xuống
          for (var t = doan[i][0]; t <= doan[i][1]; t++) { q.o[t].y = y; q.o[t].l = "xep"; }
          moi.push(q.khung(doan[i][0], doan[i][1], y));
        }
        q.hop = cu.slice(i + 2).concat(moi);
      }
      luot++; q.ghi("Lượt " + luot); q.chup();
    } while (Math.ceil(soDoan / 2) > 1);
    return ketThuc(q);
  }
  function tronKhongDeQuy(ds) {
    return tronTheoLuot(ds, function (q, luot) {
      var dai = Math.pow(2, luot), r = [];
      q.hop = [q.khung(0, q.n - 1, luot * HANG)];
      q.chup({
        cau: "Lượt " + b(luot + 1) + ": mỗi đoạn đem trộn dài mấy số?", lua: [], nut: nutSo(dai, [dai * 2, dai + 1, dai - 1, dai + 2]), dung: ["b" + dai],
        quyTac: "Lượt đầu mỗi đoạn dài 1 số, mỗi lượt sau dài gấp đôi.", sau: "Trộn từng cặp đoạn dài " + dai + " số cạnh nhau. Đoạn lẻ cuối cùng giữ nguyên."
      });
      for (var i = 0; i < q.n; i += dai) r.push([i, Math.min(i + dai, q.n) - 1]);
      return r;
    });
  }
  function tronNatural(ds) {
    return tronTheoLuot(ds, function (q, luot, y) {
      var r = [], l = 0, c;
      while (l < q.n) {
        c = l; while (c + 1 < q.n && q.o[c].v <= q.o[c + 1].v) c++;
        if (l === 0 || c < q.n - 1) {                      // đoạn cuối cùng thì khỏi hỏi
          q.chup({
            cau: "Lượt " + b(luot + 1) + ": bấm số cuối của đoạn tăng thứ " + b(r.length + 1) + ".", lua: q.ma(l, q.n - 1), dung: [q.o[c].k],
            quyTac: "Đi từ trái sang, đoạn tăng kéo dài tới khi số kế tiếp nhỏ hơn. Hai số bằng nhau vẫn cùng một đoạn.",
            sau: "Đoạn " + (r.length + 1) + " là " + q.so(l, c) + (c < q.n - 1 ? ", vì " + q.o[c + 1].v + " nhỏ hơn " + q.o[c].v + "." : ".")
          });
        }
        q.mau(l, c, "xep"); q.hop = q.hop.concat(q.khung(l, c, y)); r.push([l, c]); l = c + 1;
      }
      q.mau(0, q.n - 1, "");
      return r;
    });
  }

  window.AlgoViet.chayTay = {
    "insertion-sort": { ten: "Insertion Sort", y: "Lấy từng số, chèn vào đúng chỗ trong phần bên trái đã xếp.", viDu: [5, 2, 4, 6, 1, 3], cach: { chen: { ten: "Chèn", tao: chen } } },
    "shell-sort": { ten: "Shell Sort", y: "Xếp các số cách nhau d ô trước, rồi giảm d dần về 1.", viDu: [8, 5, 7, 3, 2, 6, 4, 1], cach: { shell: { ten: "Shell", tao: shell } } },
    "heap-sort": { ten: "Heap Sort", y: "Dựng cây có số lớn nhất ở gốc, rồi lần lượt đưa gốc về cuối dãy.", viDu: [2, 7, 4, 9, 1, 5], cach: { heap: { ten: "Heap", tao: heap } } },
    "radix-sort": { ten: "Radix Sort", y: "Xếp theo hàng đơn vị, rồi hàng chục, rồi hàng trăm.", viDu: [720, 355, 436, 457, 657, 329, 839], max: 999, soLuong: 8, cach: { theoChuSo: { ten: "Theo chữ số", tao: radix } } },
    "quick-sort": { ten: "Quick Sort", y: "Lấy số ở giữa làm pivot, dồn số nhỏ sang trái, số lớn sang phải, rồi làm tiếp từng bên.", viDu: [7, 3, 15, 9, 1, 18, 12, 5], cach: { chiaDeTri: { ten: "Pivot giữa", tao: quick } } },
    "merge-sort": { ten: "Merge Sort", y: "Trộn các đoạn đã xếp thành đoạn dài hơn, tới khi còn một đoạn.", viDu: [12, 2, 8, 5, 1, 6, 4, 15],
      cach: { deQuy: { ten: "Đệ quy", tao: tronDeQuy }, khongDeQuy: { ten: "Không đệ quy", tao: tronKhongDeQuy }, natural: { ten: "Natural", tao: tronNatural } } }
  };
})();
