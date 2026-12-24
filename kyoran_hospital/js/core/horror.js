/* =========================================================
   狂乱病院 ARCHIVE — 精神低下の追加演出
   精神ゲージが 60 を切ると始まり、減るほど回数と距離が変わる。
   ON/OFF と文言は js/data/config.js。このファイルを触る必要はありません。
   演出OFF・「視差効果を減らす」設定では、すべて止まる。
   ========================================================= */
(() => {
  'use strict';
  if (!window.KH) return;
  const { sanity, sfx, amb, corrupt, fxActive, FX, rnd, pick, esc } = window.KH;
  const $ = (s, r = document) => r.querySelector(s);
  const root = document.documentElement;
  const on = (k) => FX[k] !== false;
  const seen = () => document.visibilityState === 'visible';
  const busy = () => !!$('.gate, .inject, .js, .js-end, .madness, .b8');   // 別の演出が画面を使っているあいだは出さない
  const live = () => fxActive() && FX.sanityGauge && seen() && !busy();
  const stage = (v = sanity.value) => (!fxActive() || !FX.sanityGauge || v >= 60 ? 0 : v >= 45 ? 1 : v >= 30 ? 2 : v >= 15 ? 3 : v >= 1 ? 4 : 5);

  /* ── 背景の廊下：明かりが消えて、戻るたびに近い ── */
  const hall = {
    now: -1, layer: 0,
    show(n) {
      const list = SITE.hallImages || [];
      const src = list[Math.min(n, list.length - 1)];
      if (!on('hall') || !src || n === this.now) return;
      this.now = n;
      const img = new Image();
      img.onload = () => {
        if (this.now !== n) return;
        const L = document.querySelectorAll('#hall i');
        this.layer ^= 1;
        L[this.layer].style.backgroundImage = `url("${src}")`;
        L[this.layer].classList.add('is-on'); L[this.layer ^ 1].classList.remove('is-on');
      };
      img.src = src;
    },
  };

  /* ── 停電 ── */
  let dark = false;
  function blackout(mid, eyes) {
    const el = $('#dark');
    if (dark || !el || !on('blackout')) { mid && mid(); return; }
    dark = true;
    const dur = rnd(1300, 1900);
    el.style.setProperty('--dur', dur + 'ms');
    const e = $('i', el); e.style.left = rnd(12, 78) + 'vw'; e.style.top = rnd(20, 72) + 'vh';
    el.classList.toggle('has-eyes', !!eyes);
    el.classList.add('is-on');
    if (amb.on) amb.ev.buzz.call(amb);
    setTimeout(() => mid && mid(), dur * .45);
    setTimeout(() => { if (eyes && Math.random() < .5) sfx.whisper(); }, dur * .5);
    setTimeout(() => { el.classList.remove('is-on', 'has-eyes'); dark = false; }, dur + 40);
  }

  /* ── 足音：5mの重さが近づくと、画面ごと揺れる ── */
  function steps(s) {
    if (!on('steps')) return;
    [0, 540, 1420].slice(0, s >= 4 ? 3 : 2).forEach((ms, i) => setTimeout(() => {   // 間隔をそろえない
      if (!live()) return;
      const a = (1.5 + s * 1.3) * (i === 1 ? .7 : 1);
      sfx.thump(Math.min(1, .45 + s * .12));
      document.querySelectorAll('#hall, .main > :not(.hero), .site-header').forEach((el) => el.animate([
        { translate: '0 0' }, { translate: `${a * .4}px ${a}px`, offset: .12 }, { translate: `${-a * .5}px ${-a * .6}px`, offset: .3 }, { translate: `${a * .2}px ${a * .3}px`, offset: .55 }, { translate: '0 0' }], { duration: 380 }));
    }, ms));
  }

  /* ── 警備室モニター ── */
  const cam = {
    i: 0,
    src() { const L = (SITE.cameras || [])[this.i]?.images || []; return L[L.length > 2 ? Math.min(stage(), L.length - 1) : (stage() >= 2 ? L.length - 1 : 0)]; },
    paint(noise) {
      const box = $('#cctv'); if (!box) return;
      const img = $('#cctv-img'), src = this.src(), note = $('#cctv-note'), s = stage(), who = this.i === 0 ? s >= 1 : s >= 2;
      box.querySelectorAll('[data-cam]').forEach((b) => { b.classList.toggle('is-on', +b.dataset.cam === this.i); b.setAttribute('aria-pressed', String(+b.dataset.cam === this.i)); });
      $('#cctv-cam').textContent = `CAM 0${this.i + 1}　${SITE.cameras[this.i].name}`;
      note.textContent = (SITE.cameraNotes || ['異常なし'])[who ? s : 0] || '';
      note.classList.toggle('is-bad', who);
      /* 映像のあるカメラ：何かがいるあいだだけ再生する */
      const vid = $('#cctv-vid'), clip = who && fxActive() ? SITE.cameras[this.i].clip : '';
      if (vid) {
        if (clip) { if (vid.getAttribute('src') !== clip) vid.src = clip; vid.hidden = false; vid.playbackRate = s >= 5 ? 1.7 : s >= 4 ? 1.25 : 1; if (!box.classList.contains('is-away')) vid.play().catch(() => {}); }
        else { vid.hidden = true; vid.pause(); }
      }
      if (!src || (img.getAttribute('src') === src && !noise)) return;
      if (noise && fxActive()) { box.classList.add('is-lost'); sfx.static(.22); setTimeout(() => box.classList.remove('is-lost'), 260); }
      img.src = src;
    },
    tick() {
      const t = $('#cctv-time'); if (!t) return;
      const d = new Date(), p = (n) => String(n).padStart(2, '0');
      t.textContent = sanity.value <= 0 && fxActive() ? '--/--  --:--:--' : `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())}  ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    },
  };
  setInterval(() => seen() && cam.tick(), 1000);
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-cam]'); if (b) { cam.i = +b.dataset.cam; cam.paint(true); } });

  /* ── 血の手形 ── */
  function handprint() {
    const box = $('#hands'); if (!box || !on('handprints') || box.children.length > 5) return;
    const el = document.createElement('i'), w = rnd(150, 290), right = Math.random() < .5;
    el.style.width = w + 'px';
    el.style.left = (right ? rnd(62, 86) : rnd(-4, 18)) + 'vw'; el.style.top = rnd(6, 62) + 'vh';   // 本文の真上はなるべく避ける
    el.style.setProperty('--r', rnd(-28, 28) + 'deg'); el.style.setProperty('--fx', right ? 1 : -1);
    box.appendChild(el);
    sfx.hit();
    root.classList.add('is-slapped'); setTimeout(() => root.classList.remove('is-slapped'), 230);
    setTimeout(() => el.remove(), 5500);
    if (sanity.value <= 0 && Math.random() < .5) setTimeout(() => live() && handprint(), rnd(180, 420));   // 0 のときは続けて叩く
  }

  /* ── 手を止めていると、端から覗く ── */
  /* 生き物のようで、生き物ではない動き：
     なめらかに動かさない。止まっている時間のほうが長く、動くときは一瞬で切り替わり、
     首は曲がってはいけない所まで回る。頭・首・鎌が、それぞれ別の間合いで動く。 */
  const lurk = {
    el: $('#lurker'), idle: Date.now(), out: false, timers: [], x: 100,
    build() {
      if (this.el.firstChild) return;
      const P = 'assets/images/scene/lurk-', im = (n) => `<img src="${P}${n}.webp" alt="">`;
      this.el.innerHTML = `<div class="lk lk-all"><div class="lk lk-scythe">${im('scythe')}</div>${im('body')}<div class="lk lk-neck">${im('neck')}<div class="lk lk-head">${im('head')}</div></div></div>`;
    },
    set(part, deg, dx = 0, dy = 0) { const n = $('.lk-' + part, this.el); if (n) n.style.transform = `translate(${dx}%, ${dy}%) rotate(${deg}deg)`; },
    place(x) { this.x = x; $('.lk-all', this.el).style.transform = `translateX(${x}%)`; },
    later(ms, fn) { this.timers.push(setTimeout(() => this.out && fn(), ms)); },
    twitch() {
      const k = Math.random();
      if (k < .3) [0, 60, 130].forEach((ms, i) => this.later(ms, () => this.set('head', [18, -26, rnd(-8, 12)][i])));                    // 小刻みに首をかしげる
      else if (k < .5) { const n = Math.round(rnd(6, 11)); for (let i = 1; i <= n; i++) this.later(i * 115, () => this.set('head', -15 * i)); this.later(n * 115 + rnd(700, 1300), () => this.set('head', 0)); }   // 頭だけが回り続け、突然戻る
      else if (k < .72) { this.set('neck', rnd(-13, 9)); this.later(70, () => this.set('head', rnd(-14, 20))); }                          // 首が送られ、頭が遅れて付いてくる
      else [0, 90, 180, 270].forEach((ms, i) => this.later(ms, () => this.set('scythe', i % 2 ? 0 : -7)));                                // 鎌の先で、床を叩く
      if (Math.random() < .6 && this.x > 20) { this.later(200, () => this.place(this.x - rnd(6, 15))); if (amb.on) this.later(200, () => sfx.creak(.25)); }
      this.later(k < .5 ? rnd(1300, 2600) : rnd(700, 2300), () => this.twitch());
    },
    come() {
      if (this.out || !on('peek')) return;
      this.build(); this.out = true;
      const el = this.el; el.dataset.side = Math.random() < .5 ? 'l' : 'r';
      ['head', 'neck', 'scythe'].forEach((n) => this.set(n, 0));
      el.classList.remove('is-gone'); el.classList.add('is-in');
      this.place(100);
      this.later(150, () => this.place(82)); this.later(1500, () => this.place(66)); this.later(1580, () => this.place(60));
      this.later(2500, () => this.twitch());
      if (amb.on) this.later(3500, () => amb.on && amb.ev.breath.call(amb));
    },
    leave() {
      this.idle = Date.now();
      if (!this.out) return;
      this.out = false; this.timers.forEach(clearTimeout); this.timers = [];
      this.set('head', -40); this.place(100);
      this.el.classList.add('is-gone');
      setTimeout(() => { if (!this.out) this.el.classList.remove('is-gone', 'is-in'); }, 170);
      if (fxActive()) sfx.whisper();
    },
    check() {
      const s = stage(); if (s < 1 || !live()) { this.idle = Date.now(); return; }
      if (Date.now() - this.idle > [0, 20, 15, 11, 9, 7][s] * 1000) this.come();
    },
  };
  ['pointermove', 'pointerdown', 'wheel', 'touchmove', 'keydown', 'scroll'].forEach((ev) => addEventListener(ev, () => lurk.leave(), { passive: true, capture: true }));
  setInterval(() => lurk.check(), 1000);

  /* ── 画面の外にある動き（心電図・院内放送・ロゴ）は止めておく ── */
  const away = 'IntersectionObserver' in window ? new IntersectionObserver((L) => L.forEach((x) => {
    x.target.classList.toggle('is-away', !x.isIntersecting);
    const v = x.target.querySelector('video:not([hidden])');
    if (v && v.getAttribute('src')) { if (x.isIntersecting && fxActive()) v.play().catch(() => {}); else v.pause(); }
  })) : null;
  const watch = () => { if (!away) return; away.disconnect(); document.querySelectorAll('.ecg, .ticker, .hero, .cctv, .fig-view').forEach((el) => away.observe(el.classList.contains('ecg') ? el.parentElement : el)); };

  /* ── 読んでいる文が、別の文に変わる ── */
  function falseText() {
    const words = SITE.falseTexts || []; if (!on('falseText') || !words.length) return;
    const list = corrupt.nodes.filter((n) => {
      if (!n.isConnected || n.__kh || n.nodeValue.trim().length < 9 || !n.parentElement.closest('.art-sec p, .art-sum, .file-sum, .profile-sum, .karte-note')) return false;
      const r = n.parentElement.getBoundingClientRect(); return r.top > 60 && r.bottom < innerHeight;
    });
    if (!list.length) return;
    const n = pick(list), orig = n.nodeValue, bad = pick(words);
    n.__kh = true; n.nodeValue = bad;
    setTimeout(() => { if (n.nodeValue === bad) n.nodeValue = orig; n.__kh = false; }, rnd(700, 1500));
  }

  /* ── 案内板に、存在しない階 ── */
  function phantom() {
    const board = $('.board'); if (!board) return;
    const old = $('.lv--phantom', board), want = on('phantomFloor') && stage() >= 2;
    if (!want) { old?.remove(); return; }
    if (old) return;
    const n = CATEGORIES.length + 1, b = document.createElement('button');
    b.type = 'button'; b.className = 'lv lv--phantom';
    b.innerHTML = `<span class="lv-no">B${n}</span><span class="lv-icon"></span><span class="lv-name">████</span><span class="lv-list">あなたの病室</span><span class="lv-count">1<small>名</small></span>`;
    b.addEventListener('click', () => floor(n));
    board.appendChild(b);
  }
  function floor(n) {
    if (busy()) return;
    const list = SITE.hallImages || [], d = document.createElement('div');
    d.className = 'b8';
    d.innerHTML = `<div class="b8-img" style="background-image:url('${esc(list[list.length - 1] || '')}')"></div><p><b>B${n}</b>この階は、存在しません。</p>`;
    document.body.appendChild(d);
    sfx.creak(.5); setTimeout(() => sfx.thump(.8), 900); setTimeout(() => sfx.thump(1), 1900);
    let done = false;
    const end = () => { if (done) return; done = true; d.remove(); sanity.lose(5); };
    setTimeout(() => { if (!done) { sfx.smash(); end(); } }, 4400);
    d.addEventListener('click', end);
  }

  /* ── 別のタブを見ているあいだ ── */
  let title = null;
  document.addEventListener('visibilitychange', () => {
    if (!on('tabTitle')) return;
    if (!seen() && stage() >= 1 && (SITE.tabTitles || []).length) { title = document.title; document.title = pick(SITE.tabTitles); }
    else if (seen() && title !== null) { document.title = title; title = null; lurk.idle = Date.now(); if (stage() >= 3) setTimeout(() => live() && blackout(null, true), 500); }
  });

  /* ── ゲージに合わせて繰り返す（数字は秒。段階 0〜5） ── */
  const loop = (gap, fn) => {
    const next = () => { const g = gap[stage()]; setTimeout(() => { if (g && gap[stage()] && live()) fn(); next(); }, g ? rnd(g[0], g[1]) * 1000 : 3000); };
    next();
  };
  loop([null, [38, 65], [28, 48], [20, 36], [15, 28], [13, 24]], () => blackout(null, stage() >= 3));
  loop([null, null, null, [24, 42], [15, 28], [8, 17]], handprint);
  loop([null, null, null, [12, 22], [8, 15], [6, 12]], falseText);

  function refresh(first) {
    const s = stage(), nearer = s > hall.now && hall.now >= 0;
    const swap = () => { hall.show(s); cam.paint(true); phantom(); if (nearer && s >= 2) steps(s); };
    if (nearer && !first && live()) blackout(swap, s >= 3); else swap();
    if (s < 1) lurk.leave();
  }
  document.addEventListener('kh:sanity', () => refresh());
  document.addEventListener('kh:render', () => { cam.paint(); cam.tick(); phantom(); watch(); });
  refresh(true); cam.tick(); watch();

  /* 作者確認用：コンソールで khHorror('hand') など */
  window.khHorror = (name) => {
    const list = { dark: () => blackout(null, true), hand: handprint, peek: () => lurk.come(), text: falseText, floor: () => floor(CATEGORIES.length + 1) };
    if (list[name]) list[name](); else console.log('[狂乱病院] 見られる演出:', Object.keys(list).join(', '));
  };
})();
