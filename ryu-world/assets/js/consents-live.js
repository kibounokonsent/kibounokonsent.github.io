/* =========================================================
   龍の世界 / コンセントズ ― 三体を動かす
   =========================================================
   作者のベクター絵を部品に切り分け（tools/consents/cut.py）、重ねる順のまま関節で動かす。Live2D と同じ考え方。
   部品の下に隠れた所も描かれているので、腕や髪が動いても穴はあかない。

   ・座標は、立ち姿の絵（高さ 1150）の中の画素。どの部品がどこにあるかは consents-parts.js
   ・ops … 動かし方。at 支点で回る（値は角度。[角度, 横, 縦, 横の伸び, 縦の伸び] でもよい）
            line 線に沿ってしなう（値は u=0 根もと → 1 先 の関数。both なら両端が留まる）
   ・at の無い部品はそのまま。of … 部品にかける ops（手 → 前腕 → 上腕 の順）
   ・head … 頭に付く部品と奥行き。前髪や目は手前（大きい数）ほど大きくずれ、横を向いたように見える
   ・pose(s) … 毎フレームの姿勢。性格はここで決まる
       希望 … 騒がしいが、せわしなくはない。指をわきわき、手を振る、を間をあけて一つずつ。
              顔は機械なので曲がらない。まばたきの代わりに、ときどき表示が乱れる（grain の部品を横に細かく切ってずらす）
       空虚 … ほとんど動かない。深く遅い呼吸と、長い尾のうねり。ときどき乱れる
       絶望 … 苛立っている。足先を鳴らし、耳を伏せ、目をそらす
   ・押すと反応する。空虚は、立ったところから作者の「光線を放つ姿」へなめらかに移って撃ち、また戻る。
     二枚の絵は同じ部品を回して描いてあるので、consents-parts.js の turn の角度まで関節を回せば、ぴったり重なる。
     tree … どの部品が、どの部品の、どこ（支点）に付いているか
   ・調律で揺らぎを止めると、元の絵の姿勢で止まる
   ========================================================= */

(() => {

    const S = Math.sin, H = 1150;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    // 0→1→0 の一打ち。period 秒ごとに、はじめの len 秒だけ
    const beat = (t, period, len, at = 0) => { const u = ((t - at) % period + period) % period; return u < len ? S(Math.PI * u / len) : 0; };

    const RIGS = {

        kibou: {
            W: 1007, eager: 2.6, reach: 0.45, neck: [450, 305], waist: 0.45,
            ops: {
                tail: { line: [[880, 660], [905, 500], [885, 340], [800, 180], [610, 90], [430, 85], [260, 170], [155, 366], [134, 586], [215, 760], [330, 852]] },
                cord: { line: [[430, 45], [560, 30], [660, 110], [672, 260], [600, 430], [390, 560], [230, 680], [185, 775]], both: 1 }, plug: { at: [180, 778] },
                armL: { at: [462, 292] }, foreL: { at: [318, 462] }, handL: { at: [254, 345] }, f1: { at: [255, 256] }, f2: { at: [230, 264] }, f3: { at: [216, 282] }, f4: { at: [284, 300] },
                armR: { at: [592, 292] }, foreR: { at: [712, 440] }, handR: { at: [794, 335] }, g1: { at: [805, 246] }, g2: { at: [831, 262] }, g3: { at: [842, 284] }, g4: { at: [772, 282] },
                capeL: { at: [410, 262] }, cape: { at: [500, 250] }, coat: { line: [[560, 520], [560, 910]] },
                hemL: { line: [[440, 260], [470, 440], [330, 660], [255, 850], [205, 1010]] }, sash: { line: [[520, 250], [560, 480], [700, 620], [790, 700], [850, 860], [940, 1060]] }, skirt: { line: [[560, 250], [590, 480], [760, 620], [880, 740], [970, 920]] },
                tassL: { line: [[395, 290], [365, 505]] }, tassR: { line: [[500, 260], [545, 510]] },
                earL: { at: [366, 108] }, earR: { at: [468, 128] }, lockL: { line: [[400, 150], [392, 268]] }, lockR: { line: [[470, 140], [462, 275]] }, bangs: { line: [[430, 75], [420, 186]] }, hair: { line: [[430, 60], [430, 205]] },
                eye: { at: [421, 172] }, mouth: { at: [388, 208] }, line: { at: [436, 222] }
            },
            grain: { eye: 4, mouth: 5, line: 4 },
            of: { tip: ["tail"], foreL: ["foreL", "armL"], handL: ["handL", "foreL", "armL"], foreR: ["foreR", "armR"], handR: ["handR", "foreR", "armR"], ...Object.fromEntries("f1 f2 f3 f4".split(" ").map((f) => [f, [f, "handL", "foreL", "armL"]])), ...Object.fromEntries("g1 g2 g3 g4".split(" ").map((f) => [f, [f, "handR", "foreR", "armR"]])) },
            follow: { collar: 0.2, ruff: 0.5 },
            // 機械の頭はひとつの塊として動く。毛だけが少し遅れる
            head: Object.fromEntries("knob earL dropL lockL cheek hair face mark lockR earR band bangs eye mouth line dropR".split(" ").map((n) => [n, 0.35])),
            shine: { eye: 1, mouth: 1 },
            pose(s) {
                const { t, P, A, lag, hit } = s, b = S(t * 1.8), sway = S(t * 0.9), hop = hit < 0.62 ? S(Math.PI * hit / 0.62) : 0, land = hit > 0.62 && hit < 0.95 ? S(Math.PI * (hit - 0.62) / 0.33) : 0;
                // 仕草は 14 秒でひとめぐり。重ならないように、一つずつ
                const wiggle = Math.max(soft(0, 0.5, beat(t, 14, 2.4, 1)), hit < 1.4 ? 1 - soft(0.9, 1.4, hit) : 0), wave = soft(0, 0.6, beat(t, 14, 2.6, 7.5)), swing = S((t - 7.5) * 6.4);
                s.bob = 4 * b - 70 * hop + 22 * land; s.lean = 7 * sway; s.breath = 0.5 + 0.5 * b; s.tilt = 0.014 * sway;
                P.earL = 0.26 * beat(t, 14, 0.24, 5.2) - 0.12 * hop; P.earR = -0.22 * beat(t, 14, 0.24, 5.5) + 0.12 * hop;
                P.armL = 0.025 * S(t * 1.8 - 0.6) + 0.28 * hop; P.foreL = 0.035 * S(t * 1.8 - 1.1) + 0.22 * hop; P.handL = 0.05 * S(t * 1.8 - 1.6);
                P.armR = -0.025 * S(t * 1.8 - 0.8) - 0.28 * hop - 0.07 * wave; P.foreR = -0.035 * S(t * 1.8 - 1.3) - 0.22 * hop + 0.15 * wave * swing; P.handR = -0.05 * S(t * 1.8 - 1.8) + 0.24 * wave * S((t - 7.5) * 6.4 - 0.5);
                [["f3", 0, -1], ["f2", 0.5, -1], ["f1", 1, -1], ["f4", 1.6, 1], ["g3", 0.3, 1], ["g2", 0.8, 1], ["g1", 1.3, 1], ["g4", 1.9, -1]].forEach(([f, o, d]) => { P[f] = d * (0.03 * S(t * 1.8 - o) + 0.05 + 0.2 * wiggle * S(t * 7 - o * 1.6) + 0.26 * hop + 0.08 * wave); });
                P.tail = (u) => 34 * S(t * 1.5 - u * 3.6) + 80 * lag + 34 * hop * u; P.cord = (u) => 10 * S(t * 0.9 - u * 2.6); P.plug = 0.06 * S(t * 0.9 - 1.2) - 0.3 * hop + 0.2 * land;
                P.hemL = (u) => 13 * S(t * 0.9 - u * 1.6 - 0.8) + 40 * lag + 40 * hop; P.sash = P.skirt = (u) => 16 * S(t * 0.9 - u * 1.6 - 1.4) + 50 * lag - 52 * hop; P.coat = () => 6 * S(t * 0.9 - 1);
                P.tassL = (u) => 8 * S(t * 0.9 - u - 0.4); P.tassR = (u) => 8 * S(t * 0.9 - u - 0.9); P.cape = 0.016 * b; P.capeL = -0.016 * b;
                P.lockL = (u) => 4 * S(t * 1.8 - u * 2); P.lockR = (u) => 4 * S(t * 1.8 - u * 2 - 0.6);
                // 顔の表示の乱れ：短く二度。跳ねたときにも一度
                const bad = Math.max(beat(t, 6.1, 0.2, 3), 0.7 * beat(t, 6.1, 0.1, 3.32), hit < 0.35 ? 1 - hit / 0.35 : 0), cut = Math.floor(t * 22), hash = (n) => { const v = S(n * 127.1 + cut * 311.7) * 43758.5453; return v - Math.floor(v); };
                if (bad > 0.05) { s.tear = (y) => { const v = hash(Math.floor(y / 9)); return v > 0.45 ? (v - 0.72) * 62 * bad : 0; }; A.eye = hash(3) > 0.72 ? 0.25 : 1; A.mouth = hash(5) > 0.78 ? 0.3 : 1; A.line = hash(7) > 0.6 ? 0.2 : 1; }
                s.glow = 0.12 + 0.08 * b + 0.05 * (S(t * 37) * S(t * 11.3) > 0.6) + 0.7 * bad;
            }
        },

        kuukyo: {
            W: 1324, eager: 0.9, reach: 0.55, neck: [440, 325], waist: 0.36, more: "beam",
            ops: {
                tail: { line: [[700, 610], [790, 640], [901, 689], [1023, 695], [1127, 652], [1194, 591], [1227, 512], [1225, 437], [1198, 375], [1151, 320]] },
                spine: { line: [[765, 470], [766, 400], [745, 315], [728, 232], [686, 171], [612, 120], [523, 95], [430, 110]], both: 1 },
                armL: { at: [400, 290] }, handL: { line: [[285, 560], [190, 720]] }, armR: { at: [690, 320] }, handR: { line: [[715, 610], [705, 790]] },
                clothL: { line: [[400, 250], [380, 500], [360, 725]] }, skirt: { line: [[500, 240], [730, 560]] }, sash: { line: [[450, 240], [560, 420], [700, 630]] }, cape: { at: [520, 210] }, core: { at: [479, 386] },
                wireL1: { at: [157, 260] }, wireL2: { at: [120, 235] }, wireL3: { at: [400, 330] }, wireR1: { at: [985, 230] }, wireR2: { at: [1020, 200] }, wireR3: { at: [700, 320] },
                jaw: { at: [384, 256] }, bangs: { line: [[370, 165], [350, 280]] }, hair: { line: [[380, 140], [400, 285]] }, ruff: { at: [440, 260] }
            },
            of: { fang: ["jaw"], joint: ["armR"], foreL: ["armL"], armL2: ["armL"], armL3: ["armL"], handL: ["handL", "armL"], foreR: ["armR"], handR: ["handR", "armR"] },
            tree: {
                pelvis: [null, 532, 560], legL: ["pelvis", 330, 590], legR4: ["pelvis", 600, 590], legR3: ["legR4", 690, 700], legR2: ["legR3", 715, 800], legR1: ["legR2", 735, 930], tail: ["pelvis", 700, 610],
                torso: ["pelvis", 520, 520], sinew: ["pelvis", 520, 520], core: ["pelvis", 520, 520], ribs: ["pelvis", 520, 520], spine: ["torso", 745, 315], ruff: ["torso", 450, 260], clothL: ["torso", 400, 250], cape: ["torso", 460, 230], skirt: ["torso", 460, 230], sash: ["torso", 460, 230],
                armL: ["torso", 400, 290], armL2: ["torso", 400, 290], armL3: ["torso", 400, 290], foreL: ["armL", 335, 440], handL: ["armL", 310, 490], armR: ["torso", 640, 320], joint: ["torso", 640, 320], foreR: ["armR", 695, 390], handR: ["armR", 712, 450],
                face: ["torso", 405, 290], maw: ["torso", 405, 290], eye: ["torso", 405, 290], hair: ["face", 380, 200], bangs: ["face", 380, 180], band: ["face", 370, 190], cheek: ["face", 420, 220], gill: ["face", 400, 240], earL: ["face", 330, 170], earR: ["face", 420, 180], jaw: ["face", 385, 262], fang: ["face", 385, 262],
                wireR1: ["torso", 700, 330], wireR2: ["torso", 700, 330], wireR3: ["torso", 700, 330], wireL1: ["torso", 400, 330], wireL2: ["torso", 400, 330], wireL3: ["torso", 400, 330]
            },
            follow: { ruff: 0.45 }, energy: { tail: [0.6, 0], spine: [0.6, 1] },
            head: { maw: 0.7, earL: -0.2, jaw: 0.9, hair: -0.1, cheek: 0.1, earR: 0, band: 0.6, fang: 0.9, face: 1, gill: 0.7, eye: 1.15, bangs: 1.1 },
            shine: { eye: 1, fang: 0.5, jaw: 0.4, core: 0.6, tail: 0.25, spine: 0.25 },
            pose(s) {
                const { t, P, lag } = s, br = S(t * 0.8), jolt = Math.max(beat(t, 9.3, 0.14, 4), beat(t, 9.3, 0.08, 4.3));
                s.bob = 7 * br; s.lean = 5 * S(t * 0.31); s.breath = 0.5 + 0.5 * br;
                s.tilt = 0.045 * S(t * 0.4) + 0.05 * jolt;
                P.tail = (u) => 60 * S(t * 0.95 - u * 3.6) + 18 * S(t * 2.1 - u * 7) * u + 60 * lag; P.spine = (u) => 11 * S(t * 0.95 - u * 2.4 + 1);
                P.armL = 0.035 * S(t * 0.8 - 0.7); P.handL = (u) => 13 * S(t * 0.8 - u * 1.4 - 1.2) + 22 * jolt; P.armR = -0.03 * S(t * 0.8 - 1.2); P.handR = (u) => 13 * S(t * 0.8 - u - 1.9) - 16 * jolt;
                P.clothL = (u) => 12 * S(t * 0.9 - u * 1.8); P.sash = P.skirt = (u) => 12 * S(t * 0.9 - u * 1.8 + 1);
                ["wireL1", "wireL2", "wireL3", "wireR1", "wireR2", "wireR3"].forEach((w, i) => { P[w] = [0.045 * S(t * 0.5 + i * 1.7), i % 3 === 2 ? 0 : 7 * S(t * 0.43 + i), i % 3 === 2 ? 0 : 11 * S(t * 0.6 + i * 2.1)]; });
                P.core = [t * 0.25, 0, 0, 1 + 0.05 * br, 1 + 0.05 * br]; P.jaw = -0.05 - 0.05 * br; P.bangs = (u) => 3 * S(t * 0.8 - 1) - 40 * lag; P.hair = (u) => 5 * S(t * 0.8 - u) - 50 * lag;
                s.glow = 0.12 + 0.14 * br + 0.25 * (S(t * 23) * S(t * 7.7) > 0.72); s.noise = Math.max(s.noise, jolt);
                s.flow = [(t * 0.14) % 2 - 0.2, 0.35];
            }
        },

        // 口から光線を放つ姿。作者の絵のとおり、前へ身を投げ出す（座標は move だけずらして読む）
        beam: {
            W: 1324, move: [-98, -17], eager: 1, reach: 0, neck: [378, 516], waist: 0.36, lip: [118, 506], floor: 1130,
            ops: {
                tail: { line: [[615, 649], [757, 646], [858, 622], [929, 563], [970, 457], [973, 332], [944, 279], [880, 215]] }, spine: { line: [[645, 530], [640, 420], [571, 326], [503, 290], [414, 280], [325, 306], [250, 390]], both: 1 },
                armL: { at: [330, 500] }, armR: { at: [560, 480] }, handR: { at: [610, 575] }, clothL: { line: [[270, 460], [440, 770]] }, skirt: { line: [[340, 400], [690, 620]] }, sash: { line: [[320, 480], [560, 590], [700, 700]] }, core: { at: [405, 542] },
                wireL1: { at: [610, 280] }, wireL2: { at: [570, 200] }, wireL3: { at: [440, 480] }, wireR1: { at: [870, 340] }, wireR2: { at: [860, 370] }, wireR3: { at: [620, 520] }, jaw: { at: [222, 498] }, bangs: { line: [[180, 400], [230, 545]] }, hair: { line: [[200, 390], [260, 540]] },
                swipe: { at: [400, 850] }, cone: { at: [118, 506] }, ray: { at: [118, 506] }, orb: { at: [151, 505] }, halo: { at: [-197, 476] }, ringA: { at: [118, 506] }, ringB: { at: [118, 506] }, ringC: { at: [118, 506] }, ringO: { at: [151, 505] }
            },
            of: { fang: ["jaw"], handR: ["handR", "armR"], foreR: ["armR"], foreL: ["armL"], armL2: ["armL"], armL3: ["armL"], handL: ["armL"], joint: [], lampS: ["spine"], lampT: ["tail"] },
            follow: { ruff: 0.5 }, energy: { tail: [0.6, 0], spine: [0.6, 1] },
            head: { maw: 0.7, earL: 0, jaw: 0.9, hair: 0, cheek: 0, earR: 0, band: 0.6, fang: 0.9, face: 1, gill: 0.7, eye: 1.1, bangs: 1 },
            shine: { eye: 1.2, core: 1, tail: 0.5, spine: 0.5, fang: 0.7 },
            light: ["lampS", "lampT", "lampB"], rays: ["swipe", "cone", "ray", "halo", "orb", "ringA", "ringB", "ringC", "ringO"],      // rays は大きいので、別の紙（room 側）へ描く
            pose(s) {
                const { t, P, A } = s, h = s.h, load = soft(0.05, 0.6, h), fire = soft(0.62, 0.72, h) * (1 - soft(2.35, 2.62, h)), q = fire * (0.75 + 0.25 * S(t * 61)), kick = fire * Math.exp(-Math.max(0, h - 0.66) * 3.2), rest = soft(2.45, 2.9, h);
                s.bob = q * (7 * S(t * 53) + 5 * S(t * 31)) - 8 * kick; s.lean = 30 * fire + 46 * kick + q * (11 * S(t * 47) + 8 * S(t * 27)); s.breath = 0.3; s.tilt = -0.04 * load * (1 - fire) * (1 - rest) + 0.035 * fire + 0.09 * kick + q * (0.026 * S(t * 71) + 0.034 * S(t * 24));
                P.tail = (u) => 26 * S(t * 3 - u * 4) + 62 * fire * S(t * 19 - u * 8); P.spine = (u) => 6 * S(t * 3 - u * 3) + 15 * q * S(t * 41 - u * 8);
                P.armL = 0.05 * S(t * 2) + 0.11 * q * S(t * 39); P.armR = 0.04 * fire + 0.05 * q * S(t * 43); P.handR = 0.06 * S(t * 2.4); P.clothL = (u) => 20 * S(t * 4 - u * 2) + 70 * fire * (0.75 + 0.4 * S(t * 25 - u * 5)); P.sash = P.skirt = (u) => -12 * S(t * 4 - u * 2) - 68 * fire * (0.75 + 0.4 * S(t * 28 - u * 5));
                ["wireL1", "wireL2", "wireL3", "wireR1", "wireR2", "wireR3"].forEach((w, i) => { P[w] = [0.05 * S(t * 1.6 + i * 1.7) + 0.02 * q * S(t * 33 + i), 9 * S(t * 1.1 + i), 9 * S(t * 1.4 + i * 2)]; });
                P.jaw = -0.05 * fire + 0.1 * q * S(t * 59); P.core = [0, 0, 0, 1 + 0.25 * load + 0.08 * q, 1 + 0.25 * load + 0.08 * q]; P.bangs = (u) => 38 * fire * (0.8 + 0.5 * S(t * 33)); P.hair = (u) => 52 * fire * (0.8 + 0.5 * S(t * 29 - u * 3));
                // 光。溜めて、伸びて、細って消える
                const grow = soft(0.62, 0.74, h), thin = 1 - soft(2.3, 2.62, h), len = s.span * grow * (1 + 0.05 * S(t * 43)), tall = Math.max(1, s.span * 0.8);
                // 太さは暴れ、向きも振れる。口から離れないよう、頭の動きに合わせてずらす
                const wild = 1 + 0.55 * kick + 0.17 * S(t * 33) + 0.13 * S(t * 57 + 1) + 0.08 * S(t * 91), aim = 0.05 * S(t * 21) + 0.034 * S(t * 38 + 2) + 0.018 * S(t * 73), mx = s.lean + 10 * s.tilt, my = s.bob - 258 * s.tilt;
                A.cone = fire * 0.95; A.ray = fire; P.cone = [aim * fire, mx, my, Math.max(0.01, len), Math.max(0.01, grow * thin * wild * tall)]; P.ray = [aim * 1.15 * fire, mx, my, Math.max(0.01, len), Math.max(0.01, grow * thin * tall * (1 + 0.3 * kick + 0.24 * S(t * 47) + 0.12 * S(t * 83)))];
                const o = load * (1 - rest); A.orb = o; const ball = 0.4 + 2.4 * load * (1 - 0.35 * fire) + (0.3 + 0.35 * fire) * S(t * 50); P.orb = [0, mx, my, ball, ball];
                const suck = (h * 2.6) % 1; A.ringO = load * (1 - fire) * suck * (1 - rest); P.ringO = [0, mx, my, 3.4 - 2.4 * suck, 3.4 - 2.4 * suck];
                A.halo = 0.75 * fire + 0.35 * load * (1 - fire) * (1 - rest); P.halo = [0, 310 * (1 - fire) + mx, 30 * (1 - fire) + my, 0.5 + 0.7 * fire + 0.06 * q, 0.5 + 0.7 * fire + 0.06 * q];
                ["ringA", "ringB", "ringC"].forEach((r, i) => { const k = ((h - 0.62) * 2.5 + i / 3) % 1; A[r] = fire * S(Math.PI * Math.min(1, k * 1.3)) * (h > 0.62 + 0 * i ? 1 : 0); const z = [[1, 3.2], [0.6, 2.1], [0.35, 1.15]][i], v = z[0] + (z[1] - z[0]) * k; P[r] = [aim * 1.6 + 0.09 * S(t * 27 + i * 2), mx - [260, 150, 0][i] * k * s.span, my, v, v * (1 + 0.14 * S(t * 45 + i))]; });
                const gust = beat(h, 99, 0.9, 0.55); A.swipe = 0.7 * gust; P.swipe = [0.3 * clamp((h - 0.55) / 0.9, 0, 1), 0, 0, 1, 1]; A.lampS = A.lampT = A.lampB = (0.45 + 0.55 * Math.max(load, fire) + 0.1 * S(t * 31)) * (1 - 0.6 * rest) * soft(0.75, 1, s.e);
                s.glow = 0.4 + (0.9 * load + 0.3 * q) * (1 - rest); s.flow = [(h * 2.2) % 1.5 - 0.2, 1.4 * (1 - rest)]; s.force = fire * (1 + 1.1 * Math.exp(-Math.max(0, h - 0.66) * 3.2));
            }
        },

        zetubou: {
            W: 803, eager: 3.2, reach: -0.7, blink: 4.6, neck: [262, 215], waist: 0.38,       // 見られると、目をそらす
            ops: {
                cord: { line: [[470, 580], [610, 490], [695, 340], [718, 200], [640, 75], [530, 35], [470, 60]], both: 1 },
                armL: { at: [285, 255] }, foreL: { at: [120, 430] }, armR: { at: [400, 290] }, foreR: { at: [530, 470] }, handR: { at: [425, 540] }, cape: { at: [310, 220] }, toe: { at: [472, 1096] }, coat: { line: [[320, 500], [320, 900]] },
                hemL: { line: [[228, 215], [215, 430], [120, 640], [62, 854], [40, 1010]] }, sash: { line: [[300, 220], [290, 440], [413, 600], [597, 830], [770, 1070]] }, skirt: { line: [[390, 370], [440, 600], [600, 800], [780, 930]] },
                earL: { at: [150, 72] }, earR: { at: [272, 94] }, lockL: { line: [[172, 140], [150, 350]] }, lockR: { line: [[268, 130], [248, 372]] }, bangs: { line: [[225, 30], [225, 160]] }, hair: { line: [[225, 10], [225, 190]] }, eye: { at: [209, 149] }
            },
            of: { foreL: ["foreL", "armL"], handL: ["foreL", "armL"], bolt: ["bangs"], foreR: ["foreR", "armR"], handR: ["handR", "foreR", "armR"], cordEnd: [] },
            follow: { ruff: 0.5, collar: 0.15 },
            head: { dropL: 1, lockL: 0.9, earL: -0.45, cheek: 0, hair: -0.3, earR: 0.05, face: 0.8, lockR: 0.5, mark: 0.9, band: 0.85, bangs: 1.15, bolt: 1.15, eye: 1.3, line: 1.1, dropR: 0.35, nose: 1.55 },
            shine: {},
            pose(s) {
                const { t, P, lag, hit } = s, br = S(t * 1.5), cross = hit < 1.7 ? soft(0, 0.15, hit) * (1 - soft(1.1, 1.7, hit)) : 0, tap = t % 8 < 3.4 || hit < 2.4 ? Math.pow(Math.abs(S(t * 8.4)), 0.7) : 0, sigh = beat(t, 13, 2.6, 9);
                s.bob = 5 * br + 10 * sigh; s.lean = 4 * S(t * 0.55) + 8 * cross; s.breath = 0.5 + 0.5 * br + 0.6 * sigh;
                s.tilt = 0.04 * S(t * 0.7) + 0.06 * beat(t, 11, 1.8, 6) + 0.085 * cross * S(hit * 13) - 0.05 * sigh;
                const back = 0.3 * cross + 0.18 * beat(t, 5.6, 0.9, 1.4) + 0.14 * sigh;
                P.earL = -0.32 * beat(t, 4.3, 0.16) - back + lag; P.earR = 0.26 * beat(t, 6.1, 0.18, 2) + back + lag;
                P.lockL = (u) => 9 * S(t * 1.5 - u * 1.6) - 120 * lag; P.lockR = (u) => 9 * S(t * 1.5 - u * 1.6 + 0.5) - 120 * lag; P.bangs = (u) => 2 * S(t * 1.5 - 1) - 50 * lag; P.hair = (u) => -30 * lag;
                P.armL = 0.02 * br + 0.04 * cross; P.foreL = 0.03 * S(t * 1.5 - 0.8); P.armR = -0.022 * br - 0.04 * cross; P.foreR = 0.03 * br + 0.05 * cross; P.handR = -0.03 * br + 0.09 * tap * (hit < 2.4 ? 1 : 0.4); P.cape = 0.02 * br;
                P.cord = (u) => 16 * S(t * 1.3 - u * 3) + 26 * cross * S(t * 9) + 60 * lag; P.coat = (u) => 7 * S(t * 1.2);
                P.hemL = (u) => 17 * S(t * 1.2 - u * 1.8) + 50 * lag; P.sash = P.skirt = (u) => 24 * S(t * 1.2 - u * 1.9 - 0.8) + 70 * lag;
                P.toe = 0.3 * tap; s.squint = 0.5 * cross + 0.55 * sigh;
            }
        }
    };

    { const b = RIGS.beam, [dx, dy] = b.move, to = (p) => [p[0] + dx, p[1] + dy]; b.neck = to(b.neck); b.lip = to(b.lip); b.floor += dy; for (const o of Object.values(b.ops)) if (o.at) o.at = to(o.at); else o.line = o.line.map(to); }

    /* ---------- 部品ごとの網の目 ---------- */

    // 折れ線をなめらかに刻み、「どこまで先か」と「しなう向き」を点ごとに決める
    function curve(q) {
        const line = [];
        for (let i = 0; i < q.length - 1; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)]; for (let m = 0; m < 10; m++) { const t = m / 10, f = (e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t); line.push([f(0), f(1)]); } }
        line.push(q[q.length - 1]); const N = line.length;
        const nor = line.map((_, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
        return (x, y) => {
            let best = 1e9, sum = 0, u = 0, dx = 0, dy = 0; const ds = line.map((l) => (l[0] - x) ** 2 + (l[1] - y) ** 2); for (const d of ds) best = Math.min(best, d);
            for (let i = 0; i < N; i++) { const g = Math.exp(-(ds[i] - best) / 3000); sum += g; u += g * i / (N - 1); dx += g * nor[i][0]; dy += g * nor[i][1]; }
            return [u / sum, dx / sum, dy / sum];
        };
    }

    // 点ごとに「この rig でどう動くか」を用意する
    function ready(rig, layers, at) {
        const bends = {};
        return layers.map(({ name, from, to }) => ({
            name, from, to, head: rig.head[name] !== undefined ? 1 : rig.follow[name] || 0, z: rig.head[name] ?? 0.3, light: !!rig.light?.includes(name), torn: !!rig.grain?.[name],
            ops: (rig.of[name] || [name]).filter((o) => rig.ops[o]).map((o) => {
                const op = rig.ops[o]; if (op.at) return { name: o, at: op.at };
                const fn = bends[o] = bends[o] || curve(op.line), k = new Float32Array((to - from) * 4);
                for (let i = from; i < to; i++) { const [u, dx, dy] = fn(at[i * 2], at[i * 2 + 1]), w = op.both ? S(Math.PI * clamp(u, 0, 1)) : Math.pow(u, 1.25); k.set([u, dx * w, dy * w, 0], (i - from) * 4); }
                return { name: o, k };
            })
        }));
    }

    // 部品の絵を小さく写し、何も描かれていないますを省けるようにする（塗る量が半分ほどになる）
    function sieve(im) {
        try {
            const k = 8, w = Math.ceil(im.width / k), h = Math.ceil(im.height / k), c = document.createElement("canvas"); c.width = w; c.height = h; const q = c.getContext("2d", { willReadFrequently: true }); q.drawImage(im, 0, 0, w, h); const d = q.getImageData(0, 0, w, h).data;
            return (x0, y0, x1, y1) => { for (let y = Math.max(0, Math.floor(y0 / k) - 1); y <= Math.min(h - 1, Math.floor(y1 / k) + 1); y++) for (let x = Math.max(0, Math.floor(x0 / k) - 1); x <= Math.min(w - 1, Math.floor(x1 / k) + 1); x++) if (d[(y * w + x) * 4 + 3]) return true; return false; };
        } catch (e) { return () => true; }
    }

    function weave(rig, book, full) {
        const [TW, TH] = book.size, rest = [], uv = [], mark = [], idx = [], layers = []; let lit = 0;
        for (const [name, ax, ay, aw, ah, x, y, w, h] of book.parts) {
            if (rig.rays?.includes(name)) continue;
            const lined = (rig.of[name] || [name]).some((o) => rig.ops[o]?.line), cx = lined ? 26 : 46, cy = rig.grain?.[name] || cx, nx = Math.max(1, Math.ceil(w / cx)), ny = Math.max(1, Math.ceil(h / cy)), from = rest.length / 2;
            for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { rest.push(x + w * i / nx, y + h * j / ny); uv.push((ax + aw * i / nx) / TW, (ay + ah * j / ny) / TH); mark.push(rig.shine[name] || 0, -9); }
            const L = { name, from, to: rest.length / 2 };
            if (rig.light?.includes(name) && !lit) lit = idx.length;
            for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (!full(ax + aw * i / nx, ay + ah * j / ny, ax + aw * (i + 1) / nx, ay + ah * (j + 1) / ny)) continue; const a = from + j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
            layers.push(L);
        }
        const at = new Float32Array(rest), acts = ready(rig, layers, at);
        for (const L of acts) for (const o of L.ops) { const e = rig.energy?.[o.name]; if (e && o.k) for (let i = L.from; i < L.to; i++) mark[i * 2 + 1] = e[0] + (e[1] - e[0]) * o.k[(i - L.from) * 4]; }
        return { layers, acts, rest: at, uv: new Float32Array(uv), mark: new Float32Array(mark), idx: new Uint16Array(idx), pos: new Float32Array(rest.length / 2 * 3), spot: new Float32Array(rest.length), lit: lit || idx.length };
    }

    // 姿勢 s のとおりに動かした位置を out（x, y）へ
    function place(rig, acts, rest, s, out) {
        const P = s.P, [hx, hy] = rig.neck, feet = rig.floor || 1040, mid = rig.W * rig.waist;
        for (const L of acts) {
            const th = s.tilt * L.head, hc = Math.cos(th), hs = S(th), sx = s.lx * L.head * (9 + 15 * L.z), sy = s.ly * L.head * (5 + 10 * L.z), squeeze = 1 - 0.05 * Math.abs(s.lx) * L.head, swept = !L.light || L.ops.some((o) => o.k);
            const ops = L.ops.map((o) => { const v = P[o.name]; if (v === undefined) return null; if (o.k) return [o, v]; const q = typeof v === "number" ? [v, 0, 0, 1, 1] : v; return [o, null, Math.cos(q[0]), S(q[0]), q[1] || 0, q[2] || 0, q[3] ?? 1, q[4] ?? 1]; });
            for (let k = L.from; k < L.to; k++) {
                const X = rest[k * 2], Y = rest[k * 2 + 1]; let x = X, y = Y;
                for (const o of ops) {
                    if (!o) continue;
                    if (o[1]) { const i = (k - L.from) * 4, e = o[1](o[0].k[i]); x += o[0].k[i + 1] * e; y += o[0].k[i + 2] * e; }
                    else { const [ax, ay] = o[0].at, u = (x - ax) * o[6], v = (y - ay) * o[7]; x = ax + u * o[2] - v * o[3] + o[4]; y = ay + u * o[3] + v * o[2] + o[5]; }
                }
                if (L.torn && s.tear) x += s.tear(Y);
                if (L.head) { const u = (x - hx) * squeeze, v = y - hy; x = hx + u * hc - v * hs + sx; y = hy + u * hs + v * hc + sy; }
                if (swept) {
                    // 胸のふくらみと、足を床に置いたままの上下・左右
                    const up = clamp((feet - Y) / 620, 0, 1), air = s.bob < -14 ? s.bob : 0, chest = Math.exp(-(((X - mid) / (rig.W * 0.28)) ** 2) - ((Y - 400) / 190) ** 2);
                    x += up * up * s.lean + chest * s.breath * (X - mid) * 0.022; y += up * (s.bob - air) + air - up * s.breath * 3;
                }
                out[k * 2] = x; out[k * 2 + 1] = y;
            }
        }
        return out;
    }

    const alphas = (net, s, shift) => { for (const L of net.acts) { const a = s.A[L.name] ?? (L.light ? 0 : 1); for (let k = L.from; k < L.to; k++) { net.pos[k * 3] = net.spot[k * 2] + shift; net.pos[k * 3 + 1] = net.spot[k * 2 + 1]; net.pos[k * 3 + 2] = a; } } return net.pos; };

    /* ---------- 立つ姿と、放つ姿のあいだ ---------- */

    const ALIAS = { wireL1: "torso", wireL2: "torso", wireL3: "torso", lampS: "spine", lampT: "tail" };
    const carry = (q, x, y) => { const c = Math.cos(q[2]) * q[3], d = S(q[2]) * q[3], u = x - q[0], v = y - q[1]; return [q[4] + u * c - v * d, q[5] + u * d + v * c]; };
    const back = (q, x, y) => { const c = Math.cos(q[2]) / q[3], d = S(q[2]) / q[3], u = x - q[4], v = y - q[5]; return [q[0] + u * c + v * d, q[1] - u * d + v * c]; };

    // 相手の姿での位置と、点ごとの角度を用意する。放つ姿の側（far）は逆にたどる
    function link(net, rig, other, tree, turn, far) {
        const n = net.rest.length / 2, twin = new Float32Array(n * 2), spin = new Float32Array(n * 2), fixed = new Set();
        for (const L of net.layers) {
            const rows = turn[ALIAS[L.name] || L.name]; if (!rows) { fixed.add(L.name); for (let k = L.from; k < L.to; k++) { twin[k * 2] = net.rest[k * 2]; twin[k * 2 + 1] = net.rest[k * 2 + 1]; spin[k * 2 + 1] = 1; } continue; }
            for (let k = L.from; k < L.to; k++) {
                const x = net.rest[k * 2], y = net.rest[k * 2 + 1]; let sum = 0, X = 0, Y = 0, a = 0, m = 0, near = 1e9; const ds = rows.map((q) => (x - q[far ? 4 : 0]) ** 2 + (y - q[far ? 5 : 1]) ** 2); for (const d of ds) near = Math.min(near, d);
                rows.forEach((q, i) => { const w = rows.length > 1 ? Math.exp((near - ds[i]) / 2600) : 1; if (w < 0.001) return; const p = far ? back(q, x, y) : carry(q, x, y); sum += w; X += w * p[0]; Y += w * p[1]; a += w * q[2]; m += w * q[3]; });
                twin[k * 2] = X / sum; twin[k * 2 + 1] = Y / sum; spin[k * 2] = a / sum; spin[k * 2 + 1] = m / sum;
            }
        }
        const known = net.layers.filter((L) => !fixed.has(L.name));
        return { twin, spin, fixed, acts: ready(other, known, twin), aside: new Float32Array(n * 2), node: (name) => tree[name] ? name : ALIAS[name] };
    }

    // e = 0 立つ姿、1 放つ姿。関節のつながりを保ったまま、角度で移る（縮まない）
    function morph(net, tie, tree, turn, e, far) {
        const joints = {}, joint = (name) => {
            if (joints[name]) return joints[name];
            const [up, px, py] = tree[name], q = turn[ALIAS[name] || name][0], end = carry(q, px, py); let ax = px + (end[0] - px) * e, ay = py + (end[1] - py) * e;
            if (up) { const J = joint(up), g = carry(J.q, px, py), c = Math.cos(e * J.q[2]), d = S(e * J.q[2]), m = 1 + (J.q[3] - 1) * e, u = (px - J.px) * m, v = (py - J.py) * m; ax = J.ax + u * c - v * d + e * (end[0] - g[0]); ay = J.ay + u * d + v * c + e * (end[1] - g[1]); }
            return joints[name] = { px, py, q, end, ax, ay };
        };
        const { twin, spin, aside, fixed } = tie, { rest, spot } = net;                    // spot … こちらの姿での動き、aside … 相手の姿での動き
        for (const L of net.layers) {
            if (fixed.has(L.name)) continue;
            const J = joint(tie.node(L.name));
            for (let k = L.from; k < L.to; k++) {
                const i = k * 2, X = far ? twin[i] : rest[i], Y = far ? twin[i + 1] : rest[i + 1], X2 = far ? rest[i] : twin[i], Y2 = far ? rest[i + 1] : twin[i + 1], a = spin[i], m = spin[i + 1], u = X - J.px, v = Y - J.py;
                const c1 = Math.cos(a) * m, d1 = S(a) * m, rx = X2 - J.end[0] - (u * c1 - v * d1), ry = Y2 - J.end[1] - (u * d1 + v * c1);
                const c = Math.cos(a * e), d = S(a * e), z = 1 + (m - 1) * e, A = far ? aside : spot, B = far ? spot : aside, sx = (A[i] - X) * (1 - e), sy = (A[i + 1] - Y) * (1 - e);
                const x = J.ax + (u * c - v * d) * z + e * rx + sx * c - sy * d + (B[i] - X2) * e, y = J.ay + (u * d + v * c) * z + e * ry + sx * d + sy * c + (B[i + 1] - Y2) * e;
                spot[i] = x; spot[i + 1] = y;
            }
        }
    }

    /* ---------- 描く ---------- */

    const FLOOR = 1.975 * H;                                                  // 床に映った姿は、ここを境に折り返す
    const VS = `attribute vec3 p;attribute vec2 q,m;uniform vec4 box;uniform float flip;varying vec2 v,n;varying float a;void main(){v=q;n=m;a=p.z;float y=flip>.5?${FLOOR.toFixed(1)}-p.y:p.y;if(flip>.5)a*=clamp((${(1.4 * H).toFixed(1)}-y)/300.,0.,1.);gl_Position=vec4((p.x-box.x)/box.z*2.-1.,1.-(y-box.y)/box.w*2.,0.,1.);}`;
    const FS = `precision highp float;varying vec2 v,n;varying float a;uniform sampler2D tex;uniform float glow,dim;uniform vec2 flow;
        void main(){vec4 c=texture2D(tex,v,-.5);float l=smoothstep(.45,.95,max(c.r,max(c.g,c.b))),f=n.y<-1.?0.:exp(-pow((n.y-flow.x)*7.,2.))*flow.y;
            c.rgb+=c.rgb*l*(glow*n.x*1.5)+vec3(1.,.96,.7)*l*f*c.a;gl_FragColor=min(c,vec4(1.))*a*dim;}`;
    // 二段目：組み上がった一体を貼る。影と本体は一度で、床の映り込みは見える帯だけ
    const VQ = `attribute vec2 p;uniform vec4 box,src;uniform vec2 off,cut;uniform float flip;varying vec2 v;varying float h;void main(){vec2 k=vec2(p.x,mix(cut.x,cut.y,p.y)),a=src.xy+k*src.zw;v=vec2(k.x,1.-k.y);h=a.y;a+=off;if(flip>.5)a.y=${FLOOR.toFixed(1)}-a.y;gl_Position=vec4((a.x-box.x)/box.z*2.-1.,1.-(a.y-box.y)/box.w*2.,0.,1.);}`;
    const FQ = `precision highp float;varying vec2 v;varying float h;uniform sampler2D tex,tex2;uniform vec2 shade;uniform float flip,noise,seed,wide,blend;
        vec4 at(vec2 u){if(u.x<0.||u.x>1.||u.y>1.)return vec4(0.);vec4 c=texture2D(tex,u);return blend>0.?mix(c,texture2D(tex2,u),blend):c;}
        void main(){vec2 u=v;float t=0.;if(noise>0.){float r=floor(h/26.);t=fract(sin(r*12.9898+seed)*43758.5453);if(t>.72)u.x+=(t-.86)*260.*noise*wide;}
            vec4 c=at(u);if(noise>.6&&t>.93)c.rgb=vec3(c.a);
            if(flip>.5)c*=.2*smoothstep(${(0.62 * H).toFixed(1)},${H.toFixed(1)},h);else if(c.a<1.)c.a+=(1.-c.a)*.85*at(u-shade).a;gl_FragColor=c;}`;

    // 空虚（秒）：LEAN かけて放つ姿へ、AIM から溜めて撃ち、BACK から戻りはじめ、DONE で元の姿
    const LEAN = 1.45, AIM = 1.0, BACK = 3.75, DONE = 5.5, glide = (v) => { const x = clamp(v, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };

    // 描く細かさ。追いつかない端末では一段ずつ下げる。いちばん下でも、画面の一画素にぴったり合わせるのでぼけない
    let level = 0; const slowly = [];
    const fineness = (n) => { const d = window.devicePixelRatio || 1; return innerWidth > 700 ? [Math.max(1.5, Math.min(d, 2)), Math.max(1.25, Math.min(d, 1.5)), Math.min(d, 1.5)][n] : [Math.min(d, 1.75), Math.min(d, 1.5), Math.min(d, 1.2)][n]; };
    const pace = (dt) => { if (level > 1) return; slowly.push(dt); if (slowly.length < 45) return; slowly.sort((a, b) => a - b); if (slowly[22] > 0.0225 || slowly[38] > 0.036) level++; slowly.length = 0; };

    function open(id, fig, folder) {
        const rig = RIGS[id], book = window.CONSENTS_PARTS, cv = document.createElement("canvas"), W = rig?.W; cv.className = "live";
        const gl = rig && book && (cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false }) || cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false }));
        if (!gl) return null;
        const two = window.WebGL2RenderingContext && gl instanceof WebGL2RenderingContext;

        const program = (vs, fs, names) => { const pr = gl.createProgram(); for (const [k, t] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, t); gl.compileShader(o); gl.attachShader(pr, o); } gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; return { pr, ...Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(pr, n)])) }; };
        const body = program(VS, FS, ["box", "flip", "glow", "dim", "flow"]), quad = program(VQ, FQ, ["box", "src", "off", "cut", "shade", "flip", "noise", "seed", "wide", "tex2", "blend"]); if (!body || !quad) return null;
        const at = (pr, n) => gl.getAttribLocation(pr.pr, n), fill = (kind, data, how) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, how || gl.STATIC_DRAW); return b; }, aim = (b, l, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); };
        const square = fill(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])), aP = at(body, "p"), aQ = at(body, "q"), aM = at(body, "m"), aS = at(quad, "p");
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const wrap = (min) => [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));

        // 組み上げる紙。姿が移るあいだだけ二枚使い、重ねて混ぜる
        const papers = [0, 1].map(() => ({ tex: gl.createTexture(), desk: gl.createFramebuffer(), w: 0, h: 0 }));
        const size = (p, w, h) => { if (w === p.w && h === p.h) return; p.w = w; p.h = h; gl.bindTexture(gl.TEXTURE_2D, p.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); wrap(gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, p.desk); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, p.tex, 0); };

        // 画面での大きさが元の絵を超えるときだけ、元のベクターから細かく書き出した方（@2）を使う
        const fine = fig.clientHeight * fineness(0) > H * 1.08 && innerWidth > 700 && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096;
        // 部品の一枚を読む。手元のファイルを直接開いたときは絵を渡せない決まりなので、文字にした絵を読む
        const casts = {};
        function cast(name, then) {
            const r = RIGS[name]; let page = fine && book[name + "@2"] ? name + "@2" : name;
            const take = (im) => {
                const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (two) gl.generateMipmap(gl.TEXTURE_2D); wrap(two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
                const net = weave(r, book[page], sieve(im)), c = { rig: r, net, tex, live: fill(gl.ARRAY_BUFFER, net.pos, gl.DYNAMIC_DRAW), uv: fill(gl.ARRAY_BUFFER, net.uv), mark: fill(gl.ARRAY_BUFFER, net.mark), idx: fill(gl.ELEMENT_ARRAY_BUFFER, net.idx), rays: {} };
                for (const [n, x, y, w, h, ...at] of book[page].parts) if (r.rays?.includes(n)) { const k = document.createElement("canvas"); k.width = w; k.height = h; k.getContext("2d").drawImage(im, x, y, w, h, 0, 0, w, h); c.rays[n] = { k, at }; }
                if (name === rig.more) { const A = casts[id]; for (const [a, o, far] of [[A, r, false], [c, rig, true]]) a.tie = link(a.net, a.rig, o, rig.tree, book.turn, far); }
                casts[name] = c; then?.();
            };
            // 先に裏でほどいておくと、渡すときに画面が止まらない
            const load = (src, last) => { const im = new Image(); im.onload = async () => { let b = im; try { await im.decode?.(); if (window.createImageBitmap) b = await createImageBitmap(im, { premultiplyAlpha: "premultiply" }); } catch (e) { b = im; } try { take(b); } catch (e) { if (!last) spare(); } }; im.onerror = () => { if (page !== name) { page = name; load(folder + "parts/" + name + ".webp"); } }; im.src = src; };
            const spare = () => { page = name; const go = () => window.CONSENTS_ART && load(CONSENTS_ART[name], true); if (window.CONSENTS_ART) return go(); const old = document.getElementById("consents-art"), e = old || document.createElement("script"); e.addEventListener("load", go); if (!old) { e.id = "consents-art"; e.src = folder + "../js/consents-art.js"; document.head.appendChild(e); } };
            load(folder + "parts/" + page + ".webp");
        }

        const s = { P: {}, A: {}, lx: 0, ly: 0, lag: 0 }, far = { P: {}, A: {}, lx: 0, ly: 0, lag: 0 }; let vel = 0, slow = 0, wx = 0, wy = 0, turnAt = 0, drawn = "", box = null, fired = false, aimed = 0, fitted = "", w = 0, h = 0, th = 0, tall = 0, left = 0, hop = 0;
        // 画布を、画面の画素の升目にぴったり重ねる。大きさが変わったときだけ
        function fitBox(unit, D) {
            const key = [unit, D, innerWidth, innerHeight].join(); if (key === fitted) return; fitted = key; hop++;
            const d = window.devicePixelRatio || 1, r = fig.getBoundingClientRect(), x0 = Math.round((r.left - W * 0.14 * unit) * d) / d - r.left, y0 = -Math.round(H * 0.15 * unit * d) / d;
            w = Math.round(W * 1.28 * unit * D); h = Math.round(H * 1.53 * unit * D); th = Math.round((H * 1.08 * unit - y0) * D); tall = th / D / unit; left = r.left / unit;
            box = [x0 / unit, y0 / unit, w / D / unit, h / D / unit]; cv.width = w; cv.height = h; cv.style.left = x0 + "px"; cv.style.top = y0 + "px"; cv.style.width = w / D + "px"; cv.style.height = h / D + "px";
        }
        cv.addEventListener("webglcontextlost", (ev) => { ev.preventDefault(); me.ready = false; me.lit = null; fig.classList.remove("has-live"); cv.remove(); });

        const me = {
            ready: false, hit: -99, force: 0, onaim: null, onfire: null,
            draw(ms, dt, look, quiet) {
                if (!me.ready || !fig.clientHeight) return;
                if (!quiet) pace(dt);
                const t = ms / 1000, hit = t - me.hit, unit = fig.clientHeight / H, own = casts[id], gun = !quiet && rig.more && casts[rig.more], on = gun && hit < DONE + 0.2, e = on ? glide(hit / LEAN) * (1 - glide((hit - BACK) / (DONE - BACK))) : 0, D = fineness(level);
                fitBox(unit, D); if (quiet && drawn === fitted) return; drawn = quiet ? fitted : "";
                const room = on ? clamp(innerWidth * 0.34 / unit - left - gun.rig.lip[0], 0, 430) : 0, shift = room * e, slide = shift ? `translateX(${(shift * unit).toFixed(2)}px)` : "";     // 狭い画面では、光線が見えるように右へ寄る
                if (cv.style.transform !== slide) cv.style.transform = slide;
                const fresh = (o) => Object.assign(o, { t, hit, h: hit - AIM, e, bob: 0, lean: 0, breath: 0, tilt: 0, glow: 0, noise: 0, squint: 0, force: 0, flow: [-5, 0], tear: null, P: {}, A: {} });
                fresh(s); fresh(far);
                if (quiet) s.lx = s.ly = s.lag = 0;
                else {
                    // 見る先：カーソルがあればそちら、なければ気まぐれに
                    if (t > turnAt) { turnAt = t + 1 + Math.random() * 9 / (1 + rig.eager); wx = (Math.random() * 2 - 1) * 0.8; wy = (Math.random() * 2 - 1) * 0.5; }
                    const f = 1 - Math.exp(-dt * rig.eager), gx = look.on ? clamp(look.x * rig.reach, -1, 1) : wx * Math.abs(rig.reach), gy = look.on ? clamp(look.y * Math.abs(rig.reach), -1, 1) : wy * Math.abs(rig.reach);
                    s.lx += (gx - s.lx) * f; s.ly += (gy - s.ly) * f;
                    rig.pose(s); s.noise *= 1 - soft(0, 0.05, e);
                    if (e > 0) { far.span = Math.max(1, (left + gun.rig.lip[0] + shift + 240) / 860); gun.rig.pose(far); }
                    // 髪や裾は、頭の動きにばねで遅れてついてくる
                    const drive = s.lx * 0.1 + s.tilt; vel += ((drive - slow) * 60 - vel * 7) * dt; slow += vel * dt; s.lag = clamp(slow - drive, -0.16, 0.16);
                    if (rig.blink) { const c = beat(t + 0.35 * S(t * 0.9), rig.blink, 0.17); s.P.eye = [0, 0, 3 * c, 1, clamp(1 - 0.94 * c - s.squint, 0.06, 1)]; }
                }
                me.force = far.force; 
                if (on && aimed !== me.hit) { aimed = me.hit; me.onaim?.([(left + gun.rig.lip[0] + room) * unit, gun.rig.lip[1] * unit], unit); }
                if (far.force > 0.2 && !fired) { fired = true; me.onfire?.(); } if (!far.force) fired = false;

                // 一段目：部品を重ね順に組み上げる
                const src = [box[0], box[1], box[2], tall], blend = soft(0.25, 0.85, e);
                const arm = (C) => { gl.bindTexture(gl.TEXTURE_2D, C.tex); aim(C.live, aP, 3); aim(C.uv, aQ, 2); aim(C.mark, aM, 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, C.idx); };
                const build = (C, me1, me2, paper, isFar) => {
                    const net = C.net; place(C.rig, net.acts, net.rest, me1, net.spot);
                    if (e > 0 && e < 1) { place(isFar ? rig : gun.rig, C.tie.acts, C.tie.twin, me2, C.tie.aside); morph(net, C.tie, rig.tree, book.turn, e, isFar); }
                    size(paper, w, th); gl.bindFramebuffer(gl.FRAMEBUFFER, paper.desk); gl.viewport(0, 0, w, th); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
                    gl.disableVertexAttribArray(aS); gl.useProgram(body.pr); gl.bindBuffer(gl.ARRAY_BUFFER, C.live); gl.bufferSubData(gl.ARRAY_BUFFER, 0, alphas(net, me1, 0)); arm(C);
                    gl.uniform4f(body.box, ...src); gl.uniform1f(body.flip, 0); gl.uniform1f(body.dim, 1); gl.uniform1f(body.glow, me1.glow); gl.uniform2f(body.flow, me1.flow[0], me1.flow[1]);
                    gl.drawElements(gl.TRIANGLES, net.lit, gl.UNSIGNED_SHORT, 0);
                };
                gl.activeTexture(gl.TEXTURE0);
                if (blend < 1) build(own, s, far, papers[0], false);
                if (blend > 0) build(gun, far, s, papers[1], true);

                // 二段目：床の映り込みと、影をつけた本体。ずらす量は画素の単位にそろえて、ぼかさない
                gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
                gl.useProgram(quad.pr); for (const l of [aP, aQ, aM]) gl.disableVertexAttribArray(l); aim(square, aS, 2);
                const mixing = blend > 0 && blend < 1; gl.uniform1i(quad.tex2, 1); if (mixing) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, papers[1].tex); gl.activeTexture(gl.TEXTURE0); }
                gl.bindTexture(gl.TEXTURE_2D, papers[blend < 1 ? 0 : 1].tex); gl.uniform1f(quad.blend, mixing ? blend : 0);
                gl.uniform4f(quad.box, ...box); gl.uniform4f(quad.src, ...src); gl.uniform1f(quad.noise, s.noise); gl.uniform1f(quad.wide, 1 / box[2]); gl.uniform1f(quad.seed, Math.floor(t * 24) % 97);
                const px = quiet ? 0 : 1 / unit, snap = (v) => Math.round(v * unit * D) / unit / D, bx = snap(look.x * 9 * px), by = snap(look.y * 4 * px), part = (y) => clamp((y - box[1]) / tall, 0, 1);
                gl.uniform2f(quad.shade, (0.026 * W - look.x * 3 * px - bx) / box[2], -(0.011 * H - by) / tall);
                gl.uniform1f(quad.flip, 1); gl.uniform2f(quad.off, bx, 0); gl.uniform2f(quad.cut, part(0.62 * H), 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
                gl.uniform1f(quad.flip, 0); gl.uniform2f(quad.off, bx, by); gl.uniform2f(quad.cut, 0, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
                if (mixing) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); }
                // 体に灯る光は、影を落とさない
                if (blend > 0) { const net = gun.net; gl.disableVertexAttribArray(aS); gl.useProgram(body.pr); arm(gun); gl.uniform1f(body.glow, 0); gl.uniform2f(body.flow, -5, 0); gl.uniform4f(body.box, box[0] - bx, box[1] - by, box[2], box[3]); gl.drawElements(gl.TRIANGLES, net.idx.length - net.lit, gl.UNSIGNED_SHORT, net.lit * 2); }
                me.lit = e > 0 && Object.keys(gun.rays).some((n) => far.A[n] > 0.004) ? { unit, x: (shift + bx) * unit, y: by * unit } : null;
            },

            // 光線を、room 側の紙 g へ描く。x0, y0 … その紙の中での、この一体の左上
            shine(g, x0, y0) {
                const gun = casts[rig.more], L = me.lit;
                for (const flip of [1, 0]) {
                    g.save(); g.translate(x0 + L.x, y0 + L.y); g.scale(L.unit, L.unit); if (flip) { g.translate(0, FLOOR); g.scale(1, -1); }
                    for (const n of gun.rig.rays) {
                        const a = clamp(far.A[n] || 0, 0, 1) * (flip ? 0.13 : 1), q = far.P[n], { k, at } = gun.rays[n], [px, py] = gun.rig.ops[n].at; if (a < 0.004 || !q) continue;
                        g.save(); g.globalAlpha = a; g.translate(px + (q[1] || 0), py + (q[2] || 0)); g.rotate(q[0]); g.scale(q[3] ?? 1, q[4] ?? 1); g.drawImage(k, at[0] - px, at[1] - py, at[2], at[3]); g.restore();
                    }
                    g.restore();
                }
            }
        };
        cast(id, () => { me.ready = true; fig.appendChild(cv); fig.classList.add("has-live"); if (rig.more) setTimeout(() => cast(rig.more), 900); });
        return me;
    }

    window.ConsentsLive = { open };

})();
