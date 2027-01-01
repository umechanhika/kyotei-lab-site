// 結果記事の的中の券(style.css の ticket)を、なぞった位置へ傾け、箔と光をその位置へ寄せる。
// 画面に入ったときに 1 回だけ光を横切らせる印も付ける(docs/PLAN_TICKET_SPARKLE.md)。
// 動きを減らす設定では何もしない。通信も保存もしない。
(function () {
  "use strict";
  var MAX_Y = 10;  // 左右の傾き(度)
  var MAX_X = 7;   // 上下の傾き(度)
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }
  var tickets = document.querySelectorAll(".ticket");
  if (!tickets.length) { throw new Error("的中の券が無いページで読み込まれた"); }
  Array.prototype.forEach.call(tickets, function (t) {
    var sweep = document.createElement("span");
    sweep.className = "tk-sweep";
    sweep.setAttribute("aria-hidden", "true");
    t.appendChild(sweep);
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { t.classList.add("seen"); seen.disconnect(); }
      });
    }, { threshold: 0.8 });
    seen.observe(t);

    function move(e) {
      var r = t.getBoundingClientRect();
      var x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      var y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      t.classList.add("live");
      t.style.setProperty("--mx", (x * 100) + "%");
      t.style.setProperty("--my", (y * 100) + "%");
      t.style.setProperty("--ry", ((x - 0.5) * 2 * MAX_Y) + "deg");
      t.style.setProperty("--rx", ((0.5 - y) * 2 * MAX_X) + "deg");
      t.style.setProperty("--on", "1");
    }
    function rest() {
      t.classList.remove("live");
      t.style.setProperty("--rx", "0deg");
      t.style.setProperty("--ry", "0deg");
      t.style.setProperty("--on", "0");
    }
    t.addEventListener("pointerdown", move);
    t.addEventListener("pointermove", move);
    ["pointerleave", "pointerup", "pointercancel"].forEach(function (name) { t.addEventListener(name, rest); });
  });
})();
