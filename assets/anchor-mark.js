// ページ内の移動で着いた場所の印(style.css の land)を、同じ場所へもう一度移ったときにも出し直す。
// 初めて移るときはスタイルだけで印が出る。通信も保存もしない。
(function () {
  "use strict";
  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) { return; }
    var hash = link.getAttribute("href");
    if (hash.length < 2 || hash !== window.location.hash) { return; }
    var target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) { throw new Error("ページ内リンクの移動先が無い: " + hash); }
    // 動きを一度外して付け直すと、最初から再生される
    target.style.animation = "none";
    void target.offsetWidth;
    target.style.animation = "";
  });
})();
