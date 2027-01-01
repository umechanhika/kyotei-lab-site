// トップと予想の一覧の「予想レースの表」から、次に締め切るレースと残り時間の枠を作る
// (docs/PLAN_NEXT_DEADLINE.md)。値は表の行から読む。時刻は日本時間で数える。
// 表の日付が日本時間の今日でなければ何もしない。通信も保存もしない。
(function () {
  "use strict";
  var SOON = 300;            // 残りがこの秒数以下になったら色を変える
  var JST = 9 * 60 * 60 * 1000;
  var table = document.querySelector("table.race-table[data-day]");
  if (!table) { throw new Error("予想レースの表が無いページで読み込まれた"); }
  var day = table.getAttribute("data-day");
  var forecast = table.getAttribute("data-forecast");
  var rows = Array.prototype.map.call(table.tBodies[0].rows, function (tr) {
    var hm = tr.getAttribute("data-deadline").split(":");
    var anchor = tr.getAttribute("data-anchor");
    if (hm.length !== 2 || !anchor) { throw new Error("予想レースの行に締切か移動先が無い"); }
    return { tr: tr, at: hm[0] * 3600 + hm[1] * 60, anchor: anchor };
  });

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }
  var box = el("div", "next-race");
  var label = el("p", "nr-label");
  var race = el("p", "nr-race");
  var name = el("p", "nr-name");
  var clock = el("p", "nr-clock");
  var deadline = el("b");
  var left = el("b");
  var go = el("p", "nr-go today-link");
  var link = el("a", "", "買い目を読む");
  var d = el("span", "nr-deadline", "締切 ");
  d.appendChild(deadline);
  var l = el("span", "nr-left", "あと ");
  l.appendChild(left);
  clock.appendChild(d);
  clock.appendChild(l);
  go.appendChild(link);
  [label, race, name, clock, go].forEach(function (e) { box.appendChild(e); });

  var shown = null;   // 枠に出しているレース(全レース締切後は "done")
  function show(next) {
    if (shown === next) { return; }
    shown = next;
    rows.forEach(function (r) { r.tr.classList.toggle("next", r === next); });
    if (next === "done") {
      box.className = "next-race done";
      label.textContent = "本日の予想レース";
      race.textContent = "すべて締め切りました";
      name.textContent = "答え合わせは今夜の結果記事で。";
      clock.hidden = go.hidden = true;
      return;
    }
    var cells = next.tr.cells;
    var words = cells[1].textContent.trim().split(" ");
    label.textContent = "次の締切";
    race.textContent = words[0];
    var tag = cells[2].querySelector(".tag");
    if (tag) { race.appendChild(tag.cloneNode(true)); }
    name.textContent = words.slice(1).join(" ");
    deadline.textContent = cells[0].textContent.trim();
    link.setAttribute("href", forecast + "#" + next.anchor);
    clock.hidden = go.hidden = false;
  }

  function two(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    var now = new Date(Date.now() + JST);   // 日本時間の年月日・時分秒を UTC の読み出しで得る
    var today = now.getUTCFullYear() + "-" + two(now.getUTCMonth() + 1) + "-" + two(now.getUTCDate());
    if (today !== day) {
      // 表が今日のものでない(朝の記事が出る前・日付をまたいだ後)。枠も印も出さない
      if (box.parentNode) { box.parentNode.removeChild(box); }
      rows.forEach(function (r) { r.tr.classList.remove("closed", "next"); });
      shown = null;
      return;
    }
    var sec = now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
    var next = null;
    rows.forEach(function (r) {
      var closed = r.at <= sec;
      r.tr.classList.toggle("closed", closed);
      if (!closed && (!next || r.at < next.at)) { next = r; }
    });
    if (!box.parentNode) { table.parentNode.insertBefore(box, table); }
    show(next || "done");
    if (!next) { return; }
    var rest = next.at - sec;
    var h = Math.floor(rest / 3600);
    var m = Math.floor(rest / 60) % 60;
    var text = h ? h + "時間" + m + "分" : m + "分" + two(rest % 60) + "秒";
    if (left.textContent !== text) { left.textContent = text; }
    box.classList.toggle("soon", rest <= SOON);
  }
  tick();
  window.setInterval(tick, 1000);
})();
