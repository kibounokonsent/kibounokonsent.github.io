/* 影の客（2D）。左右対称の輪郭を点で持ち、なめらかな線でつなぐ。
   half: [中心からの幅, 高さ]（上から下へ）。extra: 角や翼などの追加の線。eyes: 目の位置 */
const FIG = {
  tall:  { half: [[0,18],[26,26],[36,62],[31,98],[17,122],[16,158],[44,182],[78,214],[90,280],[98,380],[112,500],[132,600]], eyes: [[13,66]] },
  horn:  { half: [[0,112],[34,118],[50,148],[45,186],[28,210],[36,224],[92,240],[126,284],[132,370],[134,470],[150,600]], eyes: [[19,156]],
           extra: ["M28 126C58 118 92 96 96 56 98 34 90 18 78 8 84 36 74 62 50 78 34 88 20 98 12 116Z"] },
  small: { half: [[0,268],[38,272],[62,302],[62,342],[40,374],[30,386],[56,404],[76,450],[86,520],[102,600]], eyes: [[24,324]],
           extra: ["M30 280C40 262 52 236 58 206 76 236 82 272 66 312Z"] },
  wide:  { half: [[0,152],[28,156],[44,182],[43,208],[66,204],[118,190],[160,222],[178,292],[174,380],[164,470],[184,600]], eyes: [[15,188]],
           extra: ["M84 206C92 188 98 166 104 146 112 162 116 174 122 184 130 166 138 154 148 140 150 162 152 178 156 192 166 184 174 178 186 172 182 194 180 214 176 240Z"] },
  wing:  { half: [[0,120],[27,126],[38,156],[32,190],[18,208],[30,224],[68,240],[86,290],[92,400],[104,500],[124,600]], eyes: [[14,160]],
           extra: ["M44 262C70 220 84 150 78 84 74 56 84 36 98 24 96 58 118 84 142 104 134 112 128 118 126 126 142 150 152 176 154 208 144 208 138 212 134 220 144 262 144 312 134 360 124 344 114 338 104 340 96 400 84 430 70 450Z"] },
  antler:{ half: [[0,142],[25,148],[35,178],[29,214],[16,240],[20,256],[62,270],[90,312],[98,410],[108,505],[128,600]], eyes: [[13,186]],
           extra: ["M12 152C16 128 26 108 40 96 34 78 36 56 46 36 50 56 48 76 54 88 66 82 76 66 78 44 88 62 82 86 66 98 84 98 98 88 108 72 108 94 90 112 62 112 44 118 32 134 26 156Z"] }
};
/* 店主（仮の影）。客の絵とは別に使う */
const FIG_KEYS = Object.keys(FIG);
FIG.satan = { half: [[0,150],[24,154],[35,182],[31,218],[19,246],[20,262],[62,276],[104,292],[116,330],[108,420],[118,520],[150,600]], eyes: [[13,192]],
  extra: ["M14 160C24 132 52 128 78 112 108 92 118 58 100 18 92 48 76 66 54 76 26 88 8 110 6 148Z", "M20 262C34 246 48 226 56 206 66 232 76 258 108 294L60 300Z"] };
/* 特別な客と同僚（仮の影） */
/* ベルゼブブ。背丈は187cm（up＝影の大きさの倍率）。形は仮。作者の絵ができたら差しかえる */
FIG.beel = { up: 1.161, half: [[0,112],[40,117],[66,150],[64,190],[36,216],[46,232],[108,250],[160,306],[180,400],[174,500],[194,600]], eyes: [[33,158],[15,186]],
  extra: ["M70 262C104 206 146 122 188 66 200 136 198 232 164 306 130 322 96 302 70 262Z", "M18 124C24 92 44 64 74 50 62 72 46 94 36 126Z"] };
FIG.mask = { half: [[0,58],[15,78],[40,128],[52,182],[40,222],[31,238],[72,262],[98,330],[106,430],[118,520],[142,600]], eyes: [[18,172]] };
FIG.thin = { half: [[0,40],[18,45],[27,76],[21,106],[10,122],[10,190],[30,214],[54,240],[60,320],[58,430],[70,520],[90,600]], eyes: [[10,74]] };
/* 迷い込んだ人間（仮の影）。背が低く、角も翼もなく、目が光らない */
FIG.human = { half: [[0,206],[14,207],[25,215],[31,232],[33,252],[34,270],[25,277],[13,274],[12,284],[28,292],[47,303],[54,332],[55,376],[51,420],[43,446],[41,500],[39,550],[43,600]], eyes: [[8,243]] };
let figN = 0;
function figure(key, plain) {
  const f = FIG[key], id = "fg" + (++figN);
  const R = f.half.map(([w, y]) => [200 + w, y]), L = f.half.slice(1).reverse().map(([w, y]) => [200 - w, y]);
  const curve = p => p.reduce((s, q, i) => {
    if (!i) return `M${q}`;
    const a = p[i - 2] || p[i - 1], b = p[i - 1], d = p[i + 1] || q, k = 1 / 6;
    return s + `C${(b[0] + (q[0] - a[0]) * k).toFixed(1)} ${(b[1] + (q[1] - a[1]) * k).toFixed(1)} ${(q[0] - (d[0] - b[0]) * k).toFixed(1)} ${(q[1] - (d[1] - b[1]) * k).toFixed(1)} ${q[0]} ${q[1]}`;
  }, "");
  const body = curve(R) + "L" + curve(L.concat([R[0]])).slice(1) + "Z";
  const ex = (f.extra || []).map(d => `<path d="${d}" transform="translate(200 0)"/><path d="${d}" transform="translate(200 0) scale(-1 1)"/>`).join("");
  const shape = `<path d="${body}"/>${ex}`;
  if (plain) return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="768" viewBox="0 0 400 600"><g fill="#fff">${shape}</g></svg>`;   // 3D 用：形だけ
  const eyes = f.eyes.map(([x, y], i) => [1, -1].map(s => `<ellipse class="eye" style="animation-delay:${-(i * .13 + figN % 5)}s" cx="${200 + s * x}" cy="${y}" rx="${i ? 2.6 : 4}" ry="${i ? 2 : 2.8}"/>`).join("")).join("");
  return `<svg class="fig" viewBox="0 0 400 600" aria-hidden="true"><defs>
    <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="600" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#120609"/><stop offset=".55" stop-color="#090304"/><stop offset="1" stop-color="#050203"/></linearGradient>
    <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="600" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb878" stop-opacity=".95"/><stop offset=".45" stop-color="#e0603c" stop-opacity=".65"/><stop offset=".85" stop-color="#a02a24" stop-opacity=".25"/></linearGradient>
    <linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset=".84" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
    <mask id="${id}k"><rect width="400" height="600" fill="url(#${id}m)"/></mask>
    <filter id="${id}w" x="-10%" y="-5%" width="120%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".02 .035" numOctaves="3" seed="${figN}"/><feDisplacementMap in="SourceGraphic" scale="9"/><feGaussianBlur stdDeviation=".7"/></filter></defs>
    <g mask="url(#${id}k)"><g filter="url(#${id}w)"><g fill="none" stroke="url(#${id}b)" stroke-width="5">${shape}</g><g fill="url(#${id}a)">${shape}</g></g>${eyes}</g></svg>`;
}

/* 色のついた絵の客。img＝床と壁の影に使う形、rig＝部品（puppet.js が動かす）、face＝札に使う小さな絵 */
/* 背丈：帽子とツノを除いた頭のてっぺんで、スヴァカ 188cm、キール 182cm（実際の大きさは world.js と puppet.js の tall） */
FIG.suva = { half: [[0, -20], [120, 600]], eyes: [[0, 0]], get img() { return SUVAKA.shape }, get rig() { return SUVAKA }, get face() { return SUVAKA.face } };
/* tone＝絵の明るさ（赤・緑・青）。店の暗さになじむよう、すこし落としている。1 で元の色 */
FIG.keel = { half: [[0, 11], [120, 600]], eyes: [[0, 0]], get img() { return KEELART.shape }, get rig() { return KEELART.by ? KEELART : Object.assign(KEELART, { by: KEEL_RIG, tone: [.72, .635, .60] }) } };
/* カンデラ。wax＝ふだん、waxo＝頭が開いたところ（影の形だけ。絵は同じ部品のまま、骨で開く）。目がないので blank。背丈は、頭のロウのてっぺんで186cm（仮） */
FIG.wax = { blank: 1, half: [[0, 26], [120, 600]], eyes: [[900, 160]], get img() { return WAXART.shape }, get rig() { return WAXART.by ? WAXART : Object.assign(WAXART, { by: WAX_RIG, tone: [.88, .79, .72] }) }, get face() { return WAXART.face } };
FIG.waxo = { blank: 1, half: [[0, 4], [120, 600]], eyes: [[900, 160]], get img() { return WAXART.shapeo } };
/* ラプラス。背丈は、ツノを除いた頭のてっぺんで187cm */
FIG.lap = { half: [[0, 16], [120, 600]], eyes: [[900, 160]], blank: 1, get img() { return LAPART.shape }, get rig() { return LAPART.by ? LAPART : Object.assign(LAPART, { by: LAP_RIG, tone: [1.12, 1.02, 1.04] }) }, get face() { return LAPART.face } };
/* 背丈は、耳とツノを除いた頭のてっぺんで193cm */
FIG.satan = { half: [[0, 3], [120, 600]], eyes: [[0, 0]], get img() { return SATANART.shape }, get rig() { return SATANART.by ? SATANART : Object.assign(SATANART, { by: SATAN_RIG, tone: [.95, .86, .84] }) } };
/* シリウクス。背丈は、耳を除いた頭のてっぺんで176cm。暗い服が闇に沈みきらないよう、すこし明るくしている */
FIG.sir = { half: [[0, 30], [120, 600]], eyes: [[900, 160]], blank: 1, get img() { return SIRART.shape }, get rig() { return SIRART.by ? SIRART : Object.assign(SIRART, { by: SIR_RIG, tone: [1.5, 1.35, 1.4] }) }, get face() { return SIRART.face } };
/* カラミキス。背丈は、ツノを除いた頭のてっぺんで148cm。明るい色なので、店の暗さに合わせて落としている */
FIG.kara = { half: [[0, 30], [120, 600]], eyes: [[900, 160]], blank: 1, get img() { return KARAART.shape }, get rig() { return KARAART.by ? KARAART : Object.assign(KARAART, { by: KARA_RIG, tone: [.50, .525, .43] }) }, get face() { return KARAART.face } };
/* 主人公パウィ。ひとりの場面（solo.js）にだけ出る。背丈は、ツノと頭の毛を除いた頭のてっぺんで157cm */
FIG.pawi = { half: [[0, 62], [120, 600]], eyes: [[900, 160]], blank: 1, get img() { return PAWIART.shape }, get rig() { return PAWIART.by ? PAWIART : Object.assign(PAWIART, { by: PAWI_RIG, tone: [.80, .70, .66] }) }, get face() { return PAWIART.face } };
