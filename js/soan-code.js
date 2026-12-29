// =====================================================================
// Ô SOẠN CODE, dùng chung cho tab "Tự viết code" (hoc.html) và trang Kiểm tra.
//   - Gõ { ( [ thì tự thêm dấu đóng. Enter giữa { } thì xuống dòng và thụt lề sẵn.
//   - Nút Format (hoặc Shift + Alt + F): thụt lề và thêm dấu cách cho code dễ đọc.
//   - Cột số dòng, Tab, Ctrl + Enter để chạy.
//   - Tô màu code: ô gõ có chữ trong suốt, bên dưới là một lớp chữ màu chép lại y hệt.
// Cách đọc file: 1. Tách code thành từng mẩu  2. Tìm ngoặc thiếu  3. Format  4. Phím bấm  5. Tô màu  6. Gắn vào ô
// =====================================================================
(function () {
  window.AlgoViet = window.AlgoViet || {};

  var DONG_CUA = { "{": "}", "(": ")", "[": "]" };
  var THUT = "    ";                       // một mức thụt lề = 4 dấu cách

  // ==================================================================
  // 1. TÁCH CODE THÀNH TỪNG MẨU: chú thích, chuỗi, số, tên, dấu
  //    Mỗi mẩu: { loai, chu, viTri, xuongDong: số lần xuống dòng ngay trước nó }
  // ==================================================================
  var MAU = [
    ["chu-thich-dong", /^\/\/[^\n]*/],
    ["chu-thich", /^\/\*[\s\S]*?\*\//],
    ["chuoi", /^"(?:\\.|[^"\\\n])*"|^'(?:\\.|[^'\\\n])*'/],
    ["so", /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?[a-zA-Z]*/],
    ["ten", /^[A-Za-z_\u00C0-\u1EF9][\w\u00C0-\u1EF9]*/],
    ["dau", /^(?:<<=|>>=|\+\+|--|->|::|<<|>>|<=|>=|==|!=|&&|\|\||[-+*\/%&|^]=|[\s\S])/]
  ];

  function tachMau(code) {
    var ds = [], i = 0, xuongDong = 0;
    while (i < code.length) {
      var c = code[i];
      if (c === "\n") { xuongDong++; i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      var phanSau = code.slice(i), loai = "", chu = "";
      if (c === "#" && (ds.length === 0 || xuongDong > 0)) {      // #include <...>: giữ nguyên cả dòng
        loai = "tien-xu-ly";
        chu = phanSau.match(/^[^\n]*/)[0];
      } else {
        for (var k = 0; k < MAU.length; k++) {
          var khop = phanSau.match(MAU[k][1]);
          if (khop) { loai = MAU[k][0]; chu = khop[0]; break; }
        }
      }
      ds.push({ loai: loai, chu: chu, viTri: i, xuongDong: xuongDong });
      i += chu.length;
      xuongDong = 0;
    }
    return ds;
  }

  // ==================================================================
  // 2. TÌM NGOẶC THIẾU HOẶC THỪA. Trả về null nếu đủ cặp.
  //    Dùng ngăn xếp: gặp dấu mở thì bỏ vào, gặp dấu đóng thì lấy ra so.
  // ==================================================================
  function timNgoacSai(code) {
    var ds = tachMau(code), nganXep = [];
    function dongSo(viTri) { return code.slice(0, viTri).split("\n").length; }
    for (var i = 0; i < ds.length; i++) {
      var m = ds[i];
      if (m.loai !== "dau") continue;
      if (DONG_CUA[m.chu]) nganXep.push(m);
      else if (m.chu === "}" || m.chu === ")" || m.chu === "]") {
        var mo = nganXep.pop();
        if (!mo) return "Dòng " + dongSo(m.viTri) + " thừa dấu " + m.chu;
        if (DONG_CUA[mo.chu] !== m.chu) return "Dấu " + mo.chu + " ở dòng " + dongSo(mo.viTri) + " chưa có dấu " + DONG_CUA[mo.chu] + " đóng lại";
      }
    }
    if (nganXep.length) {
      var con = nganXep[nganXep.length - 1];
      return "Dấu " + con.chu + " ở dòng " + dongSo(con.viTri) + " chưa có dấu " + DONG_CUA[con.chu] + " đóng lại";
    }
    return null;
  }

  // ==================================================================
  // 3. FORMAT: đọc từng câu lệnh rồi viết lại cho ngay hàng.
  //    Chỉ thay đổi khoảng trắng và xuống dòng, không đụng tới chữ nào của code.
  // ==================================================================
  var KIEU = /^(int|long|short|char|bool|float|double|void|unsigned|signed|const|auto|string|struct)$/;
  var CO_KHUON = /^(vector|queue|stack|deque|list|set|multiset|map|unordered_map|unordered_set|pair|priority_queue|greater|less|static_cast)$/;
  var HAI_NGOI = /^(=|\+|-|\*|\/|%|<|>|<=|>=|==|!=|&&|\|\||&|\||\^|<<|>>|\?|:|[-+*\/%&|^]=|<<=|>>=)$/;

  // Ghép các mẩu của MỘT câu lệnh thành một dòng, thêm dấu cách đúng chỗ
  function ghepCau(ds) {
    var s = "", truoc = null, truocDinh = false, khuon = 0, epKieu = false, moNgoac = [];
    for (var i = 0; i < ds.length; i++) {
      var m = ds[i], c = m.chu, laDau = m.loai === "dau";
      var cach = truoc !== null, dinh = false;       // cach: có dấu cách phía trước; dinh: mẩu sau dính liền
      var t = truoc ? truoc.chu : "";
      var sauToanHang = truoc && (truoc.loai === "ten" || truoc.loai === "so" || truoc.loai === "chuoi" || t === ")" || t === "]") && t !== "return" && !KIEU.test(t);

      if (truocDinh) cach = false;
      if (laDau) {
        if (c === "," || c === ";" || c === ")" || c === "]") cach = false;
        else if (c === "}") cach = false;
        else if (c === "(") {
          moNgoac.push(i);
          if (truoc && truoc.loai === "ten" && !/^(if|for|while|switch|return|else)$/.test(t)) cach = false;
          if (t === ">" && truoc.khuon) cach = false;
          if (t === ")" || t === "]") cach = false;
          dinh = true;
        } else if (c === "[") { cach = false; dinh = true; }
        else if (c === "{") dinh = true;
        else if (c === "." || c === "->" || c === "::") { cach = false; dinh = true; }
        else if (c === "<" && truoc && CO_KHUON.test(t)) { khuon++; cach = false; dinh = true; }
        else if (c === ">" && khuon > 0) { khuon--; cach = false; m.khuon = true; }
        else if (c === ">>" && khuon > 1) { khuon -= 2; cach = false; m.khuon = true; }
        else if (c === "++" || c === "--") {
          if (sauToanHang) cach = false; else dinh = true;
        } else if (c === "!" || c === "~") dinh = true;
        else if ((c === "-" || c === "+" || c === "*" || c === "&") && !sauToanHang) dinh = true;   // -1, *p, &a, int *p
        else if (c === "*" && i === 1 && ds[2] && ds[2].loai === "ten") dinh = true;                 // Node *p (đầu câu)
      }
      if (t === "(" || t === "[") cach = false;
      if (epKieu) cach = false;                       // (int)x
      s += (cach ? " " : "") + c;

      epKieu = false;
      if (laDau && c === ")" && moNgoac.length) {     // trong ngoặc toàn tên kiểu thì là ép kiểu
        var dau = moNgoac.pop(), toanKieu = i > dau + 1;
        for (var k = dau + 1; k < i; k++) if (!KIEU.test(ds[k].chu) && ds[k].chu !== "*") toanKieu = false;
        epKieu = toanKieu && (dau === 0 || ds[dau - 1].loai === "dau" || ds[dau - 1].chu === "return");
      }
      truoc = m;
      truocDinh = dinh;
    }
    return s;
  }

  function dinhDang(code) {
    var ds = tachMau(code), p = 0, dong = [];         // p: đang đọc tới mẩu thứ mấy; dong: các dòng kết quả

    function xem() { return ds[p] || { loai: "het", chu: "", xuongDong: 1 }; }
    function la(chu) { return xem().chu === chu && xem().loai !== "chuoi"; }
    function laChuThich() { return xem().loai === "chu-thich" || xem().loai === "chu-thich-dong"; }
    function thut(muc) { var s = ""; for (var i = 0; i < muc; i++) s += THUT; return s; }
    function dongMoi(muc, chu) {
      if (xem().xuongDong > 1 && dong.length && !/\{$/.test(dong[dong.length - 1])) dong.push("");   // giữ tối đa 1 dòng trống
      dong.push(thut(muc) + (chu || ""));
    }
    function noi(chu) { dong[dong.length - 1] += chu; }
    // Chú thích nằm cuối dòng thì để yên cuối dòng
    function chuThichCuoiDong() {
      while (laChuThich() && xem().xuongDong === 0) { noi("  " + xem().chu); p++; }
    }

    // { ... } : dấu { đã được ghi, đọc các câu bên trong
    function khoi(muc) {
      p++;
      chuThichCuoiDong();
      var trongCase = false;
      while (p < ds.length && !la("}")) {
        if (la("case") || la("default")) {
          var nhan = [];
          while (p < ds.length && !la(":")) nhan.push(ds[p++]);
          p++;
          dong.push(thut(muc + 1) + ghepCau(nhan) + ":");
          chuThichCuoiDong();
          trongCase = true;
        } else cauLenh(muc + (trongCase ? 2 : 1), true);
      }
      if (la("}")) { dong.push(thut(muc) + "}"); p++; }
    }

    // Thân của if / for / while / else: có { } hoặc chỉ một câu
    function than(muc) {
      chuThichCuoiDong();
      if (la("{")) {
        if (/\/\/[^\n]*$/.test(dong[dong.length - 1]) && ds[p - 1].loai === "chu-thich-dong") dongMoi(muc, "{"); else noi(" {");
        khoi(muc);
        return true;
      }
      if (la(";")) { noi(";"); p++; chuThichCuoiDong(); return false; }
      if (p >= ds.length || la("}")) return false;
      if (xem().xuongDong > 0) cauLenh(muc + 1, true);
      else { noi(" "); cauLenh(muc, false); }         // người viết để cùng dòng thì giữ cùng dòng
      return false;
    }

    // Đọc phần trong ngoặc tròn, vd (int i = 0; i < n; i++)
    function trongNgoac() {
      var phan = [], sau = 0;
      while (p < ds.length) {
        if (xem().loai === "chu-thich-dong") break;
        if (la("(")) sau++;
        if (la(")")) sau--;
        phan.push(ds[p++]);
        if (sau === 0) break;
      }
      return ghepCau(phan);
    }

    // Đọc và ghi một câu lệnh. dauDong = true: bắt đầu ở dòng mới
    function cauLenh(muc, dauDong) {
      var t = xem();
      function batDau(chu) { if (dauDong) dongMoi(muc, chu); else noi(chu); }

      if (laChuThich() || t.loai === "tien-xu-ly") {
        batDau(t.chu.replace(/\s+$/, ""));
        p++;
        return;
      }
      if (la("{")) { batDau("{"); khoi(muc); chuThichCuoiDong(); return; }

      if (la("if") || la("for") || la("while") || la("switch")) {
        var laIf = la("if");
        batDau(t.chu + " ");
        p++;
        if (la("(")) noi(trongNgoac());
        var coNgoac = than(muc);
        if (laIf) {
          // Có thể có chú thích nằm giữa } và else
          var q = p;
          while (ds[q] && (ds[q].loai === "chu-thich" || ds[q].loai === "chu-thich-dong")) q++;
          if (ds[q] && ds[q].chu === "else") {
            var coChuThich = q > p;
            chuThichCuoiDong();
            while (p < q) { dongMoi(muc, ds[p].chu); p++; }
            if (coNgoac && !coChuThich) noi(" else");
            else dong.push(thut(muc) + "else");
            p++;
            if (la("if") && xem().xuongDong === 0) { noi(" "); cauLenh(muc, false); } else than(muc);
          }
        }
        chuThichCuoiDong();
        return;
      }
      if (la("do")) {
        batDau("do");
        p++;
        var khoiDo = than(muc);
        if (la("while")) {
          if (khoiDo) noi(" while "); else dong.push(thut(muc) + "while ");
          p++;
          if (la("(")) noi(trongNgoac());
          if (la(";")) { noi(";"); p++; }
        }
        chuThichCuoiDong();
        return;
      }

      // Câu thường: đọc tới dấu ; (hoặc tới { nếu là khai báo hàm)
      var cau = [], ngoac = 0;
      while (p < ds.length) {
        var m = xem(), truoc = cau[cau.length - 1];
        if (m.loai === "chu-thich-dong") break;
        if (ngoac === 0 && la("}")) break;
        if (ngoac === 0 && la("{") && !(truoc && /^(=|,|\]|return)$/.test(truoc.chu))) break;   // = {1, 2, 3} thì vẫn là một câu
        // Quên dấu ; ở cuối dòng: dừng ở đó, không nối hai dòng lại
        if (truoc && ngoac === 0 && m.xuongDong > 0 && m.loai === "ten" && !(truoc.loai === "dau" && !/^(\)|\]|\+\+|--)$/.test(truoc.chu))) break;
        if (la("(") || la("[") || la("{")) ngoac++;
        if (la(")") || la("]") || la("}")) ngoac--;
        cau.push(m);
        p++;
        if (m.chu === ";" && ngoac <= 0) break;
      }
      // Đang ở đầu câu mà không đọc được gì (code lỗi): vẫn đi tiếp để không lặp mãi
      if (!cau.length) cau.push(ds[p++]);
      var sauCau = ds[p];
      var giuCho = ds[p - cau.length] || cau[0];
      if (dauDong) {
        if (giuCho.xuongDong > 1 && dong.length && !/\{$/.test(dong[dong.length - 1])) dong.push("");
        dong.push(thut(muc) + ghepCau(cau));
      } else noi(ghepCau(cau));
      if (sauCau && la("{") && cau[cau.length - 1].chu !== ";") {        // khai báo hàm, struct
        noi(" {");
        khoi(muc);
        if (la(";")) { noi(";"); p++; }
      }
      chuThichCuoiDong();
    }

    while (p < ds.length) {
      if (la("}")) { dong.push("}"); p++; } else cauLenh(0, true);
    }
    var ketQua = dong.join("\n").replace(/[ \t]+$/gm, "") + "\n";
    // Chốt an toàn: tách mẩu lại lần nữa, khác bản gốc dù một chữ thì trả lại code cũ
    var moi = tachMau(ketQua);
    if (moi.length !== ds.length) return code;
    for (var k = 0; k < ds.length; k++) if (moi[k].chu.trim() !== ds[k].chu.trim()) return code;
    return ketQua;
  }

  // ==================================================================
  // 4. PHÍM BẤM
  // ==================================================================
  // Chèn chữ vào ô. Dùng execCommand để Ctrl + Z vẫn hoàn tác được; trình duyệt nào không có thì chèn thẳng.
  function chen(o, chu, tu, den) {
    o.focus();
    o.setSelectionRange(tu, den);
    var xong = false;
    try { xong = document.execCommand(chu === "" ? "delete" : "insertText", false, chu); } catch (e) {}
    if (!xong) {
      o.setRangeText(chu, tu, den, "end");
      o.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  // Vị trí này có nằm trong chuỗi "..." hoặc chú thích không
  function trongChuThichHayChuoi(code, viTri) {
    var ds = tachMau(code.slice(0, viTri));
    var cuoi = ds[ds.length - 1];
    if (!cuoi) return false;
    if (cuoi.loai === "chu-thich-dong") return code.slice(cuoi.viTri, viTri).indexOf("\n") < 0;
    if (cuoi.loai === "tien-xu-ly") return code.slice(cuoi.viTri, viTri).indexOf("\n") < 0;
    // chuỗi hoặc /* chưa đóng: dòng hiện tại có số dấu " lẻ, hoặc còn /* mở
    var dongNay = code.slice(0, viTri).split("\n").pop().replace(/\\./g, "");
    if (dongNay.split('"').length % 2 === 0 || dongNay.split("'").length % 2 === 0) return true;
    return code.lastIndexOf("/*", viTri - 1) > code.lastIndexOf("*/", viTri - 1);
  }

  function xuLyPhim(o, e, chay, format) {
    if (o.readOnly || e.isComposing) return;
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); chay(); return; }
    if (e.shiftKey && e.altKey && e.code === "KeyF") { e.preventDefault(); format(); return; }
    if ((e.ctrlKey || e.metaKey) !== e.altKey) return;            // phím tắt khác (Ctrl + C...); Ctrl + Alt là AltGr thì vẫn xử lý

    var s = o.value, tu = o.selectionStart, den = o.selectionEnd;
    var kyTruoc = s[tu - 1] || "", kySau = s[den] || "";
    var dongTruoc = s.slice(0, tu).split("\n").pop();
    var thutLe = dongTruoc.match(/^\s*/)[0];

    if (e.key === "Tab") {
      e.preventDefault();
      if (!e.shiftKey) { chen(o, THUT, tu, den); return; }
      var dauDong = tu - dongTruoc.length, bot = Math.min(4, thutLe.length);   // Shift + Tab: lùi vào 1 mức
      if (bot) { chen(o, "", dauDong, dauDong + bot); o.setSelectionRange(Math.max(dauDong, tu - bot), Math.max(dauDong, tu - bot)); }
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      var phanCuoi = s.slice(den).match(/^[ \t]*/)[0].length;
      var laMoKhoi = /\{[ \t]*$/.test(dongTruoc) && !trongChuThichHayChuoi(s, tu);
      if (!laMoKhoi) { chen(o, "\n" + thutLe, tu, den); return; }
      var moi = "\n" + thutLe + THUT, dongLai = "";
      if (s[den + phanCuoi] === "}") dongLai = "\n" + thutLe;                            // đang đứng giữa { }
      else if (/^[ \t]*(\n|$)/.test(s.slice(den)) && thieuNgoacNhon(s)) dongLai = "\n" + thutLe + "}";   // chưa có } thì thêm
      chen(o, moi + dongLai, tu, dongLai ? den + phanCuoi : den);
      o.setSelectionRange(tu + moi.length, tu + moi.length);
      return;
    }

    if (e.key === "Backspace" && tu === den && kyTruoc && DONG_CUA[kyTruoc] === kySau) {   // xóa cả cặp rỗng
      e.preventDefault();
      chen(o, "", tu - 1, den + 1);
      return;
    }

    if (DONG_CUA[e.key]) {
      if (tu !== den || trongChuThichHayChuoi(s, tu)) return;
      if (kySau && !/[\s)\]};,]/.test(kySau)) return;             // ngay trước một chữ thì chỉ gõ dấu mở
      e.preventDefault();
      chen(o, e.key + DONG_CUA[e.key], tu, den);
      o.setSelectionRange(tu + 1, tu + 1);
      return;
    }

    if ((e.key === "}" || e.key === ")" || e.key === "]") && tu === den) {
      if (trongChuThichHayChuoi(s, tu)) return;
      // Dấu đóng đã được thêm sẵn thì chỉ nhảy qua, không thêm lần nữa
      var toi = e.key === "}" ? s.slice(tu).match(/^\s*/)[0].length : 0;
      if (s[tu + toi] === e.key && timNgoacSai(s) === null) {
        e.preventDefault();
        o.setSelectionRange(tu + toi + 1, tu + toi + 1);
        return;
      }
      if (e.key === "}" && /^\s+$/.test(dongTruoc)) {             // dòng trống: kéo } ra ngoài 1 mức
        e.preventDefault();
        chen(o, "}", tu - Math.min(4, dongTruoc.length), den);
      }
    }
  }

  function thieuNgoacNhon(code) {
    var ds = tachMau(code), dem = 0;
    for (var i = 0; i < ds.length; i++) {
      if (ds[i].loai !== "dau") continue;
      if (ds[i].chu === "{") dem++;
      if (ds[i].chu === "}") dem--;
    }
    return dem > 0;
  }

  // ==================================================================
  // 5. TÔ MÀU: trả về HTML, mỗi mẩu nằm trong một thẻ span có lớp màu riêng (css: .mau-...)
  // ==================================================================
  var LENH = /^(if|else|for|while|do|switch|case|default|break|continue|return)$/;
  var HANG_SO = /^(true|false|NULL|nullptr|INT_MAX|INT_MIN)$/;

  function thoat(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function lopMau(m, sau) {                          // m: mẩu cần tô, sau: mẩu đứng ngay sau nó
    if (m.loai === "chu-thich" || m.loai === "chu-thich-dong") return "chu-thich";
    if (m.loai === "tien-xu-ly") return "lenh";
    if (m.loai === "chuoi") return "chuoi";
    if (m.loai === "so" || HANG_SO.test(m.chu)) return "so";
    if (m.loai === "dau") return "dau";
    if (LENH.test(m.chu)) return "lenh";
    if (KIEU.test(m.chu) || CO_KHUON.test(m.chu)) return "kieu";
    if (sau && sau.chu === "(") return "ham";        // tên có ( theo sau là tên hàm
    return "";                                       // tên biến: để màu chữ thường
  }

  function toMau(code) {
    var ds = tachMau(code), s = "", toi = 0;         // toi: đã chép tới vị trí nào của code
    for (var i = 0; i < ds.length; i++) {
      var m = ds[i], lop = lopMau(m, ds[i + 1]);
      s += code.slice(toi, m.viTri);                 // khoảng trắng và xuống dòng giữ nguyên
      s += lop ? '<span class="mau-' + lop + '">' + thoat(m.chu) + "</span>" : thoat(m.chu);
      toi = m.viTri + m.chu.length;
    }
    return s + code.slice(toi);
  }

  // ==================================================================
  // 6. GẮN VÀO Ô: thêm thanh công cụ, cột số dòng và lớp chữ màu quanh thẻ textarea
  // ==================================================================
  function gan(o, chay) {
    var khung = o.parentNode;
    var thanh = document.createElement("div");
    thanh.className = "thanh-soan";
    thanh.innerHTML = '<span>C/C++</span><span class="soan-bao" role="status"></span>' +
      (o.readOnly ? "" : '<button type="button" class="nut nut-nho" title="Shift + Alt + F">Format code</button>');
    var cot = document.createElement("pre");
    cot.className = "so-dong-viet";
    cot.setAttribute("aria-hidden", "true");
    khung.insertBefore(thanh, o);
    khung.insertBefore(cot, o);

    // Lớp chữ màu nằm ngay dưới ô gõ
    var vung = document.createElement("div"), lop = document.createElement("pre"), chuMau = document.createElement("code");
    vung.className = "vung-soan";
    lop.className = "lop-mau";
    lop.setAttribute("aria-hidden", "true");
    lop.appendChild(chuMau);
    khung.insertBefore(vung, o);
    vung.appendChild(lop);
    vung.appendChild(o);

    // Hai lớp phải cùng cỡ chữ và lề thì chữ mới trùng khít
    function chepKieuChu() {
      var kieu = getComputedStyle(o), ds = ["fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "fontVariantLigatures", "tabSize", "paddingTop", "paddingLeft"];
      for (var i = 0; i < ds.length; i++) lop.style[ds[i]] = kieu[ds[i]];
    }
    function cuonTheo() {
      cot.scrollTop = o.scrollTop;
      chuMau.style.transform = "translate(" + -o.scrollLeft + "px," + -o.scrollTop + "px)";
    }

    function veSoDong() {
      var n = o.value.split("\n").length, chu = "";
      for (var i = 1; i <= n; i++) chu += i + "\n";
      cot.textContent = chu;
      chuMau.innerHTML = toMau(o.value);
      chepKieuChu();
      cuonTheo();
    }
    function bao(chu, loi) {
      var b = thanh.querySelector(".soan-bao");
      b.textContent = chu;
      b.classList.toggle("loi", !!loi);
    }
    function format() {
      var sai = timNgoacSai(o.value);
      if (sai) { bao(sai + ". Sửa rồi format lại.", true); return; }
      var moi = dinhDang(o.value);
      if (moi === o.value) { bao("Code đã gọn sẵn."); return; }
      var dongDangDung = o.value.slice(0, o.selectionStart).split("\n").length;
      chen(o, moi, 0, o.value.length);
      // Đưa con trỏ về cuối dòng cũ
      var cacDong = moi.split("\n"), viTri = 0;
      for (var i = 0; i < dongDangDung && i < cacDong.length; i++) viTri += cacDong[i].length + 1;
      viTri = Math.min(viTri - 1, moi.length);
      o.setSelectionRange(viTri, viTri);
      bao("Đã format. Ctrl + Z để trở lại.");
    }

    o.addEventListener("keydown", function (e) { xuLyPhim(o, e, chay, format); });
    o.addEventListener("input", function () { veSoDong(); bao(""); });
    o.addEventListener("scroll", cuonTheo);
    new ResizeObserver(function () { chepKieuChu(); cuonTheo(); }).observe(o);   // đổi cỡ màn hình, kéo ô to nhỏ
    if (!o.readOnly) thanh.querySelector("button").onclick = format;
    veSoDong();
    return { veLai: function () { veSoDong(); bao(""); } };      // gọi khi đổi o.value bằng code
  }

  window.AlgoViet.soanCode = { gan: gan, dinhDang: dinhDang, toMau: toMau, timNgoacSai: timNgoacSai };
})();
