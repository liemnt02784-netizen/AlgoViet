// =====================================================================
// MÃ GIẢ (cuối tab Ý tưởng & lý thuyết của 6 bài sắp xếp)
//
// Mỗi bài là một danh sách khối: { ten: "tên cách làm", ma: "các dòng mã giả" }.
// Thụt vào 4 dấu cách = nằm trong dòng phía trên. Sau "//" là chú thích.
// Các bước đi đúng theo code C++ của bài (js/thuat-toan/<id>.js), đổi code thì nhớ đổi ở đây.
// app.js gọi AlgoViet.maGia.html(id) để lấy HTML.
// =====================================================================
(function () {
  var MA = {
    "insertion-sort": [{ ten: "", ma: `
THỦ TỤC InsertionSort(a, n)
    VỚI i TỪ 1 ĐẾN n - 1
        x ← a[i]    // số cần chèn
        k ← i
        TRONG KHI k > 0 VÀ a[k-1] > x
            a[k] ← a[k-1]    // dời số lớn hơn sang phải
            k ← k - 1
        a[k] ← x    // đặt x vào ô trống` }],

    "shell-sort": [{ ten: "", ma: `
THỦ TỤC ShellSort(a, n)
    d ← n div 2    // khoảng cách đầu tiên
    TRONG KHI d > 0
        VỚI i TỪ d ĐẾN n - 1
            x ← a[i]    // số cần chèn vào nhóm của nó
            j ← i
            TRONG KHI j ≥ d VÀ a[j-d] > x
                a[j] ← a[j-d]    // dời số lớn hơn sang phải d ô
                j ← j - d
            a[j] ← x
        d ← d div 2    // giảm khoảng cách một nửa` }],

    "heap-sort": [{ ten: "Heapify: cho a[i] chìm xuống", ma: `
THỦ TỤC Heapify(a, n, i)
    largest ← i
    left ← 2*i + 1
    right ← 2*i + 2
    NẾU left < n VÀ a[left] > a[largest] THÌ
        largest ← left
    NẾU right < n VÀ a[right] > a[largest] THÌ
        largest ← right
    NẾU largest ≠ i THÌ
        ĐỔI CHỖ a[i] VÀ a[largest]
        Heapify(a, n, largest)    // chìm tiếp` }, { ten: "Heap Sort", ma: `
THỦ TỤC HeapSort(a, n)
    VỚI i TỪ n div 2 - 1 LÙI VỀ 0    // dựng Max Heap
        Heapify(a, n, i)
    VỚI i TỪ n - 1 LÙI VỀ 1
        ĐỔI CHỖ a[0] VÀ a[i]    // đưa số lớn nhất về cuối
        Heapify(a, i, 0)    // heap chỉ còn i số` }],

    "quick-sort": [{ ten: "", ma: `
THỦ TỤC QuickSort(a, l, r)    // gọi lần đầu: l = 0, r = n - 1
    p ← a[(l + r) div 2]    // pivot là số ở giữa
    i ← l
    j ← r
    TRONG KHI i < j
        TRONG KHI a[i] < p
            i ← i + 1
        TRONG KHI a[j] > p
            j ← j - 1
        NẾU i ≤ j THÌ
            ĐỔI CHỖ a[i] VÀ a[j]
            i ← i + 1
            j ← j - 1
    NẾU i < r THÌ
        QuickSort(a, i, r)    // bên phải trước
    NẾU l < j THÌ
        QuickSort(a, l, j)    // rồi tới bên trái` }],

    "merge-sort": [{ ten: "Trộn hai đoạn (cả ba cách đều dùng)", ma: `
THỦ TỤC Merge(a, left, mid, right)
    b ← mảng tạm rỗng
    i ← left    // đầu đoạn trái
    j ← mid + 1    // đầu đoạn phải
    k ← 0
    TRONG KHI i ≤ mid VÀ j ≤ right
        NẾU a[i] ≤ a[j] THÌ
            b[k] ← a[i]
            i ← i + 1
        NGƯỢC LẠI
            b[k] ← a[j]
            j ← j + 1
        k ← k + 1
    TRONG KHI i ≤ mid    // đoạn trái còn dư
        b[k] ← a[i]
        i ← i + 1
        k ← k + 1
    TRONG KHI j ≤ right    // đoạn phải còn dư
        b[k] ← a[j]
        j ← j + 1
        k ← k + 1
    VỚI t TỪ 0 ĐẾN k - 1    // chép trở lại mảng a
        a[left + t] ← b[t]` }, { ten: "Cách 1: Đệ quy", ma: `
THỦ TỤC MergeSort(a, l, r)    // gọi lần đầu: l = 0, r = n - 1
    NẾU l ≥ r THÌ
        TRẢ VỀ    // còn 0 hoặc 1 số thì dừng
    mid ← (l + r) div 2
    MergeSort(a, l, mid)
    MergeSort(a, mid + 1, r)
    Merge(a, l, mid, r)` }, { ten: "Cách 2: Không đệ quy", ma: `
THỦ TỤC MergeSort(a, n)
    len ← 1    // độ dài mỗi đoạn
    TRONG KHI len < n
        left ← 0
        TRONG KHI left < n - 1
            mid ← min(left + len - 1, n - 1)
            right ← min(left + 2*len - 1, n - 1)
            Merge(a, left, mid, right)
            left ← left + 2*len    // sang cặp đoạn kế tiếp
        len ← len * 2` }, { ten: "Cách 3: Natural", ma: `
THỦ TỤC NaturalMergeSort(a, n)
    daXong ← SAI
    TRONG KHI daXong = SAI
        daXong ← ĐÚNG
        i ← 0
        TRONG KHI i < n
            l ← i    // đầu đường chạy thứ nhất
            TRONG KHI i + 1 < n VÀ a[i] ≤ a[i+1]
                i ← i + 1
            mid ← i    // cuối đường chạy thứ nhất
            i ← i + 1
            NẾU i ≥ n THÌ
                THOÁT VÒNG LẶP    // không còn đường chạy để trộn cùng
            r ← i
            TRONG KHI r + 1 < n VÀ a[r] ≤ a[r+1]
                r ← r + 1    // tìm cuối đường chạy thứ hai
            i ← r + 1
            daXong ← SAI    // có trộn thì phải quét thêm lượt nữa
            Merge(a, l, mid, r)` }],

    "radix-sort": [{ ten: "Xếp theo một chữ số", ma: `
THỦ TỤC XepTheoChuSo(a, n, viTri)
    output ← mảng tạm rỗng
    VỚI c TỪ 0 ĐẾN 9
        dem[c] ← 0
    VỚI i TỪ 0 ĐẾN n - 1    // đếm mỗi chữ số
        c ← (a[i] div viTri) mod 10
        dem[c] ← dem[c] + 1
    VỚI c TỪ 1 ĐẾN 9    // cộng dồn
        dem[c] ← dem[c] + dem[c-1]
    VỚI i TỪ n - 1 LÙI VỀ 0    // từ cuối lên đầu để giữ thứ tự
        c ← (a[i] div viTri) mod 10
        output[dem[c] - 1] ← a[i]
        dem[c] ← dem[c] - 1
    VỚI i TỪ 0 ĐẾN n - 1    // chép trở lại mảng a
        a[i] ← output[i]` }, { ten: "Radix Sort", ma: `
THỦ TỤC RadixSort(a, n)
    max ← số lớn nhất trong a
    viTri ← 1    // 1 là hàng đơn vị, 10 là hàng chục...
    TRONG KHI max div viTri > 0
        XepTheoChuSo(a, n, viTri)
        viTri ← viTri * 10` }]
  };

  // Từ khóa được tô đậm. Cụm dài đứng trước để không bị cắt đôi.
  var TU_KHOA = /(THỦ TỤC|TRONG KHI|NGƯỢC LẠI|ĐỔI CHỖ|THOÁT VÒNG LẶP|TRẢ VỀ|LÙI VỀ|VỚI|TỪ|ĐẾN|NẾU|THÌ|VÀ|ĐÚNG|SAI|div|mod)(?![A-Za-zÀ-ỹ])/g;

  function thoat(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // Một dòng mã giả -> HTML. Thụt đầu dòng làm bằng CSS (--thut) để dòng dài xuống hàng vẫn thẳng.
  function motDong(dong, so) {
    var thut = dong.match(/^ */)[0].length / 4;
    var phan = dong.trim().split(/ *\/\/ */);
    return '<div><span class="so-dong">' + so + '</span><span class="mg-dong" style="--thut:' + thut + '">' +
      "<span>" + thoat(phan[0]).replace(TU_KHOA, "<b>$1</b>") + "</span>" +
      (phan[1] ? ' <i>// ' + thoat(phan[1]) + "</i>" : "") + "</span></div>";
  }

  function html(id) {
    if (!MA[id]) return "";
    var coChia = MA[id].some(function (k) { return / (div|mod) /.test(k.ma); });
    return '<h3>Mã giả (pseudocode)</h3><p>Dòng thụt vào nằm trong dòng phía trên nó. Mảng đánh số từ 0. ' +
      "<code>←</code> là gán giá trị" +
      (coChia ? ", <code>div</code> là chia lấy phần nguyên" : "") +
      (id === "radix-sort" ? ", <code>mod</code> là chia lấy phần dư" : "") + ".</p>" +
      MA[id].map(function (k) {
        return (k.ten ? '<h4 class="mg-ten">' + k.ten + "</h4>" : "") +
          '<div class="code ma-gia">' + k.ma.trim().split("\n").map(function (d, i) { return motDong(d, i + 1); }).join("") + "</div>";
      }).join("");
  }

  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  window.AlgoViet.maGia = { ma: MA, html: html };
})();
