// =====================================================================
// MÃ GIẢ (cuối tab Ý tưởng & lý thuyết của 6 bài sắp xếp)
//
// Mỗi bài là một danh sách khối:
//   ten : tên khối (bài chỉ có một khối thì để trống)
//   ham : tên hàm và các biến đưa vào
//   vao, ra : Input, Output
//   ma  : dòng "# ..." mở một bước mới (tự đánh số B1, B2, B3...), các dòng sau nó là for / while / if của bước đó.
//         Thụt vào 4 dấu cách = nằm trong dòng for / while / if phía trên.
// Các bước đi đúng theo code C++ của bài (js/thuat-toan/<id>.js), đổi code thì nhớ đổi ở đây.
// app.js gọi AlgoViet.maGia.html(id) để lấy HTML.
// =====================================================================
(function () {
  var DAY = "mảng a có n số", TANG = "mảng a tăng dần";

  var MA = {
    "insertion-sort": [{ ten: "", ham: "InsertionSort(a, n)", vao: DAY, ra: TANG, ma: `
# Xét từng số, bắt đầu từ số thứ hai
for i = 1 to n - 1
# Cầm số đang xét ra, gọi là x
    x = a[i]
    k = i
# Số bên trái còn lớn hơn x thì dời nó sang phải
    while k > 0 and a[k-1] > x
        a[k] = a[k-1]
        k = k - 1
# Đặt x vào ô trống, rồi quay lại B1 xét số kế tiếp
    a[k] = x` }],

    "shell-sort": [{ ten: "", ham: "ShellSort(a, n)", vao: DAY, ra: TANG, ma: `
# Chọn khoảng cách d bằng nửa số phần tử
d = n / 2
# Còn khoảng cách thì còn làm
while d > 0
# Xét từng số, bắt đầu từ vị trí d
    for i = d to n - 1
# Cầm số đang xét ra, gọi là x
        x = a[i]
        j = i
# Số đứng trước d ô còn lớn hơn x thì dời nó sang phải d ô
        while j >= d and a[j-d] > x
            a[j] = a[j-d]
            j = j - d
# Đặt x vào ô trống, rồi quay lại B3 xét số kế tiếp
        a[j] = x
# Xét hết các số thì giảm d một nửa, quay lại B2
    d = d / 2` }],

    "heap-sort": [{ ten: "Heapify: cho một số chìm xuống", ham: "Heapify(a, n, i)", vao: "heap có n số, vị trí i cần xét", ra: "nhánh từ i trở xuống là Max Heap", ma: `
# Tạm coi số ở vị trí i là lớn nhất
largest = i
left = 2*i + 1
right = 2*i + 2
# So với con trái
if left < n and a[left] > a[largest]
    largest = left
# So với con phải
if right < n and a[right] > a[largest]
    largest = right
# Có con lớn hơn thì đổi chỗ, rồi xét tiếp ở vị trí mới
if largest != i
    swap(a[i], a[largest])
    Heapify(a, n, largest)` }, { ten: "Heap Sort", ham: "HeapSort(a, n)", vao: DAY, ra: TANG, ma: `
# Dựng Max Heap, đi từ nút cha cuối cùng về gốc
for i = n / 2 - 1 downto 0
    Heapify(a, n, i)
# Lặp lại cho tới khi heap chỉ còn 1 số
for i = n - 1 downto 1
# Đưa số lớn nhất ở gốc về cuối heap
    swap(a[0], a[i])
# Cho gốc mới chìm xuống, heap chỉ còn i số, rồi quay lại B2
    Heapify(a, i, 0)` }],

    "quick-sort": [{ ten: "", ham: "QuickSort(a, l, r)", vao: "mảng a, đoạn từ l đến r (lần đầu l = 0, r = n - 1)", ra: "đoạn từ l đến r tăng dần", ma: `
# Chọn pivot p là số ở giữa đoạn
p = a[(l + r) / 2]
i = l
j = r
# Hai đầu chưa gặp nhau thì còn làm
while i < j
# Từ trái sang, bỏ qua các số nhỏ hơn p
    while a[i] < p
        i = i + 1
# Từ phải sang, bỏ qua các số lớn hơn p
    while a[j] > p
        j = j - 1
# Đổi chỗ hai số vừa dừng lại, rồi quay lại B2
    if i <= j
        swap(a[i], a[j])
        i = i + 1
        j = j - 1
# Chia xong, làm lại từ B1 cho đoạn bên phải
if i < r
    QuickSort(a, i, r)
# Rồi làm lại từ B1 cho đoạn bên trái
if l < j
    QuickSort(a, l, j)` }],

    "merge-sort": [{ ten: "Merge: trộn hai đoạn (cả ba cách đều dùng)", ham: "Merge(a, left, mid, right)", vao: "hai đoạn đã tăng dần: left đến mid, và mid + 1 đến right", ra: "một đoạn tăng dần từ left đến right", ma: `
# Đặt i ở đầu đoạn trái, j ở đầu đoạn phải, b là mảng tạm
i = left
j = mid + 1
k = 0
# Cả hai đoạn còn số thì lấy số nhỏ hơn bỏ vào b
while i <= mid and j <= right
    if a[i] <= a[j]
        b[k] = a[i]
        i = i + 1
    else
        b[k] = a[j]
        j = j + 1
    k = k + 1
# Đoạn trái còn dư thì chép hết vào b
while i <= mid
    b[k] = a[i]
    i = i + 1
    k = k + 1
# Đoạn phải còn dư thì chép hết vào b
while j <= right
    b[k] = a[j]
    j = j + 1
    k = k + 1
# Chép b trở lại mảng a
for t = 0 to k - 1
    a[left + t] = b[t]` }, { ten: "Cách 1: Đệ quy", ham: "MergeSort(a, l, r)", vao: "mảng a, đoạn từ l đến r (lần đầu l = 0, r = n - 1)", ra: "đoạn từ l đến r tăng dần", ma: `
# Đoạn còn 1 số thì dừng
if l >= r
    return
# Tìm vị trí giữa để chia đôi
mid = (l + r) / 2
# Làm nửa trái
MergeSort(a, l, mid)
# Làm nửa phải
MergeSort(a, mid + 1, r)
# Trộn hai nửa lại
Merge(a, l, mid, r)` }, { ten: "Cách 2: Không đệ quy", ham: "MergeSort(a, n)", vao: DAY, ra: TANG, ma: `
# Lúc đầu mỗi đoạn dài 1 số
len = 1
# Đoạn chưa dài bằng cả mảng thì còn làm
while len < n
# Đi từ đầu mảng, mỗi lần lấy hai đoạn cạnh nhau
    left = 0
    while left < n - 1
        mid = min(left + len - 1, n - 1)
        right = min(left + 2*len - 1, n - 1)
# Trộn hai đoạn đó, rồi sang cặp kế tiếp
        Merge(a, left, mid, right)
        left = left + 2*len
# Hết mảng thì gấp đôi độ dài đoạn, quay lại B2
    len = len * 2` }, { ten: "Cách 3: Natural", ham: "NaturalMergeSort(a, n)", vao: DAY, ra: TANG, ma: `
# Quét mảng từ đầu, lượt nào không phải trộn nữa thì xong
daXong = false
while daXong == false
    daXong = true
    i = 0
    while i < n
# Tìm đoạn tăng thứ nhất, từ l đến mid
        l = i
        while i + 1 < n and a[i] <= a[i+1]
            i = i + 1
        mid = i
        i = i + 1
# Không còn đoạn thứ hai thì hết lượt này
        if i >= n
            break
# Tìm đoạn tăng thứ hai, kết thúc ở r
        r = i
        while r + 1 < n and a[r] <= a[r+1]
            r = r + 1
        i = r + 1
# Trộn hai đoạn, rồi quay lại B2 tìm cặp kế tiếp
        daXong = false
        Merge(a, l, mid, r)` }],

    "radix-sort": [{ ten: "Xếp theo một chữ số", ham: "XepTheoChuSo(a, n, viTri)", vao: "mảng a có n số, viTri (1 là hàng đơn vị, 10 là hàng chục, 100 là hàng trăm)", ra: "mảng a xếp theo chữ số ở hàng đó", ma: `
# Cho 10 ô đếm về 0
for c = 0 to 9
    dem[c] = 0
# Đếm xem mỗi chữ số có mấy số
for i = 0 to n - 1
    c = (a[i] / viTri) % 10
    dem[c] = dem[c] + 1
# Cộng dồn để biết mỗi chữ số kết thúc ở đâu
for c = 1 to 9
    dem[c] = dem[c] + dem[c-1]
# Đi từ cuối về đầu, đặt từng số vào đúng chỗ trong output
for i = n - 1 downto 0
    c = (a[i] / viTri) % 10
    output[dem[c] - 1] = a[i]
    dem[c] = dem[c] - 1
# Chép output trở lại mảng a
for i = 0 to n - 1
    a[i] = output[i]` }, { ten: "Radix Sort", ham: "RadixSort(a, n)", vao: DAY, ra: TANG, ma: `
# Tìm số lớn nhất để biết có mấy chữ số
max = a[0]
for i = 1 to n - 1
    if a[i] > max
        max = a[i]
# Bắt đầu từ hàng đơn vị
viTri = 1
# Còn chữ số thì xếp theo hàng đó
while max / viTri > 0
    XepTheoChuSo(a, n, viTri)
# Sang hàng kế tiếp (chục, trăm...), quay lại B3
    viTri = viTri * 10` }]
  };

  var TU_KHOA = /\b(for|to|downto|while|if|else|and|return|break|swap|true|false)\b/g;

  function thoat(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // Các dòng của một khối -> danh sách bước { loi: "câu giải thích", dong: [...] }
  function chiaBuoc(ma) {
    var buoc = [];
    ma.trim().split("\n").forEach(function (d) {
      if (d.charAt(0) === "#") buoc.push({ loi: d.slice(2), dong: [] });
      else buoc[buoc.length - 1].dong.push(d);
    });
    return buoc;
  }

  // Thụt đầu dòng làm bằng CSS (--thut) để dòng dài xuống hàng vẫn thẳng
  function motDong(d) {
    var thut = d.match(/^ */)[0].length / 4;
    return '<code style="--thut:' + thut + '">' + thoat(d.trim()).replace(TU_KHOA, "<b>$1</b>") + "</code>";
  }

  function motKhoi(k) {
    return (k.ten ? '<h4 class="mg-ten">' + k.ten + "</h4>" : "") + '<div class="ma-gia">' +
      '<div class="mg-dau"><code>' + k.ham + "</code><p><b>Input:</b> " + k.vao + "</p><p><b>Output:</b> " + k.ra + "</p></div><ol>" +
      chiaBuoc(k.ma).map(function (b, i) {
        return '<li><span class="mg-so">B' + (i + 1) + "</span><div><p>" + b.loi + '</p><div class="mg-ma">' + b.dong.map(motDong).join("") + "</div></div></li>";
      }).join("") + "</ol></div>";
  }

  function html(id) {
    if (!MA[id]) return "";
    var coChia = MA[id].some(function (k) { return / \/ /.test(k.ma); });
    return "<h3>Mã giả (pseudocode)</h3><p>Làm lần lượt B1, B2, B3... Dòng thụt vào là nằm trong <code>for</code>, <code>while</code> hoặc <code>if</code> phía trên nó." +
      (coChia ? " Phép chia <code>/</code> chỉ lấy phần nguyên." : "") + "</p>" + MA[id].map(motKhoi).join("");
  }

  window.AlgoViet = window.AlgoViet || { thuatToan: {} };
  window.AlgoViet.maGia = { ma: MA, html: html };
})();
