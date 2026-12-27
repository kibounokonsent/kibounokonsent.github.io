/* =========================================================
   龍の世界 / 調律（音・揺らぎ・眺め）― 全ページ共通
   =========================================================
   ・響き … サイト全体の音（環境音と、触れたときの音）
   ・揺らぎ … 演出の動き（止めると、動きはすべて静止する）
   ・景色 … 世界のページを、景色で見るか、前の形（文字と結晶だけ）で見るか
              （フロンズ・ミスセオ・その他の世界・魂界・刹那の奈落・エイリアスのページのみ。切り替えると開き直す）
   ・眺め … 世界地図を立体で見るか、真上から平面で見るか（地図のページのみ）

   ・歩み … しばらく触れずにいるとき、おのずと下へ進むか、待つか（下へ送って読むページのみ。中身は ryu-flow.js）
              はじまりは「進む」、ほかのページは「待つ」が初めの形。選んだものは別々に覚える

   ・クレジット … 絵・音楽などの一覧を開く（中身は credits.js）

   音はすべてその場で合成する（音声ファイルは使わない）。
   ブラウザの決まりで、最初に画面に触れるまでは鳴らない。

   使い方（<head> の中で読み込む）：
     <script src=".../ryu-tuning.js"
             data-ambient="deep"      … 環境音の種類（deep / genesis / realm / none）
             data-view="true"         … 「眺め」の項目を出す（世界地図のみ）
             data-look="true"         … 「景色」の項目を出す（data-scenery の付いた CSS を切り替える）
             data-flow="walk"         … 「歩み」の項目を出す（はじまりは "story"）
             data-pos="map"></script> … ボタンの位置の調整（map / below-music）

   他のスクリプトからは window.RyuTuning を使う：
     RyuTuning.get("sound")                    … "on" / "off"
     RyuTuning.select("eden")                  … 世界を選んだ音
     RyuTuning.cue("river-life")               … 創世の演出の音
     RyuTuning.mood("alias")                   … 環境音の色合い
     RyuTuning.progress(0.5)                   … 創世ページの進み具合（0〜1）
     window.addEventListener("ryu-tuning", e => e.detail.settings)
   ========================================================= */

/*
 * 描く細かさ。ふだんは画面に合わせ、描くのが追いつかない端末でだけ、少しずつ粗くする（2段まで）。
 *   RyuPace.fit(上限) … canvas を画面の何倍の細かさで描くか。大きさを決めるところ（resize）で呼ぶ
 *   RyuPace.due(いま, 前に描いた時刻, 待っているだけか) … もう描いてよいか。速い画面（120Hz以上）でも毎秒60回ほどまで、
 *       眺めているだけのときは30回ほどにおさえる
 *   RyuPace.hold(描く先, 名前, 目印, 描き方) … 目印が変わらないあいだは、一度描いた絵をそのまま貼る（動かない背景に使う）
 * 粗くしたら resize を知らせるので、それぞれのページが描き直す。閉じるまでは、次のページでも同じ細かさを使う
 */
window.RyuPace = (function () {

    "use strict";

    const STEPS = [1, 0.8, 0.62];
    let step = 0, used = false, gaps = [], last = 0, from = performance.now();
    try { step = Math.min(2, Number(sessionStorage.getItem("ryu-pace")) || 0); } catch (e) { /* 覚えられなくてもよい */ }

    function look(now) {
        const d = now - last; last = now;
        // 読み込み直後と、裏へ回って戻った直後は数えない
        if (d > 900 || now - from < 3000) gaps = []; else gaps.push(d);
        // 70枚ぶん、または2秒半ぶん見て決める（重い端末ほど早く気づけるように）
        if (gaps.length >= 70 || (gaps.length >= 8 && gaps.reduce((a, b) => a + b, 0) > 2500)) {
            const mid = gaps.sort((a, b) => a - b)[gaps.length >> 1]; gaps = [];
            if (used && mid > 42) {
                step++; from = now;
                try { sessionStorage.setItem("ryu-pace", step); } catch (e) { /* 同上 */ }
                window.dispatchEvent(new Event("resize"));
            }
        }
        if (step < 2) requestAnimationFrame(look);
    }
    requestAnimationFrame(look);
    document.addEventListener("visibilitychange", () => { from = performance.now(); gaps = []; });

    const kept = {};
    function hold(g, id, mark, draw) {
        const c = g.canvas, key = `${mark}|${c.width}x${c.height}`, e = kept[id] || (kept[id] = { key: "", n: 0, sheet: null });
        if (e.key !== key) { e.key = key; e.n = 0; }
        // 動いているあいだは、そのまま描く。落ち着いたら一度だけ別の紙に描き、あとはそれを貼る
        if (e.n < 3) { e.n++; draw(g); return; }
        if (e.n === 3) {
            e.n = 4; const s = e.sheet || (e.sheet = document.createElement("canvas")), q = s.getContext("2d");
            s.width = c.width; s.height = c.height; q.setTransform(g.getTransform()); draw(q);
        }
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.drawImage(e.sheet, 0, 0); g.restore();
    }
    const due = (now, before, idle) => now - before >= (idle ? 24 : 12.5);

    return { due, hold, fit(max) { used = true; return Math.min(window.devicePixelRatio || 1, max) * STEPS[step]; }, get rate() { return STEPS[step]; } };

})();

(function () {

    "use strict";

    const script = document.currentScript;
    const OPT = {
        ambient: script?.dataset.ambient || "none",
        view: script?.dataset.view === "true",
        look: script?.dataset.look === "true",
        flow: script?.dataset.flow === "story",
        walk: script?.dataset.flow === "walk",
        pos: script?.dataset.pos || "",
        ui: script?.dataset.ui !== "none"
    };

    const KEY = "ryu-tuning";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const settings = { sound: "on", motion: reduce ? "off" : "on", view: "3d", look: "scene", flow: "on", walk: "off" };

    try {
        Object.assign(settings, JSON.parse(localStorage.getItem(KEY) || "{}"));
    } catch (e) { /* 保存できない環境でも動かす */ }

    const root = document.documentElement;

    function applyMotion() {
        root.dataset.motion = settings.motion;
    }

    applyMotion();

    // 前の形で見るときは、景色のための CSS を外す（ページが描かれる前に決める）
    if (OPT.look) {
        root.dataset.look = settings.look;
        // 形ごとにページが分かれているところ（はじまり）は、もう一方のページへ移る
        const other = settings.look === "plain" ? script?.dataset.plain : script?.dataset.scene;
        if (other) location.replace(other);
        if (settings.look === "plain") {
            document.querySelectorAll("link[data-scenery]").forEach((l) => l.remove());
        }
    }

    // おのずと進む仕組みは、使うページでだけ読み込む（ほかのスクリプトが揃ってから）
    if (OPT.flow || OPT.walk) document.addEventListener("DOMContentLoaded", () => { const f = document.createElement("script"); f.src = new URL("ryu-flow.js", script.src).href; document.body.appendChild(f); });

    // 景色の絵を待つあいだの「読み込み中」。各ページの描画から RyuLoading(true / false) で呼ぶ
    let loadingEl = null, loadingOn = false;
    window.RyuLoading = (on) => {
        on = !!on; if (on === loadingOn || !document.body) return; loadingOn = on;
        if (!loadingEl) { loadingEl = document.createElement("p"); loadingEl.id = "ryu-loading"; loadingEl.setAttribute("role", "status"); loadingEl.style.margin = "0"; document.body.appendChild(loadingEl); void loadingEl.offsetWidth; }
        loadingEl.textContent = on ? "読み込み中" : loadingEl.textContent;
        loadingEl.classList.toggle("is-on", on); loadingEl.setAttribute("aria-hidden", String(!on));
    };

    /*
     * ページを開いたら、読み込みが済むまで闇のまま待ち、済んでから闇の中から現れる。
     *   ・画像・フォント（・場面の再生の準備）が揃うまで待つ
     *   ・少し待たせるときは、中央に小さな灯りと「読み込み中」がともる
     *   ・どんなに遅くても5秒で現れる
     * 楽園の中の場所は、楽園自身の「読み込み中」の闇があるので待たない。
     * 創世のページは、直に開いたときは自分の幕開けがあるので待たない。
     */
    (function arriveFromDark() {

        let arrived = 0;
        try { arrived = Number(sessionStorage.getItem("ryu-arrive") || 0); sessionStorage.removeItem("ryu-arrive"); } catch (e) { /* 使えなくても困らない */ }
        if (OPT.ambient === "genesis" && (!arrived || Date.now() - arrived > 8000)) return;

        if (root.classList.contains("in-eden-shell")) return;

        root.classList.add("ryu-waiting");

        let done = false;
        const reveal = () => {
            if (done) return;
            done = true;
            root.classList.add("ryu-revealing");
            root.classList.remove("ryu-waiting");
            setTimeout(() => root.classList.remove("ryu-revealing"), 900);
        };

        const cap = setTimeout(reveal, 5000);

        const loaded = new Promise((res) => {
            if (document.readyState === "complete") res();
            else window.addEventListener("load", res, { once: true });
        });

        // フォントは、待ちすぎないよう2.5秒まで
        const fonts = Promise.race([
            document.fonts ? document.fonts.ready : Promise.resolve(),
            new Promise((res) => setTimeout(res, 2500))
        ]);

        // 場面を再生するページ（data-wait-ready）は、準備（is-ready）まで待つ
        const sceneReady = new Promise((res) => {
            const check = () => {
                const b = document.body;
                if (!b || !b.hasAttribute("data-wait-ready")) return res();
                if (b.classList.contains("is-ready")) return res();
                new MutationObserver((_, obs) => {
                    if (b.classList.contains("is-ready")) {
                        obs.disconnect();
                        res();
                    }
                }).observe(b, { attributes: true, attributeFilter: ["class"] });
            };
            if (document.readyState === "loading") {
                document.addEventListener("DOMContentLoaded", check, { once: true });
            } else {
                check();
            }
        });

        Promise.all([loaded, fonts, sceneReady]).then(() => {
            clearTimeout(cap);
            // 描き終えた次のコマで現れる
            requestAnimationFrame(() => requestAnimationFrame(reveal));
        });

    })();


    /*
     * ======================================================
     * 見た目（このファイルだけで完結させる）
     * ======================================================
     */

    const css = `
html[data-motion="off"] *,
html[data-motion="off"] *::before,
html[data-motion="off"] *::after {
    animation-duration: 0.001s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
}

.ryu-tuning {
    position: fixed;
    top: clamp(1rem, 3vh, 1.8rem);
    right: clamp(1rem, 3vw, 2rem);
    z-index: 40;

    font-family: "Noto Serif JP", "Yu Mincho", "Hiragino Mincho ProN", serif;
    color: #ece9e2;
    text-align: right;
}

/* ページの移り変わり：去るときの闇 */
#ryu-veil {
    position: fixed;
    inset: 0;
    z-index: 2147483000;
    background: #000;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.42s ease-in;
}

#ryu-veil.is-on {
    opacity: 1;
    pointer-events: auto;
}

/* 来たとき：読み込みが済むまで闇のまま（html の背景は各ページで黒） */
html.ryu-waiting body {
    opacity: 0;
}

/* 待ちが長いときだけ、中央に小さな灯り（楽園の「読み込み中」と同じ気配） */
html.ryu-waiting::before {
    content: "";
    position: fixed;
    left: 50%;
    top: 50%;
    z-index: 2147483000;
    width: 2.4rem;
    height: 2.4rem;
    margin: -1.2rem 0 0 -1.2rem;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.95) 0 1.5px, rgba(255, 255, 255, 0.28) 3px, rgba(255, 255, 255, 0.07) 0.55rem, transparent 1.1rem);
    opacity: 0;
    pointer-events: none;
    animation: ryuWaitMark 2.8s ease-in-out 0.35s infinite;
}

/* 読み込み中の言葉。ページが来るまでは真ん中に、来たあと景色の絵を待つあいだは下に小さく */
html.ryu-waiting::after,
#ryu-loading {
    position: fixed;
    left: 50%;
    z-index: 2147483000;
    font: 400 0.82rem/1.6 "Noto Serif JP", "Yu Mincho", "Hiragino Mincho ProN", serif;
    letter-spacing: 0.42em;
    text-indent: 0.42em;
    white-space: nowrap;
    color: rgba(240, 240, 236, 0.86);
    text-shadow: 0 0 4px #000, 0 0 14px rgba(0, 0, 0, 0.9);
    transform: translateX(-50%);
    pointer-events: none;
}

html.ryu-waiting::after {
    content: "読み込み中";
    top: calc(50% + 1.9rem);
    opacity: 0;
    animation: ryuTuningIn2 0.6s ease 0.35s forwards;
}

@keyframes ryuTuningIn2 { to { opacity: 1; } }

#ryu-loading {
    bottom: max(1.2rem, env(safe-area-inset-bottom));
    opacity: 0;
    transition: opacity 0.4s ease;
}

#ryu-loading.is-on { opacity: 1; }

#ryu-loading::before {
    content: "";
    position: absolute;
    left: 50%;
    bottom: 100%;
    width: 1.6rem;
    height: 1.6rem;
    margin-left: -0.8rem;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.95) 0 1.5px, rgba(255, 255, 255, 0.28) 3px, transparent 0.75rem);
    animation: ryuWaitMark 1.8s ease-in-out infinite;
}

@keyframes ryuWaitMark {
    0%, 100% { opacity: 0.2; }
    50% { opacity: 0.9; }
}

/* 読み込みが済んだら、闇から現れる */
html.ryu-revealing body {
    animation: ryuReveal 0.65s ease-out both;
}

@keyframes ryuReveal {
    from { opacity: 0; }
    to { opacity: 1; }
}

/* ページと一緒に、闇から静かに現れる（先にぽんと出ないように） */
.ryu-tuning {
    animation: ryuTuningIn 1.6s ease 0.5s both;
}

@keyframes ryuTuningIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

.ryu-tuning[data-pos="below-music"] {
    top: calc(clamp(1rem, 3vh, 1.8rem) + 2.9rem);
}

@media (max-width: 700px) {
    .ryu-tuning[data-pos="map"] {
        top: calc(clamp(1.2rem, 3.5vh, 2.2rem) + 2.2rem);
    }
}

.ryu-tuning-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;

    padding: 0.4rem 0.2rem 0.4rem 0.6rem;

    border: 0;
    background: none;
    color: inherit;

    font: inherit;
    font-size: 0.74rem;
    letter-spacing: 0.3em;

    opacity: 0.6;

    cursor: pointer;

    text-shadow: 0 0 8px #000;

    transition: opacity 0.4s ease;
}

.ryu-tuning-toggle:hover,
.ryu-tuning-toggle:focus-visible,
.ryu-tuning.is-open .ryu-tuning-toggle {
    opacity: 1;
}

.ryu-tuning-toggle:focus-visible,
.ryu-tuning-panel button:focus-visible {
    outline: 1px solid rgba(255, 255, 255, 0.6);
    outline-offset: 3px;
}

/* 四芒の印。響きがあるときだけ、ゆっくり瞬く */
.ryu-tuning-star {
    width: 13px;
    height: 13px;

    filter: drop-shadow(0 0 4px rgba(255, 255, 255, 0.6));
}

.ryu-tuning[data-sound="on"] .ryu-tuning-star {
    animation: ryuStar 4.8s ease-in-out infinite;
}

.ryu-tuning[data-sound="off"] .ryu-tuning-star {
    opacity: 0.45;
    filter: none;
}

@keyframes ryuStar {
    0%, 100% { transform: scale(0.85) rotate(0deg); opacity: 0.7; }
    50% { transform: scale(1.1) rotate(45deg); opacity: 1; }
}

.ryu-tuning-panel {
    position: absolute;
    right: 0;
    top: calc(100% + 0.5rem);

    min-width: 15.5rem;

    padding: 1.2rem 1.3rem 1.1rem;

    text-align: left;

    background:
        linear-gradient(180deg, rgba(10, 10, 12, 0.92), rgba(0, 0, 0, 0.94));
    border: 1px solid rgba(255, 255, 255, 0.16);

    box-shadow: 0 0 40px rgba(0, 0, 0, 0.8);

    opacity: 0;
    transform: translateY(-6px);
    pointer-events: none;

    transition: opacity 0.5s ease, transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}

/* 上の縁に、細い光の筋 */
.ryu-tuning-panel::before {
    content: "";

    position: absolute;
    left: 1.3rem;
    right: 1.3rem;
    top: -1px;

    height: 1px;

    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.55), transparent);
}

.ryu-tuning.is-open .ryu-tuning-panel {
    opacity: 1;
    transform: translateY(0);
    pointer-events: auto;
}

.rt-eyebrow {
    margin: 0 0 1rem;

    font-size: 0.6rem;
    letter-spacing: 0.5em;

    opacity: 0.5;
}

.rt-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1.4rem;

    padding: 0.55rem 0;

    border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.rt-name {
    font-size: 0.86rem;
    letter-spacing: 0.32em;
}

.rt-name small {
    display: block;

    margin-top: 0.2rem;

    font-size: 0.56rem;
    letter-spacing: 0.3em;

    opacity: 0.45;
}

.rt-opts {
    display: inline-flex;
    align-items: baseline;
    gap: 0.2rem;

    font-size: 0.74rem;
    letter-spacing: 0.16em;
    white-space: nowrap;
}

.rt-opts button {
    position: relative;

    padding: 0.35rem 0.35rem 0.45rem;

    border: 0;
    background: none;
    color: inherit;

    font: inherit;
    letter-spacing: inherit;

    opacity: 0.38;

    cursor: pointer;

    transition: opacity 0.4s ease, text-shadow 0.4s ease;
}

.rt-opts button:hover {
    opacity: 0.75;
}

.rt-opts button[aria-pressed="true"] {
    opacity: 1;

    text-shadow: 0 0 10px rgba(255, 255, 255, 0.55);
}

/* 選んでいる方の下に、小さな菱形 */
.rt-opts button[aria-pressed="true"]::after {
    content: "";

    position: absolute;
    left: 50%;
    bottom: 0;

    width: 4px;
    height: 4px;

    background: #fff;

    transform: translateX(-50%) rotate(45deg);

    box-shadow: 0 0 6px rgba(255, 255, 255, 0.8);
}

.rt-sep {
    opacity: 0.25;
}

.rt-credits {
    display: block;
    width: 100%;
    min-height: 2.75rem;
    padding: 0.5rem 0;

    text-align: left;

    border: 0;
    border-top: 1px solid rgba(255, 255, 255, 0.07);
    background: none;
    color: inherit;

    font: inherit;
    font-size: 0.86rem;
    letter-spacing: 0.24em;

    opacity: 0.8;

    cursor: pointer;
}

.rt-credits::after { content: "→"; float: right; letter-spacing: 0; opacity: 0.6; }
.rt-credits:hover { opacity: 1; }

.ryu-credits {
    box-sizing: border-box;
    width: min(44rem, calc(100vw - 2rem));
    max-width: none;
    max-height: min(84vh, 52rem);
    margin: auto;
    padding: 0;

    overflow-y: auto;
    overscroll-behavior: contain;

    color: #ece9e2;
    font-family: "Noto Serif JP", "Yu Mincho", "Hiragino Mincho ProN", serif;
    text-align: left;

    background: #08080b;
    border: 1px solid rgba(255, 255, 255, 0.2);
    box-shadow: 0 0 80px #000;
}

.ryu-credits::backdrop { background: rgba(0, 0, 0, 0.72); }

.rc-inner { padding: clamp(1.6rem, 5vw, 3rem) clamp(1.3rem, 5vw, 3rem) 1rem; }
.rc-title { margin: 0 0 2rem; font-size: 1.5rem; font-weight: 400; letter-spacing: 0.24em; }
.rc-group { margin: 0 0 2.2rem; }
.rc-group h3 { margin: 0 0 0.4rem; font-size: 0.88rem; font-weight: 500; letter-spacing: 0.18em; color: rgba(236, 233, 226, 0.7); }
.rc-group dl { margin: 0; }
.rc-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.2rem 1.6rem; padding: 0.8rem 0; border-top: 1px solid rgba(255, 255, 255, 0.1); }
.rc-row dt, .rc-row dd { margin: 0; font-size: 0.95rem; line-height: 1.8; letter-spacing: 0.06em; }
.rc-row small { display: block; font-size: 0.82rem; color: rgba(236, 233, 226, 0.7); }
.rc-row a { color: inherit; text-underline-offset: 0.3em; }

.rc-close {
    position: sticky;
    bottom: 0;

    display: block;
    width: 100%;
    min-height: 3.2rem;

    border: 0;
    border-top: 1px solid rgba(255, 255, 255, 0.16);
    background: #08080b;
    color: inherit;

    font: inherit;
    font-size: 0.9rem;
    letter-spacing: 0.3em;

    cursor: pointer;
}

.rc-close:hover { background: #17171d; }
.rc-close:focus-visible, .rc-row a:focus-visible { outline: 1px solid rgba(255, 255, 255, 0.7); outline-offset: -3px; }

@media (max-width: 600px) { .rc-row { grid-template-columns: 1fr; } }

.rt-note {
    margin: 0.8rem 0 0;

    font-size: 0.6rem;
    letter-spacing: 0.14em;
    line-height: 1.8;

    opacity: 0.42;
}
`;

    const style = document.createElement("style");
    style.textContent = css;
    (document.head || root).appendChild(style);


    /*
     * ======================================================
     * 音（Web Audio でその場で合成する）
     * ======================================================
     */

    const AC = window.AudioContext || window.webkitAudioContext;

    let ac = null;
    let master = null;
    let dry = null;
    let wet = null;
    let amb = null;
    let pendingMood = "base";
    let pendingProgress = 0;

    const now = () => ac.currentTime;

    function ramp(param, value, seconds) {
        const t = now();
        param.cancelScheduledValues(t);
        param.setValueAtTime(param.value, t);
        param.setTargetAtTime(value, t, Math.max(0.01, seconds / 3));
    }

    /* 残響（ノイズから作る、広い空間の響き） */
    function makeReverb(seconds = 3.6) {
        const rate = ac.sampleRate;
        const length = Math.floor(rate * seconds);
        const buffer = ac.createBuffer(2, length, rate);
        for (let ch = 0; ch < 2; ch++) {
            const data = buffer.getChannelData(ch);
            for (let i = 0; i < length; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.6);
            }
        }
        const conv = ac.createConvolver();
        conv.buffer = buffer;
        return conv;
    }

    function noiseBuffer(seconds = 2) {
        const length = Math.floor(ac.sampleRate * seconds);
        const buffer = ac.createBuffer(1, length, ac.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
        return buffer;
    }

    function ensureAudio() {

        if (ac || !AC) return ac;

        ac = new AC();

        master = ac.createGain();
        master.gain.value = 0;
        master.connect(ac.destination);

        // 少しだけ角を落とす
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -18;
        comp.ratio.value = 3;
        comp.connect(master);

        dry = ac.createGain();
        dry.gain.value = 0.9;
        dry.connect(comp);

        const reverb = makeReverb();
        wet = ac.createGain();
        wet.gain.value = 0.55;
        wet.connect(reverb);
        reverb.connect(comp);

        if (OPT.ambient !== "none") buildAmbient();

        return ac;

    }

    /* ---------- 環境音：低く続く響きと、遠い風、かすかな高い光 ---------- */

    function buildAmbient() {

        const out = ac.createGain();
        out.gain.value = 0;
        out.connect(dry);

        const send = ac.createGain();
        send.gain.value = 0.5;
        out.connect(send);
        send.connect(wet);

        // 低い響き
        const lp = ac.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 380;
        lp.Q.value = 0.6;
        lp.connect(out);

        const base = OPT.ambient === "realm" ? 65.41 : 55; // C2 / A1
        const drones = [
            [base, "sine", 0.32, -3],
            [base * 1.5, "sine", 0.18, 4],
            [base * 2, "triangle", 0.07, 2],
            [base * 3, "sine", 0.035, -5]
        ].map(([f, type, g, detune]) => {
            const o = ac.createOscillator();
            o.type = type;
            o.frequency.value = f;
            o.detune.value = detune;
            const gain = ac.createGain();
            gain.gain.value = g;
            o.connect(gain);
            gain.connect(lp);
            o.start();
            return { o, gain };
        });

        // 響きがゆっくり揺れる
        const lfo = ac.createOscillator();
        lfo.frequency.value = 0.045;
        const lfoGain = ac.createGain();
        lfoGain.gain.value = 120;
        lfo.connect(lfoGain);
        lfoGain.connect(lp.frequency);
        lfo.start();

        // 遠い風
        const wind = ac.createBufferSource();
        wind.buffer = noiseBuffer(4);
        wind.loop = true;
        const bp = ac.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 420;
        bp.Q.value = 0.8;
        const windGain = ac.createGain();
        windGain.gain.value = 0.05;
        wind.connect(bp);
        bp.connect(windGain);
        windGain.connect(out);
        wind.start();

        const wlfo = ac.createOscillator();
        wlfo.frequency.value = 0.07;
        const wlfoGain = ac.createGain();
        wlfoGain.gain.value = 260;
        wlfo.connect(wlfoGain);
        wlfoGain.connect(bp.frequency);
        wlfo.start();

        // かすかな高い光（楽園・創世の後半で現れる）
        const shimmer = ac.createGain();
        shimmer.gain.value = 0;
        shimmer.connect(out);
        [880, 1318.5, 1760, 2637].forEach((f, i) => {
            const o = ac.createOscillator();
            o.type = "sine";
            o.frequency.value = f;
            o.detune.value = (i % 2 ? 1 : -1) * 6;
            const g = ac.createGain();
            g.gain.value = 0.05 / (i + 1);
            const trem = ac.createOscillator();
            trem.frequency.value = 0.11 + i * 0.07;
            const tg = ac.createGain();
            tg.gain.value = 0.04 / (i + 1);
            trem.connect(tg);
            tg.connect(g.gain);
            o.connect(g);
            g.connect(shimmer);
            o.start();
            trem.start();
        });

        // 奈落の地鳴り
        const rumble = ac.createGain();
        rumble.gain.value = 0;
        rumble.connect(out);
        const ro = ac.createOscillator();
        ro.type = "sine";
        ro.frequency.value = 36.7;
        const ro2 = ac.createOscillator();
        ro2.type = "sine";
        ro2.frequency.value = 38.9;
        ro.connect(rumble);
        ro2.connect(rumble);
        ro.start();
        ro2.start();

        amb = { out, lp, drones, windGain, shimmer, rumble, send };

        applyMood(pendingMood, 0.1);
        if (OPT.ambient === "genesis") applyProgress(pendingProgress, 0.1);

    }

    const MOODS = {
        base: { lp: 380, shimmer: 0, rumble: 0, wind: 0.05, level: 0.16 },
        eden: { lp: 620, shimmer: 0.5, rumble: 0, wind: 0.035, level: 0.17 },
        alias: { lp: 230, shimmer: 0, rumble: 0.05, wind: 0.09, level: 0.15 },
        abyss: { lp: 180, shimmer: 0, rumble: 0.22, wind: 0.06, level: 0.16 },
        soul: { lp: 480, shimmer: 0.25, rumble: 0, wind: 0.06, level: 0.16 },
        quiet: { lp: 300, shimmer: 0, rumble: 0, wind: 0.03, level: 0.08 }
    };

    function applyMood(name, seconds = 2.5) {
        pendingMood = name;
        if (!amb) return;
        const m = MOODS[name] || MOODS.base;
        ramp(amb.lp.frequency, m.lp, seconds);
        ramp(amb.shimmer.gain, m.shimmer, seconds);
        ramp(amb.rumble.gain, m.rumble, seconds);
        ramp(amb.windGain.gain, m.wind, seconds);
        ramp(amb.out.gain, settings.sound === "on" ? m.level : 0, seconds + 1.5);
    }

    /* 創世ページ：色の無い闇 → 四つの流れ → 世界の誕生 と、響きが開いていく */
    function applyProgress(p, seconds = 1.2) {
        pendingProgress = p;
        if (!amb) return;
        ramp(amb.lp.frequency, 200 + 900 * p * p, seconds);
        ramp(amb.shimmer.gain, Math.max(0, (p - 0.55) / 0.45) * 0.6, seconds);
        ramp(amb.windGain.gain, 0.07 - p * 0.04, seconds);
    }

    /* ---------- 触れたときの音 ---------- */

    /* 鐘のような音（倍音を少しずらして重ねる） */
    function bell(freq, opts = {}) {

        if (!canPlay()) return;

        const t = now() + (opts.delay || 0);
        const level = opts.level ?? 0.12;
        const decay = opts.decay ?? 2.8;
        const partials = opts.partials || [[1, 1], [2.76, 0.42], [5.4, 0.18], [8.93, 0.07]];

        const out = ac.createGain();
        out.gain.value = 1;
        out.connect(dry);
        const send = ac.createGain();
        send.gain.value = opts.wet ?? 0.8;
        out.connect(send);
        send.connect(wet);

        partials.forEach(([ratio, g]) => {
            const o = ac.createOscillator();
            o.type = "sine";
            o.frequency.value = freq * ratio;
            const env = ac.createGain();
            env.gain.setValueAtTime(0, t);
            env.gain.linearRampToValueAtTime(level * g, t + 0.008);
            env.gain.exponentialRampToValueAtTime(0.0001, t + decay / Math.sqrt(ratio));
            o.connect(env);
            env.connect(out);
            o.start(t);
            o.stop(t + decay + 0.1);
        });

    }

    /* 息のような音（ノイズを帯域で絞り、音程を滑らせる） */
    function breath(from, to, seconds, level = 0.09, opts = {}) {

        if (!canPlay()) return;

        const t = now() + (opts.delay || 0);
        const src = ac.createBufferSource();
        src.buffer = noiseBuffer(seconds + 0.2);
        const f = ac.createBiquadFilter();
        f.type = opts.type || "bandpass";
        f.Q.value = opts.q ?? 1.2;
        f.frequency.setValueAtTime(from, t);
        f.frequency.exponentialRampToValueAtTime(to, t + seconds);
        const env = ac.createGain();
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(level, t + seconds * 0.35);
        env.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
        src.connect(f);
        f.connect(env);
        env.connect(dry);
        const send = ac.createGain();
        send.gain.value = 0.6;
        env.connect(send);
        send.connect(wet);
        src.start(t);
        src.stop(t + seconds + 0.2);

    }

    /* 低い響き（落ちていく正弦波） */
    function boom(from, to, seconds, level = 0.3, delay = 0) {

        if (!canPlay()) return;

        const t = now() + delay;
        const o = ac.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(from, t);
        o.frequency.exponentialRampToValueAtTime(to, t + seconds);
        const env = ac.createGain();
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(level, t + 0.03);
        env.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
        o.connect(env);
        env.connect(dry);
        const send = ac.createGain();
        send.gain.value = 0.4;
        env.connect(send);
        send.connect(wet);
        o.start(t);
        o.stop(t + seconds + 0.05);

    }

    // 最後に音を鳴らした時刻（触れた音が、ページ側の音と重ならないように）
    let lastCue = 0;

    function canPlay() {
        const ok = ac && ac.state === "running" && settings.sound === "on";
        if (ok) lastCue = performance.now();
        return ok;
    }

    // 世界ごとの響き（楽園が最も高く、奈落が最も低い）
    const WORLD_TONES = {
        eden: () => {
            bell(1046.5, { level: 0.1, decay: 4.2 });
            bell(1567.98, { level: 0.05, decay: 3.6, delay: 0.09 });
            bell(2093, { level: 0.03, decay: 3.2, delay: 0.18 });
        },
        fronz: () => {
            bell(659.25, { level: 0.11 });
            bell(987.77, { level: 0.05, delay: 0.12 });
        },
        misseo: () => {
            bell(587.33, { level: 0.11 });
            bell(880, { level: 0.05, delay: 0.12 });
        },
        other: () => {
            bell(783.99, { level: 0.08, decay: 2.2 });
            bell(1174.66, { level: 0.04, decay: 2, delay: 0.07 });
            bell(1318.5, { level: 0.03, decay: 1.8, delay: 0.16 });
        },
        soul: () => {
            bell(880, { level: 0.07, decay: 3.4, partials: [[1, 1], [2, 0.3], [3, 0.12]] });
            breath(900, 2400, 1.6, 0.03);
        },
        alias: () => {
            bell(196, { level: 0.16, decay: 4.5, partials: [[1, 1], [2.4, 0.5], [3.9, 0.3], [6.1, 0.12]] });
            bell(207.65, { level: 0.06, decay: 4, delay: 0.2 });
            breath(240, 120, 2.6, 0.05, { type: "lowpass", q: 0.7 });
        },
        abyss: () => {
            boom(110, 38, 3.2, 0.32);
            bell(98, { level: 0.1, decay: 4, partials: [[1, 1], [1.06, 0.6], [2.9, 0.2]] });
        }
    };

    const CUES = {
        // 創世ページ
        tremble: () => breath(160, 90, 1.2, 0.08, { type: "lowpass", q: 0.6 }),
        fought: () => {
            boom(90, 34, 2.8, 0.4);
            breath(300, 80, 2.4, 0.08, { type: "lowpass", q: 0.5 });
        },
        tear: () => {
            breath(1800, 6200, 0.7, 0.07, { q: 2 });
            breath(1400, 5200, 0.6, 0.05, { q: 2, delay: 0.18 });
            breath(2000, 7000, 0.5, 0.04, { q: 2, delay: 0.34 });
        },
        smolder: () => breath(220, 110, 2.2, 0.06, { type: "lowpass", q: 0.4 }),
        shatter: () => {
            boom(140, 30, 1.8, 0.35);
            breath(4000, 300, 1.2, 0.1, { q: 0.6 });
            [523.25, 554.37, 739.99, 783.99].forEach((f, i) =>
                bell(f, { level: 0.05, decay: 1.6, delay: 0.05 * i })
            );
        },
        flicker: () => [0, 1, 2, 3].forEach((i) =>
            bell([587.33, 440, 659.25, 739.99][i] * 2, { level: 0.025, decay: 0.8, delay: i * 0.13, wet: 1 })
        ),
        "river-life": () => bell(587.33, { level: 0.1, decay: 3.6 }),
        "river-knowledge": () => bell(440, { level: 0.1, decay: 3.6 }),
        "river-creation": () => bell(659.25, { level: 0.1, decay: 3.6 }),
        "river-soul": () => bell(739.99, { level: 0.1, decay: 3.6 }),
        birth: () => {
            [587.33, 739.99, 880, 1174.66, 1318.5, 1760, 2349.3].forEach((f, i) =>
                bell(f, { level: 0.045, decay: 3, delay: i * 0.16 + Math.random() * 0.05 })
            );
        },
        enter: () => {
            breath(200, 1600, 1.4, 0.08);
            bell(293.66, { level: 0.08, decay: 4 });
            bell(440, { level: 0.06, decay: 4, delay: 0.1 });
        },
        // 共通
        leave: () => {
            breath(300, 1900, 0.55, 0.12);
            bell(880, { level: 0.07, decay: 1.4, partials: [[1, 1], [2.76, 0.25]], wet: 0.7 });
        },
        // かすかに触れる音（なぞっただけの音なので、「鳴らした時刻」には数えない）
        tick: () => {
            const keep = lastCue;
            bell(2093, { level: 0.022, decay: 0.35, partials: [[1, 1]], wet: 0.3 });
            lastCue = keep;
        },
        // ボタンなどに触れたときの音（世界地図で世界を選んだ音と同じくらい聞こえるように）
        tap: () => {
            bell(1318.5, { level: 0.1, decay: 0.9, partials: [[1, 1], [2.76, 0.22]], wet: 0.45 });
            bell(659.25, { level: 0.045, decay: 1.1, partials: [[1, 1]], wet: 0.6, delay: 0.015 });
        },
        close: () => bell(392, { level: 0.05, decay: 1.6, partials: [[1, 1], [2.76, 0.2]] }),
        open: () => bell(1174.66, { level: 0.04, decay: 1.4 })
    };

    /* ---------- 鳴らし始め・止め ---------- */

    function soundOn() {
        if (!ac) return;
        if (ac.state === "suspended") ac.resume();
        ramp(master.gain, 1, 1.2);
        applyMood(pendingMood, 3);
    }

    function soundOff() {
        if (!ac) return;
        ramp(master.gain, 0, 0.8);
    }

    // 最初に触れたときに、音を目覚めさせる
    function unlock() {
        if (!AC || settings.sound !== "on") return;
        ensureAudio();
        if (ac.state === "suspended") ac.resume();
        soundOn();
    }

    ["pointerdown", "keydown", "touchend"].forEach((type) => {
        window.addEventListener(type, unlock, { capture: true, passive: true });
    });

    document.addEventListener("visibilitychange", () => {
        if (!ac) return;
        if (document.hidden) {
            ramp(master.gain, 0, 0.3);
        } else if (settings.sound === "on") {
            if (ac.state === "suspended") ac.resume();
            ramp(master.gain, 1, 1);
        }
    });


    /*
     * ======================================================
     * 設定の保存と通知
     * ======================================================
     */

    function set(key, value) {

        if (settings[key] === value) return;

        settings[key] = value;

        try {
            localStorage.setItem(KEY, JSON.stringify(settings));
        } catch (e) { /* 何もしない */ }

        if (key === "motion") applyMotion();

        if (key === "sound") {
            if (value === "on") {
                ensureAudio();
                soundOn();
                bell(1174.66, { level: 0.05, decay: 2 });
            } else {
                soundOff();
            }
        }

        updateUI();

        window.dispatchEvent(new CustomEvent("ryu-tuning", { detail: { key, value, settings: { ...settings } } }));

        // 景色の切り替えは、ページを組み立て直す
        if (key === "look" && OPT.look) {
            scrollTo(0, 0);
            setTimeout(() => location.reload(), 260);
        }

    }

    // 別のページ（楽園の枠など）で変えられたとき
    window.addEventListener("storage", (e) => {
        if (e.key !== KEY) return;
        try {
            const next = JSON.parse(e.newValue || "{}");
            Object.keys(next).forEach((k) => {
                if (settings[k] !== next[k]) {
                    settings[k] = next[k];
                    if (k === "motion") applyMotion();
                    if (k === "sound") (next[k] === "on" ? soundOn : soundOff)();
                    window.dispatchEvent(new CustomEvent("ryu-tuning", { detail: { key: k, value: next[k], settings: { ...settings } } }));
                }
            });
            updateUI();
        } catch (err) { /* 何もしない */ }
    });


    /*
     * ======================================================
     * 調律の印と、開く小さな板
     * ======================================================
     */

    let wrap = null;

    const ROWS = [
        { key: "sound", name: "響き", en: "RESONANCE", opts: [["on", "鳴らす"], ["off", "静める"]] },
        { key: "motion", name: "揺らぎ", en: "MOTION", opts: [["on", "動かす"], ["off", "止める"]] },
        { key: "view", name: "眺め", en: "VIEW", opts: [["3d", "立体"], ["flat", "平面"]], only: "view" },
        { key: "look", name: "景色", en: "SCENERY", opts: [["scene", "見せる"], ["plain", "前の形"]], only: "look" },
        { key: "flow", name: "歩み", en: "PACE", opts: [["on", "進む"], ["off", "待つ"]], only: "flow" },
        { key: "walk", name: "歩み", en: "PACE", opts: [["on", "進む"], ["off", "待つ"]], only: "walk" }
    ];

    function buildUI() {

        if (!OPT.ui || !document.body) return;

        wrap = document.createElement("div");
        wrap.className = "ryu-tuning";
        if (OPT.pos) wrap.dataset.pos = OPT.pos;

        const rows = ROWS.filter((r) => !r.only || OPT[r.only]).map((r) =>
            `<div class="rt-row" role="group" aria-label="${r.name}">` +
            `<span class="rt-name">${r.name}<small>${r.en}</small></span>` +
            `<span class="rt-opts">` +
            r.opts.map(([v, label], i) =>
                (i ? '<span class="rt-sep" aria-hidden="true">／</span>' : "") +
                `<button type="button" data-key="${r.key}" data-val="${v}">${label}</button>`
            ).join("") +
            `</span></div>`
        ).join("");

        wrap.innerHTML =
            '<button type="button" class="ryu-tuning-toggle" aria-expanded="false" aria-controls="ryu-tuning-panel">' +
            '<svg class="ryu-tuning-star" viewBox="-10 -10 20 20" aria-hidden="true">' +
            '<path d="M0,-9 L1.6,-1.6 L9,0 L1.6,1.6 L0,9 L-1.6,1.6 L-9,0 L-1.6,-1.6 Z" fill="currentColor"/></svg>' +
            "<span>調律</span></button>" +
            '<div class="ryu-tuning-panel" id="ryu-tuning-panel" role="group" aria-label="調律">' +
            '<p class="rt-eyebrow">TUNING</p>' + rows +
            '<button type="button" class="rt-credits" aria-haspopup="dialog">クレジット</button>' +
            '<p class="rt-note">選んだ調律は、龍の世界のどこへ行っても続く。</p>' +
            "</div>";

        document.body.appendChild(wrap);

        const toggle = wrap.querySelector(".ryu-tuning-toggle");

        const setOpen = (open) => {
            wrap.classList.toggle("is-open", open);
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
        };

        toggle.addEventListener("click", (e) => {
            e.stopPropagation();
            const open = !wrap.classList.contains("is-open");
            setOpen(open);
            if (open) CUES.open();
        });

        wrap.querySelectorAll(".rt-opts button").forEach((b) => {
            b.addEventListener("click", (e) => {
                e.stopPropagation();
                set(b.dataset.key, b.dataset.val);
                if (b.dataset.key !== "sound") CUES.tap();
            });
        });

        wrap.querySelector(".rt-credits").addEventListener("click", (e) => {
            e.stopPropagation();
            setOpen(false);
            openCredits(toggle);
        });

        // 板の中の操作が、後ろの地図などに伝わらないように
        ["pointerdown", "pointerup", "wheel"].forEach((type) => {
            wrap.addEventListener(type, (e) => e.stopPropagation());
        });

        document.addEventListener("click", (e) => {
            if (!wrap.contains(e.target)) setOpen(false);
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && wrap.classList.contains("is-open")) {
                setOpen(false);
                toggle.focus();
            }
        });

        updateUI();

    }

    /* ---------- クレジット一覧 ---------- */

    const CREDITS_SRC = script ? new URL("credits.js", script.src).href : "";
    let creditsBox = null;

    function openCredits(back) {

        if (!window.RYU_CREDITS) {
            const s = document.createElement("script");
            s.src = CREDITS_SRC;
            s.onload = () => window.RYU_CREDITS && openCredits(back);
            document.head.appendChild(s);
            return;
        }

        if (!creditsBox) {

            const el = (tag, cls, text) => {
                const n = document.createElement(tag);
                if (cls) n.className = cls;
                if (text) n.textContent = text;
                return n;
            };

            creditsBox = el("dialog", "ryu-credits");
            creditsBox.setAttribute("aria-label", "クレジット");

            const inner = el("div", "rc-inner");
            inner.append(el("p", "rt-eyebrow", "CREDITS"), el("h2", "rc-title", "クレジット"));

            window.RYU_CREDITS.forEach((group) => {
                const sec = el("section", "rc-group");
                const list = el("dl");
                sec.append(el("h3", "", group.title), list);
                group.items.forEach((it) => {
                    const row = el("div", "rc-row");
                    const dd = el("dd");
                    if (it.url) {
                        const a = el("a", "", it.who);
                        a.href = it.url;
                        a.target = "_blank";
                        a.rel = "noopener";
                        dd.append(a);
                    } else {
                        dd.append(el("span", "", it.who));
                    }
                    if (it.note) dd.append(el("small", "", it.note));
                    row.append(el("dt", "", it.what), dd);
                    list.append(row);
                });
                inner.append(sec);
            });

            const close = el("button", "rc-close", "閉じる");
            close.type = "button";
            close.addEventListener("click", () => creditsBox.close());
            creditsBox.append(inner, close);

            // 一覧の中の操作が、後ろのページに伝わらないように
            ["click", "pointerdown", "pointerup", "wheel", "keydown"].forEach((type) => {
                creditsBox.addEventListener(type, (e) => {
                    if (type === "click" && e.target === creditsBox) creditsBox.close();
                    e.stopPropagation();
                });
            });

            creditsBox.addEventListener("close", () => { CUES.close(); creditsBox.back?.focus(); });

            document.body.appendChild(creditsBox);

        }

        creditsBox.back = back;
        creditsBox.showModal();
        creditsBox.scrollTop = 0;
        CUES.open();

    }

    function updateUI() {
        if (!wrap) return;
        wrap.dataset.sound = settings.sound;
        wrap.querySelectorAll(".rt-opts button").forEach((b) => {
            b.setAttribute("aria-pressed", settings[b.dataset.key] === b.dataset.val ? "true" : "false");
        });
    }


    /*
     * ======================================================
     * どのページでも：リンクで旅立つ音、触れたときのかすかな音
     * ======================================================
     */

    /*
     * ======================================================
     * ページの移り変わり
     * ------------------------------------------------------
     * ぱっと切り替わらないように、去るときは短く闇へ沈み、
     * 次のページは闇から現れる（各ページにもともとある
     * 浮かび上がりの演出とつながる）。派手にしないよう短く。
     * ======================================================
     */

    const LEAVE_MS = 420;
    const ARRIVE_KEY = "ryu-arrive";

    function leaveTo(href, soundWait, win) {

        const quick = settings.motion === "off";

        let veil = document.getElementById("ryu-veil");
        if (!veil) {
            veil = document.createElement("div");
            veil.id = "ryu-veil";
            document.body.appendChild(veil);
        }

        // 次のページに「闇から来た」ことを伝える
        try { sessionStorage.setItem(ARRIVE_KEY, String(Date.now())); } catch (err) { /* 何もしない */ }

        requestAnimationFrame(() => veil.classList.add("is-on"));

        setTimeout(() => {
            try { win.location.href = href; } catch (err) { location.href = href; }
        }, Math.max(quick ? 60 : LEAVE_MS, soundWait));

    }

    // 「戻る」で戻ってきたとき、闇のままにしない
    window.addEventListener("pageshow", () => {
        document.getElementById("ryu-veil")?.classList.remove("is-on");
    });

    // 指やカーソルが乗った時点で、次のページを先に読みはじめる（待ち時間を短く）
    const prefetched = new Set();

    function prefetch(a) {
        let url;
        try { url = new URL(a.href, location.href); } catch (e) { return; }
        if (url.origin !== location.origin || url.pathname === location.pathname) return;
        const key = url.href.split("#")[0];
        if (prefetched.has(key)) return;
        prefetched.add(key);
        const l = document.createElement("link");
        l.rel = "prefetch";
        l.href = key;
        document.head.appendChild(l);
    }

    function hookLinks() {

        ["pointerenter", "touchstart", "focusin"].forEach((type) => {
            document.addEventListener(type, (e) => {
                const a = e.target.closest?.("a[href]");
                if (a && !a.target?.startsWith("_blank")) prefetch(a);
            }, { passive: true, capture: true });
        });

        // window で受ける：ページ側がリンクを自分で扱うとき（楽園の枠など）を先に通すため
        window.addEventListener("click", (e) => {

            const a = e.target.closest?.("a[href]");

            if (!a || e.defaultPrevented || e.button !== 0) return;
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            if (a.hasAttribute("download")) return;

            // _parent（楽園の枠の中から世界地図へ戻るとき）だけは扱う
            const toParent = a.target === "_parent" && window.parent !== window;
            if (a.target && a.target !== "_self" && !toParent) return;

            const href = a.getAttribute("href");
            if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return;

            let url;
            try { url = new URL(a.href, location.href); } catch (err) { return; }
            if (url.origin !== location.origin) return;

            // 同じページの中の移動（# だけ違う）はそのまま
            if (url.pathname === location.pathname && url.search === location.search && url.hash) return;

            e.preventDefault();

            // 旅立ちの音を、少しだけ聞かせてから移る
            let soundWait = 0;
            if (canPlay()) {
                tapHandled = true;
                const special = a.dataset.tuningCue;
                (CUES[special] || CUES.leave)();
                soundWait = special ? 650 : 260;
            }

            leaveTo(url.href, soundWait, toParent ? window.parent : window);

        });

        /*
         * ボタン・開閉・ページ内リンクなどに触れたときの音。
         * ページ側がすでに自分の音を鳴らしていれば（世界地図の選択など）重ねない。
         */
        let tapHandled = false;

        window.addEventListener("click", (e) => {

            if (tapHandled) { tapHandled = false; return; }

            const el = e.target.closest?.('button, summary, [role="button"], a[href], label, input[type="checkbox"], input[type="radio"], select');
            if (!el || el.closest(".ryu-tuning") || el.disabled) return;
            if (el.dataset.tuningSilent !== undefined) return;
            if (settings.sound !== "on" || !ac) return;

            if (performance.now() - lastCue < 120) return;

            if (ac.state === "running") {
                CUES.tap();
            } else {
                ac.resume().then(() => CUES.tap()).catch(() => {});
            }

        });

        let lastTick = 0;

        document.addEventListener("pointerover", (e) => {
            if (e.pointerType !== "mouse") return;
            const el = e.target.closest?.("a[href], button");
            if (!el || el.closest(".ryu-tuning") || el.contains(e.relatedTarget)) return;
            const t = performance.now();
            if (t - lastTick < 90) return;
            lastTick = t;
            CUES.tick();
        });

    }


    /*
     * ======================================================
     * 創世ページ：スクロールの進み具合で、響きが開いていく
     * ======================================================
     */

    function hookGenesis() {
        if (OPT.ambient !== "genesis") return;
        let raf = 0;
        const update = () => {
            raf = 0;
            const max = document.documentElement.scrollHeight - innerHeight;
            applyProgress(max > 0 ? Math.min(1, scrollY / max) : 0);
        };
        window.addEventListener("scroll", () => {
            if (!raf) raf = requestAnimationFrame(update);
        }, { passive: true });
        update();
    }


    /*
     * ======================================================
     * 公開する窓口
     * ======================================================
     */

    /*
     * ======================================================
     * 旅の記録（どの世界を訪れたか）
     * ------------------------------------------------------
     * 世界地図で「訪れた世界が灯る」ために使う。
     * /world/<世界>/ のページを開いたら、その世界を記録する。
     * 楽園の小部屋は楽園に、破壊之王の間・コンセントズは
     * その他の世界に含める。
     * ======================================================
     */

    const VISIT_KEY = "ryu-visits";
    const VISIT_ALIAS = { hakai: "other", consents: "other" };

    function readVisits() {
        try {
            return JSON.parse(localStorage.getItem(VISIT_KEY) || "{}") || {};
        } catch (e) {
            return {};
        }
    }

    function markVisit(key) {
        if (!key) return;
        const v = readVisits();
        if (v[key]) return;
        v[key] = Date.now();
        try {
            localStorage.setItem(VISIT_KEY, JSON.stringify(v));
        } catch (e) { /* 保存できない環境では記録しない */ }
    }

    (function recordThisPage() {
        const m = location.pathname.match(/\/world\/([^/]+)\//);
        if (m) {
            markVisit(VISIT_ALIAS[m[1]] || m[1]);
        }
        // 世界地図か各世界まで来た人は「創世を一度通った人」
        if (/\/world\//.test(location.pathname)) markVisit("genesis");
    })();


    window.RyuTuning = {
        visits: readVisits,
        markVisit,
        get: (key) => settings[key],
        set,
        select: (world) => WORLD_TONES[world]?.(),
        cue: (name) => CUES[name]?.(),
        mood: (name) => applyMood(name),
        progress: (p) => applyProgress(p)
    };

    const start = () => {
        buildUI();
        hookLinks();
        hookGenesis();
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }

})();
