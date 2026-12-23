// =====================================================================
// CÂY ĐỎ ĐEN: cây tìm kiếm tự cân bằng bằng MÀU và phép xoay
// Dữ liệu vào: dãy số cần chèn lần lượt
// 5 luật: nút đỏ hoặc đen; gốc đen; lá NULL coi là đen;
//         nút đỏ thì 2 con đen (không có 2 đỏ liền nhau); mọi đường từ nút xuống NULL có số nút đen bằng nhau
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  var DH = window.AlgoViet.DoHoa;

  var code = [
    "void ChenCan(NODE*& goc, NODE* z) {          // z vừa chèn như BST, tô ĐỎ",   // 1
    "    while (z != goc && z->cha->mau == DO) {",                                  // 2
    "        NODE* P = z->cha;",                                                    // 3
    "        NODE* G = P->cha;",                                                    // 4
    "        NODE* U = (P == G->left) ? G->right : G->left;   // chú",              // 5
    "        if (U != NULL && U->mau == DO) {        // chú ĐỎ: đổi màu",           // 6
    "            P->mau = DEN; U->mau = DEN; G->mau = DO;",                         // 7
    "            z = G;                              // xét tiếp từ ông",           // 8
    "        } else {                                // chú ĐEN: xoay",             // 9
    "            if (G, P, z gấp khúc) {             // LR hoặc RL",                // 10
    "                xoay tại P cho thẳng;",                                        // 11
    "                swap(z, P);",                                                  // 12
    "            }",                                                                // 13
    "            P->mau = DEN; G->mau = DO;",                                       // 14
    "            xoay tại G (ngược hướng với P);",                                  // 15
    "            break;",                                                           // 16
    "        }",                                                                    // 17
    "    }",                                                                        // 18
    "    goc->mau = DEN;",                                                          // 19
    "}"                                                                             // 20
  ];

  function tao(so) {
    var goc = null, cacBuoc = [], soSanh = 0, soDoiMau = 0, soXoay = 0;

    function ghi(dong, giaiThich, bien, vuaDoi, z, vai, cauHoi) {
      cacBuoc.push({
        dong: dong, giaiThich: giaiThich, bien: bien, vuaDoi: vuaDoi,
        dem: { soSanh: soSanh, gan: soXoay + soDoiMau },
        hinh: { cay: DH.saoCay(goc), z: z, vai: vai || {} },
        cauHoi: cauHoi || null
      });
    }
    // xoay trái (trai = true) hoặc phải tại n, có cập nhật con trỏ cha
    function xoay(n, trai) {
      var c = trai ? n.r : n.l, giua = trai ? c.l : c.r;
      if (trai) n.r = giua; else n.l = giua;
      if (giua) giua.cha = n;
      c.cha = n.cha;
      if (!n.cha) goc = c; else if (n.cha.l === n) n.cha.l = c; else n.cha.r = c;
      if (trai) c.l = n; else c.r = n;
      n.cha = c;
      soXoay++;
    }
    function mau(n) { return n.mauDo ? "đỏ" : "đen"; }

    ghi(1, "Cây rỗng. Quy tắc: nút mới luôn tô ĐỎ (để không làm lệch số nút đen trên các đường đi), rồi sửa nếu vi phạm luật \"không có 2 nút đỏ liền nhau\".",
        { z: "?" }, [], null, {});

    for (var t = 0; t < so.length; t++) {
      var x = so[t], cha = null, n = goc;
      while (n && n.k !== x) { soSanh++; cha = n; n = x < n.k ? n.l : n.r; }
      if (n) { ghi(1, "Số " + x + " đã có, bỏ qua.", { z: x }, ["z"], null, {}); continue; }

      var z = { k: x, mauDo: true, l: null, r: null, cha: cha };
      if (!cha) goc = z; else if (x < cha.k) cha.l = z; else cha.r = z;
      var vai0 = {}; vai0[x] = "N";
      ghi(1, "Chèn " + x + " như cây tìm kiếm thường và tô ĐỎ." +
             (!cha ? " Đây là gốc." : cha.mauDo ? " Cha là " + cha.k + " cũng ĐỎ: hai nút đỏ liền nhau, vi phạm luật 4, cần sửa." : " Cha là " + cha.k + " màu đen nên không vi phạm gì, xong."),
          { z: x }, ["z"], x, vai0);

      while (z.cha && z.cha.mauDo) {
        var P = z.cha, G = P.cha, pTrai = G.l === P, U = pTrai ? G.r : G.l;
        var vai = {}; vai[z.k] = "N"; vai[P.k] = "P"; vai[G.k] = "G"; if (U) vai[U.k] = "U";
        var uDo = U && U.mauDo;
        ghi(5, "Cha P = " + P.k + " đang ĐỎ, ông G = " + G.k + ". Nhìn CHÚ U (anh em của cha) = " + (U ? U.k + " màu " + mau(U) : "NULL (coi là đen)") + ". Chú đỏ thì ĐỔI MÀU, chú đen thì XOAY.",
            { N: z.k, P: P.k, G: G.k, "màu chú": U ? mau(U) : "đen (NULL)" }, ["N", "P", "G"], z.k, vai,
            { tieuDe: "Cha " + P.k + " đỏ. Chú " + (U ? U.k + " màu " + mau(U) : "là NULL") + ". Phải làm gì?", luaChon: ["Đổi màu", "Xoay"], dung: uDo ? 0 : 1,
              lyDo: uDo ? "Chú ĐỎ nên chỉ cần đổi màu (cha và chú thành đen, ông thành đỏ)." : "Chú ĐEN (hoặc NULL) nên phải xoay." });
        if (uDo) {
          P.mauDo = false; U.mauDo = false; G.mauDo = true; soDoiMau++;
          ghi(7, "Chú ĐỎ → đổi màu: cha " + P.k + " và chú " + U.k + " thành ĐEN, ông " + G.k + " thành ĐỎ. Không cần xoay. Số nút đen trên mọi đường vẫn như cũ. Giờ ông " + G.k + " là nút mới màu đỏ, xét tiếp xem cha của nó có đỏ không.",
              { z: G.k }, ["z"], G.k, vai);
          z = G;
        } else {
          var zTrai = P.l === z;
          if (zTrai !== pTrai) {
            xoay(P, pTrai);
            var tam = z; z = P; P = tam;
            var vai2 = {}; vai2[z.k] = "N"; vai2[P.k] = "P"; vai2[G.k] = "G"; if (U) vai2[U.k] = "U";
            ghi(11, "Chú ĐEN và đường G → P → N GẤP KHÚC: xoay " + (pTrai ? "trái" : "phải") + " tại cha để kéo thẳng ra (giống LR/RL của AVL). Giờ P và N đổi vai.",
                { N: z.k, P: P.k }, ["N", "P"], z.k, vai2);
            vai = vai2;
          }
          P.mauDo = false; G.mauDo = true; soDoiMau++;
          xoay(G, !pTrai);
          ghi(15, "Chú ĐEN, đường thẳng: tô cha " + P.k + " thành ĐEN, ông " + G.k + " thành ĐỎ rồi xoay " + (pTrai ? "phải" : "trái") + " tại ông " + G.k + ". " + P.k + " trèo lên, hết vi phạm.",
              { P: P.k, G: G.k }, [], z.k, vai);
          break;
        }
      }
      if (goc.mauDo) {
        goc.mauDo = false; soDoiMau++;
        ghi(19, "Gốc " + goc.k + " đang đỏ, nhưng luật 2 nói gốc phải ĐEN nên tô đen.", { z: goc.k }, [], goc.k, {});
      }
    }
    ghi(20, "Chèn xong! Kiểm tra 5 luật: gốc đen, không có 2 đỏ liền nhau, mọi đường từ gốc xuống NULL có cùng số nút đen. Đã đổi màu/xoay " + (soXoay + soDoiMau) + " lần.",
        {}, [], null, {});
    return cacBuoc;
  }

  function ve(sanKhau, h) {
    var bc = DH.bocCucCay(h.cay, 720, 380), nut = [], canh = [];
    function duyet(n) {
      if (!n) return;
      nut.push({ id: String(n.k), x: bc.vt[n.k].x, y: bc.vt[n.k].y,
                 lop: (n.mauDo ? "do" : "den") + (n.k === h.z ? " dang" : ""), phu: h.vai[n.k] });
      if (n.l) canh.push({ id: n.k + ">" + n.l.k, tu: String(n.k), den: String(n.l.k) });
      if (n.r) canh.push({ id: n.k + ">" + n.r.k, tu: String(n.k), den: String(n.r.k) });
      duyet(n.l); duyet(n.r);
    }
    duyet(h.cay);
    var phu = '<div class="dh-hang"><div class="dh-tieu" style="margin:0">Chữ đỏ dưới nút: N = nút đang xét, P = cha, G = ông, U = chú (anh em của cha). Viền vàng = nút đang xét</div></div>';
    DH.ve(sanKhau, nut, canh, { rong: 720, cao: 380, phu: phu });
  }

  var lyThuyet = `
    <p class="vi-du-doi-thuong"><b>Lưu ý:</b> Cây đỏ đen không có trong slide của môn; nội dung dưới đây theo kiến thức chuẩn (sách CLRS), chỉ để tham khảo.</p>
    <h2>Cây đỏ đen là gì?</h2>
    <p class="vi-du-doi-thuong"><b>So với AVL:</b> cả hai đều là cây tìm kiếm tự cân bằng. AVL dùng <b>chiều cao</b> (bf), cây đỏ đen dùng <b>màu</b> (đỏ hoặc đen). Cây đỏ đen cân bằng "lỏng" hơn nên khi chèn/xóa ít phải xoay hơn (C++ dùng nó cho <code>std::map</code>).</p>

    <h3>5 luật</h3>
    <ol>
      <li>Mỗi nút màu <b>đỏ</b> hoặc <b>đen</b>.</li>
      <li><b>Gốc màu đen.</b></li>
      <li>Lá NULL coi như màu đen.</li>
      <li>Nút đỏ thì <b>hai con đều đen</b> (không có 2 nút đỏ liền nhau).</li>
      <li>Mọi đường từ một nút xuống NULL có <b>cùng số nút đen</b>.</li>
    </ol>
    <p>Hai luật 4 và 5 làm cho đường dài nhất không vượt quá 2 lần đường ngắn nhất, nên chiều cao tối đa 2·log₂(n+1).</p>

    <h3>Chèn: nút mới tô ĐỎ, rồi nhìn cha và chú</h3>
    <table>
      <tr><th>Tình huống</th><th>Làm gì</th></tr>
      <tr><td>Nút mới là gốc</td><td>Tô đen</td></tr>
      <tr><td>Cha màu đen</td><td>Xong, không làm gì</td></tr>
      <tr><td>Cha đỏ và <b>chú đỏ</b></td><td><b>Đổi màu</b>: cha, chú → đen; ông → đỏ. Xét tiếp từ ông</td></tr>
      <tr><td>Cha đỏ, chú đen, đường <b>thẳng</b></td><td>Cha → đen, ông → đỏ, <b>xoay 1 lần</b> tại ông</td></tr>
      <tr><td>Cha đỏ, chú đen, đường <b>gấp khúc</b></td><td>Xoay tại cha cho thẳng, rồi làm như dòng trên</td></tr>
    </table>
    <p><b>Nhớ:</b> chú đỏ thì <b>đổi màu</b>, chú đen thì <b>xoay</b>. Chú NULL coi là đen.</p>
    <p>Trang này chỉ minh họa thao tác chèn.</p>`;

  window.AlgoViet.thuatToan["cay-do-den"] = {
    ten: "Cây đỏ đen",
    doPhucTap: "O(log n)",
    lyThuyet: lyThuyet,
    viDu: [10, 20, 30, 15, 25, 5, 1],
    gioiHan: { min: 1, max: 99, soLuongMax: 12, soLuongMin: 1 },
    ghiChuNhap: "Dãy số chèn vào cây (1 đến 99, tối đa 12 số)",
    nhanDem: { soSanh: "lần so sánh khi tìm chỗ chèn", gan: "lần đổi màu và xoay" },
    cachLam: {
      chen: { ten: "Chèn và sửa màu", code: code, tao: tao, ve: ve }
    },
    chuThich: {
      chen: [
        ["--dh-do", "Nút đỏ"],
        ["--dh-den", "Nút đen"],
        ["--tt-so-sanh", "Viền vàng: nút đang xét"]
      ]
    }
  };
})();
