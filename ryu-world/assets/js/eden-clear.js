/* =========================================================
   龍の世界 ― 画面の上の操作（戻る・曲・調律）と、流れてきた文字を重ねない
   =========================================================
   幅のせまい画面では、文字が操作の高さまで来たら、そっと消す。
   画面に留まる文章（.pane）は、それぞれのページが置き場所を決めるので対象外。
   ========================================================= */

(function () {

    "use strict";

    const LINE = 86;            // 操作の下の端（px）
    let list = [], ask = 0;

    const css = document.createElement("style");
    css.textContent = ".is-under{opacity:0!important;transition:opacity .22s!important}";
    document.head.append(css);

    function gather() {
        list = [...document.querySelectorAll("main h1, main h2, main h3, main p, main cite, main dt, main dd, main li, .book-toc a")].filter((e) => !e.closest(".pane, nav:not(.book-toc), dialog, .ryu-tuning"));
        check();
    }

    function check() {
        ask = 0;
        const on = innerWidth < 1200;
        list.map((e) => { const r = e.getBoundingClientRect(); return on && r.top < LINE && r.bottom > 0; })
            .forEach((v, i) => { if (list[i]._under !== v) { list[i]._under = v; list[i].classList.toggle("is-under", v); } });
    }

    const want = () => { if (!ask) ask = requestAnimationFrame(check); };
    addEventListener("scroll", want, { passive: true });
    addEventListener("resize", want);
    addEventListener("load", gather);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", gather); else gather();

})();
