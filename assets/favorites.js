/* お気に入り選手。登録はこの端末のブラウザの中(localStorage)だけに保存し、どこにも送らない。
   選手ページ: 目印 <div class="fav-toggle" data-racer="登録番号"> に登録・解除のボタンを作る。
   お気に入りページ: 目印 <div class="fav-list"> の後ろの表から、登録した選手の行だけを出す。
   「外す」は、どの行が消えたかを追えるように、行を薄れさせてから下の行を滑らせて詰める。
   外した行のあった場所に、外した選手の名前と「元に戻す」を出す(docs/PLAN_MOTION.md)。行が縦に長く、表の上の文は
   画面の外になるため、読者が見ている場所に出す。動きを減らす設定では動かさず、文とボタンだけ出す。 */
(function () {
  var KEY = "kyotei-lab:favorites";
  // 動きの長さ(ミリ秒)。消える・詰まる動きは 200 以内に収める
  var FADE_MS = 140;
  var SLIDE_MS = 180;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");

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
    status.setAttribute("aria-live", "polite");
    box.appendChild(status);
    var rows = Array.prototype.slice.call(table.tBodies[0].rows);
    // 直前に外した 1 人だけ、元に戻せる。{ no: 登録番号, at: 登録の並びでの位置, row: 行, line: 知らせの行, button: 元に戻すボタン }
    var undo = null;

    function shownRows() {
      return Array.prototype.filter.call(table.tBodies[0].rows, function (tr) { return !tr.hidden; });
    }

    // 行の出し入れで動いた行を、元の位置から滑らせる。動きを減らす設定ではそのまま切り替える
    function slide(change) {
      if (still.matches) { change(); return; }
      var moving = shownRows();
      var before = moving.map(function (tr) { return tr.getBoundingClientRect().top; });
      change();
      moving.forEach(function (tr, i) {
        if (tr.hidden || !tr.parentNode) return;
        var moved = before[i] - tr.getBoundingClientRect().top;
        if (!moved) return;
        tr.style.transition = "none";
        tr.style.transform = "translateY(" + moved + "px)";
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () {
            tr.style.transition = "transform " + SLIDE_MS + "ms cubic-bezier(.2, 0, 0, 1)";
            tr.style.transform = "";
          });
        });
      });
    }

    // 外した行のあった場所に出す知らせの行(選手名と「元に戻す」)
    function noticeLine(name) {
      var line = document.createElement("tr");
      line.className = "fav-notice";
      var cell = line.insertCell(-1);
      cell.colSpan = rows[0].cells.length;
      cell.appendChild(document.createTextNode("「" + name + "」を外しました。"));
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fav-undo";
      b.textContent = "元に戻す";
      b.setAttribute("aria-label", "「" + name + "」を元に戻す");
      b.addEventListener("click", restore);
      cell.appendChild(b);
      return { line: line, button: b };
    }

    function remove(tr, button) {
      var list = read();
      var at = list.indexOf(tr.dataset.racer);
      if (at < 0) throw new Error("外そうとした選手が登録に無い");
      list.splice(at, 1);
      write(list);
      var focused = document.activeElement === button;
      var made = noticeLine(tr.cells[0].textContent);
      var before = undo;
      undo = { no: tr.dataset.racer, at: at, row: tr, line: made.line, button: made.button };
      rows.forEach(function (row) { row.classList.remove("fav-back"); });
      function swap() {
        if (before) before.line.remove();
        tr.parentNode.insertBefore(made.line, tr);
        render();
        // 押したボタンは行ごと消えるので、同じ場所の「元に戻す」へ移す
        if (focused) made.button.focus();
      }
      if (still.matches) { swap(); return; }
      button.disabled = true;
      tr.style.transition = "opacity " + FADE_MS + "ms linear";
      tr.style.opacity = "0";
      window.setTimeout(function () {
        slide(swap);
        tr.style.transition = "";
        tr.style.opacity = "";
        button.disabled = false;
      }, FADE_MS);
    }

    function restore() {
      var back = undo;
      var focused = document.activeElement === back.button;
      var list = read();
      if (list.indexOf(back.no) < 0) list.splice(Math.min(back.at, list.length), 0, back.no);
      write(list);
      undo = null;
      slide(function () {
        back.line.remove();
        render();
      });
      if (focused) back.row.querySelector(".fav-remove").focus();
      // 戻った行を短く色づける(style.css の tint)
      back.row.classList.remove("fav-back");
      void back.row.offsetWidth;
      back.row.classList.add("fav-back");
    }

    rows.forEach(function (tr) {
      // 「外す」を置く最後のセルは、ページの側で空のまま用意してある(見出しの行と列の数を揃えるため)
      var cell = tr.cells[tr.cells.length - 1];
      if (cell.childNodes.length) throw new Error("お気に入りの表に「外す」を置くセルが無い");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fav-remove";
      b.textContent = "外す";
      b.addEventListener("click", function () { remove(tr, b); });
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
      table.hidden = shown === 0 && !undo;
      var missing = list.length - shown;
      var count = !list.length
        ? "まだ登録がありません。選手のページにある「お気に入りに追加」から登録できます。"
        : shown + "人を登録しています。" + (missing ? "ほかに" + missing + "人は、直近の出走が少なく成績のページが無いため表示できません。" : "");
      status.textContent = count;
    }
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    Array.prototype.forEach.call(document.querySelectorAll(".fav-toggle"), initToggle);
    Array.prototype.forEach.call(document.querySelectorAll(".fav-list"), initList);
  });
})();
