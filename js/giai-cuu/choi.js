// =====================================================================
// GIẢI CỨU THÀNH PHỐ - PHẦN 4: LUẬT CHƠI VÀ GIAO DIỆN
// Mỗi nhiệm vụ: đọc đề và chọn thuật toán -> thấy ngay kết quả -> hỏi có muốn học kỹ không (xem từng bước).
// Dùng: AlgoViet.giaiCuu.gan(khung)
// =====================================================================
(function () {
  var GC = AlgoViet.giaiCuu;
  var HAT_DAU = 101;                  // bộ số liệu đầu tiên, ai mở cũng giống nhau

  GC.gan = function (khung) {
    khung.innerHTML =
      '<div class="gc-dau"><div class="gc-ds"></div>' +
      '<div class="gc-hoi-phuc"><span></span><div class="gc-thanh"><i></i></div></div></div>' +
      '<div class="gc-than"><div class="gc-trai">' +
        '<svg role="img" aria-label="Thành phố sau bão"></svg><div class="gc-doi" hidden></div><div class="gc-giang" aria-live="polite" hidden></div>' +
      '</div><div class="gc-phai"></div></div>';
    function o(lop) { return khung.querySelector("." + lop); }

    var canh = GC.taoCanh(khung.querySelector("svg"));
    var vt = 0, th, de, hat = [];     // nhiệm vụ đang chơi, đề bài, hạt giống từng nhiệm vụ
    var daThu, thuTuNut;              // các cách đã thử, thứ tự nút (xáo để đáp án không luôn ở đầu)
    var canhDoi = [];                 // hai cảnh nhỏ khi so cách sai với cách đúng
    var hen = null, may = null;       // hẹn giờ tự chạy; máy chiếu bước đang mở
    var diem = {};                    // { "cap-cuu": 3, ... } số sao. Không lưu lại: tải lại trang là chơi mới từ đầu

    for (var i = 0; i < GC.tinhHuong.length; i++) hat.push(GC.tinhHuong[i].hatDau || HAT_DAU);

    function icon(ten) { return '<img class="gc-icon" src="anh/giai-cuu/' + ten + '.webp" alt="">'; }

    function soXong() { var d = 0; for (var i = 0; i < GC.tinhHuong.length; i++) if (diem[GC.tinhHuong[i].id]) d++; return d; }
    function sao(n) { return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }
    function tron(x) { return Math.round(x * 10) / 10; }
    function layLuaChon(id) { for (var i = 0; i < th.luaChon.length; i++) if (th.luaChon[i].id === id) return th.luaChon[i]; }
    function layTot() { for (var i = 0; i < th.luaChon.length; i++) if (th.luaChon[i].loai === "dung") return de.kq[th.luaChon[i].id]; }
    function phanTramKem(giaTri) { return tron(Math.abs(giaTri - de.tot) / de.tot * 100); }

    // ---------- Thanh trên cùng ----------
    function veDau() {
      var h = "";
      for (var i = 0; i < GC.tinhHuong.length; i++) {
        var t = GC.tinhHuong[i], d = diem[t.id] || 0;
        h += '<button type="button" data-vt="' + i + '" class="' + (i === vt ? "dang-chon" : "") + (d ? " xong" : "") + '"' + (i === vt ? ' aria-current="step"' : "") + '>' +
             "<b>" + icon(t.hinh) + "</b><span>" + t.ten + "</span><small>" + sao(d) + "</small></button>";
      }
      o("gc-ds").innerHTML = h;
      var pt = soXong() * 20;
      o("gc-hoi-phuc").firstChild.textContent = "Thành phố hồi phục " + pt + "%";
      o("gc-thanh").firstChild.style.width = pt + "%";
    }

    // ---------- Màn 1: đề bài + chọn thuật toán ----------
    function moNhiemVu(i) {
      vt = i;
      th = GC.tinhHuong[i];
      de = GC.taoDe(th, hat[i]);
      daThu = {};
      thuTuNut = [];
      for (var k = 0; k < th.luaChon.length; k++) thuTuNut.push(th.luaChon[(k * 3 + i + 1) % th.luaChon.length].id);
      manDe();
    }

    function manDe() {
      dungMay();
      canh.dung(th, de, !!diem.dien);
      veDau();
      var h = '<p class="gc-nho">Nhiệm vụ ' + (vt + 1) + "/5</p><h2>" + icon(th.hinh) + " " + th.ten + "</h2><p>" + th.chuyen + "</p>" +
        '<div class="gc-mo-hinh"><b>Đưa về bài toán</b><ul>';
      for (var i = 0; i < th.moHinh.length; i++) h += "<li>" + th.moHinh[i] + "</li>";
      h += '</ul></div><p class="gc-hoi">' + th.hoi + '</p><div class="gc-chon">';
      for (i = 0; i < thuTuNut.length; i++) {
        var c = layLuaChon(thuTuNut[i]);
        h += '<button type="button" data-chon="' + c.id + '"' + (daThu[c.id] ? " disabled" : "") + "><b>" + c.ten + "</b><span>" + (daThu[c.id] ? "Đã thử, chưa tốt nhất" : c.moTa) + "</span></button>";
      }
      h += '</div><button type="button" class="nut" data-viec="doi-so">' + AlgoViet.icon("xuc-xac") + ' Đổi số liệu</button>';
      o("gc-phai").innerHTML = h;
    }

    // ---------- Học kỹ: chiếu từng bước (chỉ mở khi người chơi muốn) ----------
    // Người xem tự bấm Tiếp / Lùi. "Tự chạy" chỉ là bấm Tiếp giùm.
    function dungTuChay() { clearInterval(hen); hen = null; }
    function dungMay() { dungTuChay(); may = null; o("gc-giang").hidden = true; canh.huy(); bangDoi(false); }
    // Bật: cất bản đồ lớn, bày hai hình cạnh nhau. Tắt: trở lại một bản đồ
    function bangDoi(bat) {
      for (var i = 0; i < canhDoi.length; i++) canhDoi[i].huy();
      canhDoi = [];
      o("gc-doi").hidden = !bat;
      khung.querySelector("svg").style.display = bat ? "none" : "";
      o("gc-than").classList.toggle("so-doi", bat);
    }

    function chayThuatToan(id) {
      dungMay();
      may = { c: layLuaChon(id), kq: de.kq[id], k: 0 };
      canh.dung(th, de, false);
      o("gc-phai").innerHTML = '<p class="gc-nho">Đang chạy trên số liệu của bạn</p><h2>' + may.c.ten + "</h2>" +
        '<p class="gc-y-tuong"><b>Ý tưởng:</b> ' + GC.yTuong[id] + '</p><div class="gc-bang-buoc"></div>' + chuGiai(id);
      o("gc-giang").hidden = false;
      hienBuoc();
      o("gc-than").scrollIntoView();        // đưa bản đồ và lời giải thích lên vừa màn hình
    }

    // Màu trên hình nghĩa là gì
    function chuGiai(id) {
      var ds = [];
      if (th.id === "phan-cong") ds = id === "hungarian" ? [["khong", "Số 0"], ["ke", "Đường kẻ che số 0"], ["xet", "Ô được chọn"]] : [["xet", "Ô được chọn"]];
      else if (th.id === "nuoc") ds = [["xet", "Đường đang bơm"], ["chay", "Có nước, còn chỗ"], ["day", "Đã đầy"]].concat(id === "ek" ? [["nguoc", "Rút bớt nước"], ["ke", "Lát cắt"]] : []);
      else if (th.canh === "ban-do") ds = [["xet", "Đang xét"], ["lay", "Đã lấy / đã chốt"]].concat(id === "kruskal" ? [["ke", "Bỏ vì tạo vòng"]] : []);
      var h = "";
      for (var i = 0; i < ds.length; i++) h += '<span><i class="' + ds[i][0] + '"></i>' + ds[i][1] + "</span>";
      return h ? '<div class="gc-chu-giai">' + h + "</div>" : "";
    }

    function hienBuoc() {
      var b = may.kq.buoc[may.k], n = may.kq.buoc.length, cuoi = may.k === n - 1, h = "", i, j;
      canh.hienBuoc(b);
      o("gc-giang").innerHTML = '<p class="gc-nho">Bước ' + (may.k + 1) + "/" + n + "</p>" +
        '<div class="gc-dieu-khien"><button type="button" class="nut" data-viec="lui"' + (may.k === 0 ? " disabled" : "") + '>◀ Lùi</button>' +
        '<button type="button" class="nut nut-chinh" data-viec="' + (cuoi ? "bo-qua" : "toi") + '">' + (cuoi ? "Xem kết quả ▶" : "Bước tiếp ▶") + "</button>" +
        (cuoi ? "" : '<button type="button" class="nut" data-viec="tu-chay">' + (hen ? "Dừng" : "Tự chạy") + '</button><button type="button" class="nut" data-viec="bo-qua">Tới kết quả</button>') + "</div>" +
        "<h3>" + b.chu + "</h3><p>" + b.vi.split("\n").join("<br>") + "</p>";
      if (b.bang) {
        h = '<table class="gc-bang"><tr>';
        for (i = 0; i < b.bang.cot.length; i++) h += "<th>" + b.bang.cot[i] + "</th>";
        h += "</tr>";
        for (i = 0; i < b.bang.hang.length; i++) {
          h += '<tr class="b-' + b.bang.hang[i].lop + '">';
          for (j = 0; j < b.bang.hang[i].o.length; j++) h += "<td>" + b.bang.hang[i].o[j] + "</td>";
          h += "</tr>";
        }
        h += "</table>";
      }
      o("gc-bang-buoc").innerHTML = h;
    }
    // Chuyển bước, giữ con trỏ bàn phím ở nút vừa bấm
    function sangBuoc(them, viec) {
      may.k = Math.max(0, Math.min(may.kq.buoc.length - 1, may.k + them));
      if (may.k === may.kq.buoc.length - 1) dungTuChay();
      hienBuoc();
      var nut = khung.querySelector('.gc-giang [data-viec="' + viec + '"]:not(:disabled)') || khung.querySelector(".gc-giang .nut-chinh");
      if (viec) nut.focus({ preventScroll: true });
    }

    // ---------- Màn 2: hiệu ứng rồi kết luận ----------
    function raKetQua(id) {
      dungMay();
      canh.dung(th, de, false);
      toiKetQua(layLuaChon(id), de.kq[id]);
    }

    // Câu hỏi cuối mỗi kết quả. BAI_HOC: cách nào có bài riêng trên web thì có thêm nút mở bài
    var BAI_HOC = { dijkstra: "dijkstra", ngan: "dijkstra", kruskal: "kruskal", prim: "prim", bfs: "bfs", floyd: "floyd", ek: "luong-cuc-dai", hungarian: "hungarian", "ti-le": "tham-lam" };
    function hoiHocKy(c) {
      return '<div class="gc-hoc-ky"><p><b>Bạn muốn học kỹ hơn ' + c.ten + ' không?</b></p><div class="gc-dieu-khien">' +
        '<button type="button" class="nut" data-viec="tung-buoc" data-id="' + c.id + '">Có, xem từng bước</button>' +
        (BAI_HOC[c.id] ? '<a class="nut" href="hoc.html?thuat-toan=' + BAI_HOC[c.id] + '">Mở bài học đầy đủ</a>' : "") + "</div></div>";
    }
    function toiKetQua(c, kq) {
      dungMay();
      canh.hienBuoc(kq.buoc[kq.buoc.length - 1]);
      o("gc-phai").innerHTML = '<p class="gc-nho">Đang chạy trên số liệu của bạn...</p><h2>' + c.ten + "</h2>";
      if (c.loai !== "sai") { canh.ketQua(kq, layTot(), function (them) { ketLuan(c, kq, them); }); return; }

      // Chọn sai: chạy cùng lúc cách của người chơi và cách đúng
      var tot = layTot(), xong = 0, themCuaBan;
      bangDoi(true);
      o("gc-doi").innerHTML =
        '<div class="gc-ben sai"><div class="gc-ten-ben">✖ Cách của bạn: ' + c.ten + '<span class="gc-so-ben"></span></div><svg></svg></div>' +
        '<div class="gc-ben dung"><div class="gc-ten-ben">✔ Cách đúng: ' + cachDung().ten + '<span class="gc-so-ben"></span></div><svg></svg></div>' + chuGiaiDoi();
      var hinh = o("gc-doi").querySelectorAll("svg"), so = o("gc-doi").querySelectorAll(".gc-so-ben");
      function motBen(i, k, sau) {
        var cv = GC.taoCanh(hinh[i]);
        canhDoi.push(cv);
        cv.dung(th, de, false);
        cv.ketQua(k, tot, function (them) {
          so[i].textContent = k.giaTri + " " + th.donVi;
          sau(them);
          xong++;
          if (xong === 2) ketLuan(c, kq, themCuaBan);
        });
      }
      motBen(0, kq, function (them) { themCuaBan = them; });
      motBen(1, tot, function () {});
      o("gc-than").scrollIntoView();
    }

    function cachDung() { for (var i = 0; i < th.luaChon.length; i++) if (th.luaChon[i].loai === "dung") return th.luaChon[i]; }
    function chuGiaiDoi() {
      var ds = { "cap-cuu": [["ke", "Đoạn đi sai"], ["xet", "Đoạn đi đúng"]], dien: [["ke", "Dây kéo sai"], ["dien", "Dây kéo đúng"], ["thieu", "Hết dây, không kéo được"]],
        nuoc: [["chay", "Có nước chảy"], ["ke", "Ống bỏ phí / lát cắt"]], "phan-cong": [["ke", "Ô chọn khác cách đúng"], ["xet", "Ô chọn giống nhau"]], thuyen: [] }[th.id];
      var h = "";
      for (var i = 0; i < ds.length; i++) h += '<span><i class="' + ds[i][0] + '"></i>' + ds[i][1] + "</span>";
      return h ? '<div class="gc-chu-giai">' + h + "</div>" : "";
    }

    // Câu nói hậu quả, ghép từ số liệu thật
    function hauQua(c, kq, them) {
      var lech = tron(Math.abs(kq.giaTri - de.tot)), pt = phanTramKem(kq.giaTri);
      if (th.id === "cap-cuu") return "Xe mất " + kq.giaTri + " phút, trễ " + lech + " phút so với đường nhanh nhất (chậm hơn " + pt + "%).";
      if (th.id === "dien") return "Cách này cần " + kq.giaTri + " m dây nhưng kho chỉ có " + de.tot + " m. Hết dây giữa chừng, chỉ " + them.den + "/" + them.tong + " nơi có điện.";
      if (th.id === "nuoc") return "Chỉ đưa về được " + kq.giaTri + " m³/giờ, bỏ phí " + lech + " m³/giờ (" + pt + "%) mà hệ thống ống vẫn chở nổi.";
      if (th.id === "phan-cong") return "Tổng " + kq.giaTri + " phút công, phí " + lech + " phút so với cách chia tốt nhất (nhiều hơn " + pt + "%).";
      return "Thuyền chở được " + kq.giaTri + " điểm, thiếu " + lech + " điểm so với mức tốt nhất (" + pt + "%)" + (kq.kg < de.du.W ? ", còn trống " + (de.du.W - kq.kg) + " kg." : ".");
    }

    function ketLuan(c, kq, them) {
      var daXongTruoc = !!diem[th.id], h;
      if (c.loai === "sai") {
        daThu[c.id] = true;
        h = '<p class="gc-kq xau"><b>Chưa tối ưu.</b> ' + hauQua(c, kq, them) + "</p>";
        var khac = GC.soSanh(th, de, c.id, kq, layTot());
        var dung = cachDung();
        h += '<div class="gc-hai-cot">' +
          '<div class="gc-la-gi sai"><h3>' + c.ten + "</h3><p>" + GC.laGi[c.id] + "</p><b>" + kq.giaTri + " " + th.donVi + "</b></div>" +
          '<div class="gc-la-gi dung"><h3>' + dung.ten + "</h3><p>" + GC.laGi[dung.id] + "</p><b>" + de.tot + " " + th.donVi + "</b></div></div>" +
          '<p class="gc-chot">' + AlgoViet.icon("mui-ten") + ' ' + c.viSao + "</p>" +
          '<details class="gc-them"><summary>Xem phép tính</summary><ul>';
        for (var i = 0; i < khac.length; i++) h += "<li>" + khac[i] + "</li>";
        h += "</ul></details>";
        h += '<div class="gc-dieu-khien">' + (daXongTruoc
          ? '<button type="button" class="nut nut-chinh" data-viec="phan-tich">Về bảng phân tích</button>'
          : '<button type="button" class="nut nut-chinh" data-viec="thu-lai">Chọn cách khác</button>') +
          '<button type="button" class="nut" data-viec="xem-lai" data-id="' + c.id + '">↻ Xem lại</button></div>' + hoiHocKy(c);
        o("gc-phai").innerHTML = h;
        return;
      }
      // Đúng: lần đầu 3 sao, lần hai 2 sao, sau đó 1 sao. Đúng nhưng tốn công hơn cần thiết thì tối đa 2 sao.
      var lan = 0;
      for (var x in daThu) lan++;
      var s = Math.max(1, 3 - lan);
      if (c.loai === "thua") s = Math.min(s, 2);
      if (!daXongTruoc || s > diem[th.id]) diem[th.id] = s;
      veDau();
      if (!daXongTruoc) phaoGiay();
      manPhanTich(c, kq, diem[th.id]);      // hiện số sao tốt nhất từng đạt
    }

    // Bảng phân tích học thuật: so sánh trên cùng số liệu, vì sao đúng, điều kiện, ứng dụng
    function manPhanTich(c, kq, s) {
      var i, h = "";
      if (c) {
        h += '<p class="gc-kq tot"><b>Tối ưu: ' + kq.giaTri + " " + th.donVi + ".</b> " + sao(s) + "</p>";
        h += '<div class="gc-la-gi ' + (c.loai === "thua" ? "" : "dung") + '"><h3>' + c.ten + "</h3><p>" + (GC.laGi[c.id]) + "</p></div>" +
          '<p class="gc-chot">' + AlgoViet.icon("mui-ten") + " " + (c.loai === "thua" ? "Đúng nhưng chưa hợp nhất: " + c.viSao : th.hopVi) + "</p>";
      }
      var max = 0;
      for (i = 0; i < th.luaChon.length; i++) max = Math.max(max, de.kq[th.luaChon[i].id].giaTri);
      h += '<h3>So sánh trên cùng số liệu</h3><div class="gc-cuon"><table class="gc-bang"><tr><th>Cách làm</th><th>Kết quả (' + th.donVi + ')</th><th>Số lần xét</th><th>Độ phức tạp</th><th></th></tr>';
      for (i = 0; i < th.luaChon.length; i++) {
        var l = th.luaChon[i], k = de.kq[l.id], tot = k.giaTri === de.tot;
        h += '<tr class="' + (tot ? "tot" : "") + '"><td><b>' + l.ten + "</b></td>" +
          '<td><div class="gc-cot"><i style="width:' + k.giaTri / max * 100 + '%"></i></div>' + k.giaTri + (tot ? " ✔" : ' <small>(' + (th.tot === "min" ? "+" : "−") + phanTramKem(k.giaTri) + "%)</small>") + "</td>" +
          "<td>" + k.xet + "</td><td>" + l.phucTap + '</td><td><button type="button" class="gc-xem" data-viec="xem-lai" data-id="' + l.id + '" aria-label="Chạy thử ' + l.ten + '">▶</button></td></tr>';
      }
      h += '</table></div><p class="gc-chu-thich">Số lần xét được đếm khi chạy thật. Bấm ▶ để xem cách đó chạy.</p>' +
        "<details class='gc-them'><summary>Vì sao đúng? Khi nào dùng được?</summary><h3>Vì sao đúng?</h3><p>" + th.dungVi + "</p><h3>Khi nào dùng được?</h3><p>" + th.dieuKien + "</p><h3>Ngoài đời</h3><p>" + th.ungDung + "</p></details>" +
        '<div class="gc-dieu-khien">' + (soXong() === 5
          ? '<button type="button" class="nut nut-chinh" data-viec="bao-cao">' + icon("bao-cao") + ' Báo cáo tổng kết</button>'
          : '<button type="button" class="nut nut-chinh" data-viec="tiep">Nhiệm vụ tiếp ▶</button>') +
        '<button type="button" class="nut" data-viec="doi-so">' + AlgoViet.icon("xuc-xac") + ' Đổi số liệu</button></div>' + hoiHocKy(c || cachDung());
      o("gc-phai").innerHTML = h;
      o("gc-phai").scrollTop = 0;
    }

    // ---------- Báo cáo cuối ----------
    function manBaoCao() {
      dungMay();
      vt = -1;
      veDau();
      th = GC.tinhHuong[0]; de = GC.taoDe(th, hat[0]);
      canh.dung(th, de, true);
      var tong = 0, h = '<p class="gc-nho">Trời đã quang</p><h2>' + icon("nang") + ' Thành phố hồi phục hoàn toàn</h2>', b = "";
      for (var i = 0; i < GC.tinhHuong.length; i++) {
        var t = GC.tinhHuong[i], ten = "";
        tong += diem[t.id] || 0;
        for (var k = 0; k < t.luaChon.length; k++) if (t.luaChon[k].loai === "dung") ten += (ten ? " / " : "") + t.luaChon[k].ten;
        b += "<tr><td>" + icon(t.hinh) + " " + t.ten + "</td><td>" + BAI_TOAN[t.id] + "</td><td><b>" + ten + "</b></td><td>" + DIEU_KIEN[t.id] + "</td><td>" + sao(diem[t.id] || 0) + "</td></tr>";
      }
      h += "<p>Bạn được <b>" + tong + "/15 sao</b>. Cùng một thành phố, cùng một bản đồ, nhưng <b>mục tiêu khác nhau thì thuật toán khác nhau</b>.</p>" +
        '<div class="gc-cuon"><table class="gc-bang"><tr><th>Tình huống</th><th>Bài toán</th><th>Thuật toán</th><th>Điều kiện</th><th>Sao</th></tr>' + b + "</table></div>" +
        '<div class="gc-mo-hinh"><b>Cách chọn thuật toán</b><ul><li>Hỏi trước: đang tối ưu CÁI GÌ (một đường, cả mạng lưới, lưu lượng, hay cách ghép)?</li><li>Kiểm tra điều kiện: trọng số âm, có hướng, chia nhỏ được không?</li><li>Rồi mới so độ phức tạp với kích thước dữ liệu.</li></ul></div>' +
        '<div class="gc-dieu-khien"><button type="button" class="nut" data-viec="choi-lai">↻ Chơi lại từ đầu</button></div>';
      o("gc-phai").innerHTML = h;
      phaoGiay();
    }
    var BAI_TOAN = { "cap-cuu": "Đường đi ngắn nhất", dien: "Cây khung nhỏ nhất", nuoc: "Luồng cực đại", "phan-cong": "Phân công", thuyen: "Ba lô phân số" };
    var DIEU_KIEN = { "cap-cuu": "Trọng số ≥ 0", dien: "Vô hướng, liên thông", nuoc: "Sức chứa ≥ 0", "phan-cong": "Số đội = số việc", thuyen: "Hàng chia nhỏ được" };

    function phaoGiay() {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var mau = ["#1565C0", "#90C2F5", "#F59E0B", "#FFFFFF"], hop = document.createElement("div");
      hop.className = "gc-phao";
      for (var i = 0; i < 60; i++) {
        var g = document.createElement("i");
        g.style.left = Math.random() * 100 + "%";
        g.style.background = mau[i % 4];
        g.style.animationDelay = Math.random() * 0.5 + "s";
        g.style.animationDuration = 1.6 + Math.random() * 1.2 + "s";
        hop.appendChild(g);
      }
      o("gc-trai").appendChild(hop);
      setTimeout(function () { hop.remove(); }, 3600);
    }

    // ---------- Bấm nút ----------
    khung.onclick = function (e) {
      var nut = e.target.closest("button");
      if (!nut || nut.disabled) return;
      if (nut.dataset.vt !== undefined) { moNhiemVu(Number(nut.dataset.vt)); return; }
      if (nut.dataset.chon) { raKetQua(nut.dataset.chon); return; }
      var v = nut.dataset.viec;
      if (v === "doi-so") { hat[vt] = 1 + Math.floor(Math.random() * 1000000); moNhiemVu(vt); }
      else if (v === "thu-lai") manDe();
      else if (v === "xem-lai") raKetQua(nut.dataset.id);
      else if (v === "tung-buoc") chayThuatToan(nut.dataset.id);
      else if (v === "phan-tich") manPhanTich();
      else if (v === "bao-cao") manBaoCao();
      else if (v === "choi-lai") { diem = {}; moNhiemVu(0); }
      else if (v === "tiep") {        // nhiệm vụ chưa xong gần nhất phía sau
        var i = vt;
        do { i = (i + 1) % 5; } while (diem[GC.tinhHuong[i].id] && i !== vt);
        moNhiemVu(i);
      }
      else if (v === "bo-qua" && may) toiKetQua(may.c, may.kq);
      else if (v === "toi" && may) { dungTuChay(); sangBuoc(1, "toi"); }
      else if (v === "lui" && may) { dungTuChay(); sangBuoc(-1, "lui"); }
      else if (v === "tu-chay" && may) {
        if (hen) dungTuChay(); else hen = setInterval(function () { sangBuoc(1, ""); }, 3200);
        sangBuoc(0, "tu-chay");
      }
    };

    moNhiemVu(0);
  };
})();
