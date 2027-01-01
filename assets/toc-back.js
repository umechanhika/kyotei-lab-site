// 目次のあるページで、目次が画面の上へ流れたら、右下に「目次」へ戻るリンクを出す。
// 移動そのものはページ内リンク(#toc)で行う。通信も保存もしない。動きは付けない。
(function () {
  "use strict";
  var toc = document.getElementById("toc");
  if (!toc) { throw new Error("目次へ戻るリンクの移動先(目次)が無い"); }
  var link = document.createElement("a");
  link.className = "toc-back";
  link.href = "#toc";
  link.setAttribute("aria-label", "目次へ戻る");
  link.innerHTML = '<span aria-hidden="true">↑</span> 目次';
  link.hidden = true;
  document.body.appendChild(link);
  // 目次が見えている間と、目次より上にいる間は出さない
  new IntersectionObserver(function (entries) {
    var e = entries[entries.length - 1];
    link.hidden = e.isIntersecting || e.boundingClientRect.bottom > 0;
  }).observe(toc);
})();
