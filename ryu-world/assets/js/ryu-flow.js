/* =========================================================
   龍の世界 / おのずと進む（自動で下へ送る）
   ---------------------------------------------------------
   しばらく触れずにいると、読む速さで下へ送っていく。触れれば、すぐに止まる。
   調律の「歩み：進む／待つ」で選ぶ（ryu-tuning.js が data-flow のあるページで読み込む）

   data-flow="story" … はじまり。ふだんから進む（key: flow）。言葉ごとの速さは genesis-scene.js の RyuStory が決める
   data-flow="walk"  … そのほかの長いページ。「進む」を選んだときだけ進む（key: walk）。
                        速さは、ページの長さと文字の数から決める

   いちばん下まで来たら止まる。次のページへは勝手に移らない。
   説明や調律、クレジットを開いているあいだと、揺らぎを止めているときは進まない
   ========================================================= */

(function () {

    "use strict";

    const root = document.documentElement, body = document.body, story = window.RyuStory || null, key = story ? "flow" : "walk";
    // 進み始めるまで（ミリ秒）：開いたとき／下へ送ったあと／上へ戻ったあと
    const WAIT = story ? { first: 11000, down: 6000, up: 12000 } : { first: 6000, down: 3500, up: 9000 };
    const ease = (t) => t * t * (3 - 2 * t), end = () => root.scrollHeight - innerHeight;

    // 一秒に送る量。絵を眺める時間と、文字を読む時間の長いほう
    let speed = 0, sized = 0;
    function pace() {
        if (sized === root.scrollHeight) return speed;
        sized = root.scrollHeight;
        const main = document.querySelector("main") || body, chars = [...main.querySelectorAll("h1, h2, h3, h4, p, li, dt, dd, cite, blockquote")].filter((e) => !e.closest("dialog, aside, details:not([open]), #people") && !e.querySelector("p, li")).reduce((n, e) => n + e.textContent.replace(/\s/g, "").length, 0);
        const screens = end() / innerHeight;
        return (speed = end() / Math.max(screens * 4.6, chars * 0.13 + screens * 1.5));
    }

    let at = Infinity, going = 0, y0 = 0, ay = -1, seen = scrollY, before = 0;
    const hold = (ms) => { going = 0; ay = -1; at = performance.now() + ms; };
    const chosen = () => window.RyuTuning?.get?.(key) === "on";
    const allowed = () => chosen() && root.dataset.motion !== "off" && !document.hidden && !body.classList.contains("has-selection") && !body.classList.contains("leaving") && !document.querySelector(".ryu-tuning.is-open, dialog[open]");

    ["wheel", "touchstart", "touchmove", "touchend", "pointerdown", "keydown"].forEach((n) => addEventListener(n, () => hold(WAIT.down), { passive: true, capture: true }));
    addEventListener("scroll", () => { const y = scrollY, own = going && Math.abs(y - ay) < 3; if (!own && Math.abs(y - seen) > 0.5) hold(y < seen ? WAIT.up : WAIT.down); seen = y; }, { passive: true });
    document.addEventListener("visibilitychange", () => hold(WAIT.down));
    addEventListener("ryu-tuning", () => { hold(WAIT.down); wake(); });

    let running = false;
    function wake() { if (!running && chosen() && at !== Infinity) { running = true; requestAnimationFrame(walk); } }
    function walk(now) {
        if (!chosen()) { running = false; going = 0; return; }
        requestAnimationFrame(walk);
        const dt = Math.min(0.1, (now - before) / 1000); before = now;
        if (!allowed()) { hold(WAIT.down); return; }
        if (now < at || scrollY >= end() - 2) { going = 0; return; }
        if (!going) { y0 = scrollY; story?.begin(); }
        going = Math.min(1, going + dt / 1.8);          // 歩き出しはゆっくり
        y0 = story ? story.step(dt * ease(going)) : y0 + pace() * dt * ease(going);
        ay = Math.min(y0, end()); scrollTo({ top: ay, behavior: "instant" });
    }
    const ready = () => { at = performance.now() + (scrollY > 40 ? WAIT.down : WAIT.first); wake(); };
    if (document.readyState === "complete") ready(); else addEventListener("load", ready, { once: true });

})();
