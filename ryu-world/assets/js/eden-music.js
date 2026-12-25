/* =========================================================
   龍の世界 / 悠久の楽園 ― 楽園の音楽（全ページ共通）
   =========================================================
   楽園の中の場所（門・龍の間・天使たち・生命の木・知恵の木・龍の書）を
   行き来しても、曲が途切れずに続いて聞こえるようにする。

   曲は三つ。龍に近づくにつれて、二つ目を通って三つ目へ移る（music.mood("...")）。
     jesu  … 主よ、人の望みの喜びよ（jesu.mp3）
     blend … その三連符の流れに、歓喜の歌の旋律が乗る（jesu-joy.mp3）
     joy   … 歓喜の歌（joy.mp3）
   三つとも調（ニ長調）と速さがそろっていて、小節の頭で入れ替わる。
   jesu と blend を作り直す道具は tools/eden-render/score.py

   ふだんは楽園の枠（world/eden/index.html）が曲を持ち続け、
   中の場所は枠に「流して」と頼むだけ（eden-frame.js / eden-shell.js）。
   枠の外で開かれたときのために、ページ単体でも流せるようにしてある。

   ・オン／オフの好みを覚えておく（localStorage）
   ・ブラウザに自動再生を止められたら、ボタンで誘う

   使い方：
     const music = EdenMusic.init(audioEl, buttonEl);
     music.start();          // 好みが「オン」なら流し始める
   ========================================================= */

(function () {

    "use strict";

    const PREF_KEY = "ryu-eden-music";

    // 調律の「響き」を静めているときは、自分からは流さない（ryu-tuning.js）
    function tuningSilenced() {
        try {
            return JSON.parse(localStorage.getItem("ryu-tuning") || "{}").sound === "off";
        } catch (e) {
            return false;
        }
    }

    const BEAT = 60 / 64.6;                    // 三つの曲に共通の一拍（秒）
    // src 曲、at 鳴り始める位置、loop くり返す長さ、bar 一小節の拍数、gain 音量、name ボタンに出す名
    const SONGS = {
        jesu: { file: "jesu.mp3", at: 0.25, loop: 96 * BEAT, bar: 3, gain: 0.95, name: "主よ、人の望みの喜びよ" },
        blend: { file: "jesu-joy.mp3", at: 0.25, loop: 64 * BEAT, bar: 4, gain: 0.95, name: "歓喜へ" },
        joy: { file: "joy.mp3", at: 0, loop: 0, bar: 1, gain: 0.72, name: "歓喜の歌" }
    };

    function init(audio, button) {

        /*
         * 楽園の枠の中にいるときは、自分では曲を持たない。
         * ボタンも隠し（枠のボタンが同じ場所に出ている）、
         * 「流して」という合図だけを枠へ渡す。
         */
        const shell = window.EdenFrame && window.EdenFrame.shell;

        if (shell) {
            if (button) button.hidden = true;
            if (audio) audio.removeAttribute("src");
            return {
                play: () => shell.music.play(),
                start: () => shell.start(),
                mood: (m) => shell.music.mood(m),
                ready: (m) => shell.music.ready(m),
                get wanted() {
                    return shell.music.wanted;
                }
            };
        }

        let wanted = true;

        try {
            wanted = localStorage.getItem(PREF_KEY) !== "off";
        } catch (e) { /* 保存できない環境でも動かす */ }

        const label = button.querySelector(".music-label");
        const base = (audio.getAttribute("src") || "joy.mp3").replace(/[^/]*$/, "");
        const AC = window.AudioContext || window.webkitAudioContext;

        // ファイルを直接開いたとき（file://）は曲を読み込めないので、<audio> だけで鳴らす
        let simple = !AC || location.protocol === "file:";

        let ctx = null, master = null;
        let mood = "joy";          // いまの場所に合う曲
        let cur = null;            // 鳴っている曲 { key, node, gain, t0 }
        let on = false;            // 鳴らしているか
        const buffers = {};

        const setPressed = (v) => button.setAttribute("aria-pressed", v ? "true" : "false");
        const setLabel = () => { if (label) label.textContent = SONGS[mood].name; };

        function load(key) {
            if (!buffers[key]) {
                buffers[key] = fetch(base + SONGS[key].file)
                    .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
                    .then((b) => new Promise((ok, ng) => ctx.decodeAudioData(b, ok, ng)))
                    .catch((e) => { delete buffers[key]; throw e; });
            }
            return buffers[key];
        }

        /* 曲を入れ替える。鳴っている曲の、次の小節の頭で */
        let turning = false;

        async function turn() {

            if (turning || !on || simple) return;
            turning = true;

            try {
                while (on && (!cur || cur.key !== mood)) {

                    const key = mood, s = SONGS[key];
                    const buf = await load(key);
                    if (!on) break;
                    if (key !== mood) continue;

                    const now = ctx.currentTime;
                    let t = now + 0.06;

                    if (cur) {
                        const bar = SONGS[cur.key].bar * BEAT;
                        t = cur.t0 + Math.ceil((now + 0.12 - cur.t0) / bar) * bar;
                        const g = cur.gain.gain;
                        g.setValueAtTime(SONGS[cur.key].gain, t - 0.05);
                        g.linearRampToValueAtTime(0.0001, t + (key === "joy" ? 2.8 : 1.8));
                        cur.node.stop(t + 3.2);
                    }

                    const node = ctx.createBufferSource(), gain = ctx.createGain();
                    node.buffer = buf;
                    node.loop = true;
                    if (s.loop) { node.loopStart = 0.2; node.loopEnd = 0.2 + s.loop; }
                    gain.gain.setValueAtTime(cur ? s.gain * 0.55 : 0.0001, t);
                    gain.gain.linearRampToValueAtTime(s.gain, t + (cur ? 1.2 : 2.5));
                    node.connect(gain); gain.connect(master);
                    node.start(t, s.at);
                    cur = { key, node, gain, t0: t };

                    // 入れ替わりの途中で、また移らないように
                    await new Promise((r) => setTimeout(r, (t - now) * 1000 + 1900));

                }
            } catch (e) {
                // 曲を読み込めなかった：いまの曲のまま。何も鳴っていなければ <audio> で
                if (!cur) { simple = true; turning = false; playSimple(); return; }
            }

            turning = false;

        }

        /* <audio> だけで鳴らす（音の細かな入れ替えはしない） */
        let fadeTimer = null;

        function fadeTo(target, ms) {
            clearInterval(fadeTimer);
            const start = audio.volume, t0 = performance.now();
            fadeTimer = setInterval(() => {
                const k = Math.min(1, (performance.now() - t0) / ms);
                audio.volume = start + (target - start) * k;
                if (k >= 1) {
                    clearInterval(fadeTimer);
                    if (target === 0) audio.pause();
                }
            }, 50);
        }

        async function playSimple() {
            const src = base + SONGS[mood].file;
            if (audio.getAttribute("src") !== src) audio.setAttribute("src", src);
            audio.volume = 0;
            try {
                await audio.play();
                fadeTo(0.75, 2500);
                return true;
            } catch (e) {
                return false;
            }
        }

        async function play() {

            let ok;

            if (simple) {
                ok = await playSimple();
            } else {
                if (!ctx) {
                    ctx = new AC();
                    master = ctx.createGain();
                    master.gain.value = 0.85;
                    master.connect(ctx.destination);
                }
                // 自動再生を止められると、resume は終わらないまま待たされる
                ctx.resume().catch(() => {});
                await new Promise((r) => setTimeout(r, 220));
                ok = ctx.state === "running";
            }

            on = ok;
            setPressed(ok);
            button.classList.toggle("is-inviting", !ok);

            if (ok && !simple) {
                const g = master.gain, t = ctx.currentTime;
                g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.linearRampToValueAtTime(0.85, t + 1);
                turn();
            }

            return ok;

        }

        function pause() {
            on = false;
            setPressed(false);
            if (simple) { fadeTo(0, 800); return; }
            if (!ctx) return;
            const g = master.gain, t = ctx.currentTime;
            g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + 0.8);
            setTimeout(() => { if (!on) ctx.suspend(); }, 900);
        }

        button.addEventListener("click", () => {

            wanted = button.getAttribute("aria-pressed") !== "true";

            try {
                localStorage.setItem(PREF_KEY, wanted ? "on" : "off");
            } catch (e) { /* 何もしない */ }

            if (wanted) play();
            else pause();

        });

        // 自動再生を止められていたら、次に画面へ触れたときに流す
        const touched = (e) => {
            if (button.contains(e.target)) return;
            if (!on && button.classList.contains("is-inviting") && wanted && !tuningSilenced()) play();
        };
        ["pointerdown", "keydown"].forEach((n) => window.addEventListener(n, touched));

        setPressed(false);
        setLabel();

        // 調律が変わったら（中の場所で変えられても）、曲もそれに従う
        const followTuning = () => {
            if (tuningSilenced()) pause();
            else if (wanted && !on) play();
        };

        window.addEventListener("storage", (e) => {
            if (e.key === "ryu-tuning") followTuning();
        });

        window.addEventListener("ryu-tuning", (e) => {
            if (e.detail.key === "sound") followTuning();
        });

        return {
            play,
            start() {
                if (wanted && !on && !tuningSilenced()) play();
            },
            /* 場所に合う曲へ（次の小節の頭で移る） */
            mood(m) {
                if (!SONGS[m] || m === mood) return;
                mood = m;
                setLabel();
                if (simple) { if (on) playSimple(); } else turn();
            },
            /* 次の曲を、先に読み込んでおく */
            ready(m) {
                if (ctx && !simple && SONGS[m]) load(m).catch(() => {});
            },
            touched,
            get now() {
                return cur && cur.key;
            },
            get wanted() {
                return wanted;
            }
        };

    }

    window.EdenMusic = { init };

})();
