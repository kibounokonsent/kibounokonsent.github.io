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
