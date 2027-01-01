// 選手ページの期間の切替。本文には直近と通算の表が両方入っていて、目印(.period-switch)の場所に切替の操作を作る。
// スクリプトが動かない環境では操作が出ないだけで、両方の表が続けて読める。通信はしない。
(function () {
  "use strict";
  var blocks = Array.prototype.slice.call(document.querySelectorAll(".period[data-period]"));
  var boxes = Array.prototype.slice.call(document.querySelectorAll(".period-switch"));
  if (!blocks.length || !boxes.length) return;
  var buttons = [];
  function show(key) {
    blocks.forEach(function (block) { block.hidden = block.dataset.period !== key; });
    buttons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.period === key));
    });
  }
  boxes.forEach(function (box) {
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "成績の期間");
    ["recent", "long"].forEach(function (key) {
      var button = document.createElement("button");
      button.type = "button";
      button.dataset.period = key;
      button.textContent = box.dataset[key];
      button.addEventListener("click", function () {
        // 切替で表の高さが変わるので、押した操作が画面の同じ位置に残るよう戻す
        var before = button.getBoundingClientRect().top;
        show(key);
        window.scrollBy(0, button.getBoundingClientRect().top - before);
      });
      box.appendChild(button);
      buttons.push(button);
    });
  });
  show("recent");
})();
