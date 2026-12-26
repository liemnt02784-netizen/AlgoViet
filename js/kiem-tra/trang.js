// =====================================================================
// KIỂM TRA TỰ LUẬN, phần khung: đổi câu, cộng điểm, lưu bài làm vào trình duyệt.
// Mỗi câu là một hàm trong AlgoViet.cauTuLuan, nhận (khung, luu) và trả về { deMoi, cham, diem, nap }.
// =====================================================================
(function () {
  function $(id) { return document.getElementById(id); }
  var KHOA = "algoviet-kiem-tra-tu-luan";
  var CAU = [["1. Sắp xếp", 1, "sapXep"], ["2. Cây AVL", 1.5, "avl"], ["3. Hungarian", 1.5, "hungarian"]];
  var bai = {}, dang = 0;
  try { bai = JSON.parse(localStorage.getItem(KHOA)) || {}; } catch (e) { bai = {}; }

  function so(x) { return String(Math.round(x * 100) / 100); }
  function luu() {
    try { localStorage.setItem(KHOA, JSON.stringify(bai)); } catch (e) { /* trình duyệt chặn lưu thì thôi */ }
    veDiem();
  }
  function veDiem() {
    var tong = 0, daCham = 0;
    $("kt-cau").innerHTML = CAU.map(function (c, i) {
      var d = cau[i].diem();
      if (d !== null) { tong += d; daCham++; }
      return '<button type="button" data-cau="' + i + '" aria-pressed="' + (i === dang) + '">' + c[0] + " <small>" + (d === null ? c[1] + " điểm" : so(d) + "/" + c[1]) + "</small></button>";
    }).join("");
    $("kt-tong").textContent = daCham ? "Điểm: " + so(tong) + "/4" + (daCham < 3 ? " (đã chấm " + daCham + "/3 câu)" : "") : "4 điểm";
  }
  function mo(i) {
    dang = i;
    CAU.forEach(function (_, k) { $("cau-" + (k + 1)).hidden = k !== i; });
    if (cau[i].hien) cau[i].hien();
    veDiem();
  }

  var cau = CAU.map(function (c, i) {
    return window.AlgoViet.cauTuLuan[c[2]]($("cau-" + (i + 1)), {
      doc: function () { return bai[c[2]]; },
      ghi: function (x) { bai[c[2]] = x; luu(); }
    });
  });
  cau.forEach(function (c) { c.khoiDong(); });

  $("kt-cau").onclick = function (e) { var b = e.target.closest("[data-cau]"); if (b) mo(+b.dataset.cau); };
  $("kt-nop").onclick = function () { cau.forEach(function (c) { if (c.diem() === null) c.cham(); }); veDiem(); };
  $("kt-de-moi").onclick = function () {
    if (!confirm("Ra đề mới cho cả 3 câu? Bài đang làm sẽ mất.")) return;
    cau.forEach(function (c) { c.deMoi(); }); mo(0);
  };
  mo(0);
})();
