/* ---------- 気持ち ----------
   せりふの言葉から気持ちを読みとり、姿勢を変える。形は二つ以上あり、続けて同じ形にはしない。数字は、骨の角度（度）や位置のずらし
   共通：le 体の傾き、dy 腰を落とす、fw 身を乗り出す、hx hy hz 顔の向きと首かしげ、ex ey 視線、o まぶた（+で見開き、-で細める）、bo 弾む、sk 細かい首ふり
   せりふごとに決めたいときは、下の READ の言葉を足すか、feel(せりふ, "気持ちの名") と書く */
const FEEL = {
  pick(R, p, em) { const L = R.FEELS[em] || R.FEELS.base; let i = Math.floor(Math.random() * L.length); if (L[i] === p.tm && L.length > 1) i = (i + 1) % L.length; p.em = em; p.tm = L[i]; p.eh = em === "base" ? 5 + Math.random() * 5 : 1e9 },
  read(R, t) { const s = String(t).replace(/<[^>]*>/g, ""); for (const [em, re] of R.READ) if (re.test(s)) return em; return "base" },
  /* ばねで、すこし行きすぎてから止まる */
  step(R, p, talking, dt) {
    if (!p.tm) FEEL.pick(R, p, "base"); if (p.em !== "base" && !talking && (p.eq = (p.eq || 0) + dt) > 1.6) FEEL.pick(R, p, "base"); if (talking) p.eq = 0; if ((p.eh -= dt) < 0) FEEL.pick(R, p, "base");
    const n = Math.max(1, Math.ceil(dt / .02)), h = Math.min(.1, dt) / n; for (const k of R.KEYS) { let x = p.m[k] || 0, v = p.mv[k] || 0; const to = p.tm[k] || 0; for (let i = 0; i < n; i++) { v += ((to - x) * 70 - v * 12.5) * h; x += v * h } p.m[k] = x; p.mv[k] = v } p.P.m = p.m;
  }
};
/* 絵を、部品ごとに骨で動かす（Live2D のように）。いまはスヴァカだけ
   座標は元の SVG の単位（横 236.5、縦 346.4、下向きが正）。部品の並びと切り出しは suvaka.js
   P ＝ 動きの元：hx hy（顔の向き −1〜1） hz（首かしげ） ex ey（視線） o（まぶた 1＝開く） mo（口 0〜1） br（呼吸） sw（体の揺れ）
   joy eat cold hello rage talk（しぐさの強さ 0〜1） */
const SUVA_RIG = (() => {
  const CX = 121.8, HIP = 150, D = Math.PI / 180, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sm = x => (x = cl(x)) * x * (3 - 2 * x), sin = Math.sin;
  /* 腕：[肩, 肘, 手首, 左右（左＝1）] */
  const ARM = { B: [[100, 76], [66, 114], [31, 103], 1], A: [[102, 98], [62, 131], [46, 166], 1], C: [[100, 123], [61, 153], [54, 193], 1], F: [[140, 77], [173, 120], [190, 84], -1], D: [[138, 96], [172, 133], [211, 139], -1], E: [[142, 121], [179, 152], [188, 194], -1] };
  const at = (x, y, r) => { const c = Math.cos(r), s = sin(r); return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y] }, mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  /* 頭の部品：[奥行き, 揺れの根もと, 長さ, 揺れの強さ] */
  const HEAD = { hbL: [-.9, 36, 24, 1.5], hbR: [-.9, 36, 24, 1.5], face: [.15], hsL: [.25, 32, 24, 1.7], hsR: [.25, 32, 24, 1.7], hfR: [.9, 30, 24, 1.3], hfL: [.9, 30, 24, 1.3], hfM: [1.15, 28, 24, 1.0], ewL: [.75], ewR: [.75], eiL: [.8], eiR: [.8], elL: [.85], elR: [.85], ebL: [.75], ebR: [.75], swL: [.65], swR: [.65], slL: [.7], slR: [.7], glL: [.8], glR: [.8], mouth: [.85], hshade: [.5], hweb: [.9, 27, 34, 1.5], brim: [.95], crown: [.25], wing: [.55, 32, -30, .8] };
  function pose(P, t) {
    const m = P.m || {}, bo = (m.bo || 0) * Math.abs(sin(t * 7.5)), lean = (P.sw * .7 + P.joy * 1.1 * sin(t * 2.2) - P.rage * 1.5 + (m.le || 0)) * D, br = P.br, fw = m.fw || 0, sq = P.cold * 2.0 + P.rage * -1.5 + (m.dy || 0) - bo, tr = P.cold * .10 * sin(t * 31) + P.rage * .13 * sin(t * 43), wk = P.wk, st = sin(P.ph), hop = Math.abs(st);
    /* 体のたわみ：足もとは動かず、腰から上へいくほど大きく動く */
    const body = (x, y) => { const w = sm((225 - y) / 90), up = cl((HIP - y) / 75), k = HIP - y; return [x + (P.sw * .6 + st * wk * 2.4) * w + (y < HIP ? sin(lean) * k : 0) + (x - CX) * br * .014 * sm(1 - Math.abs(y - 90) / 45) + (x - CX) * fw * .07 * up + tr * w, y - br * .95 * up + sq * up + (y < HIP ? (1 - Math.cos(lean)) * k : 0) - P.joy * Math.abs(sin(t * 2.2)) * .5 * w - hop * wk * 2.6 * w] };
    const M = {}, ks = Object.keys(ARM); ks.forEach((k, i) => {
      const [s, e, w, q] = ARM[k], f = i * 1.13, [sx, sy] = body(s[0], s[1]);
      /* 蜘蛛の脚のうねり：波が肩から指先へ遅れて伝わる。隣り合う腕は半拍ずらし、ときどき止まって、また動く */
      const g = (i % 2 ? Math.PI : 0) + i * .7, w0 = t * 1.45 + g, v = (.45 + .55 * sm(.5 + .9 * sin(t * .41 + i * 2.1))) * (1 - .4 * P.cold) * (1 + .5 * wk), tw = Math.pow(cl(sin(t * .9 + i * 1.9)), 12) * sin(t * 9 + i);
      let a1 = 5.5 * v * sin(w0), a2 = 13 * v * sin(w0 - 1.05), a3 = 17 * v * sin(w0 - 2.1) + 4 * tw, fg = 6 + 11 * v * sin(w0 - 3.0) + 5 * tw; M[k + "w"] = [w0, v];
      a1 += P.joy * (8 + 3 * sin(t * 3.6 + i * .5)); a2 += P.joy * (6 + 5 * sin(t * 3.6 + i * .5 + .8)); a3 += P.joy * 8 * sin(t * 3.6 + i * .5 + 1.6);
      a1 -= P.cold * 9; a2 -= P.cold * (k === "F" ? -10 : 14); a3 -= P.cold * 12; fg -= P.cold * 9; a2 += P.cold * .5 * sin(t * 29 + i);
      a1 += m[k + 1] || 0; a2 += m[k + 2] || 0; a3 += m[k + 3] || 0; fg += m[k + 4] || 0; a1 += P.rage * 16; a2 += P.rage * (14 + .7 * sin(t * 27 + i)); fg += P.rage * 16;
      if (k === "F") { a1 += P.hello * 9; a2 += P.hello * 13 * sin(t * 5.2); a3 += P.hello * 11 * sin(t * 5.2 - .9); fg += P.hello * 8 }
      if (k === "C" || k === "E") { a1 -= P.eat * 7; a2 += P.eat * 9 * sin(t * 7 + (q > 0 ? 0 : 1.5)); fg -= P.eat * 6 }
      if (k === "B" || k === "D") { a3 += P.talk * 13 * sin(t * 3.1 + i); a2 += P.talk * 6 * sin(t * 2.3 + i * 2); fg += P.talk * 6 }
      const base = at(s[0], s[1], (a1 * q) * D + lean); base[4] += sx - s[0]; base[5] += sy - s[1]; const fo = mul(base, at(e[0], e[1], a2 * q * D)); M[k + "_up"] = base; M[k + "_fo"] = fo; M[k + "_f1"] = mul(fo, at(w[0], w[1], (a3 + fg) * q * D)); M[k + "_f2"] = mul(fo, at(w[0], w[1], (a3 * .7 - fg) * q * D)); M[k] = a1;
    });
    const [nx, ny] = body(CX, 62), hr = lean * .5 + P.hz * D, hc = Math.cos(hr), hs = sin(hr), o = cl(P.o, 0, 1.18), o2 = cl(P.o2 ?? P.o, 0, 1.18), ek = P.joy * .28;
    const head = (x, y, d) => { const X = CX + (x - CX) * (1 - .05 * P.hx * P.hx) + P.hx * d * 3.4, Y = y + P.hy * d * 2.1, a = (X - CX) * (1 + fw * .07), b = (Y - 62) * (1 + fw * .07); return [nx + a * hc - b * hs + tr, ny + a * hs + b * hc] };
    return (n, x, y) => {
      const m = M[n]; if (m && (n.endsWith("_up") || n.endsWith("_fo"))) { /* 骨のあいだも、まっすぐでなく、しなる */ const A = ARM[n[0]], up = n[2] === "u", p = A[up ? 0 : 1], q = A[up ? 1 : 2], bx = q[0] - p[0], by = q[1] - p[1], L = Math.hypot(bx, by), k = cl(((x - p[0]) * bx + (y - p[1]) * by) / (L * L)), [w0, v] = M[n[0] + "w"], z = sin(Math.PI * k) * v * (up ? 2.6 * sin(w0 - .5) : 3.4 * sin(w0 - 1.6)); x += -by / L * z * A[3]; y += bx / L * z * A[3]; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]] }
      if (m && m.length) return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
      const h = HEAD[n]; if (h) {
        if (n === "ewL" || n === "ewR" || n === "eiL" || n === "eiR" || n === "glL" || n === "glR") { if (n[0] !== "e" || n[1] === "i") { x += P.ex * .95; y += P.ey * .35 } y = 45.7 + (y - 45.7) * Math.max(.02, o * (1 - ek)) }
        else if (n === "elL" || n === "elR") { const c = 1 - o * (1 - ek), k = 1 - Math.pow(cl(Math.abs(x - (n === "elL" ? 114.2 : 129.4)) / 6.5), 2); y += c * 2.6 * k; y = y + (44.6 - y) * c * .25 }
        else if (n === "swL" || n === "swR") { y = 47.6 + (y - 47.6) * Math.max(.03, o2); if (o2 > .5) x += P.ex * .12 } else if (n === "slL" || n === "slR") { y = 47.6 + (y - 47.6) * (.35 + .65 * o2) }
        else if (n === "mouth") { const v = y - 50.2; y = 50.2 + v * (.86 + P.mo * .28); x = CX - 1 + (x - CX + 1) * (1 + P.joy * .05 - P.mo * .06) }
        else if (h[1] != null) { const k = cl((y - h[1]) / h[2]), z = k * k; x += (P.hair * 3.2 + sin(t * 1.35 + x * .09) * .5) * z * h[3]; y += sin(t * 1.7 + x * .12) * .22 * z * h[3]; if (n === "wing") { const f = P.joy * 5 * sin(t * 11) + P.rage * 4 + 1.2 * sin(t * 1.4); x += f * z * .5; y -= f * z * .35 } }
        return head(x, y, h[0]);
      }
      if (n === "tail") { const k = cl((y - 130) / 190), z = k * k; x += (P.slow * 6 + sin(t * .9 - k * 2.6) * 2.2 + sin(t * 1.7 - k * 5 + x * .02) * .8 - st * wk * 5) * z; y += sin(t * .9 - k * 2.2 + 1) * 1.1 * z; const w = 1 - k; return [x + (P.sw * .6 + st * wk * 2.4) * w, y - hop * wk * 2.6 * w] }
      if (n === "web") { const k = y < 150 ? cl((y - 76) / 52) : cl((y - 146) / 56); x += (sin(t * 1.1 + y * .05) * .8 + P.hair * 1.4) * k; return body(x, y) }
      if (n === "skL" || n === "skR") { const k = cl((y - 130) / 44); x += (P.slow * 3.2 + sin(t * 1.2 + (n === "skL" ? 0 : .8)) * .9) * k * k; return body(x, y) }
      if (n === "capL" || n === "capR") { /* 袖：中を通っている腕（B・F）が裾から出るよう、腕を上げたぶんだけ袖も持ちあがる。下げたときは、布の重みであまり動かない */
        const q = n === "capL" ? 1 : -1, A = M[q > 0 ? "B" : "F"], up = .2 * A + 1.6 * Math.log(1 + Math.exp((A + 5.5) / 2)), k = sm((y - 64) / 26), r = up * q * D * k, c = Math.cos(r), s = sin(r), sx = q > 0 ? 101 : 139, a = x - sx, b = y - 76; x = sx + a * c - b * s + P.slow * 1.6 * k * (1 - cl(up / 30)); y = 76 + a * s + b * c; return body(x, y) }
      if (n === "furL" || n === "furR") { const c = n === "furL" ? 101 : 142, dx = x - c, dy = y - 66, r = Math.hypot(dx, dy) / 22, z = r * r; x += (sin(t * 1.9 + y * .25) * .42 + P.hair * 1.2) * z; y += sin(t * 1.6 + x * .3) * .34 * z - br * .5; return body(x, y) }
      if (n === "col") { const k = cl((y - 58) / 26); x += P.hair * .7 * k; return body(x, y) } if (n === "neck") { const [a, b] = body(x, y), [c, d] = head(x, y, 0), k = sm((72 - y) / 16); return [a + (c - a) * k, b + (d - b) * k] }
      if (/^(leg|foot)/.test(n)) { /* 足踏み：左右かわるがわる、ひざを曲げて持ちあげる */ const L = n.endsWith("L"), up = Math.max(0, L ? st : -st) * wk, k = cl((y - 150) / 190), b = sm((225 - y) / 90); return [x + (P.sw * .6 + st * wk * 2.4) * b + (L ? -1 : 1) * up * 6 * sin(Math.PI * k), y - up * 20 * k * k - hop * wk * 2.6 * b * (1 - k)] }
      return body(x, y);
    };
  }
  /* 状態を進める。s ＝ 影の客と共通の入れ物（mo 口、ang 怒り、vis …）、look ＝ 見る先の向き（−1〜1） */
  function step(p, s, look, dt, t) {
    const P = p.P, go = (k, v, r) => P[k] += (v - P[k]) * Math.min(1, dt * r); p.t += dt; p.at -= dt; if (p.at < 0) p.act = "";
    for (const k of ["joy", "eat", "cold", "hello", "talk"]) go(k, p.act === k || k === "talk" && p.say ? 1 : 0, 4); go("rage", s.ang, 4); FEEL.step(RIG, p, p.say || s.mo > .02, dt); const m = p.m; go("sw", sin(t * .5) * .45 + sin(t * .31 + 1) * .3, 2); P.wk = s.wk || 0; P.ph = s.ph || 0; P.br = .5 - .5 * Math.cos(t * 1.55);
    p.nl -= dt; if (p.nl < 0) { p.nl = 1.6 + Math.random() * 3.2; const w = Math.random() < .55; p.gx = w ? 0 : (Math.random() - .5) * 1.6; p.gy = w ? 0 : (Math.random() - .5) * 1.0; p.gz = (Math.random() - .5) * 4.5 }
    const e = p.act === "eat", hx0 = P.hx; go("ex", cl(look + p.gx + (m.ex || 0), -1, 1), 9); go("ey", e ? .9 : cl(p.gy + (m.ey || 0), -1, 1), 9); go("hx", cl(look * .7 + p.gx * .55 + (m.hx || 0) + (m.sk || 0) * sin(t * 13), -1, 1), m.sk > .05 ? 14 : 4); go("hy", e ? .85 + .15 * sin(t * 7) : p.gy * .5 + P.rage * .5 + (p.say ? .18 * sin(t * 5.3) : 0) + P.cold * .4 + (m.hy || 0), 5); go("hz", p.gz * .6 + P.joy * 4 * sin(t * 2.2) + (p.act === "hello" ? 5 : 0) + (m.hz || 0), 5);
    p.bl -= dt; if (p.bl < 0) { p.bl = 2.2 + Math.random() * 4.2; if (Math.random() < .2) p.bl = .34 } const op = cl(1 + (m.o || 0), .04, 1.18), lid = b => (b < .17 ? Math.abs(b / .17 * 2 - 1) : 1) * op; P.o = lid(p.bl); P.o2 = lid(p.bl + .07 > .17 && p.bl < .1 ? p.bl + .07 : p.bl > .17 ? 9 : p.bl + .05);
    p.sy -= dt; if (p.sy < 0) { p.sy = .07 + Math.random() * .09; p.sv = .15 + Math.random() * .85 } go("mo", Math.max(p.say ? p.sv : 0, e ? .25 + .25 * sin(t * 9) : 0, Math.min(1, s.mo * 1.2), P.joy * .35), 18);
    /* 遅れて揺れるもの：ばね */
    const f = -(P.hx - hx0) / Math.max(dt, .004) * .5 - (P.sw - p.sw0) / Math.max(dt, .004) * .25; p.sw0 = P.sw; const spr = (a, v, k, c, g) => { p[v] += (g - p[a] * k - p[v] * c) * dt; p[a] = cl(p[a] + p[v] * dt, -1.6, 1.6) }; spr("h", "hv", 60, 5, f * 26); spr("c", "cv", 14, 2.6, f * 9 + s.vx * 14); P.hair = p.h; P.slow = p.c;
  }
  const make = () => ({ P: { hx: 0, hy: 0, hz: 0, ex: 0, ey: 0, o: 1, o2: 1, mo: 0, br: 0, sw: 0, joy: 0, eat: 0, cold: 0, hello: 0, rage: 0, talk: 0, hair: 0, slow: 0, wk: 0, ph: 0 }, t: 0, act: "", at: 0, say: 0, nl: 1, gx: 0, gy: 0, gz: 0, bl: 2, sy: 0, sv: 0, h: 0, hv: 0, c: 0, cv: 0, sw0: 0, m: {}, mv: {}, em: "base", eh: 0 });
  /* 網の目を作る。大きい部品ほど細かく割る */
  function mesh(A) {
    let wb = null; const V = [], uv = [], ix = [], gl = []; for (const [n, x, y, w, h, ax, ay] of A.parts) { const cell = /^(e|s[wl]|gl|mouth)/.test(n) ? 12 : 34, nx = Math.max(2, Math.min(12, Math.ceil(w / cell))), ny = Math.max(2, Math.min(22, Math.ceil(h / cell))), b = V.length; if (n === "web") wb = [ix.length, nx * ny * 6]; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx, c = j / ny; V.push([n, (x + w * a) / A.s, (y + h * c) / A.s]); uv.push((ax + w * a) / A.aw, 1 - (ay + h * c) / A.ah); gl.push(n === "web" ? -1 : /^(ei|gl|sw)/.test(n) ? 1 : 0) } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = b + j * (nx + 1) + i; ix.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2) } } return { V, uv, gl, back: wb ? ix.splice(...wb) : null, ix };
  }
  /* 気持ちごとの姿勢。腕は [肩, 肘, 手首, 指の開き]（+で上げる・開く）。B A C＝向かって左の上・中・下、F D E＝右の上・中・下 */
  const arms = (o, e) => { const r = { ...e }; for (const k in o) for (const q of k) o[k].forEach((v, i) => r[q + (i + 1)] = v); return r };
  const FEELS = {
    base: [{}, arms({ C: [-4, 16, 10, 0], F: [-6, -14, 0, 0] }, { le: -1.5, hz: -4 }), arms({ E: [4, 22, 12, 0], B: [-8, -10, -8, 0] }, { le: 1.5, hz: 4, hx: .2 })],
    greet: [arms({ F: [10, 18, 6, 12], B: [6, 8, 6, 6], AC: [-6, -8, 0, 0] }, { hz: 7, le: 1.6, hy: -.15 }), arms({ B: [16, 34, 14, 12], F: [6, 0, 0, 6], DE: [-6, -8, 0, 0] }, { hz: -7, le: -1.6, hy: -.15 })],
    proud: [arms({ BD: [20, 16, 10, 14], AE: [14, 14, 8, 12], C: [10, 12, 8, 10], F: [12, 6, 0, 12] }, { hy: -.55, le: -1.2, dy: -1.6, o: -.12 }), arms({ F: [14, 14, 6, 14], D: [24, 22, 10, 12], E: [16, 20, 12, 8], B: [-10, -18, -10, 0], AC: [-8, -14, -6, 0] }, { hz: 6, hy: -.35, le: 2.4, hx: .35 })],
    merry: [arms({ BF: [14, 20, 12, 10], AD: [8, 20, 14, 8], CE: [6, 14, 10, 8] }, { bo: 2.4, hz: 6, o: -.45, hy: -.2 }), arms({ BAC: [12, 26, 12, 10], FDE: [-4, -6, 0, 6] }, { bo: 2.0, hz: -8, le: -2.4, o: -.45 })],
    think: [arms({ F: [-14, 26, 22, -6], D: [-12, -22, -10, -4], BAC: [-8, -10, -6, -4] }, { hz: 8, hx: -.45, hy: .3, ex: -.5, o: -.3 }), arms({ B: [-16, -30, -16, -6], A: [-12, -20, -10, -4], FE: [-8, -6, 0, -4] }, { hz: -9, hx: .5, ey: -.8, ex: .5, o: -.15 })],
    ask: [arms({ D: [6, 26, 16, 8], E: [4, 20, 12, 6], B: [-6, -8, 0, 0] }, { hz: 12, fw: .6, le: 2, hx: .25, hy: .15, o: .12 }), arms({ A: [8, 26, 14, 8], C: [6, 22, 12, 6], F: [-6, 8, 0, 0] }, { hz: -12, fw: .6, le: -2, hx: -.25, hy: .15, o: .12 })],
    scold: [arms({ BD: [16, 30, 14, 8], F: [12, -10, 0, 10], AC: [-4, 8, 0, 0], E: [-4, 8, 0, 0] }, { fw: 1, hy: .45, sk: .35, dy: -1.4, o: .1 }), arms({ F: [18, 10, 8, 14], D: [22, 34, 16, 10], BAC: [-12, -24, -12, -4], E: [-8, 0, 0, 0] }, { fw: .9, le: 2.6, hz: 5, hy: .35, sk: .25, o: -.2 })],
    chill: [arms({ BAC: [-16, -30, -20, -10], DE: [-16, -30, -20, -10], F: [-16, -6, 0, -8] }, { dy: 2.6, hy: .5, hz: -5, o: -.3, fw: -.3 }), arms({ BA: [-18, -34, -22, -10], CDE: [-12, -24, -16, -8], F: [-12, 10, 6, -8] }, { dy: 3, hy: .35, hz: 7, le: -2, o: -.4 })],
    warm: [arms({ BD: [-10, -24, -14, -4], AE: [-10, -18, -10, -4], F: [-10, 4, 0, -4] }, { hy: -.4, hz: 7, o: -.78, dy: .6, le: 1.4 }), arms({ BA: [-12, -26, -14, -4], D: [-6, -14, -8, -2], F: [-12, 14, 8, -4] }, { hy: .3, hz: -9, o: -.72, le: -1.6 })],
    sigh: [arms({ BAC: [-14, -16, -8, -6], DE: [-14, -16, -8, -6], F: [-20, -40, -14, -6] }, { dy: 3.6, hy: .65, o: -.45, fw: -.2 }), arms({ BAC: [-10, 6, 18, 8], DE: [-10, 6, 18, 8], F: [-14, -26, 0, 4] }, { dy: 1.6, hz: 10, o: -.4, hx: -.4 })],
    shock: [arms({ BD: [26, 26, 12, 18], AE: [20, 20, 10, 16], C: [14, 16, 8, 14], F: [16, 14, 6, 18] }, { dy: -2.8, fw: -.7, hy: -.35, o: .18 }), arms({ BA: [22, 34, 14, 16], FD: [20, 24, 10, 16], CE: [10, 20, 10, 12] }, { dy: -2.4, le: -3, hz: -6, o: .18, fw: -.5 })]
  };
  const READ = [["scold", /情けない|！！|言ったろう|ベシ|もう待て|二度目|違うじゃないか|べたまえ|がんばりたまえ|入れたんだ/], ["shock", /おおっと|！？|じゃないか！$|炭じゃ|つまり/], ["chill", /寒|冷め|冷たい|ぬるい/], ["merry", /♪|うむうむ|頼むよ！/], ["warm", /美味|大変良い|あったか|良かった|嗚呼|流石|ほぉ/], ["sigh", /仕方ない|まあいい|悪くはない|失礼するよ/], ["greet", /^「?やぁ|いらっしゃ/], ["ask", /[？?]|かね。|たまえ/], ["proud", /私は|見ておく|見られる|味付け|暖かいもの/], ["think", /ふむ|……/]];
  const RIG = { pose, step, make, mesh, CX, H: 346.4, FEELS, READ, KEYS: [...new Set(Object.values(FEELS).flat().flatMap(Object.keys))] };
  return RIG;
})();

/* キール・シャルメナ。座標は元の SVG の左上からの単位（横 189.9、縦 309.1）。部品は keel.js
   口は、開いた絵（mo）と閉じた絵（ms）を、P.mo で切りかえる */
const KEEL_RIG = (() => {
  const CX = 91, HIP = 122, D = Math.PI / 180, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sm = x => (x = cl(x)) * x * (3 - 2 * x), sin = Math.sin, cos = Math.cos;
  const rot = (x, y, cx, cy, r) => { const c = cos(r), s = sin(r), a = x - cx, b = y - cy; return [cx + a * c - b * s, cy + a * s + b * c] };
  /* 頭の部品：[奥行き, 揺れの根もと, 長さ, 揺れの強さ] */
  const HEAD = { hbL: [-.8, 40, 20, 1.2], hbR: [-.8, 40, 20, 1.2], hat: [.35], hornL: [.1], hornR: [.1], earL: [.05], earR: [.05], face: [.2], reds: [.55], fshade: [.6], hf1: [.95, 25, 12, .8], hf2: [1.05, 24, 16, .9], hf3: [1.15, 24, 14, .8], hf4: [.95, 24, 13, .8], hf5: [1.05, 24, 15, .9], hf6: [1.2, 24, 15, .8], ew: [.7], ei: [.75], el: [.85], eb: [.7], mo: [.75], ms: [.75], nose: [1.0] };
  function pose(P, t) {
    const m = P.m || {}, bo = (m.bo || 0) * Math.abs(sin(t * 8.5)), fw = m.fw || 0, lean = (P.sw * .6 + P.joy * 1.1 * sin(t * 2.4) + (m.le || 0)) * D, br = P.br, tk = P.talk, wk = P.wk, st = sin(P.ph);
    const body = (x, y) => { const w = sm((205 - y) / 90), k = HIP - y, up = cl(k / 75); return [x + (P.sw * .7 + st * wk * 2) * w + (k > 0 ? sin(lean) * k : 0) + (x - CX) * br * .013 * sm(1 - Math.abs(y - 78) / 42) + (x - CX) * fw * .07 * up, y + ((m.dy || 0) - bo) * up - br * .85 * up + (k > 0 ? (1 - cos(lean)) * k : 0) - P.joy * Math.abs(sin(t * 2.4)) * .6 * w - Math.abs(st) * wk * 2 * w] };
    /* 右の刃：ふだんは立てて、ゆらりと傾ける。ときどき、研ぎぐあいを確かめるように返す。話すと、刃で調子をとる */
    const tw = Math.pow(cl(sin(t * .37)), 10), aU = (1.2 * sin(t * .8) + tk * 2.4 * sin(t * 3.3) + P.joy * 3 * sin(t * 2.4 + .6) + P.hello * 5 + (m.a1 || 0)) * D, aF = (2.4 * sin(t * .8 - .7) - tw * 9 + tk * 6 * sin(t * 3.3 - .8) + P.joy * 6 * sin(t * 2.4) + P.hello * (8 + 9 * sin(t * 6)) + P.eat * -10 + (m.a2 || 0) + (m.a2s || 0) * sin(t * 7)) * D, aH = (1.6 * sin(t * .8 - 1.4) - tw * 7 + tk * 3 * sin(t * 3.3 - 1.6) + (m.a3 || 0)) * D;
    /* 左の爪：腕はゆっくり、指は手首から先へ波のように */
    const bU = (1.1 * sin(t * .7 + 2) - tk * 1.6 * sin(t * 2.7) - P.joy * 3 + (m.b1 || 0)) * D, bF = (2.2 * sin(t * .7 + 1.2) - tk * 4 * sin(t * 2.7 - .7) - P.joy * 5 * sin(t * 2.4 + 1) - P.eat * 8 * (1 + .4 * sin(t * 8)) + (m.b2 || 0)) * D, bH = (2.5 * sin(t * .7 + .4) + P.eat * 8 * sin(t * 8 + 1) + (m.b3 || 0)) * D;
    const [nx, ny] = body(CX, 50), hr = lean * .5 + P.hz * D, hc = cos(hr), hs = sin(hr), o = cl(P.o, 0, 1.18), open = P.mo > .16;
    const head = (x, y, d) => { const X = CX + (x - CX) * (1 - .05 * P.hx * P.hx) + P.hx * d * 2.6, Y = y + P.hy * d * 1.6, a = (X - CX) * (1 + fw * .07), b = (Y - 50) * (1 + fw * .07); return [nx + a * hc - b * hs, ny + a * hs + b * hc] };
    const arm = (x, y, s, r) => { const [a, b] = rot(x, y, s[0], s[1], r), p = body(s[0], s[1]); return [a + p[0] - s[0], b + p[1] - s[1]] }, SA = [64, 68], EA = [51, 109], SB = [116, 70], EB = [131, 111], WB = [157, 142];
    const RA = [52.5, 95];   // 刃の根もと。腕を傾けると袖が重みで垂れるので、穴の上のふちに寄る（コンセントさんの見本 costume9.svg）
    /* 右の袖口：布なので、腕をどう傾けても縦に垂れたまま */
    const slA = (x, y) => { const h = sm((Math.abs(aF + aU + aH) - 8 * D) / (32 * D)), k = cl((y - 84) / 54), e = arm(EA[0], EA[1], SA, aU); return [x + e[0] - EA[0] + (P.slow * 2.4 + sin(t * 1.0) * .9 + P.arm * 5) * k * k, y + e[1] - EA[1] + 8 * h] };
    /* 左の袖：上の縁は腕についていき、裾は重みで真下へ垂れる。U＝ひじ→手首、H＝手首→裾の先 */
    const slB = (x, y) => { const X = x - EB[0], Y = y - EB[1], q = 30 * 40 + 26 * 21, a = (X * 40 + Y * 21) / q, b = (30 * Y - 26 * X) / q, g = bF + bU, [ux, uy] = rot(30, 26, 0, 0, g), [vx, vy] = rot(-21, 40, 0, 0, g * .12), k = cl(b), e = arm(EB[0], EB[1], SB, bU); return [e[0] + a * ux + b * vx + (P.slow * 2 + sin(t * .9 + 1) * .7 + P.arm * 4) * k * k, e[1] + a * uy + b * vy] };
    return (n, x, y) => {
      const h = HEAD[n]; if (h) {
        if (n === "ew" || n === "ei") { if (n === "ei") { x += P.ex * .75; y += P.ey * .3 } y = 37.3 + (y - 37.3) * Math.max(.02, o * (1 - .22 * P.joy)) }
        else if (n === "el") { const c = 1 - o, k = 1 - Math.pow(cl(Math.abs(x - 82.4) / 6.4), 2); y += c * 2.0 * k; y += (36.9 - y) * c * .35 }
        else if (n === "mo") { if (!open) return head(91, 45, .75); const m = cl(P.mo); y = 43.1 + (y - 43.1) * (.42 + .58 * m); x = CX + (x - CX) * (1.02 - .08 * m) }
        else if (n === "ms") { if (open) return head(91, 45, .75) }
        else if (n === "reds") { x += P.ex * .25; y += P.ey * .15 }
        else if (h[1] != null) { const k = cl((y - h[1]) / h[2]), z = k * k; x += (P.hair * 2.4 + sin(t * 1.3 + x * .1) * .4) * z * h[3] }
        return head(x, y, h[0]);
      }
      if (n === "hsL" || n === "hsR") { const k = cl((y - 29) / 52), a = head(x, y, .6), b = body(x, y), q = sm((k - .25) / .6) * .8, z = k * k; return [a[0] + (b[0] - a[0]) * q + (P.hair * 2.6 + P.slow * 1.6 + sin(t * 1.15 + (n === "hsL" ? 0 : .9)) * .8) * z, a[1] + (b[1] - a[1]) * q] }
      if (n === "hwL" || n === "hwR") { const q = n === "hwL" ? -1 : 1, k = cl((x - CX) * q / 28 - .3), z = k * k; y += (P.hair * q * 2 + sin(t * 1.5 + q) * .7) * z; return head(x, y, -.2) }
      if (n === "A_up") return arm(x, y, SA, aU);
      if (n === "A_bl") { /* 刃の根もとは、どんな姿勢でも袖の穴の上のほう */ const [a, b] = rot(x, y, RA[0], RA[1], aF + aU + aH), k = sm((Math.abs(aF + aU + aH) - 8 * D) / (32 * D)), h = slA(52.4, 95 - 8 * k); return [a + h[0] - RA[0], b + h[1] - RA[1]] }
      if (n === "A_sl") return slA(x, y);
      if (n === "B_up") return arm(x, y, SB, bU);
      if (n === "B_fo" || n === "B_in") return slB(x, y);
      if (n === "B_ha") { /* 手首は、袖の口についていく。下げた手が袖の布に食いこまないよう、内がわへは曲げすぎない */
        const g = bF + bU, G = g > 0 ? g * .5 : g, H = Math.min(bH, g > 0 ? 3 * D : 14 * D), k = cl(Math.hypot(x - WB[0], y - WB[1]) / 38), [a, b] = rot(x, y, WB[0], WB[1], G + H + (sin(t * 1.6 - k * 2.4 + y * .05) * 5 + (m.fg || 0) * (y - WB[1] > 14 ? 1 : -1) * .5 + tk * 5 * sin(t * 4 - k * 2)) * k * D), w = slB(WB[0], WB[1]); return [a + w[0] - WB[0], b + w[1] - WB[1]] }
      if (n === "tail") { /* 根もと（腰の右）から時計まわりに、先へいくほど大きく、遅れて振れる */ let th = Math.atan2(y - 170, x - 86); if (th < -1.25) th += 6.2832; const u = cl((th + .9) / 4.3), z = u * u * (1 + (m.tl || 0)), a = t * 1.0 + (m.tl || 0) * sin(t * 5) * .5 - u * 2.6, b = 1 - u; return [x + (sin(a) * 5 + P.joy * 5 * sin(t * 4 - u * 3)) * z * (x < 86 ? .6 : .3) + P.sw * .7 * b, y + (cos(a) * 7 + P.joy * 6 * cos(t * 4 - u * 3)) * z] }
      if (/^(skirt|sk2)$/.test(n)) { const k = cl((y - 112) / 48); x += (P.slow * 1.8 + sin(t * .95) * .5) * k * k; return body(x, y) }
      if (/^bt/.test(n)) { const k = cl((y - 108) / 60), q = +n[2]; x += (P.slow * 3.2 + sin(t * 1.25 - k * 1.4 + q * .7) * 1.5) * k * k; return body(x, y) }
      if (n === "neck") { const [a, b] = body(x, y), [c, d] = head(x, y, 0), k = sm((60 - y) / 14); return [a + (c - a) * k, b + (d - b) * k] }
      return body(x, y);
    };
  }
  function step(p, s, look, dt, t) {
    FEEL.step(RIG, p, s.mo > .02, dt); const m = p.m, P = p.P, go = (k, v, r) => P[k] += (v - P[k]) * Math.min(1, dt * r); p.t += dt; p.at -= dt; if (p.at < 0) p.act = ""; const e = p.act === "eat", mv = s.mo > .02;
    for (const k of ["joy", "eat", "hello"]) go(k, p.act === k ? 1 : 0, 4); go("talk", mv && !e ? 1 : 0, 4); go("sw", sin(t * .47) * .5 + sin(t * .29 + 1) * .3, 2); P.wk = s.wk || 0; P.ph = s.ph || 0; P.br = .5 - .5 * cos(t * 1.4);
    p.nl -= dt; if (p.nl < 0) { p.nl = 1.4 + Math.random() * 3; const w = Math.random() < .55; p.gx = w ? 0 : (Math.random() - .5) * 1.7; p.gy = w ? 0 : (Math.random() - .5); p.gz = (Math.random() - .5) * 7 }
    const hx0 = P.hx; go("ex", cl(look + p.gx + (m.ex || 0), -1, 1), 10); go("ey", e ? .8 : cl(p.gy + (m.ey || 0), -1, 1), 10); go("hx", cl(look * .7 + p.gx * .6 + (m.hx || 0) + (m.sk || 0) * sin(t * 13), -1, 1), m.sk > .05 ? 14 : 4); go("hy", e ? .7 + .3 * sin(t * 8) : p.gy * .5 + (mv ? .25 * sin(t * 5.1) : 0) + (m.hy || 0), 5); go("hz", p.gz * .6 + P.joy * 5 * sin(t * 2.4) + (p.act === "hello" ? -6 : 0) + (m.hz || 0), 5);
    p.bl -= dt; if (p.bl < 0) { p.bl = 2 + Math.random() * 4; if (Math.random() < .2) p.bl = .32 } P.o = (p.bl < .16 ? Math.abs(p.bl / .16 * 2 - 1) : 1) * cl(1 + (m.o || 0), .04, 1.18);
    /* 口：ふだんから開けて笑っている。話すあいだは、開き具合だけを変える。閉じるのは、噛むときだけ */
    p.sy -= dt; if (p.sy < 0) { p.up = !p.up; p.sy = .08 + Math.random() * .1; p.sv = p.up ? .78 + Math.random() * .32 : .22 + Math.random() * .3 } go("mo", e ? .5 + .5 * sin(t * 11) : mv ? Math.min(1.1, p.sv + (m.mo || 0)) : .7 + .05 * sin(t * 1.4) + P.joy * .2, mv || e ? 20 : 6);
    const f = -(P.hx - hx0) / Math.max(dt, .004) * .5 - (P.sw - p.sw0) / Math.max(dt, .004) * .25; p.sw0 = P.sw; const spr = (a, v, k, c, g) => { p[v] += (g - p[a] * k - p[v] * c) * dt; p[a] = cl(p[a] + p[v] * dt, -1.6, 1.6) }; { const a = ((m.a2 || 0) + (m.b2 || 0)) / 60; P.arm += p.av * dt; p.av += (-P.arm * 40 - p.av * 4) * dt - (a - p.a0) * 2.2; p.a0 = a; P.arm = cl(P.arm, -1, 1) } spr("h", "hv", 60, 5, f * 24); spr("c", "cv", 14, 2.6, f * 9 + s.vx * 14); P.hair = p.h; P.slow = p.c;
  }
  const make = () => ({ P: { hx: 0, hy: 0, hz: 0, ex: 0, ey: 0, o: 1, mo: .7, br: 0, sw: 0, joy: 0, eat: 0, hello: 0, talk: 0, hair: 0, slow: 0, arm: 0, wk: 0, ph: 0 }, t: 0, act: "", at: 0, av: 0, a0: 0, nl: 1, gx: 0, gy: 0, gz: 0, bl: 2, sy: 0, sv: 0, h: 0, hv: 0, c: 0, cv: 0, sw0: 0, m: {}, mv: {}, em: "base", eh: 0 });
  function mesh(A) {
    const V = [], uv = [], ix = [], gl = []; for (const [n, x, y, w, h, ax, ay] of A.parts) { const cell = /^(e|m[os]$|nose|reds)/.test(n) ? 10 : 34, nx = Math.max(2, Math.min(n === "tail" ? 22 : 12, Math.ceil(w / cell))), ny = Math.max(2, Math.min(22, Math.ceil(h / cell))), b = V.length; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx, c = j / ny; V.push([n, (x + w * a) / A.s, (y + h * c) / A.s]); uv.push((ax + w * a) / A.aw, 1 - (ay + h * c) / A.ah); gl.push(n === "reds" ? 1 : n === "ei" ? .6 : 0) } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = b + j * (nx + 1) + i; ix.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2) } } return { V, uv, ix, gl };
  }
  /* 気持ちごとの姿勢。a1 a2 a3＝右の刃の肩・肘・手首、b1 b2 b3＝左の爪の肩・肘・手首（度。+で時計まわり）、a2s＝刃を振る、fg＝指の開き、tl＝しっぽの荒さ */
  const FEELS = {
    base: [{}, { a1: -4, a2: -18, a3: -6, hz: 5, le: 1.5 }, { a2: -34, a3: -8, b1: -4, b2: -14, b3: -8, hz: -5, le: -1.5 }],
    lazy: [{ a1: 6, a2: -104, a3: -14, b2: 14, hz: 11, hy: .5, le: 3, dy: 4, o: -.5 }, { a2: -92, a3: -18, b1: 4, b2: 12, b3: 10, hz: -12, hy: -.25, le: -3.5, dy: 3, o: -.55, ey: .3 }],
    laugh: [{ a1: 8, a2: -30, a2s: 11, b1: -10, b2: -34, b3: -12, fg: 14, hy: -.9, hz: -7, le: -3, bo: 3.4, o: -.45, mo: .5, tl: .8 }, { a1: 4, a2: -66, a2s: 9, b2: 18, b3: 16, fg: 10, hy: .5, hz: 10, le: 4, fw: .7, bo: 3, o: -.35, mo: .5, tl: .8 }],
    angry: [{ a1: 14, a2: -44, a3: -18, b1: -12, b2: -46, b3: -24, fg: 26, fw: 1.3, hy: .5, le: 2.5, dy: -1.5, sk: .3, o: .12, mo: .4, tl: 1.4 }, { a1: 24, a2: -20, a3: -6, a2s: 6, b1: -6, b2: -20, fg: 24, fw: 1.1, hz: -8, hy: .3, le: -3, sk: .25, o: .1, mo: .4, tl: 1.4 }],
    /* 本気で怒らせたとき：刃を顔の前に構えて、にじり寄る。顔に刃がかかるのは、これだけ */
    fury: [{ a1: 6, a2: 22, a3: 16, a2s: 2, b1: -14, b2: -66, b3: -30, fg: 34, fw: 2, hy: .55, hz: -6, le: 2, dy: -1, o: .16, mo: .5, tl: 1.8 }, { a1: 10, a2: 30, a3: 22, a2s: 2, b1: -10, b2: -30, b3: -10, fg: 34, fw: 2.2, hy: .4, hz: 9, le: -2.5, dy: -1, sk: .12, o: .16, mo: .5, tl: 1.8 }],
    tease: [{ a1: 4, a2: -82, a3: 26, b2: -16, b3: -10, fw: .7, hz: -13, hx: .35, le: 3.5, o: -.22, ex: .3 }, { a1: 4, a2: -24, a3: -10, b1: -10, b2: -72, b3: -40, fg: 10, fw: .5, hz: 13, hx: -.3, le: -3, o: -.28, ex: -.3 }],
    order: [{ a1: 12, a2: -72, a3: -16, b2: 8, hz: -5, hy: -.15, le: -2.5, fw: .4 }, { a2: -14, b1: -14, b2: -60, b3: 14, fg: 8, hz: 6, hx: .4, le: 2.5, fw: .4 }],
    think: [{ a2: -100, a3: -10, b1: -8, b2: -84, b3: -46, hx: .3, hz: 8, ex: .5, ey: -.6, o: -.25 }, { a2: -28, a3: -12, b2: 12, hx: .7, hz: -8, ex: .7, hy: .35, o: -.35, dy: 1.5 }],
    shock: [{ a1: 20, a2: -26, a3: -10, b1: -16, b2: -50, b3: -14, fg: 30, fw: -.7, hy: -.4, le: -4, dy: -2.5, o: .18, mo: .5, tl: 1 }, { a1: 10, a2: -60, a3: -20, b1: -12, b2: -26, fg: 26, fw: -.4, hz: 11, hx: -.3, le: -3, dy: -2, o: .18, mo: .4, tl: 1 }],
    glad: [{ a1: 12, a2: -14, a2s: 7, b1: -8, b2: -30, fg: 14, hy: -.45, hz: 6, bo: 1.8, o: -.2, mo: .3, tl: .9 }, { a2: -88, a2s: 5, b1: -10, b2: -64, b3: -20, fg: 8, hz: -9, hy: .25, le: 2.5, bo: 1.4, o: -.3, tl: .9 }]
  };
  const READ = [["laugh", /キキキ|ザマァ/], ["fury", /ノロマァ！|歯をもらう|煮るから|オッセェ|詰まっただろ|関係ねェだろ|殺されんぞ|バァカ！/], ["glad", /ウメェ|イイ肉|上物|ヤルじゃ|やるじゃ|コレだよ|ほめてやる|ウマかった|ゴチソウサン|合格/], ["shock", /ハァ？|ゲェ|ウワ|ゲホ|カッテェ|フきこぼれ|アァもう/], ["lazy", /メンド|疲れ|アー|休み|休憩|座って|フワァ|寝る|フツー|ツマんねェ|ハァ……/], ["angry", /バカ|アホ|グズ|！|ノロマ|チッ|ダッセ|オッセ|クソ|煮るから|揚げるから/], ["order", /ホラ|イイか|サッサ|行け|押せ|押して|よこせ|やれ|かけろ|タダし|「/], ["tease", /ネェ。|ヤルヨォ|サァ。|食ってヤル|オレが食|貸し/], ["shock", /ンァ/], ["think", /……|なんだろう|どんな/], ["think", /シーッ/], ["tease", /[？?]|ヨォ|ナァ|サァ/]];
  const RIG = { pose, step, make, mesh, CX, H: 309.1, tall: 1.945, FEELS, READ, KEYS: [...new Set(Object.values(FEELS).flat().flatMap(Object.keys))] };
  return RIG;
})();

/* サタン（店主）。座標は元の SVG の左上からの単位（横 317、縦 384.5）。部品は tools/satan
   威圧感は、動かないことで出す：体も髪も裾もしっぽも、ひとりでには揺れない。動くのは、まばたき・話す口・目の魔法陣・背中の煙と、気持ちが変わったときの翼だけ。手は、ずっと背中で組んでいる
   目の魔法陣は、虹彩の形で切り抜いて、まつ毛の下で回す（外の文字の輪と、まんなかの紋様は逆まわり）。描くところは world.js の puppet */
const SATAN_RIG = (() => {
  const CX = 158.5, HIP = 170, D = Math.PI / 180, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sm = x => (x = cl(x)) * x * (3 - 2 * x), sin = Math.sin, cos = Math.cos;
  /* 頭の部品：[奥行き, 揺れの根もと, 長さ, 揺れの強さ] */
  const HEAD = { face: [.2], fdark: [.45], fshade: [.6], top: [.4], sdL: [.35], sdR: [.35], ewL: [.75], ewR: [.75], eiL: [.8], eiR: [.8], elL: [.9], elR: [.9], ebL: [.8], ebR: [.8], mouth: [.85], nose: [1.05], hnL: [-.35], hnR: [-.35], spL: [.35], spR: [.35], erL: [-.1], erR: [-.1], bgL: [.95, 36, 14, .6], bgR: [.95, 36, 14, .6], bgM: [1.15, 38, 24, .9], lkL: [.8, 46, 34, 1.5], lkR: [.8, 46, 34, 1.5] };
  const EYE = { L: 151.7, R: 164.05 };
  function pose(P, t) {
    const m = P.m || {}, fw = m.fw || 0, lean = (P.sw * .35 + (m.le || 0)) * D, br = P.br, wk = P.wk, st = sin(P.ph), wg = P.wing;
    const body = (x, y) => { const w = sm((310 - y) / 130), k = HIP - y, up = cl(k / 90); return [x + (P.sw * .4 + st * wk * 2) * w + (k > 0 ? sin(lean) * k : 0) + (x - CX) * br * .012 * sm(1 - Math.abs(y - 105) / 45) + (x - CX) * fw * .07 * up, y + (m.dy || 0) * up - br * .9 * up + (k > 0 ? (1 - cos(lean)) * k : 0) - Math.abs(st) * wk * 2 * w] };
    /* 翼：背中の付け根から開く。先へいくほど遅れてしなる。左右で、ほんのすこし拍子をずらす */
    const wing = (n, x, y) => {
      const q = n[2] === "L" ? -1 : 1, U = n[1] === "U", rx = CX + q * (U ? 26 : 30), ry = U ? 82 : 122, [bx, by] = body(rx, ry), X = (x - rx) * q, Y = y - ry, d = cl(Math.hypot(X, Y) / 190);
      const a = (wg * (U ? 17 : 11) - d * d * P.wlag * 9) * D, s = 1 + .09 * wg, c = cos(a), z = sin(a); return [bx + q * (X * s * c + Y * z), by - X * s * z + Y * c];
    };
    const [nx, ny] = body(CX, 66), hr = lean * .5 + P.hz * D, hc = cos(hr), hs = sin(hr), o = cl(P.o, 0, 1.05);
    const head = (x, y, d) => { const X = CX + (x - CX) * (1 - .05 * P.hx * P.hx) + P.hx * d * 2.5, Y = y + P.hy * d * 1.7, a = (X - CX) * (1 + fw * .07), b = (Y - 66) * (1 + fw * .07); return [nx + a * hc - b * hs, ny + a * hs + b * hc] };
    return (n, x, y) => {
      if (n[0] === "w") return wing(n, x, y);
      const h = HEAD[n]; if (h) {
        const s = n[n.length - 1], q = s === "L" ? -1 : 1;
        if (/^e[wi]/.test(n)) { if (n[1] === "i") { x += P.ex * .42; y += P.ey * .17 } y = 51 + (y - 51) * Math.max(.02, o) }
        else if (/^el/.test(n)) { const c = 1 - Math.min(1, o), k = 1 - Math.pow(cl(Math.abs(x - EYE[s]) / 6.2), 2); y += c * 1.75 * k }
        else if (n === "mouth") { y = 60.85 + (y - 60.85) * (1 + P.mo * 4.6) + P.mo * .35; x = 158.2 + (x - 158.2) * (1 - P.mo * .2) }
        else if (/^er/.test(n)) { /* 耳：ときどき、片方だけ動く */ const a = q * (P["e" + s] * -13 + (m.er || 0)) * D, X = x - (CX + q * 14), Y = y - 44; x = CX + q * 14 + X * cos(a) - Y * sin(a); y = 44 + X * sin(a) + Y * cos(a) }
        else if (h[1] != null) { const k = cl((y - h[1]) / h[2]), z = k * k; x += P.hair * 2.6 * z * h[3] }
        return head(x, y, h[0]);
      }
      if (n === "hbL" || n === "hbR") { const k = cl((y - 44) / 120), a = head(x, y, -.6), b = body(x, y), q = sm((k - .15) / .5), z = k * k, w = Math.abs(x - CX) / 60; return [a[0] + (b[0] - a[0]) * q + (P.hair * 2.4 + P.slow * 2) * z * (.4 + w), a[1] + (b[1] - a[1]) * q] }
      if (n === "tail") { const k = cl((y - 146) / 140), z = k * k, a = k * 2.3 - .6; x += (P.slow * 5 - sin(a) * (4 + 9 * (m.tl || 0))) * z; return body(x, y) }
      if (/^(lin|t[12][LR]|g[LR]|rd[LR])$/.test(n)) { /* 上着の裾：重い布。体が動いたあとから、ゆっくりついてくる。翼を開くと、風でふくらむ */
        const k = cl((y - 150) / 190), z = k * k; x += P.slow * 6 * z + (x - CX) * (.05 * wg + .10 * P.gust + (m.ca || 0) * .06) * z; return body(x, y) }
      if (n === "neck") { const [a, b] = body(x, y), [c, d] = head(x, y, 0), k = sm((78 - y) / 18); return [a + (c - a) * k, b + (d - b) * k] }
      if (/^leg/.test(n)) { const L = n[3] === "L", u = Math.max(0, L ? st : -st) * wk, k = cl((y - 170) / 210), p = body(x, y); return [p[0], p[1] - u * 14 * k * k] }
      return body(x, y);
    };
  }
  function step(p, s, look, dt, t) {
    const P = p.P, go = (k, v, r) => P[k] += (v - P[k]) * Math.min(1, dt * r); p.t += dt; p.at -= dt; if (p.at < 0) p.act = "";
    const mv = p.say || s.mo > .02; FEEL.step(RIG, p, mv, dt * .55); const m = p.m; P.sw = 0; P.wk = s.wk || 0; P.ph = s.ph || 0; P.br = 0;
    /* 翼：ばねで開く。現れたときと、止めに入ったときは、いちど大きく開いてからおさまる */
    { const to = (m.wg || 0) + (p.act === "flare" ? 1.15 : 0), n = Math.max(1, Math.ceil(dt / .02)), h = Math.min(.1, dt) / n; for (let i = 0; i < n; i++) { p.wv += ((to - P.wing) * 15 - p.wv * 5.2) * h; P.wing += p.wv * h } P.wlag = cl(p.wv * .55, -1.4, 1.4); go("gust", Math.abs(p.wv) * .6, 3) }
    P.glow += ((p.act === "flare" ? 1 : m.gw || 0) - P.glow) * Math.min(1, dt * 2.5); P.spin += dt * (.5 + 1.9 * P.glow);
    const hx0 = P.hx; go("ex", cl(look * .8 + p.gx * 1.2 + (m.ex || 0), -1, 1), 7); go("ey", cl(.25 + (m.ey || 0), -1, 1), 5); go("hx", cl(look * .4 + p.gx * .5 + (m.hx || 0), -1, 1), 2); go("hy", -.15 + (m.hy || 0), 3); go("hz", (m.hz || 0) * .5, 2);
    p.bl -= dt; if (p.bl < 0) p.bl = 6 + Math.random() * 7; P.o = (p.bl < .24 ? Math.abs(p.bl / .24 * 2 - 1) : 1) * cl(1 + (m.o || 0), .04, 1.05);
    p.sy -= dt; if (p.sy < 0) { p.up = !p.up; p.sy = .10 + Math.random() * .11; p.sv = p.up ? .45 + Math.random() * .5 : .05 + Math.random() * .15 } go("mo", mv ? p.sv : 0, 15);
    const f = -(P.hx - hx0) / Math.max(dt, .004) * .5 - (P.sw - p.sw0) / Math.max(dt, .004) * .25; p.sw0 = P.sw; const spr = (a, v, k, c, g) => { p[v] += (g - p[a] * k - p[v] * c) * dt; p[a] = cl(p[a] + p[v] * dt, -1.6, 1.6) }; spr("h", "hv", 40, 5, f * 18 - p.wv * 5); spr("c", "cv", 10, 2.6, f * 7 + s.vx * 14); P.hair = p.h; P.slow = p.c;
  }
  const make = () => ({ P: { hx: 0, hy: -.35, hz: 0, ex: 0, ey: .4, o: 1, mo: 0, br: 0, sw: 0, wing: -.55, wlag: 0, gust: 0, glow: 0, spin: 0, eL: 0, eR: 0, hair: 0, slow: 0, wk: 0, ph: 0 }, t: 0, act: "flare", at: 2.6, wv: 0, nl: 2, gx: 0, gz: 0, bl: 4, tL: 4, tR: 7, sy: 0, sv: 0, h: 0, hv: 0, c: 0, cv: 0, sw0: 0, m: {}, mv: {}, em: "base", eh: 0 });
  function mesh(A) {
    const V = [], uv = [], ix = [], gl = [], ci = [], C = { eiR: [164.035, 49.457, 1], eiL: [151.694, 49.457, -1] };
    for (const [n, x, y, w, h, ax, ay, aw, ah, fl] of A.parts) {
      const cell = /^(e|mouth|nose)/.test(n) ? 1 : n[0] === "w" ? 11 : 8, nx = Math.max(2, Math.min(14, Math.ceil(w / cell))), ny = Math.max(2, Math.min(24, Math.ceil(h / cell))), b = V.length, c0 = C[n];
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx, c = j / ny, X = x + w * a, Y = y + h * c; V.push([n, X, Y]); uv.push((ax + aw * (fl ? 1 - a : a)) / A.aw, 1 - (ay + ah * c) / A.ah); gl.push(c0 ? .45 : 0); c0 ? ci.push((X - c0[0]) / A.cr * c0[2], (Y - c0[1]) / A.cr, c0[2]) : ci.push(0, 0, 0) }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = b + j * (nx + 1) + i; ix.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2) }
    }
    /* 目のまわりの光。絵の外なので、画像の何もない角を指しておく */
    for (const n of ["eiR", "eiL"]) { const [x, y] = C[n], b = V.length; for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { V.push([n === "eiR" ? "elR" : "elL", x + a * 7, y + c * 7]); uv.push(.9995, .0005); gl.push(0); ci.push(a, c, 2) } ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3) }
    return { V, uv, ix, gl, ci };
  }
  /* 気持ちごとの姿勢。wg＝翼の開き（0 がふだん、1 で大きく、-0.5 でたたむ）、gw＝目の魔法陣の光と速さ、dy＝背の伸び（-で高く）、fw＝身を乗り出す、ca＝裾のふくらみ */
  const FEELS = {
    base: [{ fw: .5 }],
    stern: [{ wg: .95, gw: 1, dy: -3.5, hy: -.3, fw: .5, ca: 1, tl: 1 }, { wg: .8, gw: 1, dy: -2, fw: .9, hy: .1, o: -.08, ca: 1, tl: 1 }],
    order: [{ wg: .3, gw: .35, hy: -.15, hz: 3, dy: -1.2, fw: .7 }, { wg: .2, gw: .3, hx: .3, ex: -.4, hz: -3, dy: -1, fw: .6 }],
    soft: [{ wg: -.4, hy: .45, o: -.3, hz: 4, dy: 1 }, { wg: -.3, hy: .3, o: -.36, hz: -4, le: -1, dy: .8 }],
    far: [{ wg: -.25, hx: .75, ex: .7, hy: .1, o: -.2, hz: 3, le: 1 }, { wg: -.15, hx: -.7, ex: -.7, hy: -.5, o: -.12, hz: -4, le: -1 }],
    dark: [{ wg: .45, gw: .8, hy: .3, o: -.08, fw: .5, tl: .6 }, { wg: .35, gw: .8, hx: -.4, ex: .5, hy: .25, o: -.2, hz: -5, tl: .6 }],
    think: [{ hx: .35, ex: .6, hy: .15, hz: 3, o: -.18 }, { hx: -.3, ex: -.5, hy: .2, hz: -3, o: -.22 }],
    host: [{ wg: .6, gw: .4, dy: -2.2, hy: -.25, ca: .7 }, { wg: .5, gw: .3, le: 1.2, hz: 4, dy: -1.6, ca: .7 }]
  };
  const READ = [["dark", /リリス|攫|忘れたことは|それでも|ひとつの名/], ["stern", /そこまでだ|品書きに|荒らげるな|席に、戻れ|私が止める|給料から引く|失うのは/], ["far", /^……$|もう上がれ|遠い昔|追い出|その名で|ルシファー|壊した|死骸|古い知り合い/], ["soft", /ご苦労|震えるな|よい店|怪我は|見ていたか|よく、|上出来/], ["host", /舞踏会|行くぞ|乾杯|客は、もう|客席を広げ/], ["order", /[けれえせべ]。|ろ。|来い|運べ|もらう|するな|止めるな/], ["think", /……|だな。|か。/]];
  const RIG = { pose, step, make, mesh, CX, H: 384.5, tall: 2.06, line: [.34, .008, .012], lineW: 1.15, aura: 1, FEELS, READ, KEYS: [...new Set(Object.values(FEELS).flat().flatMap(Object.keys))] };
  return RIG;
})();

/* ロウソクの客。座標は元の SVG の単位（横 107、縦 397.2）。部品は tools/wax
   P.op＝頭の開き（0 閉じている、1 開いている）。ふだんの頭が、いちどふくらんでから割れ、ロウの角と芯が伸びる。
   目も口もないので、気持ちは、うなずき・首かしげ・胸にあてた手・背筋で見せる。P.me＝溶けぐあい（熱い皿を食べたとき）。服の歯車は、時計のように、ひと刻みずつ回る */
const WAX_RIG = (() => {
  const CX = 52, HIP = 158, D = Math.PI / 180, NK = 72, RIM = 41, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sm = x => (x = cl(x)) * x * (3 - 2 * x), sin = Math.sin, cos = Math.cos, mix = (a, b, k) => a + (b - a) * k;
  const rot = (x, y, cx, cy, r) => { const c = cos(r), s = sin(r), a = x - cx, b = y - cy; return [cx + a * c - b * s, cy + a * s + b * c] };
  const SH = [27, 84], EL = [11, 148], WR = [56, 114], SR = [80, 84], ER = [102, 143], WB = [39, 149], GEAR = { wA: [28.3, 90.3, 1], wT: [51.25, 85.55, -1.6], wB: [31.45, 130.85, -1.4] };
  /* 腕。角度は絵の上での向き（度。右が 0、下が 90）。絵のとおり＝話すときの姿勢（右手を胸に、左手を背に）。ほかの場面では、手首の行き先から肩と肘を決める */
  const an = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D, le = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), L0 = [an(SH, EL), an(EL, WR), -65], R0 = [an(SR, ER), an(ER, WB), 202];
  const ik = (S, a, b, W, q) => { const d = Math.min(le(S, W), a + b - .5), g = Math.atan2(W[1] - S[1], W[0] - S[0]) + q * Math.acos(cl((a * a + d * d - b * b) / (2 * a * d), -1, 1)), E = [S[0] + cos(g) * a, S[1] + sin(g) * a]; return [g / D, an(E, W)] };
  const toL = (W, h) => { const [a, f] = ik(SH, le(SH, EL), le(EL, WR), W, 1); return [a - L0[0], f - L0[1], h - L0[2]] }, toR = (W, h) => { const [a, f] = ik(SR, le(SR, ER), le(ER, WB), W, -1); return [a - R0[0], (f + 360) % 360 - R0[1], h - R0[2]] };
  const HL = { talk: [0, 0, 0], rest: toL([40, 157], 3), watch: toL([34, 164], -14), table: toL([37, 163], 2) };
  const HR = { back: [0, 0, 0], hang: [78 - R0[0], 97 - R0[1], 90 - R0[2]], table: toR([70, 168], 184), cheek: [56 - R0[0], 243 - R0[1], 236 - R0[2]] };
  function pose(P, t) {
    const m = P.m || {}, fw = m.fw || 0, bo = (m.bo || 0) * Math.abs(sin(t * 6)), lean = (P.sw * .5 + (m.le || 0)) * D, br = P.br, wk = P.wk, st = sin(P.ph), me = P.me, tr = 0, op = P.op, open = op > .22, e = cl((op - .22) / .78, 0, 1.25), sq = open ? cl(1 - e * 2.2) : cl(op / .22);
    const body = (x, y) => { const w = sm((330 - y) / 150), k = HIP - y, up = cl(k / 90); return [x + (P.sw * .5 + st * wk * 2) * w + (k > 0 ? sin(lean) * k : 0) + (x - CX) * br * .012 * sm(1 - Math.abs(y - 100) / 45) + (x - CX) * fw * .06 * up + tr * w, y + ((m.dy || 0) + me * 2.4 - bo) * up - br * .9 * up + (k > 0 ? (1 - cos(lean)) * k : 0) - Math.abs(st) * wk * 2.2 * w] };
    const [nx, ny] = body(CX, NK), hr = lean * .5 + P.hz * D, hc = cos(hr), hs = sin(hr);
    const head = (x, y, d) => { const X = CX + (x - CX) * (1 - .04 * P.hx * P.hx) * (1 + .05 * me) + P.hx * d * 2.6, Y = NK - (NK - y) * (1 - .10 * me) + P.hy * d * 2, a = (X - CX) * (1 + fw * .06), b = (Y - NK) * (1 + fw * .06); return [nx + a * hc - b * hs + tr, ny + a * hs + b * hc] };
    /* ロウのたれ：下へいくほど、体の動きに遅れて揺れる。溶けると伸びる */
    const drip = (x, y) => { const k = cl((y - 46) / 26), z = k * k; return [x + (P.hair * 2 + sin(t * .9 + x * .2) * .25) * z, y + (me * (6 + 3 * sin(x * .7)) + .5 + .5 * sin(t * .5 + x * .3)) * z] };
    const swell = (x, y) => { const k = cl((RIM + 14 - y) / 34); return [CX + (x - CX) * (1 + sq * .12 * k), y - sq * 3.6 * k] };
    const hid = () => head(CX, 60, 0);
    const lm = (.7 * sin(t * .7) + (m.a1 || 0)) * D, la = P.ax[0] * D + lm, lf = P.ax[1] * D + lm + (.9 * sin(t * .7 - .8) + P.talk * 1.1 * sin(t * 1.5) + (m.a2 || 0)) * D, lh = P.ax[2] * D + lf - P.ax[1] * D + (1.2 * sin(t * .7 - 1.5) + P.talk * 1.8 * sin(t * 1.5 - .9) + (m.a3 || 0)) * D, ra = (P.ax[3] - .6 * sin(t * .7 + .6)) * D, rf = (P.ax[4] - .9 * sin(t * .7) * P.free) * D, rh = (P.ax[5] - 1.2 * sin(t * .7 - .7) * P.free) * D;
    const at = (x, y, c, r, p) => { const [a, b] = rot(x, y, c[0], c[1], r); return [a + p[0] - c[0], b + p[1] - c[1]] };
    const arm = (x, y) => at(x, y, SH, la, body(SH[0], SH[1])), fore = (x, y) => at(x, y, EL, lf, arm(EL[0], EL[1])), armR = (x, y) => at(x, y, SR, ra, body(SR[0], SR[1])), foreR = (x, y) => at(x, y, ER, rf, armR(ER[0], ER[1]));
    const leg = (x, y, L) => { const u = Math.max(0, L ? st : -st) * wk, k = cl((y - 160) / 220), p = body(x, y); return [p[0], p[1] - u * 13 * k * k] };
    return (n, x, y) => {
      if (n === "hC") return open ? hid() : head(...swell(x, y), .2);
      if (n === "cap") { if (open) return hid(); [x, y] = swell(...drip(x, y)); return head(x, y, .55) }
      if (n === "wk") { if (open) return hid(); const k = cl((30 - y) / 13); x += (P.hair * 1.4 + 0) * k; y -= sq * 3.6; return head(x, y + me * 2.5 * k, .45) }
      if (n === "hO") return open ? head(...swell(x, y), .2) : hid();
      if (n === "cO") { if (!open) return hid(); if (y >= RIM) { [x, y] = swell(...drip(x, y)); return head(x, y, .55) }
        /* ロウの角：縁から外へひらく。先は遅れて、海のもののようにゆらめく */
        const h = (RIM - y) / RIM, q = x < CX ? -1 : 1, f = Math.abs(x - CX) / 37, w = t * 1.3 + (q > 0 ? 1.1 : 0), b = P.bite; x = CX + (x - CX) * mix(1 - .72 * h, 1, e) * (1 + .1 * sq) + q * (sin(w - h * 2.6) * 1.5 + b * -7 * h) * h * e; y = RIM - (RIM - y) * mix(.08, 1, e) * (1 - .12 * b) + sin(w * 1.25 - f * 3 + 1) * 1.3 * f * h * e; return head(x, y, .5) }
      if (n === "in") { if (!open) return hid(); /* 芯：なかから伸びる。食べるときは、前へ突き出す */ const h = cl((45 - y) / 44), b = P.bite, a = t * 1.7 - h * 2.8; x = CX + .7 + (x - CX - .7) * mix(.4, 1, e) + (sin(a) * 1.9 + sin(t * 2.6 - h * 4) * .6) * h * e; y = 45 - (45 - y) * Math.max(0, e) * (1 + .03 * sin(t * 1.9) + .14 * b); return head(x, y, .35 + b * .2) }
      if (GEAR[n]) { const [cx, cy, s] = GEAR[n], [a, b] = rot(x, y, cx, cy, P.tick * 45 * D * s), p = body(cx, cy); return [a + p[0] - cx, b + p[1] - cy] }
      if (n === "uL") return arm(x, y);
      if (n === "fo") return fore(x, y);
      if (n === "ha" || n === "th") { const k = cl(Math.hypot(x - WR[0], y - WR[1]) / 42); return at(x, y, WR, lh + ((m.fg || 0) * k + sin(t * .9 - k * 2) * 1.2 * k) * D, fore(WR[0], WR[1])) }
      if (n === "uR") return armR(x, y);
      /* 左腕は、背にまわしているとき（bf bh）と、体の前に出しているとき（bF bH）で、重なりの順がちがう */
      if (n === "bf" || n === "bF") return (n === "bF") === !!P.lay ? foreR(x, y) : hid();
      if (n === "bh" || n === "bH") { if ((n === "bH") !== !!P.lay) return hid(); const k = cl(Math.hypot(x - WB[0], y - WB[1]) / 42); return at(x, y, WB, rh + sin(t * .9 - k * 2 + 1) * 1.6 * k * P.free * D, foreR(WB[0], WB[1])) }
      if (n === "tie") { const k = cl((y - 84) / 26); x += P.slow * 2.2 * k * k; return body(x, y) }
      if (n === "vL" || n === "sh") { const k = cl((y - 148) / 34); x += P.slow * 1.5 * k * k; return body(x, y) }
      if (/^[sgt][LR]$/.test(n)) return leg(x, y, n[1] === "L");
      return body(x, y);
    };
  }
  const st0 = a => sin(a || 0);
  function step(p, s, look, dt, t) {
    const P = p.P, mv = !!p.say, go = (k, v, r) => P[k] += (v - P[k]) * Math.min(1, dt * r); p.t += dt; p.at -= dt; if (p.at < 0) p.act = ""; FEEL.step(RIG, p, mv, dt * .8); const m = p.m;
    go("sw", sin(t * .41) * .35, 1.5); go("talk", mv ? 1 : 0, 4); go("me", p.act === "melt" ? 1 : m.me || 0, p.act === "melt" ? 1.1 : .7); P.wk = s.wk || 0; P.ph = s.ph || 0; P.br = .5 - .5 * cos(t * 1.1);
    { const to = p.open ? 1 : 0, n = Math.max(1, Math.ceil(dt / .02)), h = Math.min(.1, dt) / n; for (let i = 0; i < n; i++) { p.ov += ((to - P.op) * (to ? 26 : 24) - p.ov * (to ? 8.2 : 9.4)) * h; P.op = cl(P.op + p.ov * h, 0, 1.22) } }
    /* 食べる：開いているあいだ、二度ほど、ぐっとかぶりつく */
    go("bite", p.act === "eat" && P.op > .8 ? Math.pow(cl(sin(t * 2.6) * 1.1), 2) : 0, 6);
    { const f = t * .8, k = Math.floor(f), u = cl((f - k) * 7); P.tick = k + u * u * (3 - 2 * u) + .10 * sin(u * Math.PI) }
    /* 腕：人と話すあいだは絵の姿勢。立って待つときは、右手をみぞおちの下に、左手を背に（腕は垂らさない）。熱いと、溶けた頭にそっと左手をそえる（ひかえめな人なので、どの動きも小さく、ゆっくり）。席では卓に手を重ね、ひまなときは懐中時計を見たり、立ったまま手を組んだりする */
    p.tk = mv || p.hold ? 3.2 : p.tk - dt; p.it -= dt; const sit = !!s.seat; if (p.it < 0) { const k = p.idle; p.idle = k ? "" : Math.random() < .6 ? "watch" : sit ? "" : "table"; p.it = k ? 5 + Math.random() * 6 : 3.6 + Math.random() * 2 }
    const hot = p.act === "melt" && p.at > 0, chat = p.tk > 0 && !hot, go_ = P.wk > .2, eat = p.act === "eat" || P.op > .3; if (chat || hot || go_ || eat) { p.idle = ""; p.it = Math.max(p.it, 2.5) }
    const l = hot || chat ? "talk" : eat && sit ? "table" : p.idle || (sit ? "table" : "rest"), r = hot ? "cheek" : chat ? "back" : sit || p.idle === "table" ? "table" : "back", fr = r === "back" ? 0 : 1, near = Math.abs(P.ax[4] - HR.hang[1]) < 26; if (fr !== P.lay && near) P.lay = fr; const A = [...HL[l], ...(fr !== P.lay ? HR.hang : HR[r])];
    if (l === "rest") { A[0] += st0(P.ph) * 1.5 * P.wk; A[1] += st0(P.ph) * 2 * P.wk }
    { const n = Math.max(1, Math.ceil(dt / .02)), h = Math.min(.1, dt) / n; for (let q = 0; q < n; q++) for (let i = 0; i < 6; i++) { const k = [13, 11, 13][i % 3]; p.av[i] += ((A[i] - P.ax[i]) * k - p.av[i] * 1.9 * Math.sqrt(k)) * h; P.ax[i] += p.av[i] * h } } go("free", r === "back" ? 0 : 1, 3);
    const wt = p.idle === "watch" && !chat && !hot ? 1 : 0; go("peek", wt, 3);
    p.nl -= dt; if (p.nl < 0) { p.nl = 3 + Math.random() * 4; const w = Math.random() < .6; p.gx = w ? 0 : (Math.random() - .5) * .6; p.gz = (Math.random() - .5) * 2.4 }
    const hx0 = P.hx; go("hx", cl((look * .6 + p.gx) * (1 - P.peek) + P.peek * .3 + (m.hx || 0), -1, 1), 3); go("hy", (mv ? .14 * sin(t * 1.8) : 0) + P.bite * .8 + P.peek * 1.3 + (m.hy || 0), 6); go("hz", p.gz * .5 + (mv ? .6 * sin(t * 1.1) : 0) + (m.hz || 0) + P.bite * 1.5 + P.peek * 7, 4);
    const f = -(P.hx - hx0) / Math.max(dt, .004) * .5; const spr = (a, v, k, c, g) => { p[v] += (g - p[a] * k - p[v] * c) * dt; p[a] = cl(p[a] + p[v] * dt, -1.6, 1.6) }; spr("h", "hv", 50, 5, f * 20 + (P.hz - p.z0) / Math.max(dt, .004) * -.4 + s.vx * 10); p.z0 = P.hz; spr("c", "cv", 14, 2.8, f * 6 + s.vx * 14); P.hair = p.h; P.slow = p.c;
  }
  const make = () => ({ P: { hx: 0, hy: 0, hz: 0, br: 0, sw: 0, talk: 0, op: 0, me: 0, bite: 0, tick: 0, hair: 0, slow: 0, wk: 0, ph: 0, ax: [0, 0, 0, 0, 0, 0], lay: 0, free: 0, peek: 0 }, av: [0, 0, 0, 0, 0, 0], tk: 0, hold: 0, idle: "", it: 4, open: 0, ov: 0, t: 0, act: "", at: 0, nl: 2, gx: 0, gz: 0, z0: 0, h: 0, hv: 0, c: 0, cv: 0, m: {}, mv: {}, em: "base", eh: 0 });
  function mesh(A) {
    const V = [], uv = [], ix = [], gl = []; for (const [n, x, y, w, h, ax, ay, aw, ah] of A.parts.flatMap(q => q[0] === "co" ? [q, ...["bh", "bf"].map((k, i) => [["bH", "bF"][i], ...A.parts.find(o => o[0] === k).slice(1)])] : [q])) { const cell = /^(cO|in|cap)$/.test(n) ? 3.4 : /^w/.test(n) ? 7 : 9, nx = Math.max(2, Math.min(24, Math.ceil(w / cell))), ny = Math.max(2, Math.min(24, Math.ceil(h / cell))), b = V.length; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx, c = j / ny; V.push([n, x + w * a, y + h * c]); uv.push((ax + aw * a) / A.aw, 1 - (ay + ah * c) / A.ah); gl.push(0) } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = b + j * (nx + 1) + i; ix.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2) } } return { V, uv, ix, gl };
  }
  /* 気持ちごとの姿勢。a1 a2 a3＝胸にあてた手の、肩・肘・手首（度。+で胸からおりる）、fg＝指、dy＝腰を落とす、me＝溶けぐあい */
  const FEELS = {
    base: [{}, { hz: 3.5, le: .5 }, { hz: -3, a2: 2, a3: -3 }],
    bow: [{ le: 6, fw: 1, hy: 1, a2: 5, a3: 3, dy: 2 }, { le: 5, fw: .8, hy: .9, hz: 3, a2: 3, dy: 1.6 }],
    glad: [{ hy: .3, hz: 3.5, a2: -2, le: 1.5, fw: .3 }, { hy: .4, hz: -3, a3: -3, le: 1.5, fw: .3 }],
    shy: [{ hy: .7, hz: -4, hx: -.2, a3: 3, dy: 1.6, le: -.8 }, { hy: .6, hz: 4, hx: .25, a2: -2, dy: 1.4, le: .8 }],
    hot: [{ hy: .5, hz: -4, le: -1.5, dy: 1, me: .7 }, { hy: .6, hz: 4, le: 1.2, dy: 1.2, me: .7 }],
    sad: [{ hy: .9, hz: 3.5, dy: 2.6, le: 1, a3: 3, me: .25 }, { hy: .9, hz: -4, dy: 2.4, le: -1, me: .25 }],
    ask: [{ hz: 4.5, hx: .2, fw: .3, a3: -3 }, { hz: -4.5, hx: -.2, fw: .3, a3: 3 }]
  };
  const READ = [["hot", /熱っ/], ["sad", /溶けてしまい|すみません|休みます|いいんです|違うよう|帰ったほう|かまいませんので|大丈夫/], ["glad", /おいしい|覚えていて|溶けずに|よかった|来て、|食べるんですよ/], ["bow", /ありがとう|おや|こんばんは|お願い|ごちそうさま|しまっておき/], ["shy", /言いだせ|できれば|お手数|おどろかせ|せっかく|待つのは/], ["ask", /か[。？]|ますか|よく、聞かれ/]];
  const RIG = { pose, step, make, mesh, CX, H: 397.2, tall: 1.975, FEELS, READ, KEYS: [...new Set(Object.values(FEELS).flat().flatMap(Object.keys))] };
  return RIG;
})();
