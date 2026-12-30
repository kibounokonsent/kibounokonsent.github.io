/* =========================================================
   龍の世界 / 悠久の楽園 ― 一本の大樹を登る
   =========================================================
   ・入口、第二層：同じ景色を闇と光の二枚で描いておき（assets/images/eden/）、
     境をゆっくり巡らせて入れ替える。水面には、いつも逆の姿が映る
   ・第四層、七つの天界、大樹の扉：絵を寄せたり流したりするだけ
   ・第二層の樹は、作者の知恵の樹と生命の樹の絵
   ・龍の間は、世界の並ぶところから引いていくと、それが龍の胸の内だとわかる。
     龍は作者の Scratch 作品をそのまま再生する（eden-player.js）
   ・文章は枠に入れず、うしろの景色のほうを沈めて読ませる（#veil）
   ・曲は登るにつれて移る（eden-music.js の mood）
   絵を作り直す道具は tools/eden-render/
   ========================================================= */

(function () {

    "use strict";

    const $ = (s, r) => (r || document).querySelector(s);
    const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const ease = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
    const root = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => root.dataset.motion === "off" || (!root.dataset.motion && reduce.matches);
    const DIR = document.body.dataset.assets;
    const DRAGON_DIR = document.body.dataset.dragon;

    const music = window.EdenMusic ? EdenMusic.init($("#music"), $("#music-toggle")) : { start() {}, mood() {}, ready() {} };

    let VW = innerWidth, VH = innerHeight, shape = "";
    const wantShape = () => (VW / VH <= 0.9 ? "tall" : "wide");


    /* ---------- 文章を、画面にひとつずつ現れる板に包む ---------- */

    $$(".beat:not(.is-empty)").forEach((b) => {
        const p = document.createElement("div");
        p.className = "pane";
        while (b.firstChild) p.appendChild(b.firstChild);
        b.appendChild(p);
    });


    /* ---------- 天界の名・セフィロト ---------- */

    // 絵の中の島の位置（左からの割合, 上からの割合）。色と天界の組み合わせは仮
    const HEAVENS = [["第一天", "ヴィロン"], ["第二天", "ラキア"], ["第三天", "シェハキム"], ["第四天", "ゼブル"], ["第五天", "マオン"], ["第六天", "マコン"], ["第七天", "アラボト"]];
    $("#heaven-names").innerHTML = HEAVENS.map(([n, name], i) => {
        const y = 0.5 - (20 + i * 27 + (i === 6 ? 25.5 : 20) - 103) * 17.52 / 4700;
        return `<li class="${i & 1 ? "r" : "l"}" style="top:${(y * 100).toFixed(2)}%"><small>${n}</small>${name}</li>`;
    }).join("");

    const names = $$("#heaven-names li").map((el) => ({ el, side: el.className, k: parseFloat(el.style.top) / 100 }));

    // [名, 横, 高さ]。生命の樹の並び。隣り合う球が正三角形になる比（横は、球の間隔の √3/2）
    const R = 11.4, SX = R * 0.866;
    const SEPH = [["ケテル", 0, 4], ["コクマー", 1, 3.5], ["ビナー", -1, 3.5], ["ケセド", 1, 2.5], ["ゲブラー", -1, 2.5], ["ティファレト", 0, 2], ["ネツァク", 1, 1.5], ["ホド", -1, 1.5], ["イェソド", 0, 1], ["マルクト", 0, 0]].map(([n, x, k]) => [n, x, 1.2 + k * R]);
    const PATHS = [[0, 1], [0, 2], [1, 2], [0, 5], [1, 5], [2, 5], [1, 3], [2, 4], [3, 4], [3, 5], [4, 5], [3, 6], [4, 7], [5, 6], [5, 7], [6, 7], [5, 8], [6, 8], [7, 8], [8, 9], [6, 9], [7, 9]];
    const DOOR = { wide: { w: 2000, h: 1250, s: 0.01025, cy: 0.52, z: 24 }, tall: { w: 1000, h: 2000, s: 0.019815, cy: 0.55, z: 25 } };
    function buildSephirot() {
        const d = DOOR[shape], at = ([, x, z]) => [50 + x * SX * d.s * 100, (d.cy + (d.z - z) * d.s * d.w / d.h) * 100];
        $("#sephirot").innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' +
            PATHS.map(([a, b]) => { const p = at(SEPH[a]), q = at(SEPH[b]); return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }).join("") + "</svg>" +
            SEPH.map((s) => { const p = at(s); return `<span class="${s[1] < 0 ? "left" : s[1] > 0 ? "right" : "mid"}" style="left:${p[0]}%;top:${p[1]}%"><b>${s[0]}</b></span>`; }).join("");
    }


    /* ---------- 絵の読み込み（近づいてから） ---------- */

    const core = $("#sc-dragon"), four = $("#sc-four"), heav = $("#sc-heavens"), door = $("#sc-door");
    const strip = $(".strip", heav), cover = $(".cover", door), flash = $("#flash");
    const setSrc = (im, f) => { if (im.dataset.f !== f) { im.dataset.f = f; im.src = DIR + f + ".webp"; } };
    const LOAD = {
        four: () => setSrc($("img", four), "four-" + shape),
        heavens: () => setSrc($("img", strip), "heavens"),
        door: () => { setSrc($(".shut", door), "door-" + shape + "-shut"); setSrc($(".open", door), "door-" + shape + "-open"); }
    };


    /* =========================================================
       光と闇の入れ替わる景色（WebGL）
       ========================================================= */

    // hz 水平線、cy 境のめぐる中心、u ものさし、k うずの強さ
    const DUO = {
        entry: { wide: { w: 2240, h: 1400, hz: 0.745, cy: 0.42, u: 1400 }, tall: { w: 1080, h: 2160, hz: 0.70, cy: 0.5356, u: 1073 }, k: 1.3 },
        two: { wide: { w: 2000, h: 1250, hz: 0.735, cy: 0.42, u: 1250 }, tall: { w: 1080, h: 2160, hz: 0.57, cy: 0.40, u: 1000 }, k: 0.9 }
    };

    const duo = $("#duo");
    const gl = duo.getContext("webgl", { antialias: false, alpha: false });
    // ファイルを直接開いたとき（file://）は、絵を WebGL に渡せない。止まった絵で見せる
    let glOK = !!gl && location.protocol !== "file:";
    const tex = {};
    let U = null;

    const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D D,L;uniform vec2 R,S;uniform float hz,cy,u,t,a,k,al,zoom;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 vec2 c=vec2(.5*S.x,min(hz,cy)*S.y);
 vec2 px=(q-.5*R)/max(R.x/S.x,R.y/S.y)+.5*S;px=(px-c)/zoom+c;
 float H=hz*S.y,w=step(H,px.y);vec2 s=px;
 if(w>.5){float d=(px.y-H)/u,am=min(1.,d*14.);
  s.x+=u*.0030*am*sin(d*150./(1.+d*3.)-t*1.1+4.*n(vec2(px.x/u*5.,t*.25)));
  s.y=max(s.y+u*.0022*am*sin(d*95.-t*.8+px.x/u*7.),H+1.);}
 vec2 m=vec2(px.x-.5*S.x,mix(px.y,H-(px.y-H)*2.3,w)-cy*S.y)/u;
 float r=length(m),an=atan(m.y,m.x+1e-5);
 float f=n(m*2.6+vec2(t*.030,-t*.022))*.62+n(m*6.+vec2(-t*.04,t*.03))*.27+n(m*15.+t*.05)*.11-.5;
 float e=sin(an-a-k*log(r+.12))*min(1.,r/.10)+.85*f*min(1.,r/.3);
 float M=1./(1.+exp(-clamp(e*max(r,.06)*46.,-20.,20.)));M=mix(M,1.-M,w);
 vec2 z=s/S;float v=mix(texture2D(D,z).r,texture2D(L,z).r,M);
 v+=(h(q+fract(t)*61.)-.5)*.012;gl_FragColor=vec4(vec3(v),al);}`;

    function initGL() {
        const sh = (T, s) => { const o = gl.createShader(T); gl.shaderSource(o, s); gl.compileShader(o); return o; };
        const P = gl.createProgram();
        gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
        if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { glOK = false; return; }
        gl.useProgram(P);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const l = gl.getAttribLocation(P, "p");
        gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
        U = {};
        ["D", "L", "R", "S", "hz", "cy", "u", "t", "a", "k", "al", "zoom"].forEach((x) => { U[x] = gl.getUniformLocation(P, x); });
        gl.uniform1i(U.D, 0); gl.uniform1i(U.L, 1);
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }
    if (glOK) initGL();
    if (!glOK) duo.hidden = true;
    duo.addEventListener("webglcontextlost", (e) => { e.preventDefault(); glOK = false; duo.hidden = true; });

    function loadDuo(name) {
        if (!glOK) return;
        const key = name + shape;
        if (tex[key]) return;
        const T = tex[key] = { n: 0, t: [] };
        ["dark", "light"].forEach((side, i) => {
            const im = new Image();
            im.onload = () => {
                if (!glOK) return;
                const o = gl.createTexture();
                gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, im);
                [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
                    .forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]));
                T.t[i] = o; T.n++; dirty = true;
            };
            im.src = `${DIR}${name}-${shape}-${side}.webp`;
        });
    }

    function drawDuo(name, alpha, angle, T, zoom) {
        const x = tex[name + shape], s = DUO[name][shape];
        if (!x || x.n < 2 || alpha < 0.004) return false;
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x.t[0]);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, x.t[1]);
        gl.uniform2f(U.R, duo.width, duo.height); gl.uniform2f(U.S, s.w, s.h);
        gl.uniform1f(U.hz, s.hz); gl.uniform1f(U.cy, s.cy); gl.uniform1f(U.u, s.u);
        gl.uniform1f(U.t, T % 3600); gl.uniform1f(U.a, angle % 6.2831853); gl.uniform1f(U.k, DUO[name].k);
        gl.uniform1f(U.al, alpha); gl.uniform1f(U.zoom, zoom);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return true;
    }


    /* =========================================================
       龍の間（作者の Scratch 作品）
       ========================================================= */

    const stage = $("#stage"), SCRIPTS = document.body.dataset.scripts;
    let player = null, dragonState = "";        // "" → loading → ready → playing

    // 作品のステージを置く。龍の胸の白く丸いところ（CHEST）が、引いていく中心になる
    const CHEST = { x: 0.508, y: 0.51, r: 0.066 };          // ステージの幅・高さに対する位置と、幅に対する半径
    let hub = { x: 0, y: 0, r: 1 };                          // 画面の中での、等倍のときの胸の位置と半径

    function fitDragon() {
        const w = shape === "tall" ? VW * 1.75 : Math.min(VH * 1.38, VW * 1.05), h = w * 0.75;
        const x = VW / 2 - w * CHEST.x, y = VH * (shape === "tall" ? 0.44 : 0.50) - h * CHEST.y;
        stage.style.width = w + "px"; stage.style.height = h + "px";
        stage.style.left = x + "px"; stage.style.top = y + "px";
        stage.style.transformOrigin = `${CHEST.x * 100}% ${CHEST.y * 100}%`;
        hub = { x: VW / 2, y: y + h * CHEST.y, r: w * CHEST.r };
        const d = RyuPace.fit(1.5);
        wcv.width = Math.round(VW * d); wcv.height = Math.round(VH * d);
        if (player) player.resize(w, h, RyuPace.fit(2));
    }


    /* ---------- 龍の内にある、たくさんの世界 ---------- */

    // 大きさは胸の半径を 1 とする。[名, 横, 縦, 大きさ, 形]
    const wcv = $("#worlds"), wcx = wcv.getContext("2d");
    const WORLDS = [
        ["フロンズワールド", 0, -0.27, 0.155, "gem"], ["ミスセオワールド", 0, 0.10, 0.115, "gem"],
        ["魂界", -0.36, -0.40, 0.055, "mist"], ["刹那の奈落", 0, 0.80, 0.10, "hole"], ["エイリアスワールド", 0, 0.52, 0.52, "disc"],
        ["", 0.40, -0.12, 0.060, "gem"], ["", -0.45, 0.06, 0.052, "gem"], ["", 0.55, 0.20, 0.044, "gem"], ["", -0.30, 0.27, 0.040, "gem"], ["", 0.30, -0.50, 0.046, "gem"], ["", -0.62, -0.18, 0.036, "gem"], ["", 0.68, -0.32, 0.034, "gem"]
    ];
    // 名も無い無数の世界。渦を巻いて、ゆっくり巡る
    const MOTES = Array.from({ length: 460 }, (_, i) => {
        const h = (n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
        const r = 0.16 + 1.25 * Math.pow(h(1), 0.72), arm = i % 3 * 2.0944;
        return { r, a: arm + 2.3 * Math.log(r + 0.2) + (h(2) - 0.5) * 1.1, z: (h(3) - 0.5) * 0.34 * (1.3 - r * 0.6), s: 0.0035 + 0.012 * Math.pow(h(4), 4), o: 0.25 + 0.6 * h(5), g: h(6) < 0.35 };
    });

    function gem(x, y, s, a) {
        const w = s * 0.56, m = y - s * 0.12;
        [[-w, 0, 0.20], [0, w * 0.36, 0.06], [w * 0.36, w, 0.34]].forEach(([l, r, t]) => {
            wcx.fillStyle = `rgba(235,235,231,${t * a})`;
            wcx.beginPath(); wcx.moveTo(x, y - s); wcx.lineTo(x + l, m); wcx.lineTo(x + r, m); wcx.fill();
            wcx.fillStyle = `rgba(235,235,231,${(t + 0.12) * a})`;
            wcx.beginPath(); wcx.moveTo(x, y + s); wcx.lineTo(x + l, m); wcx.lineTo(x + r, m); wcx.fill();
        });
        wcx.strokeStyle = `rgba(235,235,231,${0.62 * a})`; wcx.lineWidth = Math.max(0.5, s * 0.018);
        wcx.beginPath(); wcx.moveTo(x, y - s); wcx.lineTo(x + w, m); wcx.lineTo(x, y + s); wcx.lineTo(x - w, m); wcx.closePath();
        wcx.moveTo(x - w, m); wcx.lineTo(x + w, m); wcx.stroke();
    }

    function drawWorlds(T, s, alpha) {
        const d = wcv.width / VW, u = hub.r * s, X = hub.x, Y = hub.y;
        wcx.setTransform(d, 0, 0, d, 0, 0);
        wcx.clearRect(0, 0, VW, VH);
        if (alpha < 0.004) return;

        // 渦
        MOTES.forEach((m) => {
            const a = m.a + T * 0.020 / (0.35 + m.r), x = X + Math.cos(a) * m.r * u, y = Y + (Math.sin(a) * m.r * 0.40 + m.z) * u;
            const p = Math.max(0.45, m.s * u), o = m.o * alpha * (m.r > 1 ? 1.6 - m.r * 0.6 : 1);
            if (x < -20 || x > VW + 20 || y < -20 || y > VH + 20 || o <= 0) return;
            wcx.fillStyle = `rgba(231,231,227,${o * 0.8})`;
            wcx.beginPath();
            if (m.g && p > 1.4) { wcx.moveTo(x, y - p * 1.7); wcx.lineTo(x + p, y); wcx.lineTo(x, y + p * 1.7); wcx.lineTo(x - p, y); }
            else wcx.arc(x, y, p * 0.8, 0, 7);
            wcx.fill();
        });

        // 楽園から底へ通る、光の柱
        const g = wcx.createLinearGradient(0, Y - u * 1.0, 0, Y + u * 0.55);
        g.addColorStop(0, "rgba(225,225,221,0)"); g.addColorStop(0.3, `rgba(225,225,221,${0.55 * alpha})`); g.addColorStop(1, `rgba(225,225,221,${0.30 * alpha})`);
        wcx.fillStyle = g; wcx.fillRect(X - u * 0.006, Y - u * 1.0, Math.max(0.6, u * 0.012), u * 1.52);

        const named = ease((s - 3.0) / 1.6) * alpha;
        WORLDS.forEach(([name, wx, wy, ws, kind], i) => {
            const bob = i > 5 ? Math.sin(T * 0.35 + i * 1.7) * 0.012 : 0;
            const x = X + wx * u, y = Y + (wy + bob) * u, z = ws * u;
            if (kind === "gem") gem(x, y, z, alpha);
            else if (kind === "mist") {
                const q = wcx.createRadialGradient(x, y, 0, x, y, z * 1.7);
                q.addColorStop(0, `rgba(225,225,221,${0.42 * alpha})`); q.addColorStop(0.5, `rgba(225,225,221,${0.16 * alpha})`); q.addColorStop(1, "rgba(225,225,221,0)");
                wcx.fillStyle = q; wcx.fillRect(x - z * 2, y - z * 2, z * 4, z * 4);
            } else if (kind === "hole") {
                const q = wcx.createRadialGradient(x, y, 0, x, y, z);
                q.addColorStop(0, `rgba(247,247,245,${0.9 * alpha})`); q.addColorStop(0.55, `rgba(247,247,245,${0.55 * alpha})`); q.addColorStop(1, "rgba(247,247,245,0)");
                wcx.save(); wcx.translate(x, y); wcx.scale(2.0, 0.62); wcx.translate(-x, -y);
                wcx.fillStyle = q; wcx.beginPath(); wcx.arc(x, y, z, 0, 7); wcx.fill(); wcx.restore();
            } else {        // 世界の底の円い大地と、十二の杭
                wcx.strokeStyle = `rgba(235,235,231,${0.6 * alpha})`; wcx.lineWidth = Math.max(0.5, u * 0.004);
                [1, 0.72, 0.4].forEach((k, n) => { wcx.fillStyle = `rgba(235,235,231,${(n ? 0.05 : 0.13) * alpha})`; wcx.beginPath(); wcx.ellipse(x, y, z * k, z * k * 0.27, 0, 0, 7); wcx.fill(); wcx.stroke(); });
                for (let n = 0; n < 12; n++) { const a = n / 12 * 6.2832 + 0.26, px = x + Math.cos(a) * z * 0.86, py = y + Math.sin(a) * z * 0.86 * 0.27; wcx.beginPath(); wcx.moveTo(px, py); wcx.lineTo(px, py - z * 0.14); wcx.stroke(); }
            }
            if (name && named > 0.01) {
                const f = clamp(u * 0.028, 11, 15), side = kind === "disc" || kind === "gem" || kind === "hole";
                wcx.font = `400 ${f}px "Noto Serif JP", serif`; wcx.fillStyle = `rgba(237,237,233,${0.85 * named})`;
                wcx.textAlign = side ? "left" : "center"; wcx.textBaseline = "middle";
                if ("letterSpacing" in wcx) wcx.letterSpacing = "0.18em";
                if (kind === "disc" && shape === "tall") wcx.fillText(name, x - z, y - z * 0.40);
                else if (side) wcx.fillText(name, x + (kind === "disc" ? z * 1.06 : z * (kind === "hole" ? 2.2 : 0.85)), y);
                else wcx.fillText(name, x, y + z * 2.1);
            }
        });
    }

    async function loadDragon() {
        if (dragonState) return;
        dragonState = "loading";
        try {
            await EdenActors.scripts(SCRIPTS);
            const p = new EdenPlayer(stage, EDEN_PROJECT, DRAGON_DIR);
            p.sounds["歓喜の歌"] = () => () => false;       // 曲はページが流している
            p.sounds["ポップ"] = () => null;
            await p.load();
            // 始まりの演出は飛ばして、眠っている姿まで進めておく
            await p.skipAhead(30);
            // 見えていないあいだは、作品を進めるだけで描かない
            const draw = p.render.bind(p);
            p.render = (only) => { if (stage._on) draw(only); };
            player = p;
            fitDragon();
            dragonState = "ready";
        } catch (e) {
            dragonState = "failed";
        }
        dirty = true;
    }

    addEventListener("pointermove", (e) => {
        if (dragonState === "playing") player.setMouseFromClient(e.clientX, e.clientY, stage.getBoundingClientRect());
    }, { passive: true });

    const seconds = () => performance.now() / 1000;
    let playedAt = 0, seen = 0;

    function runDragon(near) {
        if (!player) return;
        if (near && dragonState === "ready") { dragonState = "playing"; playedAt = seconds(); }
        if (dragonState !== "playing") return;
        const rest = still() && seconds() - playedAt > 3;       // 揺らぎを止めているときは、描けたら止める
        if (near && !rest) player.resume();
        else player.stop();
    }

    const hazes = $$(".haze"), hollow = $(".void");


    function paintDragon(alpha) {
        // 引いていく：世界の並ぶ近くから、龍の全身が霧の向こうに見えるところまで
        const p = part.core, beat = VH * 1.25, w = (sy - p.top) / beat;      // 文章のまとまりで数えた位置
        const near = shape === "tall" ? 5.2 : 6.6;
        const k = ease((w - 0.35) / 3.1), s = Math.exp(Math.log(near) * (1 - k)) * (1 - 0.13 * ease((w - 3.4) / 2.2));

        // 龍は、霧の中から少しずつ
        const rise = ease((w - 1.45) / 2.0);
        if (rise > 0 && player) seen = Math.min(1, seen + 0.02);             // 読み込みが後れても、急には出さない
        const o = rise * (still() && player ? 1 : seen) * 0.92;
        show(stage, alpha > 0 ? o : 0);
        stage.style.transform = `scale(${s.toFixed(4)})`;
        runDragon(alpha > 0 && w > 0.9);
        if (alpha <= 0) return;

        drawWorlds(T, s, 1 - 0.35 * k);

        hollow.style.transform = `scale(${(1 + 0.10 * Math.log(s) / Math.log(near)).toFixed(4)})`;

        // 霞が、手前へ手前へと過ぎていく（遠ざかっている感じを出す）
        hazes.forEach((e, i) => {
            const c = (k * 1.5 + i / 3) % 1, z = 2.6 - 2.1 * c, a = Math.sin(Math.PI * c) * (i === 1 ? 0.8 : 0.62) * (0.45 + 0.55 * (1 - k)) + (i === 2 ? 0.40 * k : 0);
            e.style.opacity = (a * 0.36).toFixed(3);
            e.style.transform = `translate3d(${(Math.sin(T * 0.03 + i * 2.1) * 4 + [-14, 12, 0][i] * z).toFixed(2)}vw,${([-9, 8, 24][i] * (0.6 + 0.4 * z)).toFixed(2)}vh,0) scale(${(z * [1, 0.9, 1.15][i]).toFixed(3)})`;
        });
    }


    /* =========================================================
       楽園に暮らす者たち（姿と動きは eden-lives.js）
       ========================================================= */

    const livesCanvas = $("#lives");
    const lives = EdenLives(livesCanvas, { art: DRAGON_DIR + "places/", tag: $("#lives-name"), open: (n) => window.EdenPeople && EdenPeople.open(n) });

    // 絵の中での、とまる所（左からの割合, 上からの割合）
    const px = (w, h, l) => l.map(([x, y]) => [x / w, y / h]);
    const FOUR = {
        wide: { w: 2000, h: 1250, hz: 0.80, spots: px(1200, 750, [[250, 512], [395, 513], [522, 480], [938, 468], [1066, 457], [367, 543], [482, 543], [581, 552], [282, 322], [360, 324], [437, 341], [515, 333], [918, 354], [995, 338], [1080, 382], [838, 273], [742, 305], [703, 413], [777, 393], [737, 493], [330, 603], [660, 604], [870, 603]]), circles: [[0.30, 0.52, 0.13], [0.80, 0.55, 0.11], [0.62, 0.42, 0.14]] },
        tall: { w: 1000, h: 2000, hz: 0.68, spots: px(375, 750, [[59, 464], [100, 465], [137, 448], [254, 442], [293, 436], [38, 389], [82, 397], [124, 369], [262, 383], [307, 394], [348, 403], [192, 378], [209, 415], [189, 462], [30, 511], [160, 512]]), circles: [[0.28, 0.57, 0.18], [0.76, 0.56, 0.16]] }
    };
    const angels4 = {};
    ["wide", "tall"].forEach((k) => { const f = FOUR[k]; angels4[k] = lives.flock({ n: k === "tall" ? 20 : 34, seed: k === "tall" ? 3 : 1, spots: f.spots, circles: f.circles, ratio: f.h / f.w, roam: 0.24, work: 0.45, slow: k === "tall" ? 17 : 24 }); });

    // 七つの天界。町の屋根の位置と、天ごとの光の色（上から第七天）
    const SKY = [
        ["255,250,236", [[472, 520], [278, 593], [670, 606], [150, 800], [820, 790]]],
        ["214,190,255", [[992, 1182], [835, 1199], [1282, 1178], [1100, 1180], [600, 1330]]],
        ["255,232,150", [[467, 1568], [278, 1610], [629, 1638], [70, 1770], [960, 1800]]],
        ["176,220,255", [[1028, 2100], [822, 2168], [1250, 2130], [1370, 2215], [610, 2280]]],
        ["206,238,168", [[472, 2500], [278, 2572], [120, 2700], [560, 2640], [950, 2760]]],
        ["255,182,206", [[1028, 3032], [1222, 3052], [827, 3126], [595, 3195], [1400, 3200]]],
        ["255,214,150", [[508, 3530], [672, 3690], [120, 3640], [300, 3560], [905, 3680]]]
    ].map(([rgb, l], i) => {
        const spots = l.map(([x, y]) => [x / 1500, y / 4700]), c = spots[0];
        return { rgb, c, i, birds: lives.flock({ n: 9, seed: 10 + i, spots, circles: [[c[0], c[1] - 0.012, 0.15], [c[0], c[1] + 0.010, 0.22]], ratio: 4700 / 1500, roam: 0.45, work: 0.3, slow: 30, spread: 0.03 }) };
    });

    // ふもと：大樹のまわりを巡る、小さな鳥たち
    const flock0 = lives.flock({ n: 22, seed: 20, spots: [[0, 0], [1, 1]], circles: [[0.5, 0.30, 0.20], [0.5, 0.44, 0.27], [0.5, 0.56, 0.17]], ratio: 0.6, roam: 1, hide: (x, y) => ease((Math.hypot((x - 0.5) / (shape === "tall" ? 0.42 : 0.25), (y - 0.40) / 0.33) - 0.9) / 0.15) });

    // 光と闇の景色（DUO）の絵の割合 → 画面。描くときの式の逆
    const duoMap = (name, zoom) => {
        const s = DUO[name][shape], m = Math.max(VW / s.w, VH / s.h), cxx = 0.5 * s.w, cyy = Math.min(s.hz, s.cy) * s.h;
        return { m: m * zoom, s, at: (x, y) => [((x * s.w - cxx) * zoom + cxx - 0.5 * s.w) * m + VW / 2, ((y * s.h - cyy) * zoom + cyy - 0.5 * s.h) * m + VH / 2] };
    };

    function paintLives(a4, a3, ad, a2, a1, dq) {
        lives.begin(VW, VH, RyuPace.fit(2), T, dtNow);
        const phone = shape === "tall", k = phone ? 0.8 : clamp(VW / 1280, 0.8, 1.5);
        const cross = (up, over) => ease(up * 2 - 1) * (1 - ease(over * 2));       // 重なって移るあいだは、いったん消える
        const mono = a4 < 0.5 || a2 > 0;
        if (livesCanvas._m !== mono) { livesCanvas._m = mono; livesCanvas.className = mono ? "is-mono" : ""; }

        if (a4 < 0.5) {
            const M = duoMap("entry", 1 + 0.35 * ease(sy / (VH * 1.8)));
            flock0(M.at, 5.4 * k, (1 - ease(a4 * 2)) * Math.min(1, still() ? 1 : T * 0.5), "255,255,255", M.at(0, M.s.hz)[1]);
        }
        const o4 = cross(a4, a3);
        if (o4 > 0) {
            const f = FOUR[shape], c = Math.max(VW / f.w, VH / f.h), q = inside(part.four, 0.95, 0.1), s = 1.02 + q * 0.16;
            const at = (x, y) => [VW / 2 + ((x - 0.5) * f.w * c) * s, VH * 0.78 + (VH - f.h * c + y * f.h * c - VH * 0.78) * s + q * 0.07 * VH];
            angels4[shape](at, 11 * k * s, o4, "255,240,210", at(0, f.hz)[1]);
        }
        const o3 = cross(a3, ad);
        if (o3 > 0) {
            const sw = parseFloat(strip.style.width), left = VW / 2 - sw / 2, at = (x, y) => [left + x * sw, stripY + y * stripH], u = sw / 1500;
            SKY.forEach((h) => {
                const Y = at(h.c[0], h.c[1])[1];
                if (Y < -VH * 0.4 || Y > VH * 1.5) return;
                h.birds(at, clamp(10.5 * u, 6.5, 14), o3, h.rgb);
            });
            // 町の景色に、キャラクターは出さない（鳥の姿の天使たちだけ）
        }
        if (door._on && ad > 0.5) {
            const o = (+cover.children[2].style.opacity || 0) * (a2 > 0 ? 0 : 1);
            if (o > 0.01) lives.sephirot($$("#sephirot span").map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, e._o === undefined ? 1 : e._o]; }), PATHS, o);
        }
        if (a2 > 0 && a1 < 0.5) {
            const o = (1 - ease(a1 * 2)) * ease((sy - (part.two.top - VH * 0.8)) / (VH * 0.4)), M = duoMap("two", 1 + 0.10 * inside(part.two, 0.9, 0));
            const [X, Y] = M.at(0.5, phone ? 0.135 : 0.17);
            lives.seraph(X, Y, (phone ? 89.6 : 112) * M.m * 1.05, o);
        }
        if (a1 > 0.5) {
            const w = (sy - part.core.top) / (VH * 1.25);
            lives.retinue(hub.x, hub.y - VH * 0.02, phone ? VW * 0.62 : Math.min(VH * 0.62, VW * 0.46), phone ? 5 : 7 * k, ease((w - 2.9) / 0.9) * ease(a1 * 2 - 1) * 0.9);
        }
        lives.end();
    }


    /* =========================================================
       いまいる層
       ========================================================= */

    const PARTS = [
        { id: "layer-1", key: "core", label: "龍の間" },
        { id: "layer-2", key: "two", label: "二本の樹" },
        { id: "door", key: "door", label: "大樹の扉" },
        { id: "layer-3", key: "heavens", label: "七つの天界" },
        { id: "layer-4", key: "four", label: "扉" },
        { id: "cross", key: "entry", label: "ふもと" }
    ].map((p) => ({ ...p, el: document.getElementById(p.id), top: 0, h: 1 }));
    const part = Object.fromEntries(PARTS.map((p) => [p.key, p]));

    function goTo(id, now) {
        const p = PARTS.find((x) => x.id === id);
        if (!p) return;
        if (id !== "cross") music.start();
        scrollTo({ top: id === "cross" ? 0 : p.top + VH * 0.12, behavior: now || still() || Math.abs(scrollY - p.top) > VH * 7 ? "auto" : "smooth" });
    }

    // 目次（eden-people-view.js）から。ほかのページで選んだときは # で届く
    window.EdenAscent = { goTo };
    addEventListener("load", () => { const id = location.hash.slice(1); if (!PARTS.some((p) => p.id === id)) return; history.replaceState(null, "", location.pathname); setTimeout(() => goTo(id, true), 60); });

    const rail = $("#rail");
    PARTS.forEach((p) => {
        const b = document.createElement("button");
        b.type = "button";
        b.innerHTML = `<span>${p.label}</span>`;
        b.setAttribute("aria-label", p.label);
        b.addEventListener("click", () => goTo(p.id));
        rail.appendChild(b);
        p.btn = b;
    });
    $$("[data-go]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); goTo(a.dataset.go); }));


    /* =========================================================
       大きさ
       ========================================================= */

    const beats = $$(".beat").map((el) => ({ el, pane: $(".pane", el), part: el.parentElement.id, top: 0, h: 1 }));

    // 文章のうしろの沈め方：PC は文章のある側から、スマホは下から（第四層だけは上から）
    const VEILS = $$("#veil i").map((e) => [e.className.replace(" ", "-"), e]);
    beats.forEach((b) => {
        const light = b.el.classList.contains("is-light") ? "-w" : "", at = b.el.dataset.at;
        b.veil = () => {
            const phone = VW <= 720;
            if (b.part === "door") return "";                                       // もともと暗い
            if (b.part === "layer-1" && (at === "c" || phone)) return phone ? "low" : "low" + light;        // 龍を隠さない
            if (phone && b.el.classList.contains("is-head")) return "";             // 背景と反転して見せる
            if (phone) return b.part === "layer-4" ? "t" : "b" + light;             // 塔の並ぶ水辺を隠さない
            return at + light;
        };
    });
    let stripH = 1, stripY = 0;

    function resize() {
        VW = innerWidth; VH = innerHeight;
        const s = wantShape();
        if (s !== shape) { shape = s; buildSephirot(); loaded.clear(); }
        const d = RyuPace.fit(1.5);
        duo.width = Math.round(VW * d); duo.height = Math.round(VH * d);
        if (glOK) gl.viewport(0, 0, duo.width, duo.height);
        fitDragon();
        const sw = shape === "tall" ? Math.max(VW * 1.9, VH * 0.62) : VW;
        stripH = sw * 4700 / 1500;
        $$("li", strip).forEach((li) => { li.style.left = shape === "tall" ? 50 + (li.className === "r" ? 1 : -1) * VW * 0.27 / sw * 100 + "%" : li.className === "r" ? "71%" : "27%"; });
        strip.style.width = sw + "px"; strip.style.height = stripH + "px"; strip.style.marginLeft = -sw / 2 + "px";
        const D = DOOR[shape], c = Math.max(VW / D.w, VH / D.h);
        cover.style.width = D.w * c + "px"; cover.style.height = D.h * c + "px";
        cover.style.marginLeft = -D.w * c / 2 + "px"; cover.style.top = (VH - D.h * c) / 2 + "px";
        cover.style.transformOrigin = `50% ${(D.cy + (D.z - 16) * D.s * D.w / D.h) * 100}%`;
        measure();
        dirty = true;
    }

    function measure() {
        const y = scrollY;
        PARTS.forEach((p) => { const r = p.el.getBoundingClientRect(); p.top = r.top + y; p.h = r.height; });
        beats.forEach((b) => { const r = b.el.getBoundingClientRect(); b.top = r.top + y; b.h = r.height; b.ph = b.pane ? b.pane.offsetHeight : 0; if (b.pane) b.pane.style.setProperty("--h", b.ph + "px"); });
    }

    const loaded = new Set();
    function load(key) {
        const id = key + shape;
        if (loaded.has(id)) return;
        loaded.add(id);
        if (LOAD[key]) LOAD[key]();
        else if (key === "core") loadDragon();
        else loadDuo(key);
    }


    /* =========================================================
       動かす
       ========================================================= */

    const show = (el, o) => {
        const on = o > 0.003;
        if (el._on !== on) { el._on = on; el.style.visibility = on ? "visible" : "hidden"; }
        if (on && el._o !== o) { el._o = o; el.style.opacity = o; }
    };

    const TURN = 48;       // 光と闇がひとめぐりする秒数
    let T = 0, dtNow = 0, last = 0, dirty = true, lastY = -1, sy = scrollY, raf = 0;

    function frame(now) {
        raf = 0;
        if (document.hidden) return;
        const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
        if (now - last < 30 && !dirty) { raf = requestAnimationFrame(frame); return; }
        last = now;
        const calm = still();
        if (!calm) T += dt;
        dtNow = calm ? 0 : dt;

        // 視点は、少し遅れてついてくる
        const want = scrollY;
        sy = calm || Math.abs(want - sy) > VH * 3 ? want : sy + (want - sy) * (1 - Math.exp(-dt * 7));
        if (Math.abs(want - sy) < 0.3) sy = want;
        const moved = sy !== lastY;
        lastY = sy;

        if (!calm || moved || dirty) paint();
        dirty = false;
        raf = requestAnimationFrame(frame);
    }

    // その層へ移り終える度合い（0→1）と、層の中での進み具合
    const enter = (p) => ease((sy - (p.top - VH * 0.95)) / (VH * 0.75));
    const inside = (p, a, b) => clamp((sy - (p.top - VH * (a || 0))) / (p.h - VH * (b === undefined ? 1 : b) + VH * (a || 0)), 0, 1);

    // 第二層の境：表題では左が光。二本の樹の話で入れ替わり（左の知恵の樹が闇に白く、右の生命の樹が光に黒く）、最後にまた戻る
    const turnTwo = () => {
        const w = (sy - part.two.top) / (VH * 1.25);
        return Math.PI * (ease((w - 0.2) / 0.75) + ease((w - 3.2) / 0.8));
    };

    function paint() {

        const a4 = enter(part.four), a3 = enter(part.heavens), ad = enter(part.door), a2 = enter(part.two), a1 = enter(part.core);

        // 近づいた層の絵を読み込む
        Object.values(part).forEach((p) => { if (sy > p.top - VH * 3 && sy < p.top + p.h + VH * 1.5) load(p.key); });

        // 第四層：根もとから、色づく葉を見上げる
        show(four, a3 >= 1 ? 0 : a4);
        if (four._on) {
            const q = inside(part.four, 0.95, 0.1);
            four.firstElementChild.style.transform = `translate3d(0,${(q * 7).toFixed(3)}%,0) scale(${(1.02 + q * 0.16).toFixed(4)})`;
        }

        // 第三層：幹に沿って、第一天から第七天へ昇る
        show(heav, ad >= 1 ? 0 : a3);
        if (heav._on) {
            const q = inside(part.heavens, 0.7, 0.35);
            const from = stripH * 0.93 - VH, to = stripH * 0.055;      // 絵の下の端から、上の端へ
            // 最後は、第七天の町が見えるところまで
            stripY = -Math.max(0, from + (to - from) * q - stripH * 0.085 * ease((sy - part.heavens.top) / (VH * 1.25) - 3.3));
            strip.style.transform = `translate3d(0,${stripY.toFixed(1)}px,0)`;
        }

        // 大樹の扉：近づくと開き、光の中へ入る
        const dq = inside(part.door, 0.2, 0);
        const op = ease((dq - 0.50) / 0.22), go = clamp((dq - 0.52) / 0.48, 0, 1);
        show(door, a2 > 0 ? 0 : ad);
        if (door._on) {
            cover.style.transform = `scale(${(1 + 0.05 * dq + 2.4 * go * go * go).toFixed(4)})`;
            cover.children[1].style.opacity = op;
            cover.children[2].style.opacity = ease((dq - 0.10) / 0.14) * (1 - ease((dq - 0.50) / 0.14));
        }
        show(flash, a2 > 0 ? 1 - ease((sy - (part.two.top - VH * 0.95)) / (VH * 0.5)) : ease((dq - 0.76) / 0.13));

        // 光と闇
        const e = a4 >= 1 ? 0 : 1, t2 = a2 > 0 ? 1 : 0;
        const duoOn = e || t2;
        if (glOK && duoOn) {
            gl.clearColor(0.02, 0.02, 0.024, 1); gl.clear(gl.COLOR_BUFFER_BIT);
            if (e) drawDuo("entry", Math.min(1, T * 0.8 + (still() ? 1 : 0)), 2.6 + T * 6.2831853 / TURN, T, 1 + 0.35 * ease(sy / (VH * 1.8)));
            if (t2 && a1 < 1) drawDuo("two", 1, 1.62 + turnTwo() + 0.16 * Math.sin(T * 0.2), T, 1 + 0.10 * inside(part.two, 0.9, 0));
        }
        if (!glOK) {
            const k = e ? "entry" : "two", f = `url("${DIR}${k}-${shape}-still.webp")`, b = $("#duo-still");
            if (duoOn && b._f !== f) { b._f = f; b.style.backgroundImage = f; }
        }

        // 龍の間
        show(core, a1);
        paintDragon(a1);

        paintLives(a4, a3, ad, a2, a1, dq);

        // 文章
        const veil = {}, phone = VW <= 720, zones = [], span = { b: [0, 0], t: [0, 0], low: [0, 0] };
        beats.forEach((b) => {
            if (!b.pane) return;
            const y = scrollY - b.top, end = b.h - VH * 0.5;
            let o = ease((y + VH * 0.38) / (VH * 0.24));
            if (!b.el.classList.contains("is-last")) o *= 1 - ease((y - (end - VH * 0.32)) / (VH * 0.24));
            if (b._o !== o) { b._o = o; b.pane.style.opacity = o; b.pane.style.visibility = o < 0.02 ? "hidden" : "visible"; }
            const v = b.veil();
            if (v && o > 0) veil[v] = Math.max(veil[v] || 0, o);
            // スマホ：文章の高さに合わせて、沈める範囲を伸び縮みさせる
            if (phone && o > 0.02) {
                const up = b.part === "layer-4" || b.part === "door", y0 = up ? 90 : Math.max(90, VH * 0.966 - b.ph), k = v.split("-")[0], now = b.pane.getBoundingClientRect().top;
                zones.push([now - 10, now + b.ph + 10, o]);
                if (span[k]) { span[k][0] += o * (up ? y0 + b.ph : VH - y0) / VH; span[k][1] += o; }
            }
        });
        // 天の名が、文章と重ならないように
        if (heav._on) names.forEach((n) => {
            const y = (stripY + n.k * stripH) / VH;
            const Y = y * VH, over = (z) => ease(((Math.min(z[1], Y) - Math.max(z[0], Y - 58)) + 14) / 14) * Math.min(1, z[2] * 2.2);
            const o = +(phone ? ease((Y - 58 - 84) / 24) * (1 - Math.min(1, zones.reduce((m, z) => Math.max(m, over(z)), 0))) : y > 0.3 && y < 0.8 ? 1 - (veil[n.side] || 0) : 1).toFixed(2);
            if (n._o !== o) { n._o = o; n.el.style.opacity = o; }
        });
        if (phone) {
            // セフィロトの名と光も、文章の上には出さない
            if (door._on) $$("#sephirot span").forEach((e) => { const y = e.getBoundingClientRect().top, o = +(1 - Math.min(1, zones.reduce((m, z) => Math.max(m, ease((z[1] + 26 - y) / 22) * z[2]), 0))).toFixed(2); if (e._o !== o) { e._o = o; e.style.opacity = o; } });
        }
        VEILS.forEach(([k, el]) => {
            const g = k.split("-")[0], f = phone && span[g] && span[g][1] ? span[g][0] / span[g][1] / { b: 0.42, t: 0.34, low: 0.22 }[g] : 0;
            const edge = f ? Math.round((1 - f) * VH) + "px" : "0px";
            if (el._e !== edge) { el._e = edge; if (g === "t") el.style.bottom = edge; else el.style.top = edge; }
            const o = +(veil[k] || 0).toFixed(3);
            if (el._o !== o) { el._o = o; el.style.opacity = o; }
        });

        // いまいる層
        const now = PARTS.find((p) => scrollY >= p.top - VH * 0.5) || PARTS[PARTS.length - 1];
        PARTS.forEach((p) => p.btn.classList.toggle("is-now", p === now));

        // 曲：扉までは「主よ、人の望みの喜びよ」、二本の樹で歓喜の歌の旋律が重なり、龍の間で「歓喜の歌」へ
        const song = now.key === "core" ? "joy" : now.key === "two" ? "blend" : "jesu";
        if (song !== lastSong) { lastSong = song; music.mood(song); }
        if (now.key === "heavens" || now.key === "door") music.ready("blend");
        if (now.key === "two") music.ready("joy");
    }

    let lastSong = "";

    function wake() { if (!raf) { last = 0; dirty = true; raf = requestAnimationFrame(frame); } }

    addEventListener("resize", () => { resize(); wake(); });
    addEventListener("scroll", () => { dirty = true; }, { passive: true });
    addEventListener("load", () => { measure(); dirty = true; });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); dirty = true; });
    document.addEventListener("visibilitychange", () => { if (document.hidden && player) player.stop(); wake(); });
    addEventListener("ryu-tuning", wake);
    resize();
    wake();

    let begun = false;
    addEventListener("scroll", () => { if (!begun && scrollY > VH * 0.6) { begun = true; music.start(); } }, { passive: true });

    document.body.classList.add("is-ready");

})();
