/* =========================================================
   トルサ図書館：本の見た目
   ---------------------------------------------------------
   1. 背表紙      … 本棚の本。題名・作者・綴じ・請求記号のラベル。厚さは本文の長さで変わる
   2. 手に取った本 … 会話の画面の、厚みのある本。「読む」で表紙がひらく
   3. 読書画面    … 見開きのページをめくって読む（縦書き・横書き）。「巻物」は今までどおりのスクロール
   4. 目録        … 書誌カードと請求記号

   見た目の色や大きさは css/book-look.css。
   表紙の色・部品は、これまでどおり data/books.json の cover から決まるので、本を足すときに書くことは増えません。
   作品ごとに組みかたを決めたいときだけ、data/works.json の作品に "writing": "v"（縦）/ "h"（横）/ "s"（巻物）を書きます。
   このファイルが読めなくても、サイトはこれまでの見た目で動きます。
   ========================================================= */
window.TorsaBookLook = (K) => {
  "use strict";
  const { $, esc, f1, mix, star4, titleSVG, reduced } = K;
  const readable = K.readable || ((c) => c);
  const kids = (el) => Array.from(el.children);

  /* ---------- 本のことがら（書誌） ---------- */
  // 請求記号の1段目：日本十進分類法の番号。カテゴリーを増やしたら、ここに足す（なければ 913＝小説・物語）
  const NDC = { 案内: "010", 詩: "911", 小説: "913", 短編: "913", ファンタジー: "913", 戦争: "913", 過去編: "913", 備忘: "915", 日記: "915", エッセイ: "914", 随筆: "914", 辞典: "800", 哲学: "100", 絵本: "726", その他: "913" };
  const kata = (s) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
  const numOf = (book) => K.books().indexOf(book) + 1;
  // 請求記号：分類番号／作者の頭文字／蔵書番号
  function call(book) {
    const w = K.work(book) || {}, a = Array.from(String(w.author || "").trim())[0] || "—";
    return [NDC[w.genre] || "913", kata(a).toUpperCase(), String(Math.max(1, numOf(book))).padStart(3, "0")];
  }
  const lenOf = (book) => { if (book._len == null) { const w = K.work(book); book._len = !w ? 0 : !w.paragraphs ? (w.len || 0) : w.paragraphs.reduce((n, p) => n + (/^\[\[img:/.test(p) ? 0 : p.length), 0); } return book._len; };
  const minutes = (book) => { const m = Math.max(1, Math.round(lenOf(book) / 500)); return m < 60 ? `約${m}分` : `約${Math.floor(m / 60)}時間${m % 60 >= 10 ? m % 60 + "分" : ""}`; };
  // 表示用の題名：「#2~3」の ~ を、和文の波ダッシュにそろえる（データは変えない）
  const disp = (s) => String(s || "").replace(/^仮題・/, "").replace(/[~～]/g, "〜").replace(/＃/g, "#");
  // 本の名前と作品の名前が同じ（または片方がもう片方を含む）ときは、二重に出さない
  function names(book, w) {
    const a = disp(book.title), b = disp(w ? w.title : ""); if (!b || a === b) return { t: a, s: "" };
    if (a.includes(b)) return { t: b, s: a.replace(b, "").replace(/^[\s／/・:：-]+|[\s／/・:：-]+$/g, "") };
    return { t: b, s: a };
  }
  const where = (book, w) => { const n = names(book, w); return `${n.s ? n.s + "　" : ""}${n.t}`; };

  /* ---------- 1. 背表紙 ---------- */
  function spineSize(book) { const n = lenOf(book); return { w: Math.round(Math.min(40, 31 + Math.sqrt(n) / 14)), h: 92 + (numOf(book) * 5) % 9 }; }
  let seq = 0;
  function spine(book) {
    const c = book.cover || {}, P = c.parts || {}, sz = spineSize(book), W = sz.w * 2, H = sz.h * 2, id = `sp${++seq}`;
    const base = c.color || "#5a4a7a", acc = c.accent || "#d6b062", dark = mix(base, "#000", .42), cx = W / 2;
    const gold = readable(acc, base, 3), w = K.work(book) || {};
    const T = disp(c.title || book.title), author = Array.from(String(w.author || "").split(/[\s　]/)[0]).slice(0, 7).join("");
    const kind = P.spine || { wahon: "wajitoji", grimoire: "raised", quilt: "stitched", clockwork: "banded" }[c.template] || "plain";
    const slip = /^(label|tag|slip|scroll|oval|cloud)$/.test(P.plate || "") || c.template === "wahon", metalPlate = /^(plate|card)$/.test(P.plate || "");
    let g = `<rect width="${W}" height="${H}" rx="4" fill="${base}"/>`;
    const LB = 40, top = 22, bot = H - LB - 16; // LB：下の請求記号ラベルの高さ
    const rule = (y, h, o) => `<rect x="0" y="${f1(y)}" width="${W}" height="${h}" fill="${gold}" opacity="${o}"/>`;
    // 綴じかた。背バンドは、とじ糸の芯が革の下でふくらんだもの。上下に細い金の線を引いて、あいだに題名を入れる
    if (kind === "raised" || kind === "banded") {
      const col = kind === "banded" ? mix(acc, "#000", .12) : mix(base, "#fff", .12);
      [top - 6, bot + 2].forEach((y) => { g += `<rect y="${y + 6}" width="${W}" height="4" fill="#000" opacity=".4"/><rect y="${y}" width="${W}" height="7" rx="2" fill="${col}"/><rect y="${y}" width="${W}" height="2" fill="#fff" opacity=".35"/>` + rule(y - 4, 1.2, .75) + rule(y + 11, 1.2, .75); });
    } else if (kind === "wajitoji") {
      g += `<path d="M9 0V${H}" stroke="${readable("#f4ecd8", base, 1.6)}" stroke-width="1.8" opacity=".85"/>`; for (let y = 16; y < H; y += 38) g += `<path d="M0 ${y}H9" stroke="${readable("#f4ecd8", base, 1.6)}" stroke-width="2" opacity=".85"/>`;
    } else if (kind === "stitched") {
      g += `<path d="M6 4V${H - 4}M${W - 6} 4V${H - 4}" stroke="${gold}" stroke-width="1.6" stroke-dasharray="6 4" opacity=".8"/>`;
    } else g += rule(10, 2.4, .9) + rule(15, 1, .8) + rule(bot + 5, 1, .8) + rule(bot + 9, 2.4, .9);
    // 題名：紙の札・金属の札・じかの箔押し
    const latin = Array.from(T).filter((ch) => /[!-~]/.test(ch)).length > Array.from(T).length * .6;
    const y0 = top + 12, y1 = bot - 8 - (author ? 34 : 0), room = y1 - y0, n = Math.max(1, Array.from(T).length);
    const units = Array.from(T).reduce((s, ch) => s + (/[ -~]/.test(ch) ? .74 : 1.02), 0) || 1;
    let fs = Math.min(W * .43, latin ? (room - 8) / units : (room - 8) / (n * 1.12)), ink = gold;
    fs = Math.max(7.5, fs);
    if (slip || metalPlate) {
      const pw = Math.min(W - 14, fs + 14), fill = slip ? "#f3ead2" : mix(acc, "#fff", .1), len = Math.min(room, (latin ? units * fs : n * fs * 1.12) + 16);
      g += `<rect x="${f1(cx - pw / 2)}" y="${y0 - 2}" width="${f1(pw)}" height="${f1(len)}" rx="1.5" fill="${fill}"/><rect x="${f1(cx - pw / 2 + 2.5)}" y="${y0 + .5}" width="${f1(pw - 5)}" height="${f1(len - 5)}" fill="none" stroke="${slip ? mix(acc, "#3a2a14", .3) : "#000"}" stroke-width=".9" opacity="${slip ? .8 : .3}"/>`;
      ink = slip ? "#2b2118" : readable(base, acc);
    }
    g += latin ? `<text transform="translate(${f1(cx - fs * .34)} ${y0 + 6}) rotate(90)" font-family="Kaisei Decol, 'Hiragino Mincho ProN', serif" font-weight="700" font-size="${f1(fs)}" letter-spacing="1" fill="${ink}">${esc(T)}</text>` : titleSVG(T, f1(cx), y0 + 5 + fs * .88, fs, ink, true);
    if (author) { const an = Array.from(author).length, as = Math.min(10.5, 34 / (an * 1.05)); g += titleSVG(author, f1(cx), f1(bot - 4 - (an - 1) * as * 1.12), as, readable(mix(gold, "#fff", .25), base, 3.4), true); }
    // 図書館の請求記号ラベル（3段）
    const lw = Math.min(W - 10, 50), lx = cx - lw / 2, ly = H - LB - 3, cl = call(book), lc = "#8a2f38";
    g += `<g><rect x="${f1(lx)}" y="${ly}" width="${f1(lw)}" height="${LB - 4}" rx="2.5" fill="#fbf6e8"/><rect x="${f1(lx + 2)}" y="${ly + 2}" width="${f1(lw - 4)}" height="${LB - 8}" rx="1.5" fill="none" stroke="${lc}" stroke-width="1.4"/><path d="M${f1(lx + 2)} ${ly + 13}H${f1(lx + lw - 2)}M${f1(lx + 2)} ${ly + 23.5}H${f1(lx + lw - 2)}" stroke="${lc}" stroke-width=".9"/>${cl.map((t, i) => `<text x="${f1(cx)}" y="${ly + 10.6 + i * 10.5}" text-anchor="middle" font-size="9" font-weight="700" font-family="Zen Maru Gothic, sans-serif" fill="#2b2118">${esc(t)}</text>`).join("")}</g>`;
    // 丸みのある背の陰影と、天の花布（はなぎれ）
    return `<svg class="spine" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".14" stop-color="#000" stop-opacity=".12"/><stop offset=".34" stop-color="#fff" stop-opacity=".22"/><stop offset=".56" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient></defs>${g}<path d="M3 3Q${cx} -1 ${W - 3} 3" stroke="${mix(acc, "#fff", .5)}" stroke-width="3" fill="none" stroke-dasharray="3 3"/><rect width="${W}" height="${H}" rx="4" fill="url(#${id})"/><rect y="${H - 8}" width="${W}" height="8" fill="#000" opacity=".25"/></svg>`;
  }

  // 本にカーソルを合わせたときの名札
  const tip = document.createElement("div"); tip.id = "bookTip"; tip.setAttribute("aria-hidden", "true"); document.body.appendChild(tip);
  function showTip(el) {
    const b = K.books().find((x) => x.id === el.dataset.id); if (!b) return;
    const w = K.work(b), n = names(b, w), r = el.getBoundingClientRect();
    tip.innerHTML = `<b>${esc(n.t)}</b><span>${esc([w && w.author, w && w.genre].filter(Boolean).join("　・　"))}</span>`;
    const half = tip.offsetWidth / 2 + 10, x = Math.max(half, Math.min(innerWidth - half, r.left + r.width / 2)), below = r.bottom + tip.offsetHeight + 16 < innerHeight;
    tip.style.left = x + "px"; tip.style.top = (below ? r.bottom + 9 : r.top - tip.offsetHeight - 26) + "px"; tip.classList.add("on");
  }
  const hideTip = () => tip.classList.remove("on");
  if (matchMedia("(hover: hover)").matches) document.addEventListener("pointerover", (e) => { const el = e.target.closest && e.target.closest(".live, .room-book"); if (el) showTip(el); else hideTip(); });
  document.addEventListener("focusin", (e) => { const el = e.target.closest(".live, .room-book"); if (el && el.matches(":focus-visible")) showTip(el); else hideTip(); });
  ["pointerdown", "wheel", "keydown"].forEach((t) => addEventListener(t, hideTip, { passive: true, capture: true }));

  /* ---------- 2. 手に取った本 ---------- */
  let opening = 0;
  const bookVars = (el, book) => {
    const c = book.cover || {}, base = c.color || "#5a4a7a", acc = c.accent || "#d6b062";
    el.style.setProperty("--cb", c.image ? "#4a3a30" : base); el.style.setProperty("--cd", mix(c.image ? "#4a3a30" : base, "#000", .4));
    el.style.setProperty("--ca", acc); el.style.setProperty("--ep", mix(mix(c.image ? "#4a3a30" : base, "#efe3c8", .35), "#000", .08));
    el.style.setProperty("--rb", mix(acc, "#a0203a", .5));
  };
  function hold(book) {
    clearTimeout(opening); opening = 0; hideTip();
    const t = $("tome"), w = K.work(book); t.className = "tome"; bookVars(t, book);
    t.style.setProperty("--t", Math.round(Math.min(50, 22 + Math.sqrt(lenOf(book)) / 5)) + "px");
    const n = names(book, w);
    $("tomeLeaf").innerHTML = w ? `<b>${esc(n.t)}</b><i>${esc(w.author || "")}</i>` : "";
    const p = $("biblio"); p.hidden = !w;
    if (w) p.innerHTML = [w.author && `<span class="au">${esc(w.author)}</span>`, w.genre && `<span>${esc(w.genre)}</span>`, `<span>${minutes(book)}で読めます</span>`].filter(Boolean).join("");
  }
  function open(done) {
    if (opening) return; if (reduced) return done();
    $("actions").querySelectorAll("button").forEach((b) => (b.disabled = true));
    K.sfx("page"); $("tome").classList.add("opening");
    opening = setTimeout(() => { opening = 0; const r = $("tomeLeaf").getBoundingClientRect(); R.from = r.height > 20 ? { x: r.left, cx: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height } : null; done(); }, 820);
  }

  /* ---------- 3. 読書画面 ---------- */
  // 本文の1段落：字下げ・見出し・縦中横をととのえる（文字そのものは変えない）
  const HEAD = /^(?:[#＃]\s?\d+.{0,28}|[◆■●]\s?.{1,26}|第[〇一二三四五六七八九十百\d０-９]+[章話節幕部](?:[\s　:：].{0,24})?|序章|終章|プロローグ|エピローグ)$/;
  function para(p, book) {
    const w = K.work(book) || {}, t = p.trim();
    if (HEAD.test(t) && !/。$/.test(t)) return `<h3 class="chap">${tcy(t.replace(/^[◆■●]\s?/, ""))}</h3>`;
    if (/^[*＊◇◆☆★・…]{1,5}$/.test(t)) return `<p class="orn">${esc(t)}</p>`;
    // 「 で始まる段落・もともと空白で始まる段落・詩は、字下げしない
    const flat = /^[「『（(〈《【\s　]/.test(p) || /^(詩|辞典)$/.test(w.genre || "");
    return `<p${flat ? ' class="flat"' : ""}>${tcy(p)}</p>`;
  }
  // 縦書きのとき、1〜2けたの数字や「!?」を正立させる印を付ける（横書きでは何も変わらない）
  const tcy = (s) => s.split(/((?<![!-~])(?:\d{1,2}|[!?]{1,3}|[A-Za-z])(?![!-~]))/).map((x, i) => (i % 2 ? `<span class="tcy">${esc(x)}</span>` : esc(x))).join("");

  const stage = $("rStage"), R = { on: false, book: null, w: null, mode: "v", seq: [], at: 0, two: false, flipping: null, fs: 17, sizeIdx: 1 };
  const MODES = ["v", "h", "s"];
  let pref = null; try { const v = localStorage.getItem(K.KEY + "-writing"); if (MODES.includes(v)) pref = v; } catch (e) {}
  function ownMode(w) { // その作品に合う組みかた：辞典や案内、英数字の多いものは横書き
    if (MODES.includes(w.writing)) return w.writing;
    if (/^(辞典|案内)$/.test(w.genre || "")) return "h";
    const s = w.paragraphs.join("").slice(0, 6000), a = (s.match(/[!-~]/g) || []).length; return a > s.length * .25 ? "h" : "v";
  }
  const modeFor = (w) => { const own = ownMode(w); return pref === "s" ? "s" : w.writing ? own : own === "h" ? "h" : pref || own; };

  const crest = `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M66 18A30 30 0 1 0 92 66 24 24 0 1 1 66 18Z"/><path d="M30 86q15-8 30 0q15-8 30 0v6q-15-8-30 0q-15-8-30 0Z"/><path d="M86 28q0 6 6 6q-6 0-6 6q0-6-6-6q6 0 6-6Z"/></svg>`;
  function flowHTML(book, w) {
    const n = names(book, w), src = $("rArticle").cloneNode(true);
    src.querySelectorAll(":scope > h2, :scope > .meta, :scope > .fin").forEach((e) => e.remove());
    const cl = call(book);
    return `<section class="tobira"><div class="tb-in">${n.s ? `<p class="tb-s">${tcy(n.s)}</p>` : ""}<h2>${tcy(n.t)}</h2><span class="tb-orn">${crest}</span><p class="tb-a">${tcy(w.author || "")}</p></div></section>`
      + src.innerHTML + `<p class="owari">（おしまい）</p>`
      + `<section class="okuzuke"><div class="ok-in"><h4>${esc(n.t)}</h4><dl>${[["作者", w.author], ["種別", w.genre], ["所蔵", K.place(book)], ["請求記号", cl.join(" ／ ")]].filter((x) => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl><p>${crest}トルサ図書館</p></div></section>`;
  }
  const leafHTML = (side) => `<div class="leaf ${side}"><div class="ep"></div><div class="hashira"></div><div class="vp"><div class="flow"></div></div><div class="nombre"></div></div>`;
  function plate() { const cl = call(R.book); return `<div class="exlibris">${crest}<small>蔵書票</small><b>トルサ図書館</b><em>${cl.map(esc).join("　")}</em></div>`; }

  function build() {
    stopFlip(); const v = R.mode === "v";
    stage.className = `r-stage ${v ? "v" : "h"} size-${"sml"[R.sizeIdx]}`; bookVars(stage, R.book);
    const SW = stage.clientWidth, SH = stage.clientHeight; if (!SW || !SH) return;
    const two = R.two = SW >= 860 && SW > SH * 1.12, pad = two ? 26 : 10, LH = SH - pad * 2, LW = Math.floor(two ? Math.min(SW / 2 - 64, LH * .8) : Math.min(SW - 18, LH * .86));
    const fs = [15, 17, 20][R.sizeIdx], L = Math.round(fs * (v ? 1.85 : 1.9)), m = two ? { t: 50, b: 46, i: 46, o: 40 } : { t: 40, b: 36, i: 24, o: 24 };
    let pw = LW - m.i - m.o, ph = LH - m.t - m.b; if (v) { pw = Math.floor(pw / L) * L; ph = Math.floor(ph / fs) * fs; } else { ph = Math.floor(ph / L) * L; pw = Math.floor(pw / fs) * fs; }
    const st = stage.style, set = (k, x) => st.setProperty(k, x + "px");
    set("--lw", LW); set("--lh", LH); set("--pw", pw); set("--ph", ph); set("--L", L); set("--fs", fs); set("--mt", m.t + Math.floor((LH - m.t - m.b - ph) / 2)); set("--mo", m.o + Math.floor((LW - m.i - m.o - pw) / 2));
    const html = flowHTML(R.book, R.w);
    stage.innerHTML = `<div class="tome-open${two ? " two" : ""}"><i class="stack sl"></i><i class="stack sr"></i>${two ? leafHTML("l") + leafHTML("r") : leafHTML("r one")}${two ? '<i class="gutter"></i>' : ""}<i class="spin"></i></div>`;
    stage.querySelectorAll(".flow").forEach((f) => (f.innerHTML = html));
    // ページ数：奥付が何ページ目に来たかで数える
    const flow = stage.querySelector(".flow"), G = 40, a = flow.getBoundingClientRect(), z = flow.querySelector(".okuzuke").getBoundingClientRect();
    R.step = (v ? ph : pw) + G; R.n = Math.max(2, Math.round((v ? z.top - a.top : z.left - a.left) / R.step) + 1);
    // 並び：見開きのときは、見返し（蔵書票）→ 扉 → 本文 … → 奥付
    R.seq = Array.from({ length: R.n }, (_, i) => i); if (two) { R.seq.unshift(-1); if (R.seq.length % 2) R.seq.push(-2); }
    const views = two ? R.seq.length / 2 : R.seq.length; R.views = views;
    R.at = Math.max(0, Math.min(views - 1, R.keep != null ? viewOf(Math.round(R.keep * (R.n - 1))) : R.at)); R.keep = null; show();
  }
  const viewOf = (page) => { const i = Math.max(0, R.seq.indexOf(page)); return R.two ? Math.floor(i / 2) : i; };
  const pageAt = (view) => { const p = R.seq[R.two ? view * 2 + 1 : view]; return p < 0 ? R.n - 1 : p; };
  function setLeaf(el, page) {
    const v = R.mode === "v", flow = el.querySelector(".flow"), text = page > 0 && page < R.n - 1;
    el.classList.toggle("is-ep", page < 0); el.querySelector(".ep").innerHTML = page === -1 ? plate() : "";
    if (page >= 0) flow.style.transform = v ? `translateY(${-page * R.step}px)` : `translateX(${-page * R.step}px)`;
    const right = el.classList.contains("r"), odd = R.two ? right : page % 2 === 1;
    el.querySelector(".hashira").textContent = text ? (odd ? names(R.book, R.w).t : R.w.author || names(R.book, R.w).t) : "";
    el.querySelector(".nombre").textContent = text ? page : "";
  }
  function show() {
    const [a, b] = stage.querySelectorAll(".tome-open > .leaf"), v = R.mode === "v";
    if (R.two) { const p = R.seq[R.at * 2], q = R.seq[R.at * 2 + 1]; setLeaf(v ? b : a, p); setLeaf(v ? a : b, q); } else setLeaf(a, R.seq[R.at]);
    const k = R.views > 1 ? R.at / (R.views - 1) : 1, th = Math.min(16, 4 + Math.sqrt(lenOf(R.book)) / 9);
    // 読んだぶんだけ、左右の紙の束の厚みがうつっていく
    stage.style.setProperty(v ? "--sr" : "--sl", f1(2 + th * k) + "px"); stage.style.setProperty(v ? "--sl" : "--sr", f1(2 + th * (1 - k)) + "px");
    $("progress").style.width = k * 100 + "%"; $("progress").classList.toggle("rtl", v);
    const next = R.at < R.views - 1, prev = R.at > 0, L = $("rLeft"), Rt = $("rRight");
    [[L, v], [Rt, !v]].forEach(([el, fwd]) => { el.disabled = !(fwd ? next : prev); el.innerHTML = el === L ? `<span aria-hidden="true">‹</span>${fwd ? "次へ" : "前へ"}` : `${fwd ? "次へ" : "前へ"}<span aria-hidden="true">›</span>`; el.setAttribute("aria-label", fwd ? "次のページ" : "前のページ"); });
    if (R.at >= R.views - 1 || pageAt(R.at) >= R.n - 1) K.onEnd();
  }
  function stopFlip() { if (R.flipping) { const f = R.flipping; R.flipping = null; f(); } }
  function turn(d) {
    if (!R.on) return; stopFlip(); const to = R.at + d; if (to < 0 || to >= R.views) return;
    K.sfx("page"); const box = stage.querySelector(".tome-open"), v = R.mode === "v";
    const heavy = R.w.paragraphs.length > 900 || document.body.classList.contains("fx-min");
    if (reduced || heavy || !R.two) { // 1ページ表示・とても長い本：めくる向きにすっと入れかえる
      R.at = to; show();
      if (!reduced) box.querySelectorAll(":scope > .leaf .vp, :scope > .leaf .ep").forEach((e) => e.animate([{ opacity: 0, transform: `translateX(${(v ? -1 : 1) * d * 22}px)` }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" }));
      return;
    }
    // 紙を1枚めくる。表＝今のページ、裏＝次のページ。右とじ（縦書き）は左から右へ、左とじ（横書き）は右から左へ
    const [l, r] = box.querySelectorAll(":scope > .leaf"), fromLeft = v ? d > 0 : d < 0, out = fromLeft ? l : r, stay = fromLeft ? r : l;
    const front = out.cloneNode(true), still = stay.cloneNode(true); R.at = to; show();
    const back = stay.cloneNode(true), sheet = document.createElement("div"); sheet.className = "sheet " + (fromLeft ? "from-l" : "from-r");
    front.classList.add("front"); back.classList.add("back"); still.classList.add("still"); sheet.append(front, back); box.append(still, sheet);
    const an = sheet.animate([{ transform: "rotateY(0deg)" }, { transform: `rotateY(${fromLeft ? 180 : -180}deg)` }], { duration: 720, easing: "cubic-bezier(.45,.05,.3,1)" });
    const end = () => { sheet.remove(); still.remove(); an.cancel(); if (R.flipping === end) R.flipping = null; }; R.flipping = end; an.onfinish = end;
  }
  function setMode(m, user) {
    if (user && R.on && R.mode !== "s") R.keep = pageAt(R.at) / Math.max(1, R.n - 1);
    if (user && R.mode === "s") { const b = $("rBody"), max = b.scrollHeight - b.clientHeight; R.keep = max > 0 ? b.scrollTop / max : 0; }
    const keep = R.keep; R.mode = m; R.on = m !== "s";
    kids($("rModes")).forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === m));
    $("reader").classList.toggle("paged", R.on); stage.hidden = !R.on; $("rBody").hidden = R.on;
    if (R.on) build();
    else { stage.innerHTML = ""; $("progress").classList.remove("rtl"); const b = $("rBody"); b.scrollTop = (keep || 0) * (b.scrollHeight - b.clientHeight); R.keep = null; b.dispatchEvent(new Event("scroll")); }
  }
  function read(book, w) { R.book = book; R.w = w; R.at = 0; R.keep = null; bookVars($("reader"), book); setMode(modeFor(w)); grow(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (R.book === book && R.at === 0) relayout(); }); }
  // 手に持っていた本が、そのまま大きくなって読書画面になる（別の本に切りかわったように見えないように）
  function grow() {
    const f = R.from, el = stage.querySelector(".tome-open"); R.from = null; if (!f || !el || reduced || !el.animate) return;
    const r = el.getBoundingClientRect(); if (r.height < 20) return; const two = el.classList.contains("two"), s = f.h / r.height;
    el.animate([{ transform: `translate(${((two ? f.x : f.cx) - (r.left + r.width / 2)).toFixed(1)}px, ${(f.y - (r.top + r.height / 2)).toFixed(1)}px) scale(${s.toFixed(3)})` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.3, .7, .2, 1)" });
  }
  function close() { stopFlip(); R.on = false; R.book = null; stage.innerHTML = ""; }
  function relayout(size) { if (size != null) R.sizeIdx = size; if (!R.on || $("reader").hidden) return; R.keep = pageAt(R.at) / Math.max(1, R.n - 1); build(); }
  $("rModes").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || b.dataset.m === R.mode) return; pref = b.dataset.m; try { localStorage.setItem(K.KEY + "-writing", pref); } catch (x) {} setMode(pref, true); });
  $("rLeft").addEventListener("click", () => turn(R.mode === "v" ? 1 : -1)); $("rRight").addEventListener("click", () => turn(R.mode === "v" ? -1 : 1));
  let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => relayout(), 160); });
  // ページの左右を押す・スワイプ・ホイール・キーでめくる
  let down = null, wheelAt = 0;
  stage.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  stage.addEventListener("pointerup", (e) => {
    if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y, v = R.mode === "v"; const quick = performance.now() - down.t < 600; down = null;
    if (String(getSelection()).length) return;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) return turn((dx > 0) === v ? 1 : -1);
    if (quick && Math.abs(dx) < 8 && Math.abs(dy) < 8) { const r = stage.getBoundingClientRect(); turn((e.clientX < r.left + r.width / 2) === v ? 1 : -1); }
  });
  stage.addEventListener("pointercancel", () => { down = null; });
  stage.addEventListener("wheel", (e) => { e.preventDefault(); const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX * (R.mode === "v" ? -1 : 1), t = performance.now(); if (Math.abs(d) < 12 || t - wheelAt < 420) return; wheelAt = t; turn(d > 0 ? 1 : -1); }, { passive: false });
  addEventListener("keydown", (e) => {
    if (!R.on || $("reader").hidden || e.ctrlKey || e.metaKey || e.altKey) return; const v = R.mode === "v";
    const d = { ArrowLeft: v ? 1 : -1, ArrowRight: v ? -1 : 1, ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1, " ": e.target.closest("button") ? 0 : 1 }[e.key];
    if (d) { e.preventDefault(); e.stopPropagation(); turn(d); }
  }, true);

  /* ---------- 4. 目録のカード ---------- */
  function card(b, w, no, o) {
    const n = names(b, w), cl = call(b);
    return `<span class="thumb-book"><span class="thumb">${K.coverHTML(b)}</span></span><span class="cd">
      <span class="t">${o.hl(n.t)}</span>${n.s ? `<span class="s">${o.hl(n.s)}</span>` : ""}
      <span class="m">${w && w.author ? o.hl(w.author) : ""}</span>
      <span class="tags"><span class="tag place-${o.placeCls}">${esc(o.place)}</span>${w && w.genre ? `<span class="tag">${o.hl(w.genre)}</span>` : ""}<span class="tag plain">${minutes(b)}</span>${o.read ? '<span class="tag read">読んだ本</span>' : ""}</span></span>
      <span class="call" title="請求記号" aria-label="請求記号 ${esc(cl.join(" "))}">${cl.map((x) => `<i>${esc(x)}</i>`).join("")}</span>`;
  }
  return { spine, spineSize, hold, open, para, where, read, close, relayout, paging: () => R.on, card };
};
