// 一覧ページの絞り込み。本文の目印(.list-filter)の場所に入力欄を作り、表の行を絞り込む。通信はしない。
(function () {
  "use strict";
  function norm(s) { return s.normalize("NFKC").toLowerCase().replace(/\s+/g, ""); }
  // 表の上にある見出しを、近い順に返す(h3 → その上の h2)。見出しの文字に当たれば、その下の行をすべて出す
  function headingsOf(table) {
    var found = [], level = 9;
    for (var el = table.previousElementSibling; el; el = el.previousElementSibling) {
      var m = /^H([23])$/.exec(el.tagName);
      if (m && Number(m[1]) < level) { found.push(el); level = Number(m[1]); }
    }
    return found;
  }
  document.querySelectorAll(".list-filter").forEach(function (box) {
    var scope = box.parentElement;
    var tables = Array.prototype.slice.call(scope.querySelectorAll("table"));
    if (!tables.length) return;
    var groups = tables.map(function (table) {
      // 折りたたみの中の表は、折りたたみの見出し(summary)と、その上の見出しを名前として扱う
      var fold = table.closest("details");
      var summary = fold ? fold.querySelector("summary") : null;
      var headings = fold ? headingsOf(fold) : headingsOf(table);
      return {
        table: table, headings: headings,
        headingKey: norm(headings.map(function (h) { return h.textContent; }).join(" ") + " " + (summary ? summary.textContent : "")),
        rows: Array.prototype.map.call(table.querySelectorAll("tbody tr"), function (tr) {
          var link = tr.querySelector("a[href]");
          return { tr: tr, key: norm(tr.textContent + " " + (link ? link.getAttribute("href") : "")) };
        })
      };
    });
    var allHeadings = [];
    groups.forEach(function (g) {
      g.headings.forEach(function (h) { if (allHeadings.indexOf(h) === -1) allHeadings.push(h); });
    });
    var label = document.createElement("label");
    label.textContent = box.dataset.label;
    var input = document.createElement("input");
    input.type = "search";
    input.autocomplete = "off";
    var status = document.createElement("p");
    status.className = "list-filter-status";
    status.setAttribute("aria-live", "polite");
    label.appendChild(input);
    box.appendChild(label);
    box.appendChild(status);
    var folds = Array.prototype.slice.call(scope.querySelectorAll("details"));
    var wasOpen = folds.map(function (d) { return d.open; });
    var hideWhenEmpty = box.dataset.empty === "hide";
    function apply() {
      var q = norm(input.value);
      var shown = 0;
      var live = [];
      groups.forEach(function (g) {
        var whole = q && g.headingKey.indexOf(q) !== -1;
        var visible = 0;
        g.rows.forEach(function (r) {
          var hit = !q || whole || r.key.indexOf(q) !== -1;
          r.tr.hidden = !hit;
          if (hit) visible += 1;
        });
        if (hideWhenEmpty && !q) visible = 0;
        g.table.hidden = visible === 0;
        if (visible) live = live.concat(g.headings);
        shown += visible;
      });
      // 下に当てはまる行が 1 つも無い見出しは隠す
      allHeadings.forEach(function (h) { h.hidden = live.indexOf(h) === -1; });
      // 絞り込み中は折りたたみを開き、当てはまる行が 1 つも無い折りたたみは見出しごと隠す
      folds.forEach(function (d, i) {
        d.open = q ? true : wasOpen[i];
        var inside = groups.filter(function (g) { return d.contains(g.table); });
        d.hidden = inside.length > 0 && inside.every(function (g) { return g.table.hidden; });
      });
      status.textContent = !q ? "" : shown ? shown + "件が当てはまります。" : "当てはまるものがありません。";
    }
    input.addEventListener("input", apply);
    apply();
  });
})();
