// =====================================================================
// LUYỆN TẬP C. TỰ VIẾT CODE
// Người dùng tự viết cả hàm bằng C/C++ (giống Dev-C++). Web đổi code đó sang JavaScript
// rồi CHẠY THẬT trên nhiều bộ dữ liệu và chỉ ra bộ nào sai.
// Cách đọc file: 1. Cấu hình từng thuật toán  2. Đổi C -> JS  3. Chạy + chấm  4. Giao diện
// =====================================================================
(function () {

  function $(id) {
    return document.getElementById(id);
  }

  function thoat(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // ==================================================================
  // 1. CẤU HÌNH: khung code ban đầu, tên hàm chính, cách gọi hàm, kiểu chấm
  //    kieu "sap-xep": sau khi chạy, mảng a phải tăng dần
  //    kieu "min":     hàm phải trả về số nhỏ nhất
  // ==================================================================
  var CAU_HINH = {
    "tim-min": {
      ham: "timMin", kieu: "min",
      goi: function (ham, a, n) { return ham(a, n); },
      khung: "int timMin(int a[], int n) {\n    \n}\n"
    },
    "insertion-sort": {
      ham: "insertionSort", kieu: "sap-xep",
      goi: function (ham, a, n) { return ham(a, n); },
      khung: "void insertionSort(int a[], int n) {\n    \n}\n"
    },
    "shell-sort": {
      ham: "shellSort", kieu: "sap-xep",
      goi: function (ham, a, n) { return ham(a, n); },
      khung: "void shellSort(int a[], int n) {\n    \n}\n"
    },
    "heap-sort": {
      ham: "heapSort", kieu: "sap-xep",
      goi: function (ham, a, n) { return ham(a, n); },
      khung: "void heapify(int a[], int n, int i) {\n    \n}\n\nvoid heapSort(int a[], int n) {\n    \n}\n"
    },
    "radix-sort": {
      ham: "radixSort", kieu: "sap-xep",
      goi: function (ham, a, n) { return ham(a, n); },
      khung: "// Được viết thêm hàm phụ (vd timMax, countingSort...)\nvoid radixSort(int a[], int n) {\n    \n}\n"
    },
    "quick-sort": {
      ham: "quickSort", kieu: "sap-xep",
      goi: function (ham, a, n) { return ham(a, 0, n - 1); },
      khung: "// Web sẽ gọi: quickSort(a, 0, n - 1)\nvoid quickSort(int a[], int l, int r) {\n    \n}\n"
    },
    "merge-sort": {
      ham: "mergeSort", kieu: "sap-xep",
      goi: function (ham, a, n) { return ham(a, 0, n - 1); },
      khung: "// Web sẽ gọi: mergeSort(a, 0, n - 1)\nvoid merge(int a[], int left, int mid, int right) {\n    \n}\n\nvoid mergeSort(int a[], int l, int r) {\n    \n}\n"
    }
  };

  var BO_TEST = [
    [5, 2, 4, 6, 1, 3],
    [1],
    [2, 1],
    [1, 2, 3, 4, 5],
    [9, 8, 7, 6, 5, 4, 3, 2, 1],
    [4, 4, 1, 4, 2, 2],
    [42, 7, 93, 15, 7, 61, 28, 3, 77, 50]
  ];

  // ==================================================================
  // 2. ĐỔI CODE C SANG JAVASCRIPT
  // Hai ngôn ngữ giống nhau ở if/for/while/phép so sánh, chỉ khác vài chỗ dưới đây.
  // ==================================================================
  var KIEU = "(?:const\\s+)?(?:unsigned\\s+)?(?:long\\s+long|long|int|short|bool|float|double|char)";

  // Tìm vị trí ngay sau dấu đóng ngoặc khớp với dấu mở ở vị trí k
  function sauNgoacKhop(s, k) {
    var mo = s[k];
    var dong = mo === "(" ? ")" : "]";
    var sau = 0;
    for (var i = k; i < s.length; i++) {
      if (s[i] === mo) sau++;
      else if (s[i] === dong) {
        sau--;
        if (sau === 0) return i + 1;
      }
    }
    return -1;
  }

  // Tìm chỗ bắt đầu của toán hạng bên trái dấu "/" ở vị trí i (vd "(l + r)", "a[i]", "n")
  function batDauBenTrai(s, i) {
    var j = i - 1;
    while (j >= 0 && s[j] === " ") j--;
    var batDau = -1;
    while (j >= 0) {
      if (s[j] === ")" || s[j] === "]") {
        var dong = s[j];
        var mo = dong === ")" ? "(" : "[";
        var sau = 0;
        while (j >= 0) {
          if (s[j] === dong) sau++;
          else if (s[j] === mo) {
            sau--;
            if (sau === 0) break;
          }
          j--;
        }
        if (j < 0) return -1;
        batDau = j;
        j--;
      } else if (/[\w.]/.test(s[j])) {
        while (j >= 0 && /[\w.]/.test(s[j])) j--;
        batDau = j + 1;
      } else {
        break;
      }
      if (j < 0 || !/[\w\])]/.test(s[j])) break; // còn dính tên mảng/tên hàm phía trước thì đi tiếp
    }
    return batDau;
  }

  // Tìm chỗ kết thúc của toán hạng bên phải dấu "/" ở vị trí i
  function ketThucBenPhai(s, i) {
    var k = i + 1;
    while (k < s.length && s[k] === " ") k++;
    if (s[k] === "-") k++;
    if (s[k] === "(") {
      k = sauNgoacKhop(s, k);
    } else if (/[\w.]/.test(s[k])) {
      while (k < s.length && /[\w.]/.test(s[k])) k++;
    } else {
      return -1;
    }
    while (k !== -1 && (s[k] === "[" || s[k] === "(")) k = sauNgoacKhop(s, k);
    return k;
  }

  // C chia 2 số nguyên thì bỏ phần lẻ (7 / 2 = 3), JavaScript thì ra 3.5.
  // Nên mọi phép "x / y" được đổi thành __chia(x, y) để chạy giống C.
  function thayPhepChia(s) {
    var i = s.indexOf("/");
    while (i !== -1) {
      var dau = batDauBenTrai(s, i);
      var cuoi = ketThucBenPhai(s, i);
      if (dau === -1 || cuoi === -1) {
        i = s.indexOf("/", i + 1);
        continue;
      }
      var trai = s.slice(dau, i).trim();
      var phai = s.slice(i + 1, cuoi).trim();
      s = s.slice(0, dau) + "__chia(" + trai + ", " + phai + ")" + s.slice(cuoi);
      i = s.indexOf("/", dau + 7);
    }
    return s;
  }

  // "int a[], int n" -> "a, n"
  function doiThamSo(thamSo) {
    var ds = thamSo.split(",");
    var ketQua = [];
    for (var i = 0; i < ds.length; i++) {
      var ten = ds[i].replace(/\[[^\]]*\]/g, "").replace(/[&*]/g, " ").trim().split(/\s+/).pop();
      if (ten) ketQua.push(ten);
    }
    return ketQua.join(", ");
  }

  // "L[n1], R[n2], i = 0" -> "L = __taoMang(n1), R = __taoMang(n2), i = 0"
  function doiKhaiBao(phanSau) {
    // Tách theo dấu phẩy, bỏ qua dấu phẩy nằm trong { } hoặc [ ]
    var cacPhan = [];
    var dangDoc = "";
    var sau = 0;
    for (var i = 0; i < phanSau.length; i++) {
      var c = phanSau[i];
      if (c === "{" || c === "[") sau++;
      if (c === "}" || c === "]") sau--;
      if (c === "," && sau === 0) {
        cacPhan.push(dangDoc);
        dangDoc = "";
      } else {
        dangDoc += c;
      }
    }
    cacPhan.push(dangDoc);

    for (var k = 0; k < cacPhan.length; k++) {
      var mang = cacPhan[k].match(/^\s*(\w+)\s*\[([^\]]+)\]/);
      if (mang) cacPhan[k] = mang[1] + " = __taoMang(" + mang[2] + ', "' + mang[1] + '")';
    }
    return cacPhan.join(",");
  }

  function doiSangJs(code) {
    var s = code;
    s = s.replace(/\/\*[\s\S]*?\*\//g, " ");                       // bỏ chú thích /* ... */
    s = s.replace(/\/\/.*$/gm, "");                                // bỏ chú thích // ...
    s = s.replace(/^\s*(#.*|using\s+namespace.*)$/gm, "");         // bỏ #include, using namespace std;
    s = s.replace(/std::/g, "");

    // swap: C dùng con trỏ / tham chiếu, JS không có -> bỏ hàm swap tự viết, dùng hàm có sẵn __doiCho
    s = s.replace(/void\s+swap\s*\([^)]*\)\s*\{[^{}]*\}/g, "");
    s = s.replace(/\bswap\s*\(\s*&?\s*(\w+)\s*\[([^\]]+)\]\s*,\s*&?\s*(\w+)\s*\[([^\]]+)\]\s*\)/g,
                  "__doiCho($1, $2, $3, $4)");

    // Phép chia số nguyên
    s = s.replace(/(\w+(?:\[[^\]]*\])?)\s*\/=\s*([^;),]+)/g, "$1 = $1 / ($2)");   // "gap /= 2" -> "gap = gap / (2)"
    s = thayPhepChia(s);

    // Khai báo hàm: "void insertionSort(int a[], int n) {" -> "function insertionSort(a, n) {"
    s = s.replace(new RegExp("\\b(?:void|" + KIEU + ")\\s+(\\w+)\\s*\\(([^)]*)\\)\\s*\\{", "g"), function (toanBo, ten, thamSo) {
      return "function " + ten + "(" + doiThamSo(thamSo) + ") {";
    });

    // Câu khai báo có mảng phụ: "int L[n1], R[n2];", "int dem[10] = {0};" -> mảng mới toàn số 0
    s = s.replace(new RegExp("\\b" + KIEU + "\\s+([^;()]+\\[[^;()]*);", "g"), function (toanBo, phanSau) {
      return "let " + doiKhaiBao(phanSau) + ";";
    });

    s = s.replace(/\(\s*(?:int|long\s+long|long|double|float)\s*\)/g, "");  // bỏ ép kiểu (int)
    s = s.replace(new RegExp("\\b" + KIEU + "\\s+(?=[A-Za-z_])", "g"), "let ");    // int x -> let x

    // Đếm bước ở đầu mỗi khối { } để bắt vòng lặp vô hạn / đệ quy không dừng
    s = s.replace(/(\)|\belse|\bdo)\s*\{/g, "$1 { __buoc();");
    return s;
  }

  // ==================================================================
  // 3. CHẠY + CHẤM
  // ==================================================================
  function chayVaCham(codeC, cauHinh) {
    var js = doiSangJs(codeC);
    var soBuoc = 0;
    var loiMang = null;   // lần đầu tiên đọc/ghi ra ngoài mảng

    function demBuoc() {
      soBuoc++;
      if (soBuoc > 2000000) throw new Error("LAP_VO_HAN");
    }

    // Mảng có "giám sát" (Proxy): đếm bước + bắt đọc/ghi ngoài mảng (C không báo lỗi chỗ này nhưng là lỗi nặng)
    function giamSat(goc, tenMang) {
      return new Proxy(goc, {
        get: function (mang, khoa) {
          if (typeof khoa === "string" && /^-?\d+$/.test(khoa)) {
            demBuoc();
            var so = Number(khoa);
            if ((so < 0 || so >= mang.length) && !loiMang) loiMang = "đọc " + tenMang + "[" + so + "]";
          }
          return mang[khoa];
        },
        set: function (mang, khoa, giaTri) {
          if (typeof khoa === "string" && /^-?\d+$/.test(khoa)) {
            demBuoc();
            var so = Number(khoa);
            if (so < 0 || so >= mang.length) {
              if (!loiMang) loiMang = "ghi vào " + tenMang + "[" + so + "]";
              return true;
            }
          }
          mang[khoa] = giaTri;
          return true;
        }
      });
    }

    function chia(x, y) {
      if (y === 0) throw new Error("CHIA_CHO_0");
      return Math.trunc(x / y);
    }
    function doiCho(m1, i, m2, j) {
      var tam = m1[i];
      m1[i] = m2[j];
      m2[j] = tam;
    }
    function taoMang(kichThuoc, ten) {
      if (!(kichThuoc >= 0 && kichThuoc <= 100000)) throw new Error("Kích thước mảng " + ten + " không hợp lệ: " + kichThuoc);
      var mang = [];
      for (var i = 0; i < kichThuoc; i++) mang.push(0);
      return giamSat(mang, ten);
    }
    function boQua() {}

    // new Function: biến chuỗi code thành hàm chạy được (giống luyen-tap.js)
    var layHam;
    try {
      layHam = new Function("__chia", "__doiCho", "__taoMang", "__buoc", "printf", "scanf",
        js + "\nreturn typeof " + cauHinh.ham + ' === "function" ? ' + cauHinh.ham + " : null;");
    } catch (e) {
      return { loiCuPhap: e.message, js: js };
    }

    var ham = layHam(chia, doiCho, taoMang, demBuoc, boQua, boQua);
    if (!ham) return { thieuHam: true };

    var ketQua = [];
    for (var t = 0; t < BO_TEST.length; t++) {
      var goc = BO_TEST[t];
      var mangThat = goc.slice();
      var dungLa = goc.slice().sort(function (x, y) { return x - y; });
      var mongDoi = cauHinh.kieu === "min" ? dungLa[0] : dungLa.join(", ");
      soBuoc = 0;
      loiMang = null;

      var dong = { vao: goc.join(", "), mongDoi: mongDoi, nhan: "", dung: false, loi: "" };
      try {
        var traVe = cauHinh.goi(ham, giamSat(mangThat, "a"), goc.length);
        dong.nhan = cauHinh.kieu === "min" ? (traVe === undefined ? "không trả về gì" : traVe) : mangThat.join(", ");
        dong.dung = String(dong.nhan) === String(mongDoi) && !loiMang;
        if (loiMang) dong.loi = "Code " + loiMang + ", nằm ngoài mảng.";
      } catch (e) {
        if (e.message === "LAP_VO_HAN") dong.loi = "Vòng lặp không dừng (hoặc chạy quá lâu).";
        else if (e instanceof RangeError) dong.loi = "Đệ quy không dừng: thiếu điều kiện dừng?";
        else if (e.message === "CHIA_CHO_0") dong.loi = "Có phép chia cho 0.";
        else dong.loi = "Lỗi khi chạy: " + e.message;
        dong.nhan = "lỗi";
      }
      ketQua.push(dong);
    }
    return { ketQua: ketQua };
  }

  // ==================================================================
  // 4. GIAO DIỆN
  // ==================================================================
  // Phím tắt khi soạn code (dùng chung với trang kiểm tra)
  function phimSoanCode(o, chay) {
    // Tab = 4 dấu cách, Enter = giữ thụt lề dòng trên, Ctrl + Enter = chạy
    o.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        chay();
        return;
      }
      var dau = o.selectionStart;
      if (e.key === "Tab") {
        e.preventDefault();
        o.setRangeText("    ", dau, o.selectionEnd, "end");
        o.dispatchEvent(new Event("input"));
      } else if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        var dongTruoc = o.value.slice(0, dau).split("\n").pop();
        var thutLe = dongTruoc.match(/^\s*/)[0];
        if (/\{\s*$/.test(dongTruoc)) thutLe += "    ";
        o.setRangeText("\n" + thutLe, dau, o.selectionEnd, "end");
        o.dispatchEvent(new Event("input"));
      }
    });
  }

  function khoiTao() {
    var thamSo = new URLSearchParams(location.search);
    var id = thamSo.get("thuat-toan") || thamSo.get("tt");
    var cauHinh = CAU_HINH[id];
    $("nut-bt-tu-viet").hidden = !cauHinh;
    if (!cauHinh) return false;

    var o = $("o-viet-code");
    var cotSoDong = $("so-dong-viet");
    var khoaLuu = "algoviet-tu-viet-" + id;

    // Bản nháp được lưu trong trình duyệt, mở lại trang không mất code
    var nhap = null;
    try { nhap = localStorage.getItem(khoaLuu); } catch (e) {}
    o.value = nhap || cauHinh.khung;

    function luuNhap() {
      try { localStorage.setItem(khoaLuu, o.value); } catch (e) {}
    }

    function veSoDong() {
      var soDong = o.value.split("\n").length;
      var html = "";
      for (var i = 1; i <= soDong; i++) html += i + "\n";
      cotSoDong.textContent = html;
      cotSoDong.scrollTop = o.scrollTop;
    }

    o.addEventListener("input", function () {
      veSoDong();
      luuNhap();
    });
    o.addEventListener("scroll", function () {
      cotSoDong.scrollTop = o.scrollTop;
    });

    phimSoanCode(o, chay);

    function chay() {
      var kq = chayVaCham(o.value, cauHinh);
      var vung = $("kq-tu-viet");

      if (kq.loiCuPhap) {
        vung.dataset.tomTat = "Lỗi cú pháp, chưa chạy được: " + kq.loiCuPhap;
        vung.innerHTML = '<div class="kq sai"><b>Code chưa chạy được</b> (lỗi cú pháp). Thường do thiếu dấu <code>;</code>, ' +
          "thiếu ngoặc <code>}</code> hoặc viết sai tên biến.<br><small>" + thoat(kq.loiCuPhap) + "</small></div>";
        return;
      }
      if (kq.thieuHam) {
        vung.dataset.tomTat = "Không tìm thấy hàm " + cauHinh.ham;
        vung.innerHTML = '<div class="kq sai">Không thấy hàm <code>' + cauHinh.ham + "</code>. Giữ đúng tên hàm như khung ban đầu.</div>";
        return;
      }

      var soDung = 0;
      var dauTienSai = null;
      var bang = '<table class="bang-test"><tr><th>Bộ dữ liệu</th><th>Mong đợi</th><th>Code của bạn</th><th></th></tr>';
      for (var i = 0; i < kq.ketQua.length; i++) {
        var d = kq.ketQua[i];
        if (d.dung) soDung++;
        else if (!dauTienSai) dauTienSai = d;
        bang += '<tr class="' + (d.dung ? "" : "dong-sai") + '"><td>[' + d.vao + "]</td><td>" + thoat(d.mongDoi) +
                "</td><td>" + thoat(d.nhan) + (d.loi ? '<br><span class="ngoai-mang">' + thoat(d.loi) + "</span>" : "") +
                "</td><td>" + (d.dung ? "✓" : "✗") + "</td></tr>";
      }
      bang += "</table>";

      var tong = kq.ketQua.length;
      if (soDung === tong) {
        vung.dataset.tomTat = "Đúng cả " + tong + "/" + tong + " bộ dữ liệu.";
        vung.innerHTML = '<div class="kq dung">' + AlgoViet.icon("dung") + ' <b>Chính xác!</b> Code của bạn chạy đúng cả ' + tong + "/" + tong + " bộ dữ liệu.</div>" + bang;
      } else {
        vung.dataset.tomTat = "Sai " + (tong - soDung) + "/" + tong + " bộ. Bộ sai đầu tiên: a = [" + dauTienSai.vao +
          "], mong đợi " + dauTienSai.mongDoi + ", code trả ra " + dauTienSai.nhan + (dauTienSai.loi ? " (" + dauTienSai.loi + ")" : "");
        vung.innerHTML = '<div class="kq sai"><b>Chưa đúng:</b> đúng ' + soDung + "/" + tong + " bộ dữ liệu. " +
          'Bí thì bấm <b>AI tìm lỗi giúp</b>, AI sẽ chỉ chỗ sai mà không làm hộ.</div>' + bang;
      }
    }

    // Nhờ trợ lý AI (js/ai-chat/) - bối cảnh gửi kèm đã có sẵn code đang viết + kết quả chạy
    function hoiAI(cauHoi) {
      if (window.AlgoViet.chat && window.AlgoViet.chat.moVaHoi) {
        window.AlgoViet.chat.moVaHoi(cauHoi);
      }
    }

    $("nut-chay-tu-viet").onclick = chay;
    $("nut-ai-giai-thich").onclick = function () {
      hoiAI("Giải thích giúp mình từng phần code mình đang tự viết, nó đang làm gì?");
    };
    $("nut-ai-tim-loi").onclick = function () {
      if (!$("kq-tu-viet").dataset.tomTat) chay();
      hoiAI("Code mình tự viết sai ở đâu? Chỉ chỗ sai và gợi ý thôi, đừng viết lại cả hàm.");
    };
    $("nut-lam-lai-tu-viet").onclick = function () {
      o.value = cauHinh.khung;
      $("kq-tu-viet").innerHTML = "";
      delete $("kq-tu-viet").dataset.tomTat;
      luuNhap();
      veSoDong();
    };

    veSoDong();
    return true;
  }

  window.AlgoViet.tuViet = { khoiTao: khoiTao, doiSangJs: doiSangJs, CAU_HINH: CAU_HINH, chayVaCham: chayVaCham, phimSoanCode: phimSoanCode };
})();
