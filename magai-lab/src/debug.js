/* ═════ debug panel ═════
   F2 (or Ctrl+Shift+D, or 「デバッグ」 in the pause menu) opens it. Warp to any room on any floor, walk through things,
   change deaths / memories / body points, switch the deathless route on, and play any memory, glimpse, journal page,
   the finale or an ending straight away. Set DEBUG_ON to false before release and none of it exists. */
const DEBUG_ON=true;
if(DEBUG_ON){
const dp=document.createElement('div');dp.id='dbg';dp.hidden=true;document.body.appendChild(dp);
const st=document.createElement('style');st.textContent=`
#dbg{text-align:left;position:fixed;top:8px;right:8px;z-index:9999;width:300px;max-height:calc(100vh - 16px);overflow:auto;background:rgba(10,12,18,.94);color:#cfd6e2;
 font:12px/1.45 ui-monospace,Menlo,Consolas,monospace;border:1px solid #3a4660;border-radius:4px;padding:8px 10px 10px;box-shadow:0 4px 18px #000a}
#dbg h4{margin:10px 0 4px;font-size:11px;color:#7f9cc8;letter-spacing:.08em;border-bottom:1px solid #2a3348;padding-bottom:2px}
#dbg .hd{display:flex;justify-content:space-between;align-items:center;font-weight:bold;color:#e6ecf5}
#dbg .row{display:flex;justify-content:flex-start;text-align:left;gap:4px;align-items:center;flex-wrap:wrap;margin:3px 0}
#dbg button{font:inherit;background:#1e2738;color:#dfe6f2;border:1px solid #3a4a68;border-radius:3px;padding:2px 7px;cursor:pointer}
#dbg button:hover{background:#2c3a54}#dbg button.on{background:#3d5f9a;border-color:#6d8fca}
#dbg select,#dbg input,#dbg textarea{font:inherit;background:#0e131d;color:#dfe6f2;border:1px solid #33405a;border-radius:3px;padding:2px 4px}
#dbg select{flex:1;min-width:0}#dbg textarea{width:100%;box-sizing:border-box;height:70px;resize:vertical}
#dbg .st{white-space:pre;color:#a9b6ca;background:#0b0f17;padding:4px 6px;border-radius:3px}
#dbg .k{color:#8a94a6;font-size:11px}`;document.head.appendChild(st);

const LN=['第一層','第二層','第三層'];
const roomOpts=L=>Object.keys(LOC[L]).map(k=>`<option value="${k}">${k}　${LOC[L][k].name||''}</option>`).join('');
const opt=(arr,f)=>arr.map((x,i)=>`<option value="${i}">${f(x,i)}</option>`).join('');
function html(){return `<div class="hd"><span>DEBUG</span><button data-a="x">×</button></div>
 <div class="st" id="dbg-st"></div>
 <h4>ワープ</h4>
 <div class="row"><select id="dbg-L">${LN.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select></div>
 <div class="row"><select id="dbg-R"></select><button data-a="warp">移動</button></div>
 <h4>からだ</h4>
 <div class="row"><button data-t="god">無敵</button><button data-t="clip">壁抜け</button><button data-t="stam">息切れなし</button></div>
 <div class="row"><span class="k">速さ</span>${[1,2,4].map(v=>`<button data-spd="${v}">×${v}</button>`).join('')}</div>
 <div class="row"><button data-a="items">アイテム全部</button><button data-a="recs">記録全部</button></div>
 <h4>進み具合</h4>
 <div class="row"><span class="k">死亡</span><button data-a="d-">−</button><button data-a="d+">＋</button>
   <span class="k">侵食</span><button data-a="c-">−</button><button data-a="c+">＋</button><button data-a="c0">0</button></div>
 <div class="row"><span class="k">記憶</span><button data-a="m-">−1</button><button data-a="m+">＋1</button><button data-a="m0">0</button><button data-a="m10">全部</button></div>
 <div class="row"><button data-t="one">死なない道（主電源OFF）</button></div>
 <div class="row"><select id="dbg-die">${Object.keys(DEATHS).map(k=>`<option value="${k}">${k}　${DEATHS[k].t}</option>`).join('')}</select><button data-a="die">死ぬ</button></div>
 <h4>再生</h4>
 <div class="row"><select id="dbg-mem">${opt(MEMS,m=>`${m.who||m.id}`)}<option value="last">最後の記憶（楽園）</option></select><button data-a="mem">記憶</button></div>
 <div class="row"><select id="dbg-gl">${opt(GLIMPSES,g=>`いつかの日 ${g.id}`)}</select><button data-a="gl">見る</button></div>
 <div class="row"><select id="dbg-jr">${opt(JOURNAL,j=>`日誌 ${j.date}`)}</select><button data-a="jr">読む</button></div>
 <div class="row"><select id="dbg-end">${Object.keys(ENDS).map(k=>`<option value="${k}">${k}　${ENDS[k].n}</option>`).join('')}</select><button data-a="end">結末</button><button data-a="fin">フィナーレ</button></div>
 <h4>フラグ（S.flags）</h4>
 <textarea id="dbg-fl" spellcheck="false"></textarea>
 <div class="row"><button data-a="flr">読み込む</button><button data-a="flw">反映</button></div>
 <h4>セーブ</h4>
 <div class="row"><button data-a="unlock">図鑑・結末を全部解放</button><button data-a="wipe">セーブ消去</button></div>
 <div class="k">F2 / Ctrl+Shift+D で開閉</div>`}
let built=false;
function build(){dp.innerHTML=html();built=true;const sL=dp.querySelector('#dbg-L'),sR=dp.querySelector('#dbg-R');
  const fill=()=>{sR.innerHTML=roomOpts(+sL.value)};sL.onchange=fill;if(S)sL.value=S.layer;fill();if(S&&LOC[S.layer][S.room])sR.value=S.room;
  dp.querySelector('#dbg-fl').value=S?JSON.stringify(S.flags):'';sync()}
function sync(){for(const b of dp.querySelectorAll('[data-t]')){const t=b.dataset.t;b.classList.toggle('on',t==='one'?!!(S&&S.oneLife):!!DBG[t])}
  for(const b of dp.querySelectorAll('[data-spd]'))b.classList.toggle('on',+b.dataset.spd===DBG.spd)}
function ensureRun(){if(!S){newRun();S.room=START[0];startAmb(0);stage.dataset.layer=0;fx.mode=PAL[0].mode;hideScreen();$('#hud').hidden=false}}
function clean(){memStop();clearT();closeOv();hideScreen();if(S){S.dead=false;S.inMem=0}REPLAY=false;busy=false;E.grade=null;renderer.domElement.hidden=false;cut(0);stage.classList.remove('nohint','dying');$('#hud').hidden=false}
function warp(L,id){ensureRun();clean();if(S.layer!==L){S.layer=L;S.flags={};startAmb(L);stage.dataset.layer=L;fx.mode=PAL[L].mode}STK.g=null;go(id)}
function addMem(n){SAVE.mem=SAVE.mem||[];if(n>0){for(const m of MEMS){if(n<=0)break;if(!SAVE.mem.includes(m.id)){SAVE.mem.push(m.id);n--}}}else while(n++<0&&SAVE.mem.length)SAVE.mem.pop();persist();if(S)hud()}
const msg=t=>{try{say('［debug］'+t)}catch(e){}};
dp.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.t){const t=b.dataset.t;if(t==='one'){ensureRun();S.oneLife=S.oneLife?0:1;saveRun();msg(S.oneLife?'死なない道：ON（次に部屋へ入ると反映）':'死なない道：OFF')}else DBG[t]=!DBG[t];sync();return}
  if(b.dataset.spd){DBG.spd=+b.dataset.spd;sync();return}
  const a=b.dataset.a,v=id=>dp.querySelector(id).value;
  switch(a){
   case'x':toggle(false);break;
   case'warp':warp(+v('#dbg-L'),v('#dbg-R'));break;
   case'items':ensureRun();for(const k of Object.keys(ITEMS))if(!S.items.includes(k))S.items.push(k);hud();saveRun();msg('アイテムを全部持った');break;
   case'recs':ensureRun();S.records=[...ORDER];hud();saveRun();msg('記録を全部集めた');break;
   case'd-':case'd+':ensureRun();S.deaths=Math.max(0,(S.deaths||0)+(a==='d+'?1:-1));saveRun();msg('死亡回数 '+S.deaths+'（部屋に入り直すと反映）');break;
   case'c-':case'c+':case'c0':ensureRun();S.corr=a==='c0'?0:Math.max(0,Math.min(CORR_MAX,(S.corr||0)+(a==='c+'?1:-1)));hud();E.dirty=true;saveRun();break;
   case'm-':addMem(-1);break;case'm+':addMem(1);break;case'm0':addMem(-99);break;case'm10':addMem(99);break;
   case'die':ensureRun();clean();const g=DBG.god;DBG.god=false;die.force=1;die(v('#dbg-die'));die.force=0;DBG.god=g;break;
   case'mem':ensureRun();clean();{const i=v('#dbg-mem');replayMemory(i==='last'?MEMS_LAST:MEMS[+i])}break;
   case'gl':ensureRun();clean();{const i=+v('#dbg-gl');SAVE.glimpse=i;playGlimpse()}break;
   case'jr':ensureRun();readJournal(+v('#dbg-jr'));break;
   case'end':ensureRun();clean();ending(v('#dbg-end'));break;
   case'fin':ensureRun();clean();finale();break;
   case'flr':dp.querySelector('#dbg-fl').value=S?JSON.stringify(S.flags):'';break;
   case'flw':try{ensureRun();S.flags=JSON.parse(dp.querySelector('#dbg-fl').value||'{}');saveRun();render();msg('フラグを反映した')}catch(err){msg('JSONが読めない：'+err.message)}break;
   case'unlock':SAVE.forms=NK.map(n=>n.id||n.k||n);SAVE.deaths=Object.keys(DEATHS);SAVE.endings=Object.keys(ENDS);SAVE.journal=JOURNAL.map((_,i)=>i);SAVE.notebook=true;addMem(99);persist();msg('全部解放した');break;
   case'wipe':if(confirmWipe()){try{localStorage.removeItem(KEY)}catch(err){}location.reload()}break}
  sync()});
/* two clicks within 2 s instead of a browser confirm dialog */
let wipeT=0;function confirmWipe(){const now=Date.now();if(now-wipeT<2000)return true;wipeT=now;msg('もう一度押すとセーブを消します');return false}
/* keys typed in the panel stay in the panel */
dp.addEventListener('keydown',e=>e.stopPropagation());dp.addEventListener('keyup',e=>e.stopPropagation());
function toggle(on){dp.hidden=on===undefined?!dp.hidden:!on;if(!dp.hidden){build()}}
addEventListener('keydown',e=>{if(e.code==='F2'||(e.code==='KeyD'&&e.ctrlKey&&e.shiftKey)){e.preventDefault();toggle()}},true);
/* live status line */
setInterval(()=>{if(dp.hidden||!built)return;const el=dp.querySelector('#dbg-st');if(!el)return;
  if(!S){el.textContent='（タイトル画面）';return}const P=E.P;
  el.textContent=`第${S.layer+1}層 ${S.room}　${(loc()||{}).name||''}\n位置 x${P.x.toFixed(2)} z${P.z.toFixed(2)} 向き${(P.yaw*180/Math.PI%360).toFixed(0)}°\n死亡 ${S.deaths||0}　記憶 ${(SAVE.mem||[]).length}/${MEMS.length}　侵食 ${S.corr||0}/${CORR_MAX}\n記録 ${S.records.length}/9　死なない道 ${S.oneLife?'ON':'OFF'}`},250);
/* invincible: no death, no body points */
{const _die=die;die=function(c){if(DBG.god){msg('無敵：死因 '+c+' を無視');return}return _die(c)}}
{const _ch=corrHit;corrHit=function(n){if(DBG.god)return;return _ch(n)}}
/* a way in from the pause menu too */
{const _p=pauseHTML;pauseHTML=function(){return _p().replace('data-pz="title">','data-pz="dbg">デバッグ</button><button class="btn" type="button" data-pz="title">')}}
ov.addEventListener('click',e=>{const b=e.target.closest('[data-pz="dbg"]');if(b){closeOv();toggle(true)}});
window.__m=Object.assign(window.__m||{},{DBG,warp,toggleDebug:toggle,castIn:(id,x,z,ry,o)=>cast(makeCtx(E.sc,S.layer,S.flags),id,x,z,ry,o),saying:t=>say(t),docs:()=>({readDoc,recordsOv,notebookOv})});
}
