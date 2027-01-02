/* ═════════════════════════ SETTINGS · PAUSE ═════════════════════════ */
const CFG_KEY='magai-lab-cfg',CFG_DEF={retro:true,shadow:true,cap30:false,crt:true,vol:90,bright:1,look:1,turn:1,edge:true,bob:true,q:'auto',hints:true,grain:true,rec:true};
const CFG=Object.assign({},CFG_DEF);try{Object.assign(CFG,JSON.parse(localStorage.getItem(CFG_KEY)||'{}'))}catch(e){}
function saveCfg(){try{localStorage.setItem(CFG_KEY,JSON.stringify(CFG))}catch(e){}}
function applyCfg(){if(AU.m)AU.m.gain.value=AU.on?.9*CFG.vol/100:0;
  if(renderer&&E.expBase)renderer.toneMappingExposure=E.expBase*CFG.bright;
  const h=$('#hint-ctl');if(h)h.style.display=CFG.hints?'':'none';
  if(E.sc&&E.kind==='room')placeRoomCam();if(renderer&&E.res){const max=resMax();if(E.res>max){E.res=max;renderer.setPixelRatio(max);eResize()}else if(CFG.q==='high'&&E.res<Math.min(1,max)){E.res=Math.min(1,max);renderer.setPixelRatio(E.res);eResize()}}
  E.dirty=true}

/* one panel, used from the title screen and from the pause menu */
function cfgHTML(){const rng=(k,l,mn,mx,st,fmt)=>`<label class="cf-row"><span>${l}</span><input type="range" data-cf="${k}" min="${mn}" max="${mx}" step="${st}" value="${CFG[k]}"><output>${fmt(CFG[k])}</output></label>`;
  const tog=(k,l)=>`<div class="cf-row"><span>${l}</span><div class="cf-seg"><button type="button" data-cft="${k}" data-v="1" aria-pressed="${!!CFG[k]}">あり</button><button type="button" data-cft="${k}" data-v="0" aria-pressed="${!CFG[k]}">なし</button></div></div>`;
  const pct=v=>Math.round(v*100)+'%';
  return `<div class="panel cfg" role="dialog" aria-label="設定"><p class="pt">設定</p>
    <div class="cf-grp"><p class="cf-h">音と画面</p>
      ${rng('vol','音量',0,100,5,v=>v)}
      ${tog('rec','録音の音（なし：前の電子音）')}
      ${rng('bright','明るさ',.6,1.6,.05,pct)}
      <div class="cf-row"><span>画質</span><div class="cf-seg">${[['low','軽さ優先'],['auto','おまかせ'],['high','きれいさ優先']].map(([v,l])=>`<button type="button" data-cfq="${v}" aria-pressed="${CFG.q===v}">${l}</button>`).join('')}</div></div>
      ${tog('grain','フィルムのざらつき')}
      ${tog('retro','レトロな表示（次の部屋から）')}
      ${tog('shadow','影と光のにじみ（次の部屋から）')}
      ${tog('cap30','動きを30コマに（初代プレステ風）')}
      ${tog('crt','ブラウン管の縁と走査線')}</div>
    <div class="cf-grp"><p class="cf-h">操作</p>
      ${rng('look','カーソルで見回す量',.4,1.6,.05,pct)}
      ${rng('turn','振り向く速さ',.5,2,.05,pct)}
      ${tog('edge','画面の端で振り向く')}
      ${tog('bob','歩くときの揺れ')}
      ${tog('hints','操作の案内を表示')}</div>
    <p class="cf-credit">録音の音：“Oculus Audio Pack 01” © Oculus VR, LLC（<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>）を加工して使用。<a href="https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/" target="_blank" rel="noopener">配布元</a></p>
    <div class="cf-foot"><button class="btn" type="button" data-cfr>初期値に戻す</button><button class="btn" type="button" data-cfx>もどる</button></div></div>`}
function wireCfg(root,back){const upd=()=>{saveCfg();applyCfg()};
  root.querySelectorAll('input[data-cf]').forEach(i=>i.addEventListener('input',()=>{const k=i.dataset.cf;CFG[k]=+i.value;const o=i.nextElementSibling;o.textContent=k==='vol'?CFG[k]:Math.round(CFG[k]*100)+'%';upd()}));
  root.onclick=e=>{const t=e.target.closest('button');if(!t)return;e.stopPropagation();sfx.click();
    if(t.dataset.cft){CFG[t.dataset.cft]=t.dataset.v==='1';if(t.dataset.cft==='retro'||t.dataset.cft==='shadow'){TC.forEach(x=>x.dispose());TC.clear();MAT.k=-1}t.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t));upd();if(t.dataset.cft==='rec'&&S&&AU.ambG)startAmb(S.layer);if(t.dataset.cft==='rec')sfx.door()}
    else if(t.dataset.cfq){CFG.q=t.dataset.cfq;t.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t));upd()}
    else if(t.hasAttribute('data-cfr')){Object.assign(CFG,CFG_DEF);upd();back(true)}
    else if(t.hasAttribute('data-cfx'))back()}}

/* pause: Esc / P / the button on the top bar */
const HELP=`<div class="panel help"><p class="pt">操作</p><dl class="hk">
  <dt>マウス</dt><dd>カーソルの方を見る。調べたいものはクリック</dd>
  <dt>W・↑ ／ S・↓</dt><dd>廊下を進む ／ 下がる（部屋では視線を動かす）</dd>
  <dt>A・D</dt><dd>横に歩く</dd><dt>←→・Q・E</dt><dd>向きを変える</dd>
  <dt>Shift</dt><dd>走る（スタミナが減る）</dd><dt>Space・Backspace・X</dt><dd>部屋から戻る</dd>
  <dt>F</dt><dd>懐中電灯（持っていれば）</dd><dt>Esc・P</dt><dd>一時停止</dd></dl>
  <button class="btn" type="button" data-pz="menu">もどる</button></div>`;
function pauseHTML(){return `<div class="panel pause" role="dialog" aria-label="一時停止"><p class="pt">一時停止</p>
  <nav class="pz-menu"><button class="btn" type="button" data-pz="go">つづける</button><button class="btn" type="button" data-pz="cfg">設定</button><button class="btn" type="button" data-pz="help">操作</button><button class="btn" type="button" data-pz="title">タイトルへ戻る</button></nav>
  <p class="note">進み具合は、部屋に入るたびに記録されています。</p></div>`}
function pause(){if(!S||S.dead||busy||!scr.hidden||!ov.hidden)return;E.keys.clear();sfx.click();
  const show=h=>{openOv(h,e=>{const b=e.target.closest('[data-pz]');if(!b)return;sfx.click();const a=b.dataset.pz;
    if(a==='go')closeOv();else if(a==='menu')show(pauseHTML());else if(a==='help')show(HELP);
    else if(a==='cfg')openCfg()
    else if(a==='title'){saveRun();closeOv();title()}})};
  const openCfg=()=>{show(cfgHTML());wireCfg(ov.querySelector('.cfg'),re=>re?openCfg():show(pauseHTML()))};
  show(pauseHTML())}
/* settings from the title screen */
function titleCfg(){const draw=()=>{showScreen(`<div class="t2-cfg">${cfgHTML()}</div>`);wireCfg(scr.querySelector('.cfg'),re=>re?draw():title())};draw()}
{const b=document.createElement('button');b.className='chip';b.id='btn-pause';b.type='button';b.setAttribute('aria-label','一時停止');b.innerHTML='<svg viewBox="0 0 10 12" width=".8em" height=".95em" aria-hidden="true"><rect x="1" y="1" width="2.6" height="10" fill="currentColor"/><rect x="6.4" y="1" width="2.6" height="10" fill="currentColor"/></svg>';
  $('#hud-right').appendChild(b);b.addEventListener('click',pause)}
/* capture phase: runs before the handler that closes an open overlay with Esc, so Esc closes the pause menu instead of reopening it */
addEventListener('keydown',e=>{if((e.code==='Escape'||e.code==='KeyP')&&ov.hidden&&scr.hidden&&S&&!S.dead&&!busy&&!$('#hud').hidden){e.preventDefault();e.stopImmediatePropagation();pause()}},true);
