/* =========================================================
   トルサ図書館：館内の画面まわり
   ---------------------------------------------------------
   1. 入口の扉 … 半分ひらいた扉のむこうに窓が見え、「入館する」でひらいて中へ入る
   2. 館内図   … 部屋の並び・いまいる場所・まだ読んでいない本の数。部屋を押すと転送、本を押すとそこまで歩く
   3. トルサ   … 扉や手に取れる本がうしろに隠れるとき、少し右へよける

   見た目は css/hall-ui.css。館内図の部屋の位置は、下の PLAN（横・縦・幅・高さ。どれも％）。
   このファイルが読めなくても、館内は歩けます（入口は今までの見た目、館内図は開きません）。
   ========================================================= */
window.TorsaHallUI = (K) => {
  "use strict";
  const { $, esc, cam, reduced } = K, body = document.body;

  /* ---------- 1. 入口の扉 ---------- */
  const portal = $("portal");
  // 扉1枚ぶん（左）。右は左右をひっくり返して使う。絵は館内の扉（end_door）と同じ、板張り・真鍮の帯・輪の取っ手
  const leaf = (side) => `<div class="pt-leaf ${side}"><svg viewBox="0 0 240 810" preserveAspectRatio="none"><defs>
      <clipPath id="pc${side}"><path d="M0 810V240A240 240 0 0 1 240 0V810Z"/></clipPath>
      <linearGradient id="pw${side}" x2="0" y2="1"><stop offset="0" stop-color="#7a5236"/><stop offset=".55" stop-color="#65422c"/><stop offset="1" stop-color="#442a1c"/></linearGradient>
      <linearGradient id="pr${side}" x2=".4" y2="1"><stop offset="0" stop-color="#d9a877" stop-opacity=".4"/><stop offset=".5" stop-color="#8a5c3c" stop-opacity=".15"/><stop offset="1" stop-color="#1c0f18" stop-opacity=".35"/></linearGradient><linearGradient id="pq${side}" x2=".25" y2="1"><stop offset="0" stop-color="#24131a"/><stop offset=".5" stop-color="#4e3122"/><stop offset="1" stop-color="#c4935f"/></linearGradient><linearGradient id="pp${side}" x2=".3" y2="1"><stop offset="0" stop-color="#9b6d49"/><stop offset=".5" stop-color="#6b452d"/><stop offset="1" stop-color="#3c2320"/></linearGradient><linearGradient id="pg${side}" x2=".15" y2="1"><stop offset="0" stop-color="#8b6225"/><stop offset=".25" stop-color="#ffeab4"/><stop offset=".55" stop-color="#d2a24e"/><stop offset="1" stop-color="#6d4a1d"/></linearGradient><radialGradient id="pb${side}" cx=".35" cy=".3"><stop offset="0" stop-color="#fff6d6"/><stop offset=".5" stop-color="#dcb05c"/><stop offset="1" stop-color="#6d4a1d"/></radialGradient><linearGradient id="pn${side}" x2="0" y2="1"><stop offset="0" stop-color="#12080f" stop-opacity=".55"/><stop offset="1" stop-color="#12080f" stop-opacity="0"/></linearGradient><linearGradient id="ps${side}"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".3" stop-color="#000" stop-opacity=".08"/><stop offset=".86" stop-color="#ffe2a0" stop-opacity=".04"/><stop offset="1" stop-color="#ffe2a0" stop-opacity=".5"/></linearGradient></defs>
    <g clip-path="url(#pc${side})"><rect width="240" height="810" fill="url(#pw${side})"/>
      ${[48, 96, 144, 192].map((x) => `<path d="M${x} 0V810" stroke="#2f1c12" stroke-width="2.4" opacity=".65"/><path d="M${x + 2.4} 0V810" stroke="#b98a5c" stroke-width="1" opacity=".28"/>`).join("")}
      <path d="M22 810V244A218 218 0 0 1 226 26V810Z" fill="url(#pr${side})"/>
      ${[[286, 148], [560, 206]].map(([y, h]) => `<rect x="42" y="${y - 4}" width="160" height="${h + 8}" rx="7" fill="url(#pq${side})"/><rect x="52" y="${y + 6}" width="140" height="${h - 12}" rx="4" fill="url(#pp${side})"/>`).join("")}
      <path d="M122 336q0 24 30 24q-30 0-30 24q0-24-30-24q30 0 30-24Z" fill="url(#pg${side})"/><path d="M122 624q0 39 40 39q-40 0-40 39q0-39-40-39q40 0 40-39Z" fill="url(#pg${side})"/>
      ${[232, 470, 782].map((y) => `<rect y="${y + 14}" width="240" height="10" fill="url(#pn${side})"/><rect y="${y}" width="240" height="17" fill="url(#pg${side})"/>${[20, 66, 112, 158, 204].map((x) => `<circle cx="${x}" cy="${y + 8.5}" r="4" fill="url(#pb${side})"/>`).join("")}`).join("")}
      <circle cx="206" cy="526" r="19" fill="none" stroke="url(#pg${side})" stroke-width="6"/><circle cx="206" cy="506" r="8" fill="url(#pb${side})"/>
      <rect width="240" height="810" fill="url(#ps${side})"/></g></svg></div>`;
  const HOLE = "M60 900V330A240 240 0 0 1 540 330V900Z";
  const lamp = (x) => `<g transform="translate(${x} 430)"><circle r="150" fill="url(#ptLamp)"/><path d="M-2.500-86h5v42h-5zM-16-89h32v6h-32z" fill="url(#ptGold)"/><path d="M-22-40H22L15-52H-15Z" fill="url(#ptGold)"/><path d="M-17-40H17L22 14H-22Z" fill="url(#ptPane)"/><path d="M0-24q9 15 0 27q-9-12 0-27Z" fill="#fff8df"/><path d="M-25 14H25L17 26H-17Z" fill="url(#ptGold)"/></g>`;
  if (portal) {
    portal.innerHTML = `<div class="pt-light"></div>
      <div class="pt-doors">${leaf("l")}${leaf("r")}</div>
      <svg class="pt-wall" viewBox="0 0 600 900" aria-hidden="true"><defs>
        <linearGradient id="ptGold"><stop offset="0" stop-color="#7a5520"/><stop offset=".3" stop-color="#ffeab4"/><stop offset=".6" stop-color="#c8943f"/><stop offset="1" stop-color="#5f4019"/></linearGradient><radialGradient id="ptPane" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="#fffbe6"/><stop offset=".5" stop-color="#ffdc8e"/><stop offset="1" stop-color="#c47f34"/></radialGradient><linearGradient id="ptPan" x2=".2" y2="1"><stop offset="0" stop-color="#1e1016"/><stop offset=".55" stop-color="#3f281d"/><stop offset="1" stop-color="#a87a50"/></linearGradient><linearGradient id="ptPan2" x2=".25" y2="1"><stop offset="0" stop-color="#7b553b"/><stop offset="1" stop-color="#3a2320"/></linearGradient><linearGradient id="ptDado" x2="0" y2="1"><stop offset="0" stop-color="#7a5439"/><stop offset=".3" stop-color="#543626"/><stop offset="1" stop-color="#2c1a1a"/></linearGradient><linearGradient id="ptWall" x2="0" y2="1"><stop offset="0" stop-color="#0b0f2c"/><stop offset=".55" stop-color="#151b46"/><stop offset="1" stop-color="#0c1030"/></linearGradient>
        <radialGradient id="ptLamp"><stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset=".45" stop-color="#ffc870" stop-opacity=".14"/><stop offset="1" stop-color="#ffc870" stop-opacity="0"/></radialGradient>
        <linearGradient id="ptFrame"><stop offset="0" stop-color="#5a3b27"/><stop offset=".08" stop-color="#b3835a"/><stop offset=".5" stop-color="#c99a6e"/><stop offset=".92" stop-color="#a37650"/><stop offset="1" stop-color="#4d3120"/></linearGradient>
        <pattern id="ptPat" width="96" height="112" patternUnits="userSpaceOnUse"><path d="M48 8C76 30 76 82 48 104C20 82 20 30 48 8ZM0 64C28 86 28 138 0 160M96 64C68 86 68 138 96 160M0-48C28-26 28 26 0 48M96-48C68-26 68 26 96 48" fill="none" stroke="#5a68b4" stroke-width="1.3" opacity=".26"/><path d="M48 42q0 14 10 14q-10 0-10 14q0-14-10-14q10 0 10-14ZM0-8q0 8 6 8q-6 0-6 8q0-8-6-8q6 0 6-8ZM96-8q0 8 6 8q-6 0-6 8q0-8-6-8q6 0 6-8ZM0 104q0 8 6 8q-6 0-6 8M96 104q0 8-6 8q6 0 6 8" fill="#d6b062" opacity=".3"/></pattern></defs>
        <path d="M-4000-3000H4600V3000H-4000Z ${HOLE}" fill="url(#ptWall)" fill-rule="evenodd"/><path d="M-4000-3000H4600V760H-4000Z ${HOLE}" fill="url(#ptPat)" fill-rule="evenodd"/>
        <path d="M-4000 760H36V900H-4000ZM564 760H4600V900H564Z" fill="url(#ptDado)"/>${Array.from({ length: 34 }, (_, i) => -2440 + i * 150).filter((x) => x < -130 || x > 580).map((x) => `<rect x="${x}" y="790" width="124" height="88" rx="6" fill="url(#ptPan)"/><rect x="${x + 9}" y="799" width="106" height="70" rx="4" fill="url(#ptPan2)"/>`).join("")}<path d="M-4000 762H36M564 762H4600" stroke="#c99a62" stroke-width="4" opacity=".7"/>
        ${lamp(-58)}${lamp(658)}
        ${Array.from({ length: 13 }, (_, i) => { const w = 44 - i * 3.4, t = i / 12, c = t < .5 ? ["#5a3a28", "#e0b287", t * 2] : ["#e0b287", "#8a5f41", t * 2 - 1], h = (a, b, k) => "#" + [1, 3, 5].map((j) => Math.round(parseInt(a.slice(j, j + 2), 16) * (1 - k) + parseInt(b.slice(j, j + 2), 16) * k).toString(16).padStart(2, "0")).join(""); return `<path d="M43 900V330A257 257 0 0 1 557 330V900" fill="none" stroke="${h(...c)}" stroke-width="${w.toFixed(1)}"/>`; }).join("")}
        <path d="M262 82L276 34H324L338 82L300 100Z" fill="url(#ptPan2)"/><path d="M269 80L281 40H319L331 80L300 94Z" fill="url(#ptFrame)"/><path d="M308 48A15 15 0 1 0 317 74 12 12 0 1 1 308 48Z" fill="url(#ptGold)"/>
      </svg>`;
    // 扉のむこうの正面に窓が見えるように、入口にいるあいだは館内の絵ごとずらしておく（入るともどる）
    window.__atDoor = () => {
      if (!body.classList.contains("at-door")) return;
      const r = portal.getBoundingClientRect(); if (r.width) $("hall").style.translate = Math.round(r.left + r.width / 2 - innerWidth / 2) + "px 0";
    };
    body.classList.add("has-portal"); window.__atDoor(); addEventListener("resize", () => window.__atDoor && window.__atDoor());
  }
  function enter() { window.__atDoor = null; if (!portal) return; $("entrance").classList.add("opening"); body.classList.add("entering"); setTimeout(() => body.classList.remove("entering"), 1700);
    const h = $("hall"); h.style.transition = reduced ? "none" : "translate 1.6s cubic-bezier(.5, .05, .3, 1)"; h.style.translate = "0px 0"; setTimeout(() => { h.style.transition = ""; h.style.translate = ""; }, 1800);
  }

  /* ---------- 2. 館内図 ---------- */
  const NARROW = matchMedia("(max-width: 720px)");
  const PLAN = { vault: [0, 36, 14.5, 34], west: [18.5, 32, 18, 42], main: [40.5, 26, 19, 48], east: [63.5, 32, 18, 42], annex: [85.5, 36, 14.5, 34], sheep: [63.5, 2, 18, 21], donate: [85.5, 79, 14.5, 21], redmoon: [18.5, 82, 18, 18] };
  const PLAN_N = { vault: [8, 0, 46, 15.5], west: [8, 20, 46, 16.5], main: [8, 41, 46, 18], east: [8, 63.5, 46, 16.5], annex: [8, 84.5, 46, 15.5], sheep: [63, 44, 37, 12], donate: [63, 86, 37, 12.5], redmoon: [63, 22, 37, 12.5] };
  const LINKS = [["vault", "west"], ["west", "main"], ["main", "east"], ["east", "annex"], ["main", "sheep"], ["annex", "donate"], ["west", "redmoon"]];
  const s4 = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
  const MARK = {
    main: '<path d="M26 7A13 13 0 1 0 34 27 10.500 10.500 0 1 1 26 7Z"/>', east: `<circle cx="20" cy="20" r="8"/><ellipse cx="20" cy="20" rx="16" ry="5" fill="none" stroke="currentColor" stroke-width="2" transform="rotate(-18 20 20)"/>`,
    west: `<path d="${s4(18, 21, 14)}"/><path d="${s4(33, 9, 5)}"/>`, vault: '<path d="M11 18h18v14H11Z"/><path d="M14 18v-5a6 6 0 0 1 12 0v5" fill="none" stroke="currentColor" stroke-width="2.6"/>',
    annex: '<path d="M7 11c5-2 9-1 13 2v19c-4-3-8-4-13-2ZM33 11c-5-2-9-1-13 2v19c4-3 8-4 13-2Z"/>', sheep: '<path d="M12 27a6 6 0 0 1-1-12 7 7 0 0 1 12-4 6 6 0 0 1 8 7 5 5 0 0 1-2 9Z"/><path d="M15 27v6M25 27v6" stroke="currentColor" stroke-width="2.6"/>',
    donate: '<path d="M28 6l6 6-17 17-8 2 2-8Z"/><path d="M8 35h24" stroke="currentColor" stroke-width="2.4"/>', redmoon: '<circle cx="20" cy="20" r="12"/>'
  };
  let back = null, places = [];
  function drawPlan() {
    const P = NARROW.matches ? PLAN_N : PLAN; places = K.places(); const has = (id) => places.some((p) => p.id === id);
    // 廊下：部屋と部屋のまん中どうしをつなぐ（部屋の絵が上に重なるので、見えるのは間だけ）
    const mid = (id) => { const p = P[id]; return [p[0] + p[2] / 2, p[1] + p[3] / 2]; };
    let s = ""; LINKS.forEach(([a, b]) => {
      if (!has(a) || !has(b)) return; let [ax, ay] = mid(a), [bx, by] = mid(b); const A = P[a], B = P[b];
      if (Math.abs(ax - bx) < Math.abs(ay - by) || (A[0] < B[0] + B[2] && B[0] < A[0] + A[2])) { const x = (Math.max(A[0], B[0]) + Math.min(A[0] + A[2], B[0] + B[2])) / 2; if (A[0] < B[0] + B[2] && B[0] < A[0] + A[2]) ax = bx = x; }
      else if (A[1] < B[1] + B[3] && B[1] < A[1] + A[3]) ay = by = (Math.max(A[1], B[1]) + Math.min(A[1] + A[3], B[1] + B[3])) / 2;
      const d = ax === bx || ay === by ? `M${ax} ${ay}L${bx} ${by}` : `M${ax} ${ay}L${ax} ${by}L${bx} ${by}`;
      s += `<path class="wall" d="${d}"/><path class="way" d="${d}"/>`;
    });
    $("plan").innerHTML = `<svg class="ways" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`
      + places.filter((p) => P[p.id]).map((p) => { const q = P[p.id]; return `<button class="pl r-${esc(p.id)}${p.here ? " here" : ""}" data-to="${esc(p.id)}" style="left:${q[0]}%;top:${q[1]}%;width:${q[2]}%;height:${q[3]}%;--dot:${p.dot}" ${p.here ? 'aria-current="location"' : ""} aria-label="${esc(p.name)}${p.here ? "（いまここ）" : ""}${p.unread ? `、まだ読んでいない本が${p.unread}冊` : ""}"><svg viewBox="0 0 40 40" aria-hidden="true">${MARK[p.id] || MARK.main}</svg><b>${esc(p.name)}</b>${p.here ? '<em>いまここ</em>' : p.unread ? `<small>未読 ${p.unread}冊</small>` : p.locked ? "<small>年齢確認あり</small>" : ""}</button>`; }).join("")
      + `<div class="pl-more">${places.filter((p) => !P[p.id]).map((p) => `<button class="btn small" data-to="${esc(p.id)}" ${p.here ? "disabled" : ""}>${esc(p.name)}</button>`).join("")}</div>`;
  }
  // いまいる棟の壁：本のある場所と、窓・扉。本を押すと、そこまで歩く
  function drawWing() {
    const h = K.hall(), box = $("wing"); box.hidden = h.inRoom; if (h.inRoom) return;
    const m = $("midTop").getBoundingClientRect(), at = (x) => Math.max(0, Math.min(100, (x - cam.L) / cam.W * 100)), seen = new Set(), L = [];
    $("midTop").querySelectorAll("[data-id]").forEach((el) => { const id = el.dataset.id, b = !seen.has(id) && K.book(id); if (!b) return; seen.add(id); const r = el.getBoundingClientRect(); L.push({ id, ...b, x: cam.L + (r.left + r.width / 2 - m.left) / cam.s }); });
    L.sort((a, b) => a.x - b.x);
    box.innerHTML = `<h3>${esc(h.name)}の本</h3><div class="wall-line" aria-hidden="true"><i class="win" style="left:${at(K.winX())}%"></i>${h.doors.filter((d) => d.name).map((d) => `<i class="dr" style="left:${at(d.x)}%"></i>`).join("")}${L.map((b) => `<i class="bk${b.read ? " read" : ""}" style="left:${at(b.x)}%"></i>`).join("")}<i class="you" style="left:${at(cam.x)}%"></i></div>
      ${L.length ? `<div class="bk-list">${L.map((b) => `<button data-x="${Math.round(b.x)}" data-book="${esc(b.id)}" class="${b.read ? "read" : ""}"><i></i>${esc(b.title)}${b.read ? "<small>読んだ本</small>" : ""}</button>`).join("")}</div>` : '<p class="sub">この棟には、まだ手に取れる本がありません。</p>'}`;
  }
  function openMap(from) {
    if (K.uiBusy() && !K.hall().inRoom || K.overlayBusy()) return;
    back = from || $("mapBtn"); cam.dir = 0; K.sfx("page"); drawPlan(); drawWing(); $("mapPanel").hidden = false;
    const f = $("plan").querySelector(".here") || $("closeMap"); f.focus({ preventScroll: true });
  }
  function closeMap() { if ($("mapPanel").hidden) return; $("mapPanel").hidden = true; if (back && back.offsetParent) back.focus({ preventScroll: true }); }
  $("mapBtn").addEventListener("click", () => openMap($("mapBtn"))); $("miniMap").addEventListener("click", () => openMap($("mapBtn")));
  $("closeMap").addEventListener("click", closeMap);
  $("mapPanel").addEventListener("click", (e) => {
    if (e.target === $("mapPanel")) return closeMap();
    const r = e.target.closest("[data-to]"); if (r) { const here = r.classList.contains("here"); closeMap(); if (!here) K.warp(r.dataset.to); return; }
    const b = e.target.closest("[data-book]"); if (!b) return; closeMap();
    // 画面のまん中より少し左に来るように（右にはトルサがいるので）
    cam.target = +b.dataset.x + cam.viewU * .1; const el = $("midTop").querySelector(`[data-id="${CSS.escape(b.dataset.book)}"]`);
    if (el) { el.classList.add("found"); setTimeout(() => el.classList.remove("found"), 6500); }
  });
  $("mapPanel").addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return closeMap(); }
    if (e.key !== "Tab") return; const f = [...$("mapPanel").querySelectorAll("button:not(:disabled)")], a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  NARROW.addEventListener("change", () => { if (!$("mapPanel").hidden) drawPlan(); });

  /* ---------- 3. トルサがよける ---------- */
  const torsa = document.querySelector(".torsa"), fig = $("torsaFig"); let rest = null;
  addEventListener("resize", () => { rest = null; });
  // 設定「トルサの立ち位置」：stay＝動かない／edge＝いつもはじっこ／auto＝下の見張りで、必要なときだけよける
  setInterval(() => {
    const pos = body.dataset.torsaPos;
    if (pos !== "auto") { torsa.classList.toggle("aside", pos === "edge" && !body.matches(".gazing, .in-event, .kn-live")); rest = null; return; }
    const off = document.hidden || K.uiBusy() || body.matches(".at-door, .gazing, .in-event, .torsa-away, .kn-live");
    if (off) { if (body.matches(".gazing, .in-event, .kn-live")) { torsa.classList.remove("aside"); rest = null; } return; }
    if (Math.abs(cam.target - cam.x) > 30) return; // 歩いているあいだは変えない
    if (!rest) { if (torsa.classList.contains("aside")) { torsa.classList.remove("aside"); return; } if (torsa.getAnimations().length || fig.getAnimations().length) return; const r = fig.getBoundingClientRect(); if (r.width < 20) return; rest = { l: r.left + r.width * .12, r: r.right - r.width * .12, t: r.top + r.height * .04 }; }
    const hit = [...$("midTop").querySelectorAll(".door-hit.open-door, .live")].some((el) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2; return x > rest.l - r.width * .2 && x < rest.r && r.bottom > rest.t && r.left < innerWidth; });
    torsa.classList.toggle("aside", hit);
  }, 350);

  return { openMap, closeMap, enter };
};
