// =====================================================================
// DROPDOWN TỰ VẼ dùng chung cho toàn web (thay ô chọn mặc định của trình duyệt)
// Cách hoạt động: mỗi thẻ <select> được ẩn đi, bên cạnh là một nút + danh sách do ta vẽ.
//   - Chọn mục: gán select.value rồi bắn sự kiện "change", nên code cũ (onchange) vẫn chạy.
//   - Code cũ đổi select.value hoặc nạp lại các <option> thì nút tự cập nhật theo.
// Chia 4 phần: 1. dựng  2. cập nhật  3. mở/đóng + bàn phím  4. tự áp dụng cho mọi select
// =====================================================================
(function () {
  var dangMo = null;   // dropdown đang mở (chỉ mở một cái một lúc)

  // ---------- 1. Dựng giao diện cho một <select> ----------
  function tang(sel) {
    if (sel._dd) return;
    var goc = document.createElement("div");
    goc.className = "dd" + (sel.id === "toc-do" || sel.id === "ss-toc-do" ? " dd-nho" : "");
    var nut = document.createElement("button");
    nut.type = "button";
    nut.className = "dd-nut";
    nut.setAttribute("aria-haspopup", "listbox");
    var chu = document.createElement("span");
    chu.className = "dd-chu";
    var mui = document.createElement("span");
    mui.className = "dd-mui";
    mui.innerHTML = '<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 L6 6.5 L11 1.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    nut.appendChild(chu);
    nut.appendChild(mui);
    var ds = document.createElement("ul");
    ds.className = "dd-ds";
    ds.setAttribute("role", "listbox");
    ds.hidden = true;
    goc.appendChild(nut);
    goc.appendChild(ds);
    sel.parentNode.insertBefore(goc, sel.nextSibling);
    sel.classList.add("dd-an");
    sel.tabIndex = -1;

    var d = { sel: sel, goc: goc, nut: nut, chu: chu, ds: ds, chiSo: -1 };
    sel._dd = d;

    // Khi code khác gán sel.value = ... thì cập nhật nút (không bắn sự kiện, giống select thật)
    var goc_value = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
    Object.defineProperty(sel, "value", {
      get: function () { return goc_value.get.call(sel); },
      set: function (v) { goc_value.set.call(sel, v); capNhat(d); }
    });
    new MutationObserver(function () { capNhat(d); }).observe(sel, { childList: true, subtree: true, characterData: true });

    nut.onclick = function () { if (ds.hidden) mo(d); else dong(d); };
    nut.onkeydown = function (e) { phim(d, e); };
    capNhat(d);
  }

  // ---------- 2. Cập nhật chữ trên nút và danh sách mục ----------
  function capNhat(d) {
    var sel = d.sel, html = "", i;
    var daChon = sel.selectedIndex;
    d.chu.textContent = daChon >= 0 ? sel.options[daChon].textContent : "";
    d.ds.innerHTML = "";
    for (i = 0; i < sel.options.length; i++) {
      var li = document.createElement("li");
      li.className = "dd-muc" + (i === daChon ? " dd-chon" : "");
      li.setAttribute("role", "option");
      li.setAttribute("data-i", i);
      li.textContent = sel.options[i].textContent;
      li.onmousedown = function (e) { e.preventDefault(); };   // giữ focus ở nút
      li.onclick = function () { chonMuc(d, Number(this.getAttribute("data-i"))); };
      d.ds.appendChild(li);
    }
    d.nut.disabled = sel.options.length === 0;
  }

  function chonMuc(d, i) {
    var doi = d.sel.selectedIndex !== i;
    d.sel.selectedIndex = i;
    capNhat(d);
    dong(d);
    d.nut.focus();
    if (doi) d.sel.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // ---------- 3. Mở / đóng và bàn phím ----------
  function mo(d) {
    if (dangMo && dangMo !== d) dong(dangMo);
    d.ds.hidden = false;
    d.goc.classList.add("dd-mo");
    d.chiSo = d.sel.selectedIndex;
    dangMo = d;
    var cur = d.ds.children[d.chiSo];
    if (cur) cur.scrollIntoView({ block: "nearest" });
  }
  function dong(d) {
    d.ds.hidden = true;
    d.goc.classList.remove("dd-mo");
    if (dangMo === d) dangMo = null;
  }
  function tro(d, i) {
    var n = d.ds.children.length;
    if (n === 0) return;
    d.chiSo = Math.max(0, Math.min(n - 1, i));
    for (var k = 0; k < n; k++) d.ds.children[k].classList.toggle("dd-tro", k === d.chiSo);
    d.ds.children[d.chiSo].scrollIntoView({ block: "nearest" });
  }
  function phim(d, e) {
    var mo_ = !d.ds.hidden;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!mo_) { mo(d); return; }
      tro(d, d.chiSo + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter" || e.key === " ") {
      if (mo_) { e.preventDefault(); chonMuc(d, d.chiSo); }
    } else if (e.key === "Escape" && mo_) {
      dong(d);
    } else if (e.key === "Tab" && mo_) {
      dong(d);
    }
  }
  document.addEventListener("mousedown", function (e) {
    if (dangMo && !dangMo.goc.contains(e.target)) dong(dangMo);
  });

  // ---------- 4. Áp dụng cho mọi <select> (có sẵn và thêm về sau) ----------
  function quet(goc) {
    var ds = goc.querySelectorAll ? goc.querySelectorAll("select") : [];
    for (var i = 0; i < ds.length; i++) tang(ds[i]);
    if (goc.tagName === "SELECT") tang(goc);
  }
  quet(document);
  new MutationObserver(function (cacBienDoi) {
    for (var i = 0; i < cacBienDoi.length; i++) {
      var them = cacBienDoi[i].addedNodes;
      for (var j = 0; j < them.length; j++) if (them[j].nodeType === 1) quet(them[j]);
    }
  }).observe(document.body, { childList: true, subtree: true });
})();
