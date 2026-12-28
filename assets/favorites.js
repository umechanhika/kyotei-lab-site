/* お気に入り選手。登録はこの端末のブラウザの中(localStorage)だけに保存し、どこにも送らない。
   選手ページ: 目印 <div class="fav-toggle" data-racer="登録番号"> に登録・解除のボタンを作る。
   お気に入りページ: 目印 <div class="fav-list"> の後ろの表から、登録した選手の行だけを出す。 */
(function () {
  var KEY = "kyotei-lab:favorites";

  function read() {
    var raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    var list = JSON.parse(raw);
    if (!Array.isArray(list)) throw new Error("お気に入りの保存形式が違う");
    return list.map(String);
  }
  function write(list) { window.localStorage.setItem(KEY, JSON.stringify(list)); }

  // 保存できない環境(プライベートブラウズの一部や、保存を止める設定)では、理由を画面に出して機能を止める
  function unavailable(box) {
    var p = document.createElement("p");
    p.className = "fav-note";
    p.textContent = "このブラウザではお気に入りを保存できません(サイトのデータ保存が止められています)。";
    box.appendChild(p);
  }
  function usable(box) {
    try { write(read()); return true; } catch (e) { unavailable(box); return false; }
  }

  function initToggle(box) {
    if (!usable(box)) return;
    var no = box.dataset.racer;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "fav-button";
    var link = document.createElement("a");
    link.href = "/favorites/";
    link.textContent = "お気に入りの出走予定を見る";
    function render() {
      var on = read().indexOf(no) >= 0;
      button.textContent = on ? "★ お気に入りから外す" : "☆ お気に入りに追加";
      button.setAttribute("aria-pressed", on ? "true" : "false");
    }
    button.addEventListener("click", function () {
      var list = read();
      var at = list.indexOf(no);
      if (at >= 0) list.splice(at, 1); else list.push(no);
      write(list);
      render();
    });
    render();
    box.appendChild(button);
    box.appendChild(link);
  }

  function initList(box) {
    if (!usable(box)) return;
    var table = box.nextElementSibling;
    while (table && table.tagName !== "TABLE") table = table.nextElementSibling;
    if (!table) throw new Error("お気に入りの表が見つからない");
    var status = document.createElement("p");
    status.className = "fav-note";
    box.appendChild(status);
    var rows = Array.prototype.slice.call(table.tBodies[0].rows);
    rows.forEach(function (tr) {
      var cell = tr.insertCell(-1);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fav-remove";
      b.textContent = "外す";
      b.addEventListener("click", function () {
        write(read().filter(function (x) { return x !== tr.dataset.racer; }));
        render();
      });
      cell.appendChild(b);
    });
    function render() {
      var list = read();
      var shown = 0;
      rows.forEach(function (tr) {
        var on = list.indexOf(tr.dataset.racer) >= 0;
        tr.hidden = !on;
        if (on) shown++;
      });
      table.hidden = shown === 0;
      var missing = list.length - shown;
      status.textContent = !list.length
        ? "まだ登録がありません。選手のページにある「お気に入りに追加」から登録できます。"
        : shown + "人を登録しています。" + (missing ? "ほかに" + missing + "人は、直近の出走が少なく成績のページが無いため表示できません。" : "");
    }
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    Array.prototype.forEach.call(document.querySelectorAll(".fav-toggle"), initToggle);
    Array.prototype.forEach.call(document.querySelectorAll(".fav-list"), initList);
  });
})();
