// =====================================================================
// CÂY AVL: cây tìm kiếm nhị phân tự cân bằng bằng phép XOAY
// Dữ liệu vào: dãy số cần chèn lần lượt vào cây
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

      function gan(nutMoi) { if (!chaR) goc = nutMoi; else if (chaR.l === r) chaR.l = nutMoi; else chaR.r = nutMoi; }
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

  function ve(sanKhau, h) {
    var bc = DH.bocCucCay(h.cay, 720, 380), nut = [], canh = [];
    function duyet(n) {
      if (!n) return;
      var b = cao(n.l) - cao(n.r), lop = Math.abs(b) > 1 ? "lech" : (n.k === h.moi ? "moi" : "");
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
    <h3>Mã giả xóa node (theo slide)</h3>
    <ol>
      <li>Nếu r = NULL: thông báo không tìm thấy x, trả về NULL.</li>
      <li>Nếu x &lt; r->data: DeleteNode(r->left, x). Nếu x &gt; r->data: DeleteNode(r->right, x).</li>
      <li>Ngược lại (đã tìm thấy node cần xóa): không có con thì xóa node; chỉ có một con thì cho node con thế chỗ; có hai con thì tìm node nhỏ nhất của cây con phải (FindMin), chép giá trị vào node cần xóa rồi xóa node thế mạng trong cây con phải.</li>
      <li>Cập nhật chiều cao của r, tính Balance Factor, nếu mất cân bằng thì xoay như khi chèn, rồi trả về r.</li>
    </ol>
    <h3>So sánh cây AVL và BST</h3>
    <p>Trường hợp xấu nhất: BST sẽ lệch về một phía, các thao tác chèn, xóa, tìm sẽ có độ phức tạp O(n), còn AVL có độ phức tạp O(log n). (Trang này minh họa thao tác chèn.)</p>`;

  window.AlgoViet.thuatToan["avl"] = {
    ten: "Cây AVL (xoay cân bằng)",
    doPhucTap: "O(log n)",
    lyThuyet: lyThuyet,
    viDu: [40, 20, 60, 10, 30, 25],
    gioiHan: { min: 1, max: 99, soLuongMax: 12, soLuongMin: 1 },
    ghiChuNhap: "Dãy số chèn vào cây (1 đến 99, tối đa 12 số)",
    nhanDem: { soSanh: "lần so sánh khi tìm chỗ chèn", gan: "lần xoay" },
    cachLam: {
      chen: { ten: "Chèn và xoay", code: code, tao: tao, ve: ve }
    },
    chuThich: {
      chen: [
        ["--tt-so-sanh", "Nút vừa chèn"],
        ["--tt-sai", "Nút mất cân bằng (|bf| = 2)"],
        ["--xanh-dam", "Huy hiệu = bf"]
      ]
    }
  };
})();
