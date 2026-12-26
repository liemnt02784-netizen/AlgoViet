// =====================================================================
// CÂY AVL: cây tìm kiếm nhị phân tự cân bằng bằng phép XOAY
// Hai cách làm: chèn (dãy số chèn lần lượt) và xóa (dựng cây từ dãy số rồi xóa từng node)
// Cây được vẽ bằng AlgoViet.DoHoa (js/do-hoa.js): khi xoay, các nút trượt sang chỗ mới.
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var DH = window.AlgoViet.DoHoa;

  var code = [
    "int cao(NODE* n) { return n ? n->h : 0; }",                                  // 1
    "void capNhat(NODE* n) { n->h = 1 + max(cao(n->left), cao(n->right)); }",     // 2
    "NODE* RotateRight(NODE* r) {",                                               // 3
    "    NODE* p = r->left;",                                                     // 4
    "    r->left = p->right;",                                                    // 5
    "    p->right = r;",                                                          // 6
    "    capNhat(r); capNhat(p);",                                                // 7
    "    return p;",                                                              // 8
    "}",                                                                          // 9
    "NODE* RotateLeft(NODE* r) {",                                                // 10
    "    NODE* p = r->right;",                                                    // 11
    "    r->right = p->left;",                                                    // 12
    "    p->left = r;",                                                           // 13
    "    capNhat(r); capNhat(p);",                                                // 14
    "    return p;",                                                              // 15
    "}",                                                                          // 16
    "NODE* Insert(NODE* r, int x) {",                                             // 17
    "    if (r == NULL) return taoNut(x);",                                       // 18
    "    if (x < r->data) r->left = Insert(r->left, x);",                         // 19
    "    else if (x > r->data) r->right = Insert(r->right, x);",                  // 20
    "    else return r;",                                                         // 21
    "    capNhat(r);",                                                            // 22
    "    int bf = cao(r->left) - cao(r->right);",                                 // 23
    "    if (bf > 1 && x < r->left->data) return RotateRight(r);        // LL",    // 24
    "    if (bf < -1 && x > r->right->data) return RotateLeft(r);       // RR",    // 25
    "    if (bf > 1) { r->left = RotateLeft(r->left);",                           // 26
    "                  return RotateRight(r); }                         // LR",    // 27
    "    if (bf < -1) { r->right = RotateRight(r->right);",                       // 28
    "                   return RotateLeft(r); }                         // RL",    // 29
    "    return r;",                                                              // 30
    "}"                                                                           // 31
  ];

  function cao(n) { return n ? n.h : 0; }
  function capNhat(n) { n.h = 1 + Math.max(cao(n.l), cao(n.r)); }
  function bf(n) { return cao(n.l) - cao(n.r); }
  function xoayPhai(r) { var p = r.l; r.l = p.r; p.r = r; capNhat(r); capNhat(p); return p; }
  function xoayTrai(r) { var p = r.r; r.r = p.l; p.l = r; capNhat(r); capNhat(p); return p; }

  function tao(so) {
    var goc = null, cacBuoc = [], soSanh = 0, soXoay = 0;

    function ghi(dong, giaiThich, bienDoi, vuaDoi, moi, vai, hienBf, cauHoi) {
      cacBuoc.push({
        dong: dong, giaiThich: giaiThich, bien: bienDoi, vuaDoi: vuaDoi,
        dem: { soSanh: soSanh, gan: soXoay },
        hinh: { cay: DH.saoCay(goc), moi: moi, vai: vai || {}, hienBf: hienBf },
        cauHoi: cauHoi || null
      });
    }

    ghi(18, "Cây rỗng. Ta chèn lần lượt: " + so.join(", ") + ". Sau MỖI lần chèn, cây phải cân bằng: ở mọi nút, hai bên cao lệch nhau không quá 1 tầng (bf thuộc {−1, 0, +1}).",
        { x: "?" }, [], null, {}, false);

    for (var t = 0; t < so.length; t++) {
      var x = so[t], duong = [], cha = null, n = goc, moTa = [];
      while (n) {
        duong.push(n);
        if (n.k === x) break;
        soSanh++;
        moTa.push(x + (x < n.k ? " < " : " > ") + n.k + " nên đi " + (x < n.k ? "trái" : "phải"));
        cha = n; n = x < n.k ? n.l : n.r;
      }
      if (n) { ghi(21, "Số " + x + " đã có trong cây, bỏ qua.", { x: x }, ["x"], null, {}, true); continue; }

      var moi = { k: x, l: null, r: null, h: 1 };
      if (!cha) goc = moi; else if (x < cha.k) cha.l = moi; else cha.r = moi;
      for (var i = duong.length - 1; i >= 0; i--) capNhat(duong[i]);
      ghi(cha ? (x < cha.k ? 19 : 20) : 18,
          (moTa.length ? "Tìm chỗ cho " + x + ": " + moTa.join("; ") + ". " : "") + "Đặt " + x + " vào chỗ trống (như cây tìm kiếm thường). Rồi đi ngược lên, cập nhật chiều cao và tính bf = cao(trái) − cao(phải) của từng nút.",
          { x: x }, ["x"], x, {}, true);

      // tìm nút lệch thấp nhất trên đường đi
      var r = null, vtR = -1;
      for (var j = duong.length - 1; j >= 0; j--) { if (Math.abs(bf(duong[j])) > 1) { r = duong[j]; vtR = j; break; } }
      if (!r) {
        ghi(30, "Mọi nút đều có bf là −1, 0 hoặc +1 nên cây VẪN CÂN BẰNG, không cần xoay.", { x: x }, [], x, {}, true);
        continue;
      }

      var chaR = vtR > 0 ? duong[vtR - 1] : null, b = bf(r), loai, p, xx;
      if (b > 1) { p = r.l; loai = x < p.k ? "LL" : "LR"; xx = x < p.k ? p.l : p.r; }
      else { p = r.r; loai = x > p.k ? "RR" : "RL"; xx = x > p.k ? p.r : p.l; }
      var vai = {}; vai[r.k] = "r"; vai[p.k] = "p"; if (xx) vai[xx.k] = "x";
      var dongCase = { LL: 24, RR: 25, LR: 26, RL: 28 };
      var moTaLoai = {
        LL: "từ r đi xuống nút mới: TRÁI rồi TRÁI (đường thẳng) → trường hợp LL → xoay PHẢI 1 lần tại r.",
        RR: "từ r đi xuống nút mới: PHẢI rồi PHẢI (đường thẳng) → trường hợp RR → xoay TRÁI 1 lần tại r.",
        LR: "từ r đi xuống nút mới: TRÁI rồi PHẢI (gấp khúc) → trường hợp LR → xoay 2 lần: xoay trái tại p, rồi xoay phải tại r.",
        RL: "từ r đi xuống nút mới: PHẢI rồi TRÁI (gấp khúc) → trường hợp RL → xoay 2 lần: xoay phải tại p, rồi xoay trái tại r."
      };
      var tenLoai = ["LL", "RR", "LR", "RL"];
      ghi(dongCase[loai], "Nút " + r.k + " có bf = " + (b > 0 ? "+" + b : b) + ", MẤT CÂN BẰNG (" + (b > 0 ? "bên trái cao hơn bên phải 2 tầng" : "bên phải cao hơn bên trái 2 tầng") + "). Gọi r = " + r.k + ", p = " + p.k + " (con của r phía lệch)" +
          (xx ? ", x = " + xx.k + " (cháu, nằm trên đường tới nút mới)" : "") + ". Nhìn đường " + moTaLoai[loai],
          { r: r.k, bf: b, "trường hợp": loai }, ["r", "bf"], x, vai, true,
          { tieuDe: "Nút " + r.k + " lệch. Đây là trường hợp nào (nhìn đường từ r xuống nút mới " + x + ")?", luaChon: tenLoai, dung: tenLoai.indexOf(loai),
            lyDo: "Đường " + moTaLoai[loai] });

      function gan(nutMoi) {
        if (!chaR) goc = nutMoi; else if (chaR.l === r) chaR.l = nutMoi; else chaR.r = nutMoi;
        for (var c = vtR - 1; c >= 0; c--) capNhat(duong[c]);   // nhánh vừa xoay thấp lại, các nút phía trên phải tính lại chiều cao
      }
      if (loai === "LL") {
        gan(xoayPhai(r)); soXoay++;
        ghi(6, "Xoay PHẢI tại " + r.k + ": p = " + p.k + " trèo lên làm gốc nhánh, " + r.k + " tụt xuống làm con phải của p" + (p.r ? ", cây con phải cũ của p chuyển sang làm con trái của " + r.k : "") + ". Cây cân bằng lại.", { r: r.k }, [], x, vai, true);
      } else if (loai === "RR") {
        gan(xoayTrai(r)); soXoay++;
        ghi(13, "Xoay TRÁI tại " + r.k + ": p = " + p.k + " trèo lên làm gốc nhánh, " + r.k + " tụt xuống làm con trái của p" + (p.l ? ", cây con trái cũ của p chuyển sang làm con phải của " + r.k : "") + ". Cây cân bằng lại.", { r: r.k }, [], x, vai, true);
      } else if (loai === "LR") {
        r.l = xoayTrai(p); soXoay++;
        ghi(26, "Lần 1: xoay TRÁI tại p = " + p.k + ". x = " + xx.k + " trèo lên thay p, đường gấp khúc trở thành đường thẳng trái-trái (giống LL).", { p: p.k }, [], x, vai, true);
        gan(xoayPhai(r)); soXoay++;
        ghi(27, "Lần 2: xoay PHẢI tại r = " + r.k + ". x = " + xx.k + " lên làm gốc nhánh, p = " + p.k + " bên trái, r = " + r.k + " bên phải. Cây cân bằng lại.", { r: r.k }, [], x, vai, true);
      } else {
        r.r = xoayPhai(p); soXoay++;
        ghi(28, "Lần 1: xoay PHẢI tại p = " + p.k + ". x = " + xx.k + " trèo lên thay p, đường gấp khúc trở thành đường thẳng phải-phải (giống RR).", { p: p.k }, [], x, vai, true);
        gan(xoayTrai(r)); soXoay++;
        ghi(29, "Lần 2: xoay TRÁI tại r = " + r.k + ". x = " + xx.k + " lên làm gốc nhánh, r = " + r.k + " bên trái, p = " + p.k + " bên phải. Cây cân bằng lại.", { r: r.k }, [], x, vai, true);
      }
    }

    function tien(n) { return n ? [n.k].concat(tien(n.l), tien(n.r)) : []; }
    ghi(31, "Chèn xong! Duyệt tiền thứ tự (gốc, trái, phải): " + tien(goc).join(" ") + ". Chiều cao cây = " + cao(goc) + ", đã dùng " + soXoay + " lần xoay.",
        { "chiều cao": cao(goc) }, [], null, {}, true);
    return cacBuoc;
  }

  // ==================================================================
  // XÓA NODE: dựng cây từ dãy số rồi xóa lần lượt từng node trong "xoa"
  // Node có hai con thì thế bằng số nhỏ nhất của cây con phải (theo slide).
  // ==================================================================
  var codeXoa = [
    "// cao, capNhat, RotateLeft, RotateRight: xem phần Chèn và xoay"               ,
    "NODE* FindMin(NODE* r) {"                                                      ,
    "    while (r->left != NULL) r = r->left;"                                      ,
    "    return r;"                                                                 ,
    "}"                                                                             ,
    "NODE* DeleteNode(NODE* r, int x) {"                                            ,
    "    if (r == NULL) return NULL;                 // không tìm thấy x"           ,
    "    if (x < r->data) r->left = DeleteNode(r->left, x);"                        ,
    "    else if (x > r->data) r->right = DeleteNode(r->right, x);"                 ,
    "    else if (r->left == NULL || r->right == NULL) {"                           ,
    "        NODE* con = r->left ? r->left : r->right;"                             ,
    "        delete r;"                                                             ,
    "        return con;                             // không con: NULL, một con: con lên thế",
    "    } else {"                                                                  ,
    "        NODE* the = FindMin(r->right);          // hai con: nhỏ nhất bên phải" ,
    "        r->data = the->data;"                                                  ,
    "        r->right = DeleteNode(r->right, the->data);"                           ,
    "    }"                                                                         ,
    "    capNhat(r);"                                                               ,
    "    int bf = cao(r->left) - cao(r->right);"                                    ,
    "    if (bf > 1) {"                                                             ,
    "        if (cao(r->left->left) < cao(r->left->right))"                         ,
    "            r->left = RotateLeft(r->left);      // LR"                         ,
    "        return RotateRight(r);                  // LL"                         ,
    "    }"                                                                         ,
    "    if (bf < -1) {"                                                            ,
    "        if (cao(r->right->right) < cao(r->right->left))"                       ,
    "            r->right = RotateRight(r->right);   // RL"                         ,
    "        return RotateLeft(r);                   // RR"                         ,
    "    }"                                                                         ,
    "    return r;"                                                                 ,
    "}"                                                                             
  ];

  function taoXoa(so, xoa) {
    var goc = tao(so).pop().hinh.cay, cacBuoc = [], soSanh = 0, soXoay = 0;
    function ghi(dong, giaiThich, bien, vuaDoi, h, cauHoi) {
      cacBuoc.push({
        dong: dong, giaiThich: giaiThich, bien: bien, vuaDoi: vuaDoi, dem: { soSanh: soSanh, gan: soXoay },
        hinh: { cay: DH.saoCay(goc), moi: null, vai: h.vai || {}, lop: h.lop || {}, hienBf: true }, cauHoi: cauHoi || null
      });
    }
    function dau(b) { return b > 0 ? "+" + b : String(b); }
    function to(k, lop, vai) { var h = { lop: {}, vai: {} }; h.lop[k] = lop; if (vai) h.vai[k] = vai; return h; }

    ghi(6, "Cây AVL dựng từ dãy " + so.join(", ") + ". Ta xóa lần lượt: " + xoa.join(", ") + ". Mỗi lần xóa có 3 việc: TÌM node, BỎ node (tùy nó có mấy con), rồi ĐI NGƯỢC LÊN tính bf và xoay nếu lệch.", { x: "?" }, [], {});

    xoa.forEach(function (x) {
      // 1. Tìm x như cây tìm kiếm
      var duong = [], n = goc, moTa = [];
      while (n && n.k !== x) {
        duong.push(n); soSanh++;
        moTa.push(x + (x < n.k ? " < " : " > ") + n.k + " nên đi " + (x < n.k ? "trái" : "phải"));
        n = x < n.k ? n.l : n.r;
      }
      if (!n) { ghi(7, (moTa.length ? moTa.join("; ") + ". " : "") + "Tới chỗ trống mà không gặp " + x + ": cây không có node này nên không xóa gì.", { x: x }, ["x"], {}); return; }
      soSanh++;
      var soCon = (n.l ? 1 : 0) + (n.r ? 1 : 0), con = n.l || n.r;
      ghi(duong.length ? (x < duong[duong.length - 1].k ? 8 : 9) : 6, "Tìm " + x + ": " + (moTa.length ? moTa.join("; ") + ". Gặp " + x + "." : x + " chính là node gốc."), { x: x }, ["x"], to(x, "lech", "xóa"));

      // 2. Bỏ node, tùy số con
      var cach = ["Bỏ thẳng, không cần node nào thế", "Cho con của nó lên thế chỗ", "Lấy số nhỏ nhất bên phải lên thế"];
      var vi = ["Node " + x + " không có con (node lá).", "Node " + x + " chỉ có một con là " + (con && con.k) + ".", "Node " + x + " có hai con" + (soCon === 2 ? " là " + n.l.k + " và " + n.r.k : "") + "."];
      ghi(soCon === 2 ? 14 : 10, vi[soCon] + " " + ["Trường hợp 1: bỏ thẳng.", "Trường hợp 2: con lên thế chỗ, kéo theo cả nhánh của nó.", "Trường hợp 3: không bỏ ngay được vì hai nhánh sẽ rời ra. Phải tìm một số khác lên thế."][soCon],
        { x: x, "số con": soCon }, ["số con"], to(x, "lech", "xóa"),
        { tieuDe: "Node " + x + " có " + (soCon ? soCon + " con" : "không con nào") + ". Xóa thế nào?", luaChon: cach, dung: soCon, lyDo: vi[soCon] });

      function noi(cha, cu, thay) { if (!cha) goc = thay; else if (cha.l === cu) cha.l = thay; else cha.r = thay; }
      if (soCon < 2) {
        noi(duong[duong.length - 1], n, con);
        duong.forEach(function (_, i) { capNhat(duong[duong.length - 1 - i]); });
        ghi(13, soCon ? "Bỏ " + x + ", con " + con.k + " lên đúng chỗ của " + x + (duong.length ? " và nối với " + duong[duong.length - 1].k : ", thành gốc mới") + ". Thứ tự nhỏ trái, lớn phải vẫn đúng." : "Bỏ " + x + " khỏi cây. Các node khác giữ nguyên chỗ.", { x: x }, [], con ? to(con.k, "moi") : {});
      } else {
        duong.push(n);
        var m = n.r, di = [n.r.k];
        while (m.l) { duong.push(m); m = m.l; di.push(m.k); }
        var hai = to(x, "lech", "xóa"); hai.lop[m.k] = "moi"; hai.vai[m.k] = "thế";
        ghi(15, "FindMin: sang PHẢI một lần rồi đi TRÁI tới hết: " + di.join(" → ") + ". Số nhỏ nhất bên phải là " + m.k + ". Nó lớn hơn mọi số bên trái và nhỏ hơn mọi số còn lại bên phải, nên đứng vào chỗ " + x + " là vừa.", { x: x, the: m.k }, ["the"], hai);
        var concu = m.r;
        noi(duong[duong.length - 1], m, m.r); n.k = m.k;
        for (var i = duong.length - 1; i >= 0; i--) capNhat(duong[i]);
        ghi(17, "Đưa " + m.k + " vào chỗ " + x + ", rồi bỏ node " + m.k + " ở chỗ cũ" + (concu ? ". Chỗ cũ có con phải là " + concu.k + " nên " + concu.k + " lên thế." : " (chỗ cũ không có con nên bỏ thẳng)."), { x: x, the: m.k }, [], to(m.k, "moi"));
      }

      // 3. Đi ngược từ chỗ vừa bỏ lên gốc, lệch ở đâu xoay ở đó
      var daXoay = 0;
      for (var j = duong.length - 1; j >= 0; j--) {
        var r = duong[j]; capNhat(r);
        var b = bf(r); if (Math.abs(b) < 2) continue;
        var trai = b > 0, p = trai ? r.l : r.r, gap = trai ? bf(p) < 0 : bf(p) > 0, q = gap ? (trai ? p.r : p.l) : (trai ? p.l : p.r);
        var loai = (trai ? "L" : "R") + (gap === trai ? "R" : "L"), tenLoai = ["LL", "RR", "LR", "RL"], h = { lop: {}, vai: {} };
        h.vai[r.k] = "r"; h.vai[p.k] = "p"; h.vai[q.k] = "x";
        var lyDo = "r = " + r.k + " có bf = " + dau(b) + " nên lệch bên " + (trai ? "TRÁI" : "PHẢI") + ". p = " + p.k + " có bf = " + dau(bf(p)) + (gap ? ", cao về phía ngược lại" : bf(p) === 0 ? ", hai bên bằng nhau thì tính như cùng phía" : ", cũng cao về phía đó") + ". Đây là " + loai + ": " + { LL: "xoay phải tại r.", RR: "xoay trái tại r.", LR: "xoay trái tại p, rồi xoay phải tại r.", RL: "xoay phải tại p, rồi xoay trái tại r." }[loai];
        ghi(trai ? 21 : 26, "Đi ngược lên, node " + r.k + " MẤT CÂN BẰNG. " + lyDo + " Khi xóa thì nhìn bf của p, vì không có node mới để dò đường như khi chèn.", { x: x, r: r.k, bf: b, "trường hợp": loai }, ["r", "bf"], h,
          { tieuDe: "Node " + r.k + " lệch, bf = " + dau(b) + "; con phía lệch là " + p.k + ", bf = " + dau(bf(p)) + ". Trường hợp nào?", luaChon: tenLoai, dung: tenLoai.indexOf(loai), lyDo: lyDo });
        if (gap) {
          if (trai) r.l = xoayTrai(p); else r.r = xoayPhai(p);
          soXoay++; daXoay++;
          ghi(trai ? 23 : 28, "Lần 1: xoay " + (trai ? "TRÁI" : "PHẢI") + " tại p = " + p.k + ". " + q.k + " lên thay p, đường gấp khúc thành đường thẳng.", { x: x, p: p.k }, [], h);
        }
        noi(duong[j - 1], r, trai ? xoayPhai(r) : xoayTrai(r));
        for (var c = j - 1; c >= 0; c--) capNhat(duong[c]);
        soXoay++; daXoay++;
        ghi(trai ? 24 : 29, (gap ? "Lần 2: xoay " : "Xoay ") + (trai ? "PHẢI" : "TRÁI") + " tại r = " + r.k + ". " + (gap ? q.k : p.k) + " lên làm gốc nhánh, " + r.k + " xuống bên " + (trai ? "phải" : "trái") + "." + (j ? " Xóa có thể làm lệch tiếp ở trên nên vẫn phải xét lên tới gốc." : ""), { x: x, r: r.k }, [], h);
      }
      ghi(31, daXoay ? "Đã xét tới gốc, mọi node đều cân bằng. Xóa " + x + " xong, dùng " + daXoay + " lần xoay." : goc ? "Đi ngược lên tới gốc: mọi bf đều là −1, 0 hoặc +1. Xóa " + x + " xong, không cần xoay." : "Cây rỗng, đã xóa hết.", { x: x }, [], {});
    });

    function tien(n) { return n ? [n.k].concat(tien(n.l), tien(n.r)) : []; }
    ghi(32, "Xóa xong! " + (goc ? "Duyệt tiền thứ tự (gốc, trái, phải): " + tien(goc).join(" ") + ". " : "Cây rỗng. ") + "Đã dùng " + soXoay + " lần xoay.", { "chiều cao": cao(goc) }, [], {});
    return cacBuoc;
  }

  function ve(sanKhau, h) {
    var bc = DH.bocCucCay(h.cay, 720, 380), nut = [], canh = [];
    function duyet(n) {
      if (!n) return;
      var b = cao(n.l) - cao(n.r), lop = Math.abs(b) > 1 ? "lech" : ((h.lop && h.lop[n.k]) || (n.k === h.moi ? "moi" : ""));
      nut.push({ id: String(n.k), x: bc.vt[n.k].x, y: bc.vt[n.k].y, lop: lop, phu: h.vai[n.k],
                 huyHieu: h.hienBf ? (b > 0 ? "+" + b : String(b)) : "" });
      if (n.l) canh.push({ id: n.k + ">" + n.l.k, tu: String(n.k), den: String(n.l.k) });
      if (n.r) canh.push({ id: n.k + ">" + n.r.k, tu: String(n.k), den: String(n.r.k) });
      duyet(n.l); duyet(n.r);
    }
    function cao(n) { return n ? n.h : 0; }
    duyet(h.cay);
    var phu = "";
    if (h.hienBf) phu = '<div class="dh-hang"><div class="dh-tieu" style="margin:0">Huy hiệu trên mỗi nút: bf = cao(trái) − cao(phải). Chữ đỏ dưới nút: r = nút lệch, p = con của r, x = cháu</div></div>';
    DH.ve(sanKhau, nut, canh, { rong: 720, cao: 380, phu: phu });
  }

  var lyThuyet = `
    <h2>Cây AVL</h2>
    <p>Cây AVL (AVL Tree) là cây tìm kiếm nhị phân (Binary Search Tree - BST) tự cân bằng, được phát minh bởi hai nhà khoa học Georgy Adelson-Velsky và Evgenii Landis vào năm 1962.</p>
    <p><b>Có đặc điểm của BST:</b></p>
    <ul>
      <li>Giá trị nút bên trái &lt; nút gốc.</li>
      <li>Giá trị nút bên phải &gt; nút gốc.</li>
    </ul>
    <p><b>AVL có thêm điều kiện:</b> với mọi nút, chiều cao của cây con trái và cây con phải chỉ được chênh lệch tối đa 1. Hệ số cân bằng (Balance Factor) bf = chiều cao cây con trái − chiều cao cây con phải, nằm trong {−1, 0, +1}.</p>
    <h3>Mã giả hàm insert node</h3>
    <p>Input: node r, giá trị x. Output: node r.</p>
    <ol>
      <li>Nếu r = NULL: tạo node mới và trả về.</li>
      <li>Chèn x vào cây như BST.</li>
      <li>Cập nhật chiều cao của r.</li>
      <li>Tính Balance Factor của r.</li>
      <li>Nếu cây mất cân bằng: LL → RotateRight(r); LR → RotateLeftRight(r); RR → RotateLeft(r); RL → RotateRightLeft(r).</li>
      <li>Trả về r.</li>
    </ol>
    <table>
      <tr><th>Trường hợp</th><th>Phép quay</th></tr>
      <tr><td>LL</td><td>RotateRight(r)</td></tr>
      <tr><td>LR</td><td>RotateLeftRight(r): quay trái tại con trái, rồi quay phải tại r</td></tr>
      <tr><td>RR</td><td>RotateLeft(r)</td></tr>
      <tr><td>RL</td><td>RotateRightLeft(r): quay phải tại con phải, rồi quay trái tại r</td></tr>
    </table>
    <h3>Xóa node: nhìn số con</h3>
    <table>
      <tr><th>Node cần xóa</th><th>Cách làm</th></tr>
      <tr><td>Không có con</td><td>Bỏ thẳng</td></tr>
      <tr><td>Một con</td><td>Con lên thế chỗ, kéo theo cả nhánh của nó</td></tr>
      <tr><td>Hai con</td><td>Lấy số nhỏ nhất bên phải lên thế: sang phải một lần, rồi đi trái tới hết</td></tr>
    </table>
    <p>Bỏ xong thì đi ngược từ chỗ vừa bỏ lên gốc. Node nào có bf = ±2 thì xoay, rồi xét tiếp lên trên: xóa một node có thể phải xoay ở nhiều chỗ. Chọn cách làm <b>Xóa node</b> ở tab Chạy thử để xem từng bước.</p>
    <h3>Mã giả xóa node (theo slide)</h3>
    <ol>
      <li>Nếu r = NULL: thông báo không tìm thấy x, trả về NULL.</li>
      <li>Nếu x &lt; r->data: DeleteNode(r->left, x). Nếu x &gt; r->data: DeleteNode(r->right, x).</li>
      <li>Ngược lại (đã tìm thấy node cần xóa): không có con thì xóa node; chỉ có một con thì cho node con thế chỗ; có hai con thì tìm node nhỏ nhất của cây con phải (FindMin), chép giá trị vào node cần xóa rồi xóa node thế mạng trong cây con phải.</li>
      <li>Cập nhật chiều cao của r, tính Balance Factor, nếu mất cân bằng thì xoay như khi chèn, rồi trả về r.</li>
    </ol>
    <h3>So sánh cây AVL và BST</h3>
    <p>Trường hợp xấu nhất: BST sẽ lệch về một phía, các thao tác chèn, xóa, tìm sẽ có độ phức tạp O(n), còn AVL có độ phức tạp O(log n).</p>`;

  window.AlgoViet.thuatToan["avl"] = {
    ten: "Cây AVL (xoay cân bằng)",
    doPhucTap: "O(log n)",
    lyThuyet: lyThuyet,
    viDu: [40, 20, 60, 10, 30, 25],
    gioiHan: { min: 1, max: 99, soLuongMax: 12, soLuongMin: 1 },
    ghiChuNhap: "Dãy số chèn vào cây (1 đến 99, tối đa 12 số)",
    nhanDem: { soSanh: "lần so sánh khi tìm chỗ", gan: "lần xoay" },
    cachLam: {
      chen: { ten: "Chèn và xoay", code: code, tao: tao, ve: ve },
      xoa: { ten: "Xóa node", code: codeXoa, tao: taoXoa, ve: ve, viDu: [50, 30, 70, 20, 40, 60, 80, 10],
             nhapThem: { nhan: "Xóa lần lượt", viDu: [80, 20, 50, 70] } }
    },
    chuThich: {
      chen: [
        ["--tt-so-sanh", "Nút vừa chèn"],
        ["--tt-sai", "Nút mất cân bằng (|bf| = 2)"],
        ["--xanh-dam", "Huy hiệu = bf"]
      ],
      xoa: [
        ["--tt-sai", "Node cần xóa, hoặc node lệch"],
        ["--tt-so-sanh", "Node lên thế chỗ"],
        ["--xanh-dam", "Huy hiệu = bf"]
      ]
    }
  };
})();
