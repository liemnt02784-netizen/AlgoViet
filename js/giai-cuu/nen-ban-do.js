// =====================================================================
// GIẢI CỨU THÀNH PHỐ: NỀN CỦA BẢN ĐỒ
// Chỉ để trang trí, KHÔNG ảnh hưởng tới thuật toán. Mỗi nhiệm vụ một nền:
//   "cap-cuu" : phố có sông, công viên     "dien" : đồi và rừng thông
//   "nuoc"    : đất khô nứt nẻ, hồ, ruộng
// Màu để nhạt (xem css/giai-cuu.css) để đường đi và con số luôn nổi hơn nền.
// =====================================================================
(function () {
  var GC = AlgoViet.giaiCuu;
  var NS = "http://www.w3.org/2000/svg";

  // Vẽ một đường (path) vào khung, với tên lớp CSS để tô màu
  function ve(khung, d, lop) {
    var e = document.createElementNS(NS, "path");
    e.setAttribute("d", d);
    e.setAttribute("class", lop);
    khung.appendChild(e);
  }

  // Cây tròn trong công viên: một thân nhỏ và một tán lá
  function cayTron(khung, x, y) {
    ve(khung, "M" + x + " " + y + " v13", "gc-than-cay");
    ve(khung, "M" + (x - 9) + " " + y + " a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0", "gc-tan-cay");
  }

  // Cây thông: hai hình tam giác chồng lên nhau
  function cayThong(khung, x, y) {
    ve(khung, "M" + x + " " + (y + 12) + " v8", "gc-than-cay");
    ve(khung, "M" + x + " " + (y - 14) + " l9 14 h-18 Z M" + x + " " + (y - 4) + " l12 17 h-24 Z", "gc-tan-cay");
  }

  // Gợn nước: một nét lượn sóng ngắn
  function gonNuoc(khung, x, y) {
    ve(khung, "M" + x + " " + y + " q5 -5 10 0 t10 0", "gc-gon");
  }

  // Vẽ nhiều hình giống nhau tại các vị trí [x, y] cho trước
  function veNhieu(khung, hamVe, viTri) {
    for (var i = 0; i < viTri.length; i++) hamVe(khung, viTri[i][0], viTri[i][1]);
  }

  function nenPho(k) {
    // Phố nhỏ: các đường trắng chạy chéo, cắt nhau thành ô phố
    for (var i = -1; i < 11; i++) ve(k, "M" + (i * 86) + " -10 L" + (i * 86 - 70) + " 490", "gc-pho");
    for (var j = 0; j < 7; j++) ve(k, "M-10 " + (j * 78 + 6) + " L810 " + (j * 78 + 40), "gc-pho");
    ve(k, "M425 178 Q500 160 572 182 Q592 245 568 305 Q495 322 428 304 Q408 240 425 178 Z", "gc-co");
    ve(k, "M600 330 Q700 318 815 345 V490 H612 Q588 410 600 330 Z", "gc-co");
    ve(k, "M-20 285 C 60 250, 150 330, 195 500", "gc-bo-song");
    ve(k, "M400 -20 C 430 60, 560 90, 620 60 S 760 40, 820 90", "gc-bo-song");
    ve(k, "M-20 285 C 60 250, 150 330, 195 500", "gc-song");
    ve(k, "M400 -20 C 430 60, 560 90, 620 60 S 760 40, 820 90", "gc-song");
    veNhieu(k, gonNuoc, [[20, 275], [150, 398], [168, 450], [455, 45], [520, 68], [655, 48], [745, 58]]);
    veNhieu(k, cayTron, [[443, 200], [552, 198], [440, 282], [553, 284], [640, 370], [672, 420], [715, 375], [760, 425], [630, 445], [765, 372]]);
  }

  function nenDoi(k) {
    // Ba lớp đồi, lớp sau nhạt hơn lớp trước
    ve(k, "M-10 150 Q110 30 260 110 T540 80 T810 120 V490 H-10 Z", "gc-doi gc-doi-1");
    ve(k, "M-10 300 Q140 190 310 270 T620 250 T810 290 V490 H-10 Z", "gc-doi gc-doi-2");
    ve(k, "M-10 440 Q170 350 380 420 T810 400 V490 H-10 Z", "gc-doi gc-doi-3");
    veNhieu(k, cayThong, [[40, 130], [75, 115], [300, 62], [330, 50], [500, 48], [530, 56], [735, 95], [768, 112], [45, 350], [78, 368],
      [290, 440], [318, 452], [500, 445], [475, 455], [715, 370], [748, 385], [775, 362], [30, 450], [690, 448]]);
  }

  function nenHan(k) {
    // Vết nứt trên đất khô: nét gãy tỏa ra ba nhánh
    var nut = [[180, 30], [320, 40], [480, 40], [650, 50], [750, 110], [330, 245], [460, 255], [610, 270], [640, 440], [400, 450], [170, 450], [760, 400]];
    for (var i = 0; i < nut.length; i++) {
      ve(k, "M" + nut[i][0] + " " + nut[i][1] + " l-22 -9 l-13 7 m35 2 l17 -17 l16 3 m-33 14 l7 21 l-9 13 m9 -13 l19 7", "gc-nut-dat");
    }
    // Hồ: vành ngoài là mực nước cũ, giờ đã cạn vào trong
    ve(k, "M-10 40 C 115 55, 190 130, 180 240 S 105 440, -10 445 Z", "gc-ho-can");
    ve(k, "M-10 90 C 85 95, 150 150, 145 240 S 80 390, -10 395 Z", "gc-ho");
    veNhieu(k, gonNuoc, [[20, 130], [70, 150], [15, 180], [100, 185], [20, 320], [75, 330], [30, 360]]);
    // Ruộng ở phía khu dân cư, đang chờ nước
    for (var j = 0; j < 5; j++) ve(k, "M" + (640 + j * 32) + " 320 l22 50", "gc-luong");
  }

  // Hàm dùng bên ngoài: vẽ nền cho nhiệm vụ "id" vào hình svg
  GC.veNen = function (svg, id) {
    var k = document.createElementNS(NS, "g");
    k.setAttribute("class", "gc-canh-nen");
    svg.appendChild(k);
    ve(k, "M0 0 H800 V480 H0 Z", "gc-dat");
    if (id === "cap-cuu") nenPho(k);
    else if (id === "dien") nenDoi(k);
    else nenHan(k);
  };
})();
