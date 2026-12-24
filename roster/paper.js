/* =====================================================================
   紙面：記事の組版・検閲・コーヒー・索引
   ===================================================================== */
/* ── 起動時に一度だけ描く質感（墨・印・染み・もや） ── */
window.TEX = (function(){
"use strict";
function rng(seed){ return function(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
function cvs(w, h){ var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

/* 刷毛で塗った墨 */
function inkTexture(){
  var c = cvs(480, 52), x = c.getContext("2d"), R = rng(77);
  x.fillStyle = "#1b1814";
  var top = 6, bot = 46;
  for (var i = 0; i < 480; i++){
    top += (R() - .5) * 1.6; bot += (R() - .5) * 1.6;
    top = Math.min(10, Math.max(2, top)); bot = Math.min(50, Math.max(42, bot));
    var t = top, b = bot;
    if (i < 14){ var k = i / 14; t += (1 - k) * 14 * R(); b -= (1 - k) * 14 * R(); }
    if (i > 466){ var k2 = (480 - i) / 14; t += (1 - k2) * 16 * R(); b -= (1 - k2) * 16 * R(); }
    x.fillRect(i, t, 1.3, b - t);
  }
  x.globalCompositeOperation = "destination-out";
  for (var s = 0; s < 26; s++){
    x.globalAlpha = .08 + R() * .18; x.lineWidth = .6 + R() * 1.4;
    var y = 8 + R() * 36, x0 = R() * 300; x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + 60 + R() * 200, y + (R() - .5) * 2); x.stroke();
  }
  x.globalAlpha = 1;
  return c.toDataURL();
}

/* 朱肉の印 */
function sealImage(kind, seed){
  var S = 240, c = cvs(S, S), x = c.getContext("2d"), R = rng(seed * 97 + 13);
  var red = "rgb(" + (176 + (R() * 12 | 0)) + ",36,26)";
  x.strokeStyle = red; x.fillStyle = red; x.textAlign = "center"; x.textBaseline = "middle";
  var F = '"Yuji Syuku","Zen Antique",serif';
  if (kind === "date"){
    var cxp = S / 2, r = 104;
    x.lineWidth = 10; x.beginPath(); x.arc(cxp, cxp, r, 0, 7); x.stroke();
    x.lineWidth = 5;
    [cxp - 30, cxp + 30].forEach(function(y){ var dx = Math.sqrt(r * r - (y - cxp) * (y - cxp)) - 3; x.beginPath(); x.moveTo(cxp - dx, y); x.lineTo(cxp + dx, y); x.stroke(); });
    x.font = "48px " + F; x.fillText("検", cxp - 28, cxp - 64); x.fillText("閲", cxp + 28, cxp - 64);
    x.font = "34px " + F; x.fillText("統合暦", cxp, cxp + 1);
    x.font = "56px " + F; x.fillText("済", cxp, cxp + 66);
  } else {
    var ch = kind.split("");
    x.lineWidth = 11; roundRect(x, 12, 12, S - 24, S - 24, 12); x.stroke();
    x.lineWidth = 4; roundRect(x, 30, 30, S - 60, S - 60, 4); x.stroke();
    x.font = "74px " + F;
    x.fillText(ch[0], S * .69, S * .34); x.fillText(ch[1], S * .69, S * .68);
    x.fillText(ch[2], S * .31, S * .34); x.fillText(ch[3], S * .31, S * .68);
  }
  /* かすれ */
  x.globalCompositeOperation = "destination-out";
  for (var i = 0; i < 1600; i++){ x.globalAlpha = .25 + R() * .75; x.beginPath(); x.arc(R() * S, R() * S, .4 + R() * 1.7, 0, 7); x.fill(); }
  for (var j = 0; j < 5; j++){
    var a = R() * 6.283, px = S / 2 + Math.cos(a) * S * .42, py = S / 2 + Math.sin(a) * S * .42, rr = 22 + R() * 36;
    var g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, "rgba(0,0,0,.75)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.globalAlpha = 1; x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2);
  }
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  return c.toDataURL();
}
function roundRect(x, a, b, w, h, r){ x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

/* こぼれたコーヒーの染み */
function blob(R, n, rad, cx0, cy0){
  var p = [];
  for (var i = 0; i < n; i++){ var a = i / n * 6.283, r = rad * (.78 + R() * .3 + Math.sin(a * 3 + R()) * .06); p.push([cx0 + Math.cos(a) * r, cy0 + Math.sin(a) * r * .86]); }
  return p;
}
function trace(x, p){
  var n = p.length; x.beginPath();
  x.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
  for (var i = 0; i < n; i++){ var q = p[(i + 1) % n]; x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + q[0]) / 2, (p[i][1] + q[1]) / 2); }
  x.closePath();
}
function stainImage(seed){
  var S = 540, c = cvs(S, S), x = c.getContext("2d"), R = rng(seed);
  var p = blob(R, 30, 190, S / 2, S / 2);
  var g = x.createRadialGradient(S / 2 - 30, S / 2 - 20, 20, S / 2, S / 2, 220);
  g.addColorStop(0, "rgba(150,95,40,.16)"); g.addColorStop(.75, "rgba(132,80,30,.26)"); g.addColorStop(1, "rgba(118,68,24,.34)");
  trace(x, p); x.fillStyle = g; x.fill();
  x.lineJoin = "round";
  trace(x, p); x.strokeStyle = "rgba(96,52,16,.42)"; x.lineWidth = 6; x.stroke();
  trace(x, p); x.strokeStyle = "rgba(80,42,12,.5)"; x.lineWidth = 1.6; x.stroke();
  var inner = blob(R, 18, 90, S / 2 + 30, S / 2 - 30);
  trace(x, inner); x.fillStyle = "rgba(120,70,26,.12)"; x.fill(); x.strokeStyle = "rgba(96,52,16,.18)"; x.lineWidth = 3; x.stroke();
  x.fillStyle = "rgba(110,62,22,.36)";
  for (var k = 0; k < 16; k++){ var a = R() * 6.283, r = 210 + R() * 50, s = 2 + R() * 9; x.beginPath(); x.ellipse(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r * .86, s, s * (.7 + R() * .3), a, 0, 7); x.fill(); }
  return c.toDataURL();
}

var seals = {}, inkURL = "";
function build(){
  inkURL = inkTexture();
  document.documentElement.style.setProperty("--ink-tex", 'url("' + inkURL + '")');
  seals = {};
  ["date", "閲覧禁止", "掲載差止"].forEach(function(k){ seals[k] = [0, 1, 2].map(function(v){ return sealImage(k, v + 1); }); });
}
build();
return {
  build: build,
  seal: function(kind, seed){ var arr = seals[kind] || seals.date; return arr[seed % arr.length]; },
  stain: stainImage
};
})();

/* ── 紙面 ── */
(function(){
"use strict";
var A = (window.ROSTER && ROSTER.ARTICLES) || [];
var CHRON = (window.ROSTER && ROSTER.CHRONOLOGY) || [];
var ADS = (window.ROSTER && ROSTER.ADS) || [];
var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
var SECTIONS = [
  {key:"home",en:"HOME",jp:"一面"},
  {key:"history",en:"HISTORY",jp:"歴史",intro:"スチームパンク時代の始まりから、戦後復興、ヒューバートへの改称まで。"},
  {key:"nations",en:"NATIONS",jp:"国家",intro:"各国の成り立ちと、歯車戦争の中でどう動いたか。"},
  {key:"people",en:"PEOPLE",jp:"人物",intro:"その時代をつくった人々の記録。"},
  {key:"technology",en:"TECHNOLOGY",jp:"技術",intro:"蒸気機関、精密加工、そしてロストテクノロジー。"},
  {key:"war",en:"WAR RECORD",jp:"戦記",intro:"統合暦四一二年から四六三年まで。どの国がいつ、どちらの側にあったか。"},
  {key:"mystery",en:"MYSTERY",jp:"記録と謎",intro:"資料を読むほど増えていく、答えのない問い。"}
];
var KANJI = ["一","二","三","四","五","六","七","八","九","十"];
var SIDE = {L:{name:"ラロネイア側",color:"var(--side-l)"},H:{name:"ヒルロンド側",color:"var(--side-h)"},O:{name:"ラロネイアと交戦",color:"var(--side-o)"},M:{name:"他国の管理下",color:"var(--side-m)"}};
var WAR_FROM = 412, WAR_TO = 463;
var byId = {}; A.forEach(function(a){ byId[a.id] = a; });
var spoiler = false, emerging = false;
try { spoiler = localStorage.getItem("roster-spoiler") === "1"; } catch(e){}

function hash(s){ var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function visible(a){ return a && (!a.spoiler || spoiler); }
function inkSpan(n){ return '<span class="ink" title="ネタバレありで判読できる" role="img" aria-label="伏せ字" style="width:' + Math.max(2, Math.min(n, 22)) + 'em"></span>'; }
function sealImg(kind, seed){ var r = (seed % 24) - 12; return '<img class="seal-img" alt="" src="' + TEX.seal(kind, seed) + '" style="--r:' + r + 'deg">'; }
function censorBlock(text, k){
  var h = hash(text), kind = ["ink","cut","ban"][(k === undefined ? h : k) % 3];
  var n = Math.max(2, Math.min(3, Math.ceil(text.length / 34)));
  var w = [100, 93, 61], bars = "";
  for (var i = 0; i < n; i++) bars += '<i style="width:' + w[(i + h) % 3] + '%"></i>';
  if (kind === "cut") return '<div class="censor cut" aria-label="切り取られた記述"><div class="hole"></div><span class="tag">切取済</span></div>';
  if (kind === "ban") return '<div class="censor" aria-label="閲覧禁止の記述"><div class="bars">' + bars + '</div>' + sealImg("閲覧禁止", h) + '</div>';
  return '<div class="censor" aria-label="検閲された記述"><div class="bars">' + bars + '</div>' + sealImg("date", h) + '</div>';
}
function inline(s){
  var h = esc(s);
  h = h.replace(/\[\[([a-z0-9\-]+)(?:\|([^\]]+))?\]\]/g, function(_, id, label){
    var a = byId[id], text = label || (a ? a.title : id);
    if (a && !visible(a)) return inkSpan(text.length);
    return '<a href="#' + (id === "war-record" ? "war" : id) + '">' + text + '</a>';
  });
  h = h.replace(/\{\{(.+?)\}\}/g, function(_, inner){
    if (!spoiler) return inkSpan(inner.replace(/<[^>]+>/g, "").length);
    return '<span class="cens' + (emerging ? " emerge" : "") + '">' + inner + '</span>';
  });
  return h;
}
function plain(s){ return String(s).replace(/\[\[([a-z0-9\-]+)(?:\|([^\]]+))?\]\]/g, function(_, id, l){ var a = byId[id]; if (a && !visible(a)) return "〓〓〓"; return l || (a ? a.title : id); }).replace(/\{\{(.+?)\}\}/g, function(_, m){ return spoiler ? m : "〓〓"; }); }
function bodyHTML(lines){
  var out = "", list = null;
  function flush(){ if (list){ out += "<ul>" + list.join("") + "</ul>"; list = null; } }
  lines.forEach(function(line){
    if (line.indexOf("* ") === 0){ (list = list || []).push("<li>" + inline(line.slice(2)) + "</li>"); return; }
    flush();
    if (line.indexOf("## ") === 0) out += "<h4>" + inline(line.slice(3)) + "</h4>";
    else if (line.indexOf("> ") === 0) out += "<blockquote>" + inline(line.slice(2)) + "</blockquote>";
    else if (line.indexOf("!! ") === 0) out += spoiler ? '<p class="cens-p"><span class="cens' + (emerging ? " emerge" : "") + '">' + inline(line.slice(3)) + "</span></p>" : censorBlock(line);
    else if (line.indexOf("%% ") === 0){ if (spoiler) out += '<p class="hidden-ink' + (emerging ? " emerge" : "") + '">' + inline(line.slice(3)) + "</p>"; }
    else out += "<p>" + inline(line) + "</p>";
  });
  flush();
  return out;
}
function excerpt(a, n){
  var paras = (a.body || []).filter(function(l){ return !/^(## |> |\* |!! |%% )/.test(l); });
  var t = plain(paras[0] || a.deck || "");
  return t.length > n ? t.slice(0, n) + "……" : t;
}
function sectionOf(key){ for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].key === key) return SECTIONS[i]; return null; }
function inSection(key){ return A.filter(function(a){ return a.section === key; }); }
function storyHTML(a, text){
  if (!visible(a)) return '<article class="story" title="ネタバレありで閲覧できる"><div class="date">' + esc(a.year || "　") + '</div><h4>' + inkSpan(a.title.length) + '</h4><p>本記事は掲載を差し止められている。</p>' + sealImg("掲載差止", hash(a.id)) + '</article>';
  return '<article class="story"><div class="date">' + esc(a.year || "　") + '</div><h4><a href="#' + a.id + '">' + esc(a.title) + '</a></h4><p>' + text + '</p></article>';
}

var nav = document.getElementById("nav");
function renderNav(current){
  nav.innerHTML = document.getElementById("nav2").innerHTML = SECTIONS.map(function(s){ return '<a href="#' + s.key + '"' + (s.key === current ? ' aria-current="page"' : "") + ">" + s.en + "<small>" + s.jp + "</small></a>"; }).join("");
  var cur = document.querySelector("#nav2 [aria-current]"), box = document.getElementById("nav2");
  if (cur) box.scrollLeft = cur.offsetLeft - (box.clientWidth - cur.offsetWidth) / 2;
  cur = nav.querySelector("[aria-current]"); if (cur) nav.scrollLeft = cur.offsetLeft - nav.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
  var i = SECTIONS.findIndex(function(s){ return s.key === current; });
  document.getElementById("pg").textContent = "第" + KANJI[Math.max(0, i)] + "面";
}

/* 挿絵（記事データの plate から） */
function plateHTML(a, cls, link){
  var P = a.plate; if (!P || !visible(a)) return "";
  var img = '<img src="' + esc(P.src) + '" width="' + P.w + '" height="' + P.h + '" alt="' + esc(P.caption || a.title) + '" decoding="async">';
  return '<figure class="plate ' + (P.h > P.w ? "tall " : "") + (cls || "") + '">' + (link ? '<a href="#' + a.id + '" tabindex="-1">' + img + '</a>' : img) + (P.caption ? '<figcaption>' + esc(P.caption) + '</figcaption>' : "") + '</figure>';
}

/* 一面の「黒い猫」の印（人物の挿絵がないときに置く） */
var CAT = '<svg width="96" height="86" viewBox="0 0 96 86" aria-hidden="true"><path fill="#1b1814" d="M22 80c-6-18-2-36 12-45l-5-22c-.3-2 1.7-3 3-1.8L44 22c3-.8 6-.8 9 0l12-10.8c1.3-1.2 3.3-.2 3 1.8l-5 22c14 9 18 27 12 45z"/><path d="M73 78c12-2 18-11 15-22-1-4-6-4-6 0 1 8-3 13-10 14" fill="#1b1814"/><path d="M36 50c3-2 7-2 9 0M51 50c2-2 6-2 9 0" stroke="#e2d7ba" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M30 66h36M34 72h28" stroke="rgba(226,215,186,.25)" stroke-width="1"/></svg>';
function renderHome(){
  var top = byId["gear-war"] || A[0];
  var box = (spoiler && byId["black-cat"]) || byId["fereres"];
  var col = A.filter(function(a){ return a.column && visible(a); })[0];
  var h = '<section class="front"><article class="lead"><div class="kicker">' + sectionOf(top.section).en + (top.year ? " ・ " + esc(top.year) : "") + '</div>' +
    '<h2><a href="#' + top.id + '">' + esc(top.title) + '</a></h2><div class="deck">' + inline(top.deck || "") + '</div>' +
    '<figure class="plate"><img src="assets/plate-factory.png" width="1600" height="800" alt="兵器製造所の内部"><figcaption>兵器製造所の内部。天井の伝動軸と、砲弾を積んだ台車（挿絵）</figcaption></figure>' +
    '<div class="cols">' + bodyHTML(top.body.filter(function(l){ return l.indexOf("## ") !== 0; }).slice(0, 4)) + '</div><a class="more" href="#' + top.id + '">全文を読む</a></article><aside class="side">';
  if (box) h += '<div class="boxed"><div class="kicker">' + sectionOf(box.section).en + '</div>' + (box.plate ? plateHTML(box, "in-box", true).replace(/<figcaption>.*?<\/figcaption>/, "") : '<div class="cat-figure">' + CAT + '</div>') + '<h3><a href="#' + box.id + '">' + esc(box.title) + '</a></h3><p>' + esc(excerpt(box, 64)) + '</p><a class="more" href="#' + box.id + '">記録を読む</a></div>';
  h += '<div class="kicker">本号の主な記事</div><ul class="index-list">';
  A.filter(function(a){ return a !== top && a !== box && a !== col && visible(a); }).slice(0, 6).forEach(function(a){
    h += '<li><a href="#' + a.id + '">' + esc(a.title) + '</a><span class="d">' + inline(a.deck || "") + '</span></li>';
  });
  h += '</ul></aside></section>';
  if (col) h += '<section class="column-band">' + (plateHTML(col, "", true) || "<div></div>") + '<div class="vert">' + bodyHTML(col.body) + '</div><div class="vert-title"><a href="#' + col.id + '">' + esc(col.title) + '</a><small>小欄</small></div></section>';
  SECTIONS.slice(1).forEach(function(s){
    var items = inSection(s.key).filter(function(a){ return a !== top && a !== col; }).slice(0, 4);
    if (!items.length) return;
    h += '<section class="band"><div class="band-head"><h3>' + s.en + '<small>' + s.jp + '</small></h3><a class="more" href="#' + s.key + '">欄を開く</a></div><div class="band-grid">';
    items.forEach(function(a){ h += storyHTML(a, esc(excerpt(a, 50))); });
    h += '</div></section>';
  });
  if (ADS.length) h += '<section class="band"><div class="band-head"><h3>ADVERTISEMENTS<small>広告</small></h3></div><div class="ads">' +
    ADS.map(function(ad){ return '<div class="ad ' + esc(ad.style || "plain") + '"><b>' + esc(ad.head) + '</b>' + esc(ad.body || "") + (ad.foot ? '<span class="f">' + esc(ad.foot) + '</span>' : "") + '</div>'; }).join("") + '</div></section>';
  return h;
}
function chronHTML(onlyWar, title){
  var rows = CHRON.filter(function(c){ return !onlyWar || c.war; }).slice().sort(function(a, b){ return a.year - b.year; });
  var h = '<section class="chron"><h3>' + title + '</h3><div class="scroll"><table><tbody>';
  rows.forEach(function(c){
    var t = c.spoiler ? (spoiler ? '<span class="cens' + (emerging ? " emerge" : "") + '">' + inline(c.text) + '</span>' : inkSpan(Math.min(18, Math.max(6, c.text.length)))) : inline(c.text);
    h += '<tr' + (c.war ? ' class="w"' : "") + '><td class="y">統合暦' + String(c.year).padStart(3, "0") + '年</td><td>' + t + '</td></tr>';
  });
  return h + '</tbody></table></div></section>';
}
/* 選んだ年に、どの国がどちらにいたか */
var warYear = 430;
function setYear(y){
  warYear = +y;
  var chart = view.querySelector(".chart"), out = document.getElementById("yearout"); if (!chart) return;
  chart.style.setProperty("--y", pct(warYear) / 100);
  var by = {L: [], H: [], O: [], M: [], X: []};
  A.forEach(function(a){
    (a.war || []).forEach(function(w){
      if (warYear < w.from || (warYear >= w.to && w.to !== WAR_TO) ) return;
      by[w.spoiler && !spoiler ? "X" : w.side].push(a.title);
    });
  });
  var h = '<b>統合暦' + warYear + '年</b><dl>';
  Object.keys(SIDE).forEach(function(k){ if (by[k].length) h += '<div><dt><i style="background:' + SIDE[k].color + '"></i>' + SIDE[k].name + '</dt><dd>' + by[k].map(esc).join("、") + '</dd></div>'; });
  if (by.X.length) h += '<div><dt><i style="background:var(--ink)"></i>検閲された記録</dt><dd>' + by.X.map(esc).join("、") + '</dd></div>';
  out.innerHTML = h + '</dl>';
}
function pct(y){ return (y - WAR_FROM) / (WAR_TO - WAR_FROM) * 100; }
function alignmentHTML(){
  var h = '<section class="alignment"><h3>歯車戦争 陣営推移図</h3><div class="legend">';
  Object.keys(SIDE).forEach(function(k){ h += '<span><i style="background:' + SIDE[k].color + '"></i>' + SIDE[k].name + '</span>'; });
  if (!spoiler) h += '<span><i style="background:var(--ink)"></i>検閲された記録</span>';
  h += '</div><div class="scroll"><div class="chart">';
  A.filter(function(a){ return a.war && a.war.length; }).forEach(function(n){
    h += '<div class="row"><a href="#' + n.id + '">' + esc(n.title) + '</a><div class="track">';
    n.war.forEach(function(w){
      var hid = w.spoiler && !spoiler;
      h += '<div class="seg ' + (hid ? "hid" : w.side) + '" style="left:' + pct(w.from) + '%;width:' + (pct(w.to) - pct(w.from)) + '%" title="' + (hid ? "ネタバレありで判読できる" : esc(w.from + "年 " + (w.note || SIDE[w.side].name))) + '">' + (hid ? "" : w.from + "– " + SIDE[w.side].name) + '</div>';
    });
    h += '</div></div>';
  });
  h += '<div class="axis"><span></span><div class="ticks">';
  [412, 418, 422, 428, 434, 441, 447, 455, 463].forEach(function(y){ h += '<span style="left:' + pct(y) + '%">' + y + '</span>'; });
  h += '</div></div><div class="needle" aria-hidden="true"><i></i></div><div class="yearbar"><span>年を動かす</span><input type="range" id="year" min="412" max="463" step="1" value="' + warYear + '" aria-label="統合暦の年" aria-describedby="yearout"></div></div></div><div class="yearout" id="yearout" aria-live="polite"></div>';
  return h + '<p class="note">帯のない期間は、その国の陣営について記録がないことを示す。</p></section>';
}
function renderSection(key){
  var s = sectionOf(key);
  var h = '<header class="sec-head"><h2>' + s.en + '</h2><p>' + s.jp + '</p></header>';
  if (s.intro) h += '<p class="sec-intro">' + esc(s.intro) + '</p>';
  var feat = inSection(key).filter(function(a){ return a.plate && visible(a); })[0];
  if (feat) h += '<article class="feature' + (feat.plate.h > feat.plate.w ? " tall" : "") + '">' + plateHTML(feat, "", true) + '<div><div class="date">' + esc(feat.year || "") + '</div><h3><a href="#' + feat.id + '">' + esc(feat.title) + '</a></h3><p class="deck">' + inline(feat.deck || "") + '</p><p>' + esc(excerpt(feat, 130)) + '</p><a class="more" href="#' + feat.id + '">全文を読む</a></div></article>';
  if (key === "war") h += alignmentHTML() + chronHTML(true, "戦時の主な出来事");
  if (key === "history") h += chronHTML(false, "統合暦 年表");
  var items = inSection(key);
  if (items.length < 2 && feat) return h;
  h += '<section class="band"><div class="band-head"><h3>ARTICLES<small>記事 ' + items.length + '本</small></h3></div><div class="band-grid">';
  items.forEach(function(a){ if (a !== feat) h += storyHTML(a, inline(a.deck || "")); });
  return h + '</div></section>';
}
/* 前後の記事 */
function turnHTML(a){
  var i = A.indexOf(a), prev = A[i - 1], next = A[i + 1];
  function cell(x, cls, label){
    if (!x) return "<span></span>";
    return '<a class="' + cls + '" href="#' + x.id + '"><small>' + label + '（' + sectionOf(x.section).jp + '）</small>' + (visible(x) ? esc(x.title) : inkSpan(x.title.length)) + '</a>';
  }
  return '<nav class="turn" aria-label="前後の記事">' + cell(prev, "prev", "前の記事") + cell(next, "next", "次の記事") + '</nav>';
}
function renderArticle(a){
  var s = sectionOf(a.section) || SECTIONS[0];
  var h = '<div class="crumb"><a href="#home">HOME</a> ／ <a href="#' + s.key + '">' + s.en + '</a></div>';
  if (!visible(a)){
    h += '<header class="art-head"><div class="kicker">' + s.jp + '</div><div class="head-banned"><i></i><i></i></div>' + sealImg("掲載差止", hash(a.id)) + '</header>';
    h += '<div class="art nofacts"><div class="art-body">' + (a.body || []).slice(0, 3).map(function(l, i){ return censorBlock(l + a.id, i); }).join("") + '</div></div>';
    return h + '<p class="banned-note">本記事は掲載を差し止められている。紙面の大半が判読できない。<br><button class="more" type="button" data-spill>コーヒーをこぼして読む</button></p>' + turnHTML(a);
  }
  var hasFacts = (a.facts && a.facts.length) || (a.war && a.war.length);
  h += '<header class="art-head"><div class="kicker">' + s.jp + (a.year ? " ・ " + esc(a.year) : "") + '</div><h2>' + esc(a.title) + '</h2><div class="deck">' + inline(a.deck || "") + '</div></header>';
  h += '<div class="art' + (hasFacts ? "" : " nofacts") + '"><div class="art-main' + (a.plate && a.plate.h > a.plate.w ? " tall" : "") + '">' + plateHTML(a) + '<div class="art-body">' + bodyHTML(a.body || []) + '</div></div>';
  if (hasFacts){
    h += '<aside class="facts"><h4>RECORD</h4>';
    if (a.facts && a.facts.length) h += '<dl>' + a.facts.map(function(f){ return '<dt>' + esc(f[0]) + '</dt><dd>' + inline(f[1]) + '</dd>'; }).join("") + '</dl>';
    if (a.war && a.war.length){
      h += '<div class="wartrack"><div class="kicker">歯車戦争での動き</div><ol>';
      a.war.forEach(function(w){
        var hid = w.spoiler && !spoiler;
        h += '<li><b>' + w.from + '年</b><span>' + (hid ? inkSpan(7) : '<i class="chip" style="background:' + SIDE[w.side].color + '"></i>' + esc(w.note || SIDE[w.side].name)) + '</span></li>';
      });
      h += '</ol><a class="more" href="#war">陣営推移図へ</a></div>';
    }
    h += '</aside>';
  }
  h += '</div>' + turnHTML(a);
  var rel = inSection(a.section).filter(function(x){ return x !== a; });
  if (rel.length){
    h += '<section class="related"><div class="band-head"><h3>' + s.en + '<small>同じ欄の記事</small></h3></div><div class="band-grid">';
    rel.slice(0, 4).forEach(function(x){ h += storyHTML(x, inline(x.deck || "")); });
    h += '</div></section>';
  }
  return h;
}

var view = document.getElementById("view"), lastKey = null;
function render(){
  var key = (location.hash || "#home").slice(1) || "home", html, navKey;
  if (sectionOf(key)){ navKey = key; html = key === "home" ? renderHome() : renderSection(key); }
  else if (byId[key]){ navKey = byId[key].section; html = renderArticle(byId[key]); }
  else { navKey = "home"; html = renderHome(); }
  renderNav(navKey);
  view.innerHTML = html;
  if (lastKey !== null && lastKey !== key){
    var top = document.getElementById("paper").getBoundingClientRect().top + window.scrollY - 12;
    if (Math.abs(window.scrollY - top) > 40) window.scrollTo(0, top);
    if (window.SFX) SFX.page();
    if (!reduce){ wrap.classList.remove("shuffle"); void wrap.offsetWidth; wrap.classList.add("shuffle"); }
  }
  if (key === "war"){ setYear(warYear); document.getElementById("year").addEventListener("input", function(){ setYear(this.value); }); }
  document.title = (byId[key] ? (visible(byId[key]) ? byId[key].title : "掲載差止") + "｜" : sectionOf(key) && key !== "home" ? sectionOf(key).jp + "｜" : "") + "ROSTER 記録新報";
  armSeals();
  lastKey = key; emerging = false;
}

/* ── 検閲印：画面に入ったものから順に押していく ── */
var wrap = document.querySelector(".paper-wrap"), sealIO = null, stampQ = 0, stampReset;
if (!reduce && "IntersectionObserver" in window){
  sealIO = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (!e.isIntersecting) return;
      sealIO.unobserve(e.target);
      var el = e.target, d = stampQ++ * .14;
      clearTimeout(stampReset); stampReset = setTimeout(function(){ stampQ = 0; }, 300);
      setTimeout(function(){ el.classList.remove("pending"); el.classList.add("stamp"); }, d * 1000);
      if (window.SFX) SFX.stamp(d + .22);
    });
  }, {threshold: .6});
}
function armSeals(){
  if (!sealIO) return;
  sealIO.disconnect();
  view.querySelectorAll(".seal-img").forEach(function(el){ el.classList.add("pending"); sealIO.observe(el); });
}

/* ── コーヒー ── */
var paper = document.getElementById("paper"), mug = document.getElementById("mug");
mug.innerHTML = '<span class="tip"></span>';
function syncUI(){
  document.querySelectorAll("[data-spoiler]").forEach(function(b){ b.setAttribute("aria-pressed", spoiler ? "true" : "false"); });
  document.body.classList.toggle("spilled", spoiler);
  if (window.WORKSHOP) WORKSHOP.mug(spoiler);
  mug.querySelector(".tip").textContent = spoiler ? "紙面を取り替える" : "コーヒーをこぼす";
  mug.setAttribute("aria-label", spoiler ? "新しい紙面に取り替える（ネタバレなしに戻す）" : "机のコーヒーをこぼす（ネタバレありにする）");
}
function addStain(x, y, animate){
  var el = document.createElement("img"); el.className = "stain"; el.alt = "";
  el.src = TEX.stain(1 + Math.floor(Math.random() * 99999));
  el.style.left = x + "px"; el.style.top = y + "px";
  paper.appendChild(el);
  if (animate && !reduce) requestAnimationFrame(function(){ requestAnimationFrame(function(){ el.classList.add("on"); }); });
  else el.classList.add("on");
}
function toggle(fromMug){
  var rect = paper.getBoundingClientRect();
  if (!spoiler){
    var x, y;
    if (fromMug){
      var m = mug.getBoundingClientRect();
      x = Math.max(160, Math.min(rect.width - 160, (window.WORKSHOP && WORKSHOP.spillX) || m.left + m.width / 2 - rect.left));
      y = 24;
    } else {
      x = rect.width * .68;
      y = Math.max(220, Math.min(rect.height - 220, window.innerHeight * .45 - rect.top));
    }
    spoiler = true; syncUI();
    if (window.SFX) SFX.spill(fromMug && !reduce);
    if (fromMug && !reduce) drips(x, y);
    setTimeout(function(){ addStain(x, y, true); }, fromMug && !reduce ? 820 : 0);
    setTimeout(function(){ emerging = !reduce; render(); }, reduce ? 0 : (fromMug ? 1250 : 450));
  } else {
    spoiler = false; syncUI();
    if (window.SFX) SFX.swap();
    paper.querySelectorAll(".stain,.stain-dot").forEach(function(s){ s.classList.add("gone"); setTimeout(function(){ s.remove(); }, 800); });
    render();
  }
  try { localStorage.setItem("roster-spoiler", spoiler ? "1" : "0"); } catch(e){}
}
/* 紙にはねるしずく（落ちたところで「ポタ」） */
function drips(x, y){
  [.5, .56, .66].forEach(function(s, i){
    setTimeout(function(){
      if (!spoiler) return;
      var d = document.createElement("i"), r = [15, 9, 6][i];
      d.className = "drop stain-dot"; d.style.cssText = "left:" + (x + [-250, 215, -190][i]) + "px;top:" + [34, 22, 78][i] + "px;width:" + r + "px;height:" + r * .85 + "px";
      paper.appendChild(d); if (!i && window.SFX) SFX.drip();
    }, s * 1000);
  });
}
mug.addEventListener("click", function(){ toggle(true); });
document.querySelectorAll("[data-spoiler]").forEach(function(b){ b.addEventListener("click", function(){ toggle(false); }); });
view.addEventListener("click", function(e){ if (e.target.closest("[data-spill]")) toggle(false); });
/* 古いコーヒーの輪じみ */
(function(){
  var c = document.createElement("canvas"); c.width = c.height = 170; var x = c.getContext("2d");
  for (var i = 0; i < 3; i++){ x.beginPath(); x.ellipse(85 + i, 85 - i, 56 - i * 2, 54 - i, .2, 0, 7); x.strokeStyle = "rgba(120,72,28," + (.2 - i * .05) + ")"; x.lineWidth = 4 + i * 3; x.stroke(); }
  x.beginPath(); x.arc(85, 85, 58, 4.1, 4.9); x.strokeStyle = "rgba(96,52,16,.28)"; x.lineWidth = 2; x.stroke();
  var r = document.createElement("img"); r.className = "ring"; r.alt = ""; r.src = c.toDataURL(); r.style.right = "-46px"; r.style.top = "236px"; r.width = 150;
  paper.appendChild(r);
})();

/* 紙の縁 */
(function(){
  var pts = [], R = function(){ return (Math.random() * 3).toFixed(1); };
  for (var x = 0; x <= 100; x += 1.7) pts.push(x + "% " + R() + "px");
  for (var y = 0; y <= 100; y += 1.5) pts.push("calc(100% - " + R() + "px) " + y + "%");
  for (var x2 = 100; x2 >= 0; x2 -= 2.5) pts.push(x2 + "% calc(100% - " + R() + "px)");
  for (var y2 = 100; y2 >= 0; y2 -= 1.5) pts.push(R() + "px " + y2 + "%");
  paper.style.clipPath = "polygon(" + pts.join(",") + ")";
})();

document.getElementById("count").textContent = "収録記事 " + A.length + "本";
window.addEventListener("hashchange", render);
syncUI(); render();
if (spoiler){ var pr = paper.getBoundingClientRect(); addStain((window.WORKSHOP && WORKSHOP.spillX) || pr.width * .7, 24, false); }

/* 印の書体が届いたら描き直す */
if (document.fonts && document.fonts.load){
  Promise.race([
    document.fonts.load('40px "Yuji Syuku"', "検閲済統合暦閲覧禁止掲載差止"),
    new Promise(function(r){ setTimeout(r, 3000); })
  ]).then(function(){ TEX.build(); render(); });
}

/* ── 上に貼りつく欄見出し ── */
var strip = document.getElementById("strip");
if ("IntersectionObserver" in window) new IntersectionObserver(function(es){
  var e = es[0], on = !e.isIntersecting && e.boundingClientRect.top < 0;
  strip.classList.toggle("on", on); strip.inert = !on;
}).observe(nav);
document.getElementById("totop").addEventListener("click", function(e){ if (lastKey === "home"){ e.preventDefault(); window.scrollTo(0, wrap.offsetTop + document.getElementById("bench").offsetTop - 12); } });

/* ── 索引 ── */
var dlg = document.getElementById("index"), q = document.getElementById("q"), hits = document.getElementById("hits");
function fold(s){ return String(s).toLowerCase().normalize("NFKC").replace(/[ァ-ヶ]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 96); }); }
function search(){
  var words = fold(q.value).split(/\s+/).filter(Boolean), n = 0, h = "";
  SECTIONS.slice(1).forEach(function(s){
    var li = inSection(s.key).map(function(a){
      if (!visible(a)) return words.length ? "" : '<li><a href="#' + a.id + '">' + inkSpan(Math.min(12, a.title.length)) + '<span>掲載差止</span></a></li>';
      var body = (a.body || []).filter(function(l){ return spoiler || !/^(!!|%%) /.test(l); }).map(function(l){ return plain(l.replace(/^(## |> |\* |!! |%% )/, "")); });
      var text = [a.title, plain(a.deck || ""), a.year || ""].concat(body), all = fold(text.join("\n"));
      if (!words.every(function(w){ return all.indexOf(w) >= 0; })) return "";
      n++;
      var sub = a.year || plain(a.deck || "");
      if (words.length && fold(a.title).indexOf(words[0]) < 0){
        var line = body.concat(plain(a.deck || "")).filter(function(l){ return fold(l).indexOf(words[0]) >= 0; })[0];
        if (line){ var at = fold(line).indexOf(words[0]), from = Math.max(0, at - 12); sub = (from ? "……" : "") + line.slice(from, from + 40) + (line.length > from + 40 ? "……" : ""); }
      }
      return '<li><a href="#' + a.id + '"><b>' + esc(a.title) + '</b><span>' + esc(sub) + '</span></a></li>';
    }).join("");
    if (li) h += '<section><h3>' + s.jp + '</h3><ul>' + li + '</ul></section>';
  });
  hits.innerHTML = h || '<p class="none">「' + esc(q.value) + '」を含む記事は見つからない。' + (spoiler ? "" : "検閲された記事は、ネタバレありにすると探せる。") + '</p>';
  document.getElementById("hitn").textContent = words.length ? n + "本見つかった" : "全" + A.length + "本";
}
function openIndex(){ if (dlg.open) return; q.value = ""; search(); dlg.showModal(); hits.scrollTop = 0; q.focus(); if (window.SFX) SFX.page(); }
document.querySelectorAll("[data-index]").forEach(function(b){ b.addEventListener("click", openIndex); });
q.addEventListener("input", search);
q.addEventListener("keydown", function(e){ if (e.key === "Enter" && !e.isComposing){ e.preventDefault(); var f = hits.querySelector("a"); if (f && q.value.trim()) f.click(); } });
hits.addEventListener("click", function(e){ if (e.target.closest("a")) dlg.close(); });
dlg.addEventListener("click", function(e){ if (e.target === dlg) dlg.close(); });
document.getElementById("closeindex").addEventListener("click", function(){ dlg.close(); });
document.addEventListener("keydown", function(e){
  if (e.ctrlKey || e.metaKey || e.altKey || dlg.open || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === "/"){ e.preventDefault(); openIndex(); }
});
})();
