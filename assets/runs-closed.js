// 場ごとのモーターランキングの「上位の機が走るレース」の表で、締め切ったレースの行に印を付ける
// (docs/PLAN_MOTOR_RANK_RUNS.md)。値は表の行から読む。時刻は日本時間で数える。
// 表の日付が日本時間の今日でなければ何もしない。通信も保存もしない。
(function () {
  "use strict";
  var JST = 9 * 60 * 60 * 1000;
  var table = document.querySelector("table.lane-table[data-day]");
  if (!table) { throw new Error("出走の表が無いページで読み込まれた"); }
  var day = table.getAttribute("data-day");
  // 締切が番組表から読めなかった行(data-deadline なし)は、印の対象にしない
  var rows = Array.prototype.map.call(table.querySelectorAll("tbody tr[data-deadline]"), function (tr) {
    var hm = tr.getAttribute("data-deadline").split(":");
    if (hm.length !== 2) { throw new Error("出走の行の締切が時刻の形でない"); }
    return { tr: tr, at: hm[0] * 3600 + hm[1] * 60 };
  });

  function two(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    var now = new Date(Date.now() + JST);   // 日本時間の年月日・時分秒を UTC の読み出しで得る
    var today = now.getUTCFullYear() + "-" + two(now.getUTCMonth() + 1) + "-" + two(now.getUTCDate());
    var sec = now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
    rows.forEach(function (r) { r.tr.classList.toggle("closed", today === day && r.at <= sec); });
  }
  tick();
  window.setInterval(tick, 1000);
})();
