/* ═════════════════════════ OPENING ═════════════════════════
   title  : a slow walk down the burnt B区画 corridor, rendered live
   warning: plain black card
   handout: an in-world sheet handed to the test subjects (how to play)        */
function buildAttract(){const keep=S;S={layer:0,room:'b2',flags:{},items:[],records:[],seed:20041,deaths:0};
  const lc=Object.assign({},LOC[0].b2,{type:'attract',fogD:.105,exp:1.05});
  E.gaze.x=E.gaze.y=E.gaze.tx=E.gaze.ty=0;E.att=0;buildLoc(lc);
  /* something stands at the far end, and is gone before you reach it */
  const nk=E.sc&&(()=>{const c=makeCtx(E.sc,0,S.flags);const b=c.billboard('n5',.25,0,-24.5,1.6,{glow:'#2a2a2a',nk:7,face:1});b.visible=false;return b})();E.attNk=nk;
  S=keep}
function attract(dt){const cam=E.cam;E.att=(E.att||0)+dt;const t=E.att%16;
  cam.position.set(0,1.55,-1.2);cam.rotation.order='YXZ';cam.rotation.set(-.035,.04,0);
  /* every so often the far lamps die, and something stands in the dark */
  if(E.attNk){const on=t>7&&t<11.5;if(E.attNk.visible!==on){E.attNk.visible=on;E.dirty=true}}}
function title(){S=null;clearT();closeOv();stopAmb();$('#hud').hidden=true;$('#nav-back').hidden=true;$('#pad').hidden=true;msgEl.textContent='';stage.dataset.layer=0;fx.mode='dust';
  scene.innerHTML='';if(renderer)buildAttract();
  showScreen(`<div class="t2" role="group" aria-label="タイトル">
    <div class="t2-main">${embMark()}<p class="t2-eye">FORMER MAGAI LABORATORY ／ B BLOCK</p><h1 class="t2-h">マガイラボ</h1><p class="t2-en">M A G A I　L A B O R A T O R Y</p></div>
    <nav class="t2-menu"><button class="t2-b" type="button" data-a="new">はじめる</button>${SAVE.run?'<button class="t2-b" type="button" data-a="cont">つづきから</button>':''}<button class="t2-b" type="button" data-a="gal">結末の記録</button><button class="t2-b" type="button" data-a="cfg">設定</button></nav>
    <p class="t2-foot">音が出ます。ヘッドホンをおすすめします。</p></div>`);
  scr.onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;ac();sfx.click();if(a.dataset.a==='cont')resume();else if(a.dataset.a==='gal')gallery();else if(a.dataset.a==='cfg')titleCfg();else warnCard()}}
function embMark(){uid=0;return`<svg class="t2-emb" viewBox="-100 -100 200 200" aria-hidden="true">${emblem('t2e','#cfc6b8','#5a5048')}</svg>`}
function warnCard(){showScreen(`<div class="scr w2" role="button" aria-label="注意。クリックで進む"><p class="w2-k">注意</p><p class="w2-b">このゲームには、ホラー表現・突然の驚かし・集合体・<br>グロテスクな描写が含まれます。</p><p class="w2-s">大丈夫な方のみ、クリックして進んでください。</p></div>`);
  setTimeout(()=>scr.onclick=()=>{scr.onclick=null;sfx.click();SAVE.seenWarn=true;persist();handout()},60)}
function handout(){sfx.paper();showScreen(`<div class="scr ho" role="button" aria-label="被験者のみなさんへ。クリックで始める"><article class="ho-sheet" style="clip-path:${jag('handout')}">
    <p class="ho-no">収容管理課　配布　第3版</p><h2>被験者のみなさんへ</h2>
    <ol>
      <li>見たいものの方へ、目を向けてください。<span>マウスカーソル／矢印キー</span></li>
      <li>気になるものは、手に取って調べてください。<span>クリック</span></li>
      <li>廊下では、前へ進み、向きを変えることができます。<span>↑↓（W・S）で歩く　←→で向きを変える</span></li>
      <li>部屋から出るときは、係の指示に従ってください。<span>画面右下の「戻る」</span></li>
      <li>足音が聞こえたら、隠れてください。</li>
    </ol>
    <p class="ho-hand">死ぬと、ここは書き換わる。持っていけるのは「記録」だけ。<br>九つ全部を知らないと、外には出られない。</p>
    <i class="ho-stamp">B区画</i></article><p class="ho-tip">クリックで始める</p></div>`);
  setTimeout(()=>scr.onclick=()=>{scr.onclick=null;sfx.door();newRun();SAVE.run=null;persist();layerIntro(0)},60)}
