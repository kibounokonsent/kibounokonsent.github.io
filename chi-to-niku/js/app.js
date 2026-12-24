/* =====================================================================
   左：記録の一覧　右：書類。#top トップ　#timeline 時系列　#記録の名前 で書類が開く
   ===================================================================== */
const $=id=>document.getElementById(id), view=$('view');
const KEY='chitoniku-v5', pad=n=>String(n).padStart(2,'0');
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const g=t=>String(t??'').replace(/\{(.)\}/g,'<span class="drop">$1</span>');   // {x} は消えかけた文字
const plain=t=>String(t??'').replace(/<[^>]+>/g,'').replace(/[{}]/g,'');
const zen=n=>String(n).replace(/\d/g,c=>'０１２３４５６７８９'[c]);

SPECIMENS.forEach((sp,i)=>{ const id='no'+pad(i+1);
  DOCS[id]={ no:'血と肉 No.'+pad(i+1), title:'No.'+pad(i+1)+(sp.name?'　'+sp.name:''), kind:'個体記録', figure:true, spec:true, img:sp.img,
    fields:()=>[['名称',sp.name||'未定'],['種類',sp.kind==='純粋種'&&!on()?'不明':(sp.kind||'未定')],['確認地点',sp.place||'未定']], body:()=>sp.text||[] };
  REL[id]=['chitoniku']; });

/* spoil：ネタバレあり　read：開いた書類　zoom：紙の大きさ */
let S={spoil:false, read:[], zoom:1};
try{ const s=JSON.parse(localStorage.getItem(KEY)||'null'); if(s) S=Object.assign(S,s); else { const o=JSON.parse(localStorage.getItem('chitoniku-v4')||'null'); if(o) S.spoil=!!o.spoil; } }catch(e){}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} };
const ORDER=CATS.flatMap(c=>c.id==='timeline'?['timeline']:c.docs);
const locked=id=>!on()&&LOCK.has(id);
const titleOf=id=>id==='timeline'?'時系列':locked(id)?'閲覧制限':DOCS[id].spec?(DOCS[id].title.split('　')[1]||'名称未定'):DOCS[id].title;
const noOf=id=>id==='timeline'?'':DOCS[id].no;
const bodyOf=id=>DOCS[id].body().filter(Boolean).map(p=>typeof p==='string'?{t:p}:p).filter(p=>!(p.spoiler&&!on()));
const secret=id=>LOCK.has(id)||DOCS[id].body().some(p=>p&&p.spoiler);
const TBD='<span class="tbd">未定</span>';

/* ---------- 左の一覧 ---------- */
let Q='';
function hit(id){ if(id==='timeline'||locked(id)) return false; const d=DOCS[id]; return [d.title,d.ruby||'',d.no,d.kind,...d.fields().flat(),...bodyOf(id).map(p=>p.t||p.sec)].map(plain).join(' ').includes(Q); }
function list(cur){
  const row=id=>`<li><a href="#${id}"${id===cur?' aria-current="page"':''} class="${locked(id)?'lk':''}${S.read.includes(id)?' rd':''}"><small>${noOf(id).replace('血と肉 ','')}</small><span>${esc(titleOf(id))}</span></a></li>`;
  if(Q){ const h=ORDER.filter(hit); $('list').innerHTML=`<h2>「${esc(Q)}」　${h.length}件</h2>${h.length?`<ul>${h.map(row).join('')}</ul>`:'<p>該当する記録はありません。</p>'}<button type="button" class="b" id="clr">検索をやめる</button>`; $('clr').onclick=()=>{ Q=''; $('q').value=''; list(cur); }; }
  else $('list').innerHTML=`<ul><li><a href="#top"${cur==='top'?' aria-current="page"':''}><small></small><span>トップ</span></a></li></ul>`+CATS.map(c=>c.id==='timeline'?`<h2>${c.name}</h2><ul>${row('timeline').replace('>時系列<','>時系列表<')}</ul>`:`<h2>${c.name}</h2><ul>${c.docs.map(row).join('')}</ul>`).join('');
  const n=ORDER.length-1, l=ORDER.filter(locked).length; $('cnt').textContent=`全${n}件`+(l?`　うち閲覧制限 ${l}件`:'');
}

/* ---------- 書類の部品 ---------- */
const table=(rows,cls='')=>`<table class="${cls}">${rows.map(([k,v,b])=>`<tr><th>${k}</th><td${b?' class="ng"':''}>${g(v)}</td></tr>`).join('')}</table>`;
const seals=`<table class="seals" aria-hidden="true"><tr><th>署長</th><th>副署長</th><th>課長</th><th>係長</th><th>係</th></tr><tr><td></td><td></td><td></td><td></td><td></td></tr></table>`;
const dateLine='<p class="r">　　年　　月　　日</p>';
const to='<p>　　　　警察署長　殿</p>';
const by='<p class="r">　　　　警察署　司法警察員　　　　　　<i class="in">印</i></p>';
const figure=(src,alt)=>`<figure class="fig">${src?`<img src="${src}" alt="${esc(alt)}">`:TBD}</figure>`;
/* 本文：小見出しごとに番号を振る */
function paras(ps,from){ let n=from,h='',open=false; ps.forEach(p=>{ if(p.sec){ h+=`<h3>${zen(++n)}　${p.sec}</h3>`; open=true; } else { if(!open){ h+=`<h3>${zen(++n)}　内容</h3>`; open=true; } h+=`<p class="t">${g(p.t)}</p>`; } }); return h; }
const sheet=(inner,id,o={})=>{ const y=DIRT[id]?.[Math.min((o.n||1)-1,DIRT[id].length-1)];
  return `<article class="sheet ${o.cls||''}${y?` worn y-${y}`:''}">${y?'<i class="pp"><b></b></i>':''}${inner}${y?'<i class="dirt"></i>':''}<span class="pg">${o.pg||''}</span></article>`; };

/* 捜査報告書など */
function formReport(id){ const d=DOCS[id], rec=d.kind==='捜査記録', ps=bodyOf(id);
  return `<div class="topline"><span>${d.no}</span>${secret(id)?'<b class="hi">秘</b>':''}</div>${seals}${dateLine}${to}${by}
    <h1>${rec?'捜査報告書':esc(d.title)}</h1>${rec?`<p class="ken">標題　${esc(d.title)}</p>`:''}
    <p class="t">御身神山における行方不明事案につき、次のとおり報告する。</p><p class="ki">記</p>
    <h3>１　${rec?'状況':'概要'}</h3>${table(d.fields())}${d.figure?figure(CHITONIKU_IMG,d.title):''}${paras(ps,1)}${PHOTOS[id]?`<p class="t end">写真　別添のとおり</p>`:''}<p class="r">以上</p>`; }
/* 人物資料 */
function formPerson(id){ const d=DOCS[id], ps=bodyOf(id), src=PORTRAIT_IMGS[id];
  return `<div class="topline"><span>${d.no}</span></div><h1>人物資料</h1>${dateLine}
    <div class="per"><table><tr><th>ふりがな</th><td>${d.ruby||''}</td></tr><tr><th>氏名</th><td class="nm">${esc(d.title)}</td></tr>${d.fields().map(([k,v,b])=>`<tr><th>${k}</th><td${b?' class="ng"':''}>${g(v)}</td></tr>`).join('')}</table><div class="pic">${src?`<img src="${src}" alt="${esc(d.title)}">`:TBD}</div></div>
    <table class="rem"><tr><th>備考</th></tr><tr><td>${ps.map(p=>`<p>${g(p.t)}</p>`).join('')||'<p>記載なし</p>'}</td></tr></table>`; }
/* 個体記録 */
function formSpec(id){ const d=DOCS[id], ps=bodyOf(id);
  return `<div class="topline"><span>御身神山関連　異常存在</span></div><h1>個体記録票</h1><table class="big"><tr><th>番号</th><td>${d.title.split('　')[0]}</td></tr></table>${figure(d.img,d.title)}${table(d.fields())}
    <table class="rem"><tr><th>特記事項</th></tr><tr><td>${ps.map(p=>`<p>${g(typeof p==='string'?p:p.t)}</p>`).join('')||'<p>未定</p>'}</td></tr></table>`; }
/* 写真の台紙 */
const photoSheets=id=>{ const p=PHOTOS[id]; if(!p) return []; const o=[]; for(let i=0;i<p.length;i+=2) o.push(`<div class="topline"><span>${DOCS[id].no}　別添</span></div>${p.slice(i,i+2).map(([s,c],k)=>`<figure class="ph"><img src="${s}" alt="${esc(c)}" loading="lazy"><figcaption><b>写真第${zen(i+k+1)}号</b><span>${c}</span></figcaption></figure>`).join('')}`); return o; };
/* 時系列表 */
function formTimeline(){ let n=6; return `<h1>時系列表</h1><p class="ken">御身神山における行方不明事案</p><table class="tl"><tr><th>順</th><th>地点</th><th>状況</th><th>関連記録</th></tr>${TIMELINE.map((e,i)=>{ n-=e.gone||0; const lk=!on()&&(e.end||e.docs.some(d=>LOCK.has(d)&&d!=='mother'));
    if(lk) return `<tr class="no"><td>${i+1}</td><td colspan="3"><span class="ink"></span><small>閲覧制限</small></td></tr>`;
    const t=[e.comm&&'通信途絶',e.car&&'車両使用不能',e.ret&&'帰路通行不能',e.gone&&`人員${n}名`].filter(Boolean);
    return `<tr><td>${i+1}</td><td>${g(e.place)||'―'}</td><td>${e.text.map(g).join('<br>')}${t.length?`<br><b class="ng">${t.join('・')}</b>`:''}</td><td>${e.docs.filter(d=>!locked(d)).map(d=>`<a href="#${d}">${DOCS[d].title}</a>`).join('<br>')}</td></tr>`; }).join('')}</table>`; }
const formLocked=id=>`<div class="topline"><span>${DOCS[id].no}</span><b class="hi">秘</b></div><h1>閲覧制限</h1><p class="t">この記録は、作中で判明する情報（ネタバレ）を含みます。</p><div class="blk" aria-hidden="true">${[92,100,64,0,97,88,100,41].map(w=>w?`<i style="width:${w}%"></i>`:'<br>').join('')}</div><p class="c"><button type="button" class="b go" data-open>ネタバレありにして読む</button></p>`;
/* トップ */
const top_=()=>{ const last=S.read[S.read.length-1], ok=last&&DOCS[last];
  return `<div class="home"><section class="hero"><h1><img src="img/logo.svg" alt="血と肉"></h1><p>御身神山における行方不明事案</p><div><a class="b go" href="#case">最初から読む</a>${ok?`<a class="b" href="#${last}">続きを開く（${esc(titleOf(last))}）</a>`:''}</div></section>
  <section class="case"><h2>事案</h2><dl>${DOCS.case.fields().map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p>${on()?'ネタバレありで表示しています。すべての記録を開けます。':'ネタバレなしで表示しています。核心に関わる記録は「閲覧制限」になります。右上の「ネタバレ」で切り替えられます。'}</p></section>
  <section class="cats"><h2>記録を探す</h2><ul>${CATS.map(c=>{ const d=c.docs.length?c.docs:['timeline'], l=d.filter(locked).length; return `<li><a href="#${d[0]}"><b>${c.name}</b><span>${c.note}</span><small>${c.docs.length?`${c.docs.length}件${l?`（閲覧制限 ${l}）`:''}`:'1表'}</small></a></li>`; }).join('')}</ul></section></div>`; };

/* ---------- 右の書類 ---------- */
function open_(id){
  const i=ORDER.indexOf(id), pv=ORDER[i-1], nx=ORDER[i+1]; let pages;
  if(id==='top') pages=null;
  else if(id==='timeline') pages=[formTimeline()];
  else if(locked(id)) pages=[formLocked(id)];
  else { const d=DOCS[id]; pages=[d.spec?formSpec(id):d.person?formPerson(id):formReport(id),...photoSheets(id)]; if(S.read.at(-1)!==id){ S.read=S.read.filter(x=>x!==id).concat(id); save(); } }
  const rel=id!=='top'&&id!=='timeline'&&!locked(id)?(REL[id]||[]).filter(x=>DOCS[x]):[];
  view.innerHTML=`<div class="tool"><a class="b back" href="#ichiran">一覧</a>${id==='top'?'<span class="nm">トップ</span>':`<a class="b${pv?'':' off'}" ${`href="#${pv||'top'}"`} data-k="pv">${pv?'前の書類':'トップ'}</a>${nx?`<a class="b" href="#${nx}" data-k="nx">次の書類</a>`:'<span class="b off">次の書類</span>'}<span class="nm">${noOf(id)}　${esc(titleOf(id))}</span>`}<span class="z"><button type="button" class="b" data-z="-1" aria-label="縮小">－</button><button type="button" class="b" data-z="1" aria-label="拡大">＋</button></span></div>
    <div class="desk${id==='top'?' front':''}" style="--z:${S.zoom}">${pages?pages.map((p,k)=>sheet(p,id==='timeline'||locked(id)?'':id,{pg:pages.length>1?`${k+1} / ${pages.length}`:'',n:k+1,cls:id==='timeline'?'wide':''})).join(''):top_()}
    ${rel.length?`<aside class="rel"><h2>関連する記録</h2><ul>${rel.map(x=>`<li><a class="b" href="#${x}">${esc(titleOf(x))}</a></li>`).join('')}</ul></aside>`:''}</div>`;
  view.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>setSpoil(true));
  view.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{ S.zoom=Math.min(1.5,Math.max(.7,+(S.zoom+b.dataset.z*.1).toFixed(1))); save(); view.querySelector('.desk').style.setProperty('--z',S.zoom); });
  document.title=(id==='top'?'':titleOf(id)+' ― ')+'血と肉 事件資料';
}
let CUR='';
function route(){
  let h=decodeURIComponent(location.hash.slice(1))||'top'; if(h.startsWith('db.')) h=h.split('.').pop();
  const isList=h==='ichiran'; document.body.dataset.pane=isList?'list':h==='top'?'top':'doc';
  if(!isList&&h!=='top'&&!ORDER.includes(h)) h='top'; const id=isList?(CUR||'top'):h, moved=id!==CUR;
  if(moved||!view.innerHTML){ open_(id); if(CUR) Sound.paperOpen(); CUR=id; view.scrollTop=0; } list(id); scrollTo(0,0);
  const c=$('list').querySelector('[aria-current]'), L=$('list'); if(c&&(c.offsetTop<L.scrollTop||c.offsetTop+40>L.scrollTop+L.clientHeight)) L.scrollTop=c.offsetTop-L.clientHeight/2;
  $('spoil').setAttribute('aria-checked',S.spoil); $('spoil').querySelector('b').textContent=S.spoil?'あり':'なし'; Sound.setScene('db');
}
function setSpoil(v){ S.spoil=v; save(); CUR=''; const t=$('list').scrollTop; route(); $('list').scrollTop=t; }
$('spoil').onclick=()=>setSpoil(!S.spoil);
$('q').oninput=()=>{ Q=$('q').value.trim(); if(Q&&innerWidth<=820&&location.hash!=='#ichiran') { location.hash='#ichiran'; } else list(CUR); };
$('find').onsubmit=e=>{ e.preventDefault(); $('q').blur(); };
addEventListener('hashchange',route);
addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey||/INPUT/.test(e.target.tagName)) return; const k={ArrowLeft:'pv',ArrowRight:'nx'}[e.key], b=k&&view.querySelector(`[data-k=${k}]`); if(b){ e.preventDefault(); location.hash=b.getAttribute('href'); } else if(CUR==='top'&&e.key==='ArrowRight') location.hash='#case'; });

/* 音 */
(()=>{ const b=$('sndBtn'), p=$('sndP'), show=()=>{ $('sndMute').checked=SND_SET.muted; $('sndVol').value=SND_SET.vol*100; b.textContent=SND_SET.muted?'音 切':'音 入'; };
  show(); b.onclick=()=>{ p.hidden=!p.hidden; b.setAttribute('aria-expanded',!p.hidden); }; $('sndMute').onchange=()=>{ SND_SET.muted=$('sndMute').checked; sndSave(); show(); Sound.applyVolume(); }; $('sndVol').oninput=()=>{ SND_SET.vol=$('sndVol').value/100; sndSave(); Sound.applyVolume(); };
  addEventListener('click',e=>{ if(!e.target.closest('.snd')){ p.hidden=true; b.setAttribute('aria-expanded',false); } });
  addEventListener('pointerdown',Sound.unlock,{once:true}); addEventListener('keydown',Sound.unlock,{once:true});
  addEventListener('pointerdown',e=>{ if(e.button===0) Sound.mouseDown(); }); addEventListener('pointerup',()=>Sound.mouseUp()); addEventListener('keydown',e=>{ if(!e.repeat&&e.key.length<2) Sound.key(); }); })();
route();
