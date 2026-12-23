// =====================================================================
// GIẢI CỨU THÀNH PHỐ - SO SÁNH CÁCH CHỌN SAI VỚI CÁCH ĐÚNG
// GC.soSanh trả về mảng các câu "khác nhau ở đâu". Mọi con số lấy từ kết quả chạy thật.
// =====================================================================
(function () {
  var GC = AlgoViet.giaiCuu;

  function tenCanh(g, i) { return g.ten[g.canh[i][0]] + " – " + g.ten[g.canh[i][1]]; }
  function tong(g, ds) { var t = 0; for (var i = 0; i < ds.length; i++) t += g.canh[ds[i]][2]; return t; }
  // Các cạnh có trong a mà không có trong b
  function hieu(a, b) { var r = []; for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) < 0) r.push(a[i]); return r; }
  function lietKe(g, ds) { var s = ""; for (var i = 0; i < ds.length; i++) s += (i ? ", " : "") + tenCanh(g, ds[i]) + " (" + g.canh[ds[i]][2] + ")"; return s; }
  function phepCong(g, dg) {
    var ten = "", so = "";
    for (var i = 0; i < dg.dinh.length; i++) ten += (i ? " → " : "") + g.ten[dg.dinh[i]];
    for (i = 0; i < dg.canh.length; i++) so += (i ? " + " : "") + g.canh[dg.canh[i]][2];
    return ten + ": " + so + " = <b>" + tong(g, dg.canh) + " phút</b>";
  }

  GC.soSanh = function (th, de, id, kq, tot) {
    var ds = [], g = de.du.g, i;
    if (th.id === "cap-cuu") {
      ds.push("Cách của bạn: " + phepCong(g, kq.duong) + ".");
      ds.push("Cách đúng: " + phepCong(g, tot.duong) + ".");
      if (id === "kruskal") {
        var mat = hieu(tot.duong.canh, kq.cay);
        ds.push("Cây của Kruskal không có " + lietKe(g, mat) + ", vì hai đầu đã nối với nhau bằng các cạnh được xét trước. Nhưng đường nhanh nhất lại cần đúng đoạn đó.");
      } else ds.push("BFS chọn đường " + kq.duong.canh.length + " chặng, đường đúng có " + tot.duong.canh.length + " chặng. " +
        (tot.duong.canh.length > kq.duong.canh.length ? "Nhiều chặng hơn mà vẫn nhanh hơn, vì mỗi chặng ngắn." : "Số chặng bằng nhau thì BFS coi như nhau, gặp đường nào trước lấy đường đó."));
    } else if (th.id === "dien") {
      var thua = hieu(kq.cay, tot.cay), thieu = hieu(tot.cay, kq.cay);
      ds.push("Bạn kéo: " + lietKe(g, thua) + " = <b>" + tong(g, thua) + " m</b>.");
      ds.push("Cách đúng thay bằng: " + lietKe(g, thieu) + " = <b>" + tong(g, thieu) + " m</b>.");
      ds.push("Các dây còn lại giống nhau. Vậy chỉ riêng " + thua.length + " dây đó đã tốn thêm <b>" + (tong(g, thua) - tong(g, thieu)) + " m</b>.");
    } else if (th.id === "nuoc") {
      for (i = 0; i < g.canh.length; i++) if (kq.luong[i] < tot.luong[i])
        ds.push("Ống " + tenCanh(g, i) + ": bạn cho chảy " + kq.luong[i] + ", cách đúng cho chảy <b>" + tot.luong[i] + "</b> (chịu được " + g.canh[i][2] + ").");
      ds.push("Bạn bơm theo " + kq.lan + " đường, cách đúng bơm theo " + tot.lan + " đường.");
    } else if (th.id === "phan-cong") {
      for (i = 0; i < 4; i++) if (kq.chon[i] !== tot.chon[i]) {
        var a = de.du.M[i][kq.chon[i]], b = de.du.M[i][tot.chon[i]];
        ds.push(th.doi[i] + ": bạn giao " + th.viec[kq.chon[i]] + " (" + a + " phút), cách đúng giao " + th.viec[tot.chon[i]] + " (" + b + " phút) → " + (a > b ? "<b>phí " + (a - b) + "</b>" : (a < b ? "lợi " + (b - a) : "bằng nhau")) + ".");
      }
      if (id === "tham-lam") ds.push("Đội được lợi vài phút, nhưng đội khác phải trả giá nhiều hơn. Cộng lại thì lỗ.");
    } else {
      for (i = 0; i < 5; i++) if (kq.lay[i] !== tot.lay[i]) {
        var m = de.du.mon[i];
        ds.push(m.ten + " (" + Math.round(m.diem / m.kg * 10) / 10 + " điểm/kg): bạn lấy " + kq.lay[i] + " kg, cách đúng lấy <b>" + tot.lay[i] + " kg</b>.");
      }
      ds.push("Cách đúng dành chỗ cho món có điểm/kg cao trước.");
    }
    return ds;
  };
})();
