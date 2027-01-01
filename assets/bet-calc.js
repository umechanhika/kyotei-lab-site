// 舟券の点数計算。読者のブラウザの中だけで動き、入力した内容はどこにも送らない。
// 数え方は content/betting_guide.py の count_points と同じ(同じ艇が 2 度入る買い目は数えない。
// 着順を問わない券種は、艇の組が同じ買い目を 1 点に数える)。
// 操作で書き換わった結果の文と、新しく出た艇番の段は、短く色づけて知らせる(style.css の tint。docs/PLAN_MOTION.md)。
(function () {
  "use strict";
  var root = document.querySelector(".bet-calc");
  if (!root) { return; }
  var rows = Array.prototype.slice.call(root.querySelectorAll(".bet-row"));
  var result = root.querySelector(".bet-result");
  var stake = root.querySelector('input[name="bet-stake"]');

  function checked(name) { return root.querySelector('input[name="' + name + '"]:checked'); }

  function countPoints(picked, ordered) {
    var seen = {};
    (function walk(i, chosen) {
      if (i === picked.length) {
        var key = (ordered ? chosen : chosen.slice().sort()).join("-");
        seen[key] = true;
        return;
      }
      picked[i].forEach(function (b) {
        if (chosen.indexOf(b) === -1) { walk(i + 1, chosen.concat([b])); }
      });
    })(0, []);
    return Object.keys(seen).length;
  }

  // 色づけを最初から再生する。動きを減らす設定では、スタイル側で止まる
  function mark(el) {
    el.classList.remove("bet-changed");
    void el.offsetWidth;
    el.classList.add("bet-changed");
  }
  // 最初の表示では色づけない(読者の操作の結果ではないため)
  var started = false;

  function show(text) {
    if (text === result.textContent) { return; }
    result.textContent = text;
    if (started) { mark(result); }
  }

  function update() {
    var type = checked("bet-type");
    var size = Number(type.getAttribute("data-size"));
    var ordered = type.getAttribute("data-ordered") === "1";
    var box = checked("bet-method").value === "box";
    rows.forEach(function (row, i) {
      var hide = box ? i > 0 : i >= size;
      var appeared = row.hidden && !hide;
      row.hidden = hide;
      if (appeared && started) { mark(row); }
      var label = box ? "選ぶ艇" : (ordered ? (i + 1) + "着" : (i + 1) + "艇目");
      row.querySelector(".bet-row-label").textContent = label;
    });
    var picked = [];
    for (var i = 0; i < size; i++) {
      var src = rows[box ? 0 : i];
      picked.push(Array.prototype.slice.call(src.querySelectorAll("input:checked")).map(function (c) { return c.value; }));
    }
    var points = countPoints(picked, ordered);
    var yen = Math.floor(Number(stake.value) / 100) * 100;
    if (points === 0) {
      show(box ? "艇を" + size + "つ以上選ぶと、点数が出ます。" : "それぞれの段に艇を選ぶと、点数が出ます。");
      return;
    }
    if (!(yen >= 100)) {
      show(points + "点です。1点あたりの金額を100円単位で入れると、購入金額が出ます。");
      return;
    }
    show(points + "点、購入金額は" + (points * yen).toLocaleString("ja-JP") + "円です。" +
      "同じ金額ずつ買うので、当たった買い目のオッズが" + points.toFixed(1) + "倍に届かないと損になります。");
  }

  root.addEventListener("change", update);
  root.addEventListener("input", update);
  update();
  started = true;
})();
