/* ═════════════════ LOOP · MEMORIES · JUMPSCARE · BODY · STALKER ═════════════════
   Death is not the end of a run any more. A なにか that kills you carries one person's last memory;
   it flows into you, you are written into the next body, and you wake up again. Ten memories in all.
   Every attack leaves something in the body that never goes away. */

/* ---------- the ten people ---------- */
const MEMS=[
 {id:'m1',who:'鳴瀬 圭',role:'研究員',when:'1993年',form:'n5',scene:'lab',
  lines:['夜の研究室。蛍光灯が一本だけ点いている。',
   '所長と、もう一人が笑っている。何がおかしいのかは、聞こえなかった。',
   '「\u0000は、楽園から来たんだってね」所長が言う。「すごい場所なんだって？」',
   'もう一人は少し黙ってから、「明るかったことしか覚えてねえよ」と笑った。',
   'コーヒーを三つ淹れて、二つだけ机に置いた。自分の分を忘れていた。',
   '二人とも、私がいることに気づいていなかった。それでいいと思った。',
   'あの人の名前を、私は確かに聞いたはずなのに。']},
 {id:'m2',who:'スクルタトル',role:'創設者・研究',when:'1995年',form:'n3',scene:'exam',
  lines:['翌朝の診察室。所長は昨夜、あの人と二人きりで羽根に触れた。私は呼ばれなかった。',
   '残っているのは、つないであった測定器の記録だけだ。',
   '記録紙には、十七秒ぶんの線しかない。なのに脳の動きは、四百時間ぶんあった。',
   '「気分はどうですか」と聞く。「普通だよ」と所長は笑う。脈も、血圧も、おかしなところはない。',
   '「昨夜のことを、順番に話してもらえますか」',
   '「昨夜？　……ああ。ずいぶん前のことだから、忘れてるところもあるよ」',
   '所長はカップに口をつけて、もう冷めてる、と言った。',
   '淹れたばかりのコーヒーからは、まだ湯気が立っていた。']},
 {id:'m3',who:'マギステル',role:'創設者・指導',when:'設立の日',form:'n7',scene:'board',
  lines:['正面ホール。磨いたばかりの石板に、名札を嵌めていく。',
   '十枚。調停、管理、研究、指導。技術の槙野くん。志水さんと早瀬くん。',
   '「所長の札は、真ん中でいいですか」',
   '所長は少し考えて、「端でいい」と言った。「いちばん先に外れるやつは、端がいい」',
   '冗談だと思って、笑った。槙野くんだけが、笑わなかった。',
   '名前を彫った石は、名前より長く残る。',
   '残った石の前で、その名前を呼ぶ人がいなくなっても。']},
 {id:'m4',who:'久遠 志乃',role:'養育担当',when:'1996年',form:'n15',scene:'kids',
  lines:['子供部屋。壁に、クレヨンの絵が貼ってある。',
   '「しのせんせい、もういっかい」小さな手が、袖を引く。',
   '目を塞いで、数を数える。いーち、にーい、さーん。',
   '「久遠さん」後ろから、指導の人の声がする。「番号で呼ぶように、と言ったはずです」',
   '「……はい」',
   '数えるのを、やめられなかった。じゅう、まで数えて、目を開けた。',
   '部屋には、もう誰も隠れていなかった。見つけてあげられなかった子は、どこに隠れたままなのだろう。']},
 {id:'m5',who:'戸叶 陸',role:'技術',when:'1996年',form:'n2',scene:'door',
  lines:['処置室の前の廊下。扉の向こうに、子供がひとり入っていった。',
   '「戸叶くん、扉の電源だけ見ててくれ」と言われた。見るのは、それだけでいいと。',
   '中から、歌が聞こえる。知らない歌だ。',
   '歌が、途中で止まった。',
   '代わりに、濡れたものを引きずる音がした。長く、長く。',
   '電源のランプは、ずっと緑だった。私の仕事は、何ひとつ失敗していなかった。',
   '音を聞いていただけの人間は、何をしたことになるのだろう。']},
 {id:'m6',who:'須藤',role:'培養技師',when:'1997年1月',form:'n9',scene:'tanks',
  lines:['培養室。槽が二列、低い音で唸っている。',
   '槽のひとつで、体が寝返りを打った。三か月前は、指ほどの大きさだった。',
   '「成長剤、第四段階。異常なし」記録用紙に書く。',
   '金庫の番号を、また忘れそうになる。避難の順に、一、四、二、七。小声で繰り返す。',
   '槽の中の目が、開いていた。こちらを見ているのではない。まだ、見るということを知らない目だ。',
   '「明日、記憶を入れてもらおうな」と言った。',
   '誰の記憶なのかは、知らなかった。']},
 {id:'m7',who:'桐原',role:'転写技師',when:'1997年2月',form:'n21',scene:'transfer',
  lines:['転写室。端末の画面を、数字が流れていく。',
   '転写元データ、第十四版。中身は、職員から採った脳の写しだ。',
   '一覧の中に、自分の名前があった。いつ採られたのか、覚えていない。',
   '椅子の上の子が、目を開ける。「……名前は、言えるか」',
   '子は少し考えてから答えた。「きりはら」',
   '私の名前だった。',
   'では、ここで答えを待っている私は、誰なのだろう。']},
 {id:'m8',who:'アルビテル',role:'創設者・調停',when:'1997年3月',form:'n14',scene:'meeting',
  lines:['会議室。長い机を、五人が囲んでいる。',
   '「安定化処置の継続について。賛成の方」',
   '手が四本、上がる。私の手も、その中にある。',
   '上がらなかった一本の手の持ち主を、私は見た。名札は削られていて、読めない。',
   '「四対一。継続とします」議長として、私が言った。',
   'その人は何も言わずに頷いた。怒っているようには見えなかった。もっと遠くを見ていた。',
   '数えたのは、手の数だった。人の数ではなかった。']},
 {id:'m9',who:'八坂 遼',role:'警備・当直',when:'1997年4月12日',form:'n18',scene:'gate',
  lines:['夜の正面玄関。雨のあとで、床が光っている。',
   '所長が、ひとりで出口へ歩いていく。上着も着ないで。',
   '「所長、こんな時間にどちらへ」',
   '振り向かずに、所長は言った。「明日には戻る」',
   '背中が、扉の外の暗がりに溶けていく。白い、と思った。こんなに白い人だったろうか。',
   '引き止めればよかった、とは思わない。引き止められる気がしなかった。',
   '振り向いてくれれば、顔を覚えていられたのに。']},
 {id:'m10',who:'クラトル',role:'創設者・管理',when:'1997年4月14日',form:'n24',scene:'fire',
  lines:['廊下が、橙色に揺れている。煙の味がする。',
   '記録の束を、胸に抱えている。これだけは、持ち出さなければ。',
   '「置いていってください！」槙野くんの声だ。焼けた誰かを背負っている。',
   '「これがなくなったら、ここで起きたことは、なかったことになる」',
   '紙の端に、火が移った。払っても払っても、文字のほうから燃えていく。',
   '管理とは、残すことだと思っていた。',
   '後ろから、焦げた匂いのものが走ってくる。']}];
const MEM_BY_FORM={};MEMS.forEach(m=>MEM_BY_FORM[m.form]=m);
/* what the next body is told, one line for each memory it now holds */
const AFTER=['この記憶を思い出しているのは、誰の頭なのか。',
 'これを持っていた人は、もういない。だとすれば、これは今、私である。',
 '一つの記憶を二人が持てば、二人は同じ人か。',
 'では、千人なら。',
 '入れ物に名前は要らない、と誰かが書いた。中身にも、要らないのだろうか。',
 '私が覚えているのは、私が見たことではない。',
 '思い出すたびに、少しずつ私ではなくなる。あるいは、少しずつ私になる。',
 '数えたのは記憶の数だ。人の数ではない。',
 '振り向けば、顔を覚えていられたのに。',
 '残すことが管理なら、私は、誰に管理されているのか。'];
SAVE.mem=SAVE.mem||[];
const CORR_MAX=12;/* body points: one per attack. stage = points/2, the body is gone at 12 */
const corrStage=()=>S?Math.min(5,Math.floor((S.corr||0)/2)):0;

/* ---------- small sounds ---------- */
const crush=c=>{const ws=c.createWaveShaper(),n=257,cur=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cur[i]=Math.round(Math.tanh(x*3.2)*6)/6}ws.curve=cur;const g=c.createGain();g.gain.value=.8;ws.connect(g);g.connect(AU.m);return ws};
sfx.scream=snd(t=>{const ws=crush(AU.ctx);[190,203,287,141,96].forEach(f=>tn('sawtooth',f,t,.004,1.15,.2,f*.32,ws));nz(t,.002,1.05,.95,'bandpass',1900,.6,380,ws);tn('square',2600,t,.003,.55,.13,640,ws);tn('sine',46,t,.002,.8,.95,28)});
sfx.static=snd(t=>{nz(t,.002,.5,.22,'bandpass',2400,.8,1800);nz(t+.55,.002,.35,.14,'highpass',3000)});/* a burst of radio static, where a name should be */
sfx.thud=snd(t=>{tn('sine',52,t,.004,.22,.5,38);nz(t,.002,.08,.25,'lowpass',180)});
sfx.cough=snd(t=>{[0,.32,.58].forEach((d,i)=>{nz(t+d,.01,.18-i*.03,.45,'bandpass',700-i*90,1.4,260);tn('sawtooth',120-i*12,t+d,.01,.16,.04,70)})});
sfx.reveal=snd(t=>{tn('sawtooth',61,t,.6,2.2,.06,58);tn('sawtooth',64.5,t,.6,2.2,.05,60);nz(t,.3,2,.12,'bandpass',300,6,180)});
const panSnd=(fn,pan)=>snd(t=>{const c=AU.ctx,p=c.createStereoPanner?c.createStereoPanner():null;if(p){p.pan.value=pan;p.connect(AU.m)}fn(t,p||AU.m)})();
const steps=(pan,n=4)=>{if(CFG.rec&&SND.buf.step1){for(let i=0;i<n;i++)sndPlay('step',{at:i*.5,vol:1.1-i*.08,low:900,pan});return}panSnd((t,d)=>{for(let i=0;i<n;i++){nz(t+i*.48,.004,.12,.22-i*.02,'lowpass',380,1,140,d);tn('sine',70,t+i*.48,.003,.1,.12,50,d)}},pan)};
const knock=pan=>panSnd((t,d)=>{[0,.22,.44].forEach(k=>{nz(t+k,.002,.07,.5,'bandpass',420,3,null,d);tn('sine',95,t+k,.002,.09,.3,70,d)})},pan);
const whisper=pan=>sndPlay('whisper',{pan,vol:.8})||panSnd((t,d)=>{for(let i=0;i<5;i++)nz(t+i*.19+Math.random()*.06,.04,.16,.09,'bandpass',2600+Math.random()*900,5,1800,d)},pan);
/* the hum that a watching なにか gives off */
const HUM={g:null,lp:null,beat:0};
function humSet(v){const c=AU.ctx;if(!c||!AU.m)return;if(!HUM.g){HUM.g=c.createGain();HUM.g.gain.value=0;HUM.lp=c.createBiquadFilter();HUM.lp.type='lowpass';HUM.lp.frequency.value=160;HUM.lp.connect(HUM.g);HUM.g.connect(AU.m);
    [['sawtooth',41],['sawtooth',43.3],['sine',61.5]].forEach(([ty,f])=>{const o=c.createOscillator();o.type=ty;o.frequency.value=f;o.connect(HUM.lp);o.start()})}
  HUM.g.gain.setTargetAtTime(v*.26,c.currentTime,.3);HUM.lp.frequency.setTargetAtTime(140+v*700,c.currentTime,.4)}

/* ---------- the overlay: what is happening to the body, drawn in fat pixels over the picture ---------- */
const CV=(()=>{const c=document.createElement('canvas');c.id='corr';c.width=320;c.height=180;c.setAttribute('aria-hidden','true');stage.insertBefore(c,$('#fx'));return c})();
const CX=CV.getContext('2d');
const BUGS={};for(const k in BUG_PNG){const im=new Image();im.src=BUG_PNG[k];BUGS[k]=im}
const BODY={bugs:[],hand:0,handT:30,cough:0,coughT:50,spat:[],tear:0,X:0,jolt:0};
function bugsTo(n){while(BODY.bugs.length<n)BODY.bugs.push({p:Math.random()*1000,s:(Math.random()<.5?-1:1)*rr(6,22),e:Math.random()*14,w:0,run:0});BODY.bugs.length=Math.min(BODY.bugs.length,n)}
function edgeXY(p,e){p=((p%1000)+1000)%1000;const W=320,H=180,L=2*(W+H),q=p/1000*L;if(q<W)return[q,e];if(q<W+H)return[W-1-e,q-W];if(q<2*W+H)return[W-(q-W-H),H-1-e];return[e,H-(q-2*W-H)]}
/* the hand: photographs of a real hand, put through the same retro treatment as everything else (tools/retro.py), seen from
   above as you lift it into the light. 0 palm, 1 back, 2 fingers drawing in, 3 nearly a fist. The back of the hand is what
   you look at while the skin moves; as the body goes further the fingers start to curl on their own. */
const HANDS=HAND_PNG.map(src=>{const im=new Image();im.src=src;return im});
const HC=document.createElement('canvas');HC.width=140;HC.height=140;const HX=HC.getContext('2d');HX.imageSmoothingEnabled=false;
let VEINS=null;function veinsFor(w,h){/* dark lines branching up from the wrist toward the knuckles, worked out once */const v=[];let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let k=0;k<5;k++){let x0=w*(.35+r()*.3),y0=h*.98,a=-Math.PI/2+(r()-.5)*.5;const pts=[[x0,y0]];for(let i=0;i<14;i++){a+=(r()-.5)*.5;x0+=Math.cos(a)*4;y0+=Math.sin(a)*4;pts.push([x0,y0]);if(y0<h*.42)break;if(r()<.12)v.push({pts:pts.slice(-1).concat([[x0+(r()-.5)*14,y0-8-r()*8]]),thin:1})}v.push({pts})}return v}
function drawHand(k,st,t){const x=CX,im=HANDS[st>=5?3:st>=4?2:1];if(!im.complete||!im.width)return;const w=im.width,h=im.height;
  HX.clearRect(0,0,140,140);HX.globalCompositeOperation='source-over';HX.drawImage(im,0,0);
  /* something moves under the skin, from the wrist towards the knuckles: the skin over it bulges and catches the light */
  const u=(t*.42)%1,mx=w*(.48+Math.sin(t*2.3)*.1),my=h*(.92-u*.5),R=6+Math.sin(t*7)*1.2;
  HX.save();HX.beginPath();HX.arc(mx,my,R,0,7);HX.clip();HX.drawImage(im,mx-R,my-R,R*2,R*2,mx-R*1.25,my-R*1.35,R*2.5,R*2.5);HX.restore();
  HX.globalCompositeOperation='source-atop';
  HX.fillStyle='rgba(255,220,200,.22)';HX.fillRect(mx-R*.7|0,my-R|0,R*1.2|0,R*.6|0);HX.fillStyle='rgba(30,12,8,.45)';HX.fillRect(mx-R|0,my+R*.5|0,R*2|0,2);
  if(st>=3){if(!VEINS)VEINS=veinsFor(w,h);/* veins gone black under the skin, pulsing */const pa=.6+.25*Math.sin(t*3);HX.fillStyle=`rgba(22,8,18,${pa.toFixed(2)})`;
    for(const v of VEINS)for(let i=0;i<v.pts.length-1;i++){const[x0,y0]=v.pts[i],[x1,y1]=v.pts[i+1];const n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let j=0;j<=n;j++)HX.fillRect(x0+(x1-x0)*j/n|0,y0+(y1-y0)*j/n|0,v.thin?1:2,v.thin?1:3)}}
  HX.globalCompositeOperation='source-over';
  if(st>=4){/* a tube has pushed out through the back of the wrist: wet, dark, tapering, swaying as if it were looking about */
    const sw=Math.sin(t*2.6),bx0=w*.5,by0=h*.56,P=[];for(let j=0;j<=12;j++){const f=j/12;P.push([bx0+f*18+sw*9*f*f,by0-f*44-Math.sin(t*3.4+f*4)*3*f])}
    HX.lineCap='round';for(const [lw,col] of[[7,'#0c0807'],[5,'#2a1a18'],[1.5,'rgba(150,90,80,.55)']]){for(let j=0;j<12;j++){HX.strokeStyle=col;HX.lineWidth=lw*(1-j/14);HX.beginPath();HX.moveTo(P[j][0]+(lw<2?-1:0),P[j][1]);HX.lineTo(P[j+1][0]+(lw<2?-1:0),P[j+1][1]);HX.stroke()}}
    HX.fillStyle='#5a1610';HX.beginPath();HX.ellipse(bx0,by0+1,5,2.5,0,0,7);HX.fill();HX.fillStyle='rgba(20,6,6,.6)';HX.fillRect(bx0-6|0,by0+3|0,12,2)}
  /* lifted in from the bottom right, tilted a little, and shaking more the further gone it is */
  const sh=st>=4?(Math.random()-.5)*1.5:0,s=.9;x.save();x.imageSmoothingEnabled=false;x.filter='brightness(.62) saturate(.7) sepia(.12)';/* lit like the rest of the picture: dim, a little drained */x.translate(238+sh,182-k*(h*s-14));x.rotate(-.14);x.scale(-1,1);/* the photographs are of a left hand: mirrored, it is your right, thumb toward the middle of the picture */x.drawImage(HC,0,0,140,140,-w*s/2|0,0,140*s|0,140*s|0);x.restore()}
function bodyFrame(dt){const st=corrStage(),X=BODY.X,x=CX;const any=st>0||X>0||BODY.jolt>0||BODY.spat.length;CV.style.display=any?'':'none';if(!any)return;
  x.clearRect(0,0,320,180);const live=S&&!S.dead&&scr.hidden&&ov.hidden;
  /* watched: the edges of the picture fill with static, and go dark */
  if(X>0){const n=X*X*900|0;for(let i=0;i<n;i++){const e=Math.pow(Math.random(),2)*(10+X*60),s=Math.random()*1000,[px,py]=edgeXY(s,e);x.fillStyle=Math.random()<.5?`rgba(0,0,0,${.4+X*.5})`:`rgba(200,200,190,${.15+X*.3})`;x.fillRect(px|0,py|0,1+(Math.random()*2|0),1)}
    const g=x.createRadialGradient(160,90,40+60*(1-X),160,90,200);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${X*.85})`);x.fillStyle=g;x.fillRect(0,0,320,180)}
  if(BODY.jolt>0){BODY.jolt-=dt;x.fillStyle=`rgba(90,0,0,${Math.max(0,BODY.jolt)*.5})`;x.fillRect(0,0,320,180);for(let i=0;i<40;i++){x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,Math.random()*180|0,320,1)}}
  /* 1: small things crawl along the edge of what you can see */
  if(st>=1){bugsTo(2+st*3);for(const b of BODY.bugs){if(live){if(b.run>0){b.run-=dt;b.p+=b.s*4*dt}else{b.p+=b.s*dt*.25;if(Math.random()<dt*.15)b.run=rr(.2,.7)}}
      const[px,py]=edgeXY(b.p,b.e),[qx,qy]=edgeXY(b.p+Math.sign(b.s),b.e),im=BUGS[b.k||(b.k=['roach','beetle','roach','fly'][(b.p*7|0)%4])];
      if(im&&im.complete&&im.width){/* photographed insects, reduced to a handful of pixels; facing the way they crawl, legs twitching */x.save();x.translate(px|0,py|0);x.rotate(Math.atan2(qy-py,qx-px)+((E.t*24+b.p)%2<1?.12:-.12));x.globalAlpha=.9;x.drawImage(im,-im.width/2|0,-im.height/2|0);x.restore()}}}
  /* 2: now and then you see your hand, and the skin on it is moving */
  if(st>=2&&live){BODY.handT-=dt;if(BODY.handT<=0&&!BODY.hand){BODY.hand=.001;BODY.handT=rr(35,60)}}
  if(BODY.hand){BODY.hand+=dt;const h=BODY.hand,k=h<.5?h/.5:h>2.8?Math.max(0,1-(h-2.8)/.5):1;drawHand(k*k*(3-2*k),st,E.t);if(h>3.3)BODY.hand=0}
  /* 3: a cough, and what comes up is black */
  if(st>=3&&live){BODY.coughT-=dt;if(BODY.coughT<=0){BODY.coughT=rr(45,80);sfx.cough();stage.classList.add('cough');setTimeout(()=>stage.classList.remove('cough'),700);for(let i=0;i<26;i++)BODY.spat.push({x:rr(90,230),y:rr(120,178),r:rr(1,4),a:1})}}
  if(BODY.spat.length){BODY.spat=BODY.spat.filter(s=>(s.a-=dt*.18)>0);for(const s of BODY.spat){x.fillStyle=`rgba(4,2,2,${s.a.toFixed(2)})`;x.fillRect(s.x|0,s.y|0,s.r|0||1,(s.r*1.6)|0||1)}}
  /* 5: the picture tears */
  if(st>=5&&Math.random()<dt*1.2)BODY.tear=rr(.05,.25);if(BODY.tear>0){BODY.tear-=dt;for(let i=0;i<5;i++){const y=Math.random()*180|0,h=1+(Math.random()*6|0);x.fillStyle=Math.random()<.5?'rgba(0,0,0,.8)':'rgba(220,215,200,.25)';x.fillRect(0,y,320,h)}}}
/* stage 5: some of what you read no longer comes through */
const _say0=say;say=function(t,ms){if(corrStage()>=5&&typeof t==='string')t=[...t].map(ch=>/[\s。、「」…！？]/.test(ch)||Math.random()>.13?ch:'■').join('');return _say0(t,ms)};
function corrHit(n=1){if(!S)return;S.corr=(S.corr||0)+n;BODY.jolt=.8;sfx.squish();setTimeout(()=>sfx.thud(),260);E.dirty=true;hud()}

/* ---------- distance: a なにか far away is drawn into the small, rough picture with flat faces like the building around it;
   close up it is drawn at full resolution and smooth ---------- */
function nkLOD(){if(!E.nkm||!E.cam)return;const cp=E.cam.position,wp=new THREE.Vector3();for(const n of E.nkm){if(n.g.userData.near)continue;n.g.getWorldPosition(wp);const d=wp.distanceTo(cp),far=n.far?d>5.4:d>6.6;
    if(far!==n.far){n.far=far;n.mesh.layers.set(far?0:1);E.dirty=true}}}
function nkNear(g){g.userData.near=1;(E.nkm||[]).forEach(n=>{if(n.g===g&&n.far){n.far=false;n.mesh.layers.set(1);}})}

/* ---------- the jumpscare: the なにか comes at the eye, fills the picture, and the mouth opens ---------- */
const cutEl=(()=>{const d=document.createElement('div');d.id='cut';d.setAttribute('aria-hidden','true');stage.appendChild(d);return d})();
function cut(on){cutEl.classList.toggle('on',!!on)}
function jumpscare(g,h,cb){const cam=E.cam;if(!cam.parent)E.sc.add(cam);
  const go=()=>{nkNear(g);cam.add(g);g.visible=true;g.rotation.set(0,0,0);g.position.set(0,-1.45,-3);
    const lt=new THREE.PointLight('#efe6da',2.2,7,2);lt.position.set(.2,.4,-.3);cam.add(lt);
    sfx.scream();stage.classList.add('scare','nohint');stopAmb&&stopAmb();humSet(0);const t0=E.t;let done=0;
    const A=new THREE.Vector3(0,-.25,-3.2),Bv=new THREE.Vector3(0,-.02,-.42),P=new THREE.Vector3();
    E.anims.push(()=>{if(done)return false;const k=Math.min(1,(E.t-t0)/.4),e=k*k*(3-2*k)*.5+k*k*.5;P.lerpVectors(A,Bv,e);if(g.userData.mouthL)P.sub(g.userData.mouthL());else P.y-=h*.8;g.position.copy(P);
      const j=.04+.1*k;g.position.x+=(Math.random()-.5)*j;g.rotation.z=(Math.random()-.5)*j*1.3;g.rotation.x=(Math.random()-.5)*j*.6;if(g.userData.mouthU)g.userData.mouthU.value=1+1.8*e;
      lt.intensity=2.2*(Math.random()<.2?.3:1);if(k>=1&&!done){done=1;setTimeout(()=>{cut(1);stage.classList.remove('scare');setTimeout(cb,650)},420)}return true})};
  /* a mesh that is still being built gets a moment; the scream does not wait long for it */
  let n=0;const wait=()=>{if(g.userData.mouthU||n++>14)go();else setTimeout(wait,30)};wait()}
function killerGroup(form,h){const c=makeCtx(E.sc,S.layer,S.flags);const g=c.billboard(form,0,-50,0,h,{glow:'#2a2a2a'});g.visible=false;g.userData.form=form;nkRush(form);return g}

/* ---------- death: scream, the memory it carried, the next body ---------- */
const DFORM={trap:null,shelf:'n15',drain:'n23',mask:'tendril',rabbit:'n9',caught:'n2',peek:'n2',specimen:'n11',eternal:'n24',furnace:'n16',eye:'n18',nanika:'n25',door:'n17',gaze:'n5'};
DEATHS.gaze={t:'目が合った',d:'見ないようにしていた。それでも、向こうはずっとこちらを見ていた。'};
die=function(c){if(!S||S.dead)return;S.dead=true;clearT();closeOv();hintEl.classList.remove('on');msgEl.textContent='';E.keys.clear();
  if(!SAVE.deaths.includes(c)){SAVE.deaths.push(c);persist()}
  const form=DFORM[c]||(c==='trap'?trapForm():'n25');if(form[0]==='n')seen(form);
  $('#hud').hidden=true;$('#nav-back').hidden=true;corrHit(1);
  const g=killerGroup(form,2.3);
  jumpscare(g,2.3,()=>afterDeath(form),{cause:c})};
function pickMemory(form){const own=MEM_BY_FORM[form];if(own&&!SAVE.mem.includes(own.id))return{m:own,fresh:true};
  const left=MEMS.filter(m=>!SAVE.mem.includes(m.id));if(own&&!left.length)return{m:own,fresh:false};
  if(left.length)return{m:left[(Math.random()*left.length)|0],fresh:true};return{m:MEMS[(Math.random()*MEMS.length)|0],fresh:false}}
function afterDeath(form){if(S.oneLife){cut(0);ending('cut');return}
  const{m,fresh}=pickMemory(form);playMemory(m,fresh,()=>{if(fresh&&!SAVE.mem.includes(m.id)){SAVE.mem.push(m.id);persist()}
    if((S.corr||0)>=CORR_MAX){cut(0);ending('rot');return}wake(m,fresh)})}
function wake(m,fresh){const n=SAVE.mem.length,body=15+S.deaths;const first=!SAVE.endings.includes('loop');if(first){SAVE.endings.push('loop');persist()}
  E.grade=null;renderer.domElement.hidden=true;cut(0);
  const L=[`[MEMORY TRANSFER SYSTEM]`,`POWER : AUXILIARY`,`――――`,`BODY ${body} … LOST`,...(S.lastDeath&&DEATHS[S.lastDeath]?[`CAUSE … ${DEATHS[S.lastDeath].t}`]:[]),fresh?`TRANSFER SOURCE + ${m.who}`:`TRANSFER SOURCE … NO CHANGE`,`BODY ${body+1} … TRANSFER OK`,`――――`,`記憶　${n} / ${MEMS.length}`];
  showScreen(`<div class="scr term2" role="button" aria-label="クリックで目を覚ます">${first?'<p class="t2k">LOOP END　おかえり</p>':''}<div class="t2l">${L.map((l,i)=>`<p style="animation-delay:${(.35*i).toFixed(2)}s">${l}</p>`).join('')}</div><p class="t2a" style="animation-delay:${(.35*L.length+.4).toFixed(2)}s">${AFTER[Math.max(0,n-1)%AFTER.length]}</p>${LESSON[S.lastDeath]?`<p class="t2h" style="animation-delay:${(.35*L.length+.8).toFixed(2)}s">次の体へ：${LESSON[S.lastDeath]}</p>`:''}<p class="tip" style="animation-delay:${(.35*L.length+1.2).toFixed(2)}s">クリックで目を覚ます</p></div>`);
  sfx.blip();let ok=false;setTimeout(()=>ok=true,1400);
  scr.onclick=()=>{if(!ok)return;scr.onclick=null;sfx.click();S.dead=false;S.layer=Math.min(2,S.layer+1);S.flags={};S.items=S.items.filter(i=>i==='tag'||i==='light');S.deaths++;S.room=START[S.layer];STK.g=null;stage.classList.remove('nohint');saveRun();layerIntro(S.layer)}}
INTRO[1]='あなたは死んだ。そして、別の体で、また目を覚ました。……喰われた誰かの記憶が、頭の中に残っている。';
INTRO[2]='また、目を覚ました。何体目なのかは、壁の番号を見れば分かる。補助電源は、まだ止まらない。';
Object.assign(ENDS,{rot:{k:'BAD END',n:'途絶',fx:'ash',note:'体の変化は、もう戻らない。',lines:['手を見た。もう、手ではなかった。','皮膚の下にいたものが、皮膚の外に出てきた。それは、こちらを見て、首を傾けた。','次に目を覚ます誰かが、廊下の先で、それに出会う。','それが、あなただったものだとは知らずに。'],art:ENDS.bad.art}});
ENDS.cut.n='ひとりきり';
gallery=function(){const EE=['happy','loop','bad','true','cut','dawn','rot'];
  showScreen(`<div class="scr gal"><h2>結末の記録</h2><h3>結末　${EE.filter(e=>SAVE.endings.includes(e)).length} / ${EE.length}</h3><div class="gal-grid">${EE.map(id=>SAVE.endings.includes(id)?`<div class="got"><small>${ENDS[id].k}</small>${ENDS[id].n}</div>`:`<div><small>？？？</small>――</div>`).join('')}</div>
  <h3>記憶　${SAVE.mem.length} / ${MEMS.length}</h3><div class="gal-grid d">${MEMS.map(m=>SAVE.mem.includes(m.id)?`<div class="got">${m.who}</div>`:`<div class="dim">？？？</div>`).join('')}</div>
  <h3>なにか　${SAVE.forms.length} / ${NK.length}　／　死因　${SAVE.deaths.length} / ${Object.keys(DEATHS).length}</h3><div class="gal-grid d">${Object.keys(DEATHS).map(k=>SAVE.deaths.includes(k)?`<div class="got">${DEATHS[k].t}</div>`:`<div class="dim">？？？</div>`).join('')}</div><button class="btn" type="button" id="g-back">戻る</button></div>`);
  $('#g-back').onclick=e=>{e.stopPropagation();sfx.click();title()}};
const _newRun=newRun;newRun=function(){_newRun();S.corr=0;S.stk={}};
const _resume=resume;resume=function(){_resume();if(S){S.corr=S.corr||0;S.stk=S.stk||{}}};

/* ---------- memories: the same building before the fire, clean, lit, with people in it ---------- */
const memoEl=(()=>{const d=document.createElement('div');d.id='memo';d.hidden=true;d.innerHTML='<p class="mh"></p><p class="ml"></p>';stage.appendChild(d);return d})();
function ctex(key,w,h,paint){return TX('cl:'+key,()=>{const[c,x]=cv(w,h);paint(x,w,h);return c},{lowK:1})}
function ctexR(key,w,h,rep,paint){return TX('cl:'+key,()=>{const[c,x]=cv(w,h);paint(x,w,h);return c},{lowK:1,rep})}
const MC=o=>M(Object.assign({clean:true},o));
/* PS-era textures: small, painted with lots of mottling and wear, shown with hard texels */
function mottle(x,w,h,k=1){for(let i=0;i<w*h*.02*k;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rr(.02,.07).toFixed(3)})`;const r=rr(1,w/8);x.fillRect(rr(-r,w)|0,rr(-r,h)|0,r|0,(r*rr(.4,1))|0)}
  for(let i=0;i<w*h*.25;i++){x.fillStyle=`rgba(0,0,0,${rr(.02,.09).toFixed(3)})`;x.fillRect(rr(0,w)|0,rr(0,h)|0,1,1)}}
function poster(k){return ctex('poster'+k,48,64,(x,w,h)=>{x.fillStyle=['#e8e2d0','#d8dccf','#e6d8c0'][k%3];x.fillRect(0,0,w,h);x.fillStyle=['#7a2a20','#2a4a6a','#3a5a3a'][k%3];x.fillRect(4,4,w-8,12);x.fillStyle='#f0ece0';x.fillRect(8,7,w-16,2);x.fillRect(8,11,w-24,2);
  x.fillStyle='#4a4640';for(let j=0;j<9;j++)x.fillRect(6,22+j*4,rr(18,w-12)|0,1);x.fillStyle=['#7a2a20','#2a4a6a','#3a5a3a'][k%3];x.beginPath();x.arc(w-12,h-12,6,0,7);x.fill();mottle(x,w,h,.6)})}
function mRoom(c,W,D,H,o={}){const wc=o.wall||LP.white,bc=o.base||LP.blueD,fc=o.floor||['#b2b4b4','#a8aaaa'];/* the building's palette (memkit.js): white walls, black skirting, grey floor */
  const wt=(w)=>MC({map:ctexR('w'+wc+bc+w+H,128,128,[w/2.2,1],(x)=>{x.fillStyle=wc;x.fillRect(0,0,128,128);mottle(x,128,128,1.4);
    x.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<4;i++)x.fillRect(i*32,0,1,128);
    const by=Math.round(128*(1-1/H));x.fillStyle=bc;x.fillRect(0,by,128,128-by);mottle(x,128,128-by,.8);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,by-1,128,2);x.fillStyle='rgba(255,255,255,.1)';x.fillRect(0,by+1,128,1);
    x.fillStyle='#3a3c3a';x.fillRect(0,122,128,6);const g=x.createLinearGradient(0,by-30,0,by);g.addColorStop(0,'rgba(40,34,20,0)');g.addColorStop(1,'rgba(40,34,20,.18)');x.fillStyle=g;x.fillRect(0,by-30,128,30);
    for(let i=0;i<5;i++){x.fillStyle=`rgba(60,50,30,${rr(.05,.12).toFixed(2)})`;x.fillRect(rr(0,128)|0,rr(by,120)|0,rr(4,14)|0,1)}})});
  c.add(PS(W,H),wt(W),0,H/2,-D,{cast:false});c.add(PS(W,H),wt(W),0,H/2,0,{ry:PI,cast:false});
  c.add(PS(D,H),wt(D),-W/2,H/2,-D/2,{ry:PI/2,cast:false});c.add(PS(D,H),wt(D),W/2,H/2,-D/2,{ry:-PI/2,cast:false});
  const ft=ctexR('f'+fc.join()+W+D,64,64,[W/1.2,D/1.2],(x)=>{for(let j=0;j<2;j++)for(let i=0;i<2;i++){const cc=new THREE.Color((i+j)%2?fc[0]:fc[1]).offsetHSL(0,0,rr(-.03,.03));x.fillStyle='#'+cc.getHexString();x.fillRect(i*32,j*32,32,32)}
    mottle(x,64,64,1.2);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,0,64,1);x.fillRect(0,0,1,64);x.fillRect(0,32,64,1);x.fillRect(32,0,1,64);for(let i=0;i<6;i++){x.fillStyle='rgba(20,18,14,.18)';x.fillRect(rr(0,60)|0,rr(0,62)|0,rr(3,9)|0,1)}});
  c.add(PS(W,D),o.gloss?retro(new THREE.MeshPhongMaterial({map:ft,shininess:60,specular:new THREE.Color('#6a6e6a')})):MC({map:ft}),0,0,-D/2,{rx:-PI/2,cast:false});
  const ct=ctexR('c'+W+D+(o.exposed?'x':''),32,32,[W/.6,D/.6],(x)=>{x.fillStyle=o.exposed?'#6a6d70':'#d6d6cf';x.fillRect(0,0,32,32);for(let i=0;i<40;i++){x.fillStyle='rgba(70,70,64,.35)';x.fillRect(rr(1,31)|0,rr(1,31)|0,1,1)}x.fillStyle='#8f8f88';x.fillRect(0,0,32,1);x.fillRect(0,0,1,32);mottle(x,32,32,.5)});
  c.add(PS(W,D),MC({map:ct}),0,H,-D/2,{rx:PI/2,cast:false});
  /* a black skirting board and, along the edge of the painted dado, a rail */{const sk=KM(LP.black),rl=KM(new THREE.Color(bc).multiplyScalar(.8).getStyle()),q=1.0;parts(c,undefined,sk,[[B(W,.1,.024),0,.05,-D+.012],[B(.024,.1,D),-W/2+.012,.05,-D/2],[B(.024,.1,D),W/2-.012,.05,-D/2]],{cast:false});parts(c,undefined,rl,[[B(W,.03,.02),0,q,-D+.01],[B(.02,.03,D),-W/2+.01,q,-D/2],[B(.02,.03,D),W/2-.01,q,-D/2]],{cast:false})}
  /* a few notices on the side walls: the building was in use */
  if(o.posters!==0)for(let i=0;i<(o.posters||2);i++){const sd=i%2?1:-1,z=-D*rr(.25,.75);mFlat(c,.42,.56,poster((hash(String(W+D+i))%3)),sd*(W/2-.01),1.55,z,sd>0?-PI/2:PI/2)}
  const hm=new THREE.HemisphereLight(o.sky||'#e8ecd8',o.gnd||'#4a4a3e',o.hemi??.22);c.sc.add(hm);
  const lights=[];(o.lamps||[[0,-D*.3],[0,-D*.72]]).forEach(([lx,lz],i)=>{const on=!(o.off||[]).includes(i);const pm=new THREE.MeshBasicMaterial({color:on?'#fbf8de':'#7a7a70'});
    if(o.strip){/* a strip light hung on two wires under an open ceiling */const hy=H-.6;c.add(B(.16,.06,1.3),KM(LP.white2),lx,hy+.03,lz,{cast:false});c.add(B(.1,.02,1.24),pm,lx,hy-.005,lz,{cast:false});for(const dz of[-.55,.55])c.add(C(.004,.004,.6,3),KM(LP.dgray),lx,H-.3,lz+dz,{cast:false})}
    else{c.add(B(.46,.02,1.16),pm,lx,H-.028,lz,{cast:false});parts(c,undefined,KM(LP.white2),[[B(.04,.05,1.26),lx-.25,H-.025,lz],[B(.04,.05,1.26),lx+.25,H-.025,lz],[B(.54,.05,.04),lx,H-.025,lz-.61],[B(.54,.05,.04),lx,H-.025,lz+.61],[B(.012,.012,1.18),lx,H-.041,lz],...[-.3,0,.3].map(q=>[B(.48,.012,.012),lx,H-.041,lz+q])],{cast:false})}
    const l=new THREE.PointLight(o.lc||'#f4f0cc',on?(o.li||.5):0,o.ld||9,2);l.position.set(lx,o.strip?H-.75:H-.3,lz);c.sc.add(l);lights.push({l,pm,b:l.intensity})});
  const fg=new THREE.Color(o.fog||'#3c3f3e').multiplyScalar(.55);c.sc.background=fg;c.sc.fog=new THREE.Fog(fg,(o.fn||7)*.6,(o.ff||24)*.7);return{hm,lights}}
function snapM(m){retro(m);const ob=m.onBeforeCompile;m.onBeforeCompile=sh=>{ob&&ob(sh);sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.xy=floor(gl_Position.xy/gl_Position.w*uSnap*.5+.5)/(uSnap*.5)*gl_Position.w;')};m.customProgramCacheKey=()=>'retroSnap';return m}
const PALE=()=>snapM(new THREE.MeshLambertMaterial({color:'#5d5a54'}));
/* clothes: painted per part, with a coarse cloth texture over it */
const OUTFIT={hano:{coat:'#e6e2d6',shirt:'#f2efe6',pants:'#d8d4c8',shoes:'#c8c4b8',skin:'#cfc4b4',long:1},
  coat:{coat:'#d9d6cc',shirt:'#7b8a9a',pants:'#3c3a36',shoes:'#1e1c1a',skin:'#b89a80',long:1},
  shirt:{shirt:'#8d9488',pants:'#3a3c40',shoes:'#22201e',skin:'#b4937a'},
  suit:{coat:'#2f3236',shirt:'#d8d6cc',pants:'#2a2c30',shoes:'#141414',skin:'#b4937a'},
  guard:{coat:'#2e3a4e',shirt:'#c8ccd0',pants:'#283244',shoes:'#141414',skin:'#b4937a'},
  kid:{shirt:'#c9b8a0',pants:'#6a7488',shoes:'#e0dcd0',skin:'#c4a68c'},kid2:{shirt:'#a8b8a0',pants:'#5a4a40',shoes:'#e0dcd0',skin:'#c4a68c'},kid3:{shirt:'#d0a0a0',pants:'#4a5060',shoes:'#e0dcd0',skin:'#c4a68c'},
  smock:{shirt:'#c8ccc8',pants:'#c8ccc8',shoes:'#b8bcb8',skin:'#c4a68c'},soot:{shirt:'#3a2e26',pants:'#2a221c',shoes:'#141010',skin:'#5a4436'}};
const cloth=()=>TX('cloth',()=>{const[c,x]=cv(32,32);x.fillStyle='#fff';x.fillRect(0,0,32,32);for(let j=0;j<32;j++)for(let i=0;i<32;i++){const v=225+((i+j)%2?14:0)+rr(-22,12);x.fillStyle=`rgb(${v|0},${v|0},${v|0})`;x.fillRect(i,j,1,1)}x.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<4;i++)x.fillRect(0,i*8+7,32,1);return c},{lowK:1});
/* the face is never seen: coarse black-and-white static sits where the head should be, redrawn a few times a second */
const HZ={tex:null,c:null,t:0};
function hazeTex(){if(HZ.tex)return HZ.tex;const[c]=cv(22,22);HZ.c=c;HZ.tex=new THREE.CanvasTexture(c);HZ.tex.magFilter=THREE.NearestFilter;HZ.tex.minFilter=THREE.NearestFilter;hazeDraw();return HZ.tex}
/* a face the memory will not hold: grey static the shape of a head, slipping sideways in bands, darkest where the eyes would be */
function hazeDraw(){const x=HZ.c.getContext('2d'),w=22,h=22,d=x.createImageData(w,h);let sh=0;for(let j=0;j<h;j++){if(j%3===0)sh=Math.random()<.25?(Math.random()*5-2.5|0):0;for(let i=0;i<w;i++){const dx=(i-10.5-sh)/7.6,dy=(j-11)/9.4,r=dx*dx+dy*dy,k=(j*w+i)*4;
    if(r>1||r>.7&&Math.random()<(r-.7)*2.4){d.data[k+3]=0;continue}const eye=Math.exp(-Math.pow((j-9.5)/2.2,2))*.55,v=(Math.random()<.52?Math.random()*30:62+Math.random()*112)*(1-eye)|0;d.data[k]=v;d.data[k+1]=v;d.data[k+2]=v+6;d.data[k+3]=255}}
  x.putImageData(d,0,0);HZ.tex.needsUpdate=true}
function fig(c,x0,z0,ry,o='shirt',s=1){const g=c.g(x0,0,z0,ry);const m=snapM(new THREE.MeshLambertMaterial({vertexColors:true,map:cloth()}));if(o==='hano')m.emissive=new THREE.Color('#2e2c28');
  const mesh=lowHuman(c,g,m,true,OUTFIT[o]||OUTFIT.shirt,true);g.userData.m=m;g.userData.o=OUTFIT[o]||OUTFIT.shirt;g.scale.setScalar(s);
  /* a real head, with hair, under the static */const kid=/^kid/.test(o),L={kid:['short','#3a2c24'],kid2:['bob','#2a2422'],kid3:['makino','#5a4030'],smock:['buzz','#2a2624']}[o]||['plain','#2a2624'],head=new THREE.Group(),hm=new THREE.Mesh(headGeo({key:'figHead',lower:kid?.86:1,cheek:1.06}),m);head.scale.setScalar(kid?1.5:1.2);head.position.set(0,kid?1.7:1.67,.015);g.add(head);head.add(hm);
  blankHead(head,hm,(OUTFIT[o]||OUTFIT.shirt).skin);hideFace(head,hm);{const H=hairMake({style:L[0],color:L[1],seed:o.length*7+3}),h=new THREE.Mesh(H.geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));h.userData.hair=1;h.raycast=()=>{};head.add(h)}
  g.userData.head=head;if(GFX())head.traverse(q=>{if(q.isMesh&&q!==hm&&q.material.isMeshLambertMaterial)q.material=figMat(q.material,1)});
  c.anim((dt)=>{if(!g.parent)return false;HZ.t+=dt;if(HZ.t>.09){HZ.t=0;hazeDraw()}return true});return g}
function armUp(c,g,m,side=1){const o=g.userData.o||{};const a=snapM(new THREE.MeshLambertMaterial({color:o.coat||o.shirt||'#777',map:cloth()}));c.add(new THREE.CylinderGeometry(.045,.035,.55,5),a,side*.22,1.66,.02,{to:g,rz:-side*.12,cast:false});c.add(B(.05,.11,.07),snapM(new THREE.MeshLambertMaterial({color:o.skin||'#b4937a'})),side*.255,1.99,.02,{to:g,rz:-side*.12,cast:false})}
const woodT=()=>ctexR('wood',64,32,[1,1],(x)=>{x.fillStyle='#8a7458';x.fillRect(0,0,64,32);for(let j=0;j<32;j++){x.fillStyle=`rgba(${rnd()<.5?'40,26,12':'200,170,120'},${rr(.05,.2).toFixed(2)})`;x.fillRect(0,j,64,1)}for(let i=0;i<10;i++){x.fillStyle='rgba(40,26,12,.25)';x.fillRect(rr(0,64)|0,rr(0,32)|0,rr(6,20)|0,1)}mottle(x,64,32,.6)});
function mDesk(c,x0,z0,w,d,h=.78,col='#9a9384'){const g=c.g(x0,0,z0);const m=col==='wood'||col==='#6a5a44'?MC({map:woodT()}):MC({map:ctex('deskT'+col,32,32,(x)=>{x.fillStyle=col;x.fillRect(0,0,32,32);mottle(x,32,32,1)})});c.add(B(w,.05,d),m,0,h,0,{to:g});[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>c.add(B(.05,h,.05),MC({color:'#5a5850'}),a*(w/2-.06),h/2,b*(d/2-.06),{to:g}));return g}
function mCrt(c,x0,y0,z0,ry,scr){const g=c.g(x0,y0,z0,ry),b=KM('#cfc8b4'),d=KM('#a8a08c');parts(c,g,b,[[B(.42,.035,.1),0,.378,.15],[B(.42,.07,.1),0,.075,.15],[B(.045,.27,.1),-.1875,.225,.15],[B(.045,.27,.1),.1875,.225,.15],[B(.4,.33,.16),0,.215,.03],[B(.3,.26,.16),0,.2,-.12],[C(.12,.14,.04,12),0,.02,.02]]);
  c.add(PL(.33,.27),new THREE.MeshBasicMaterial({map:scr}),0,.225,.13,{to:g,cast:false});parts(c,g,d,[...[0,1,2,3,4].map(i=>[B(.24,.004,.012),0,.334,-.06-i*.025]),[B(.1,.02,.006),-.13,.075,.202]],{cast:false});c.add(C(.011,.011,.012,8),KM('#4a463c'),.16,.075,.203,{to:g,rx:PI/2,cast:false});c.add(B(.012,.006,.004),new THREE.MeshBasicMaterial({color:'#50e080'}),.12,.075,.202,{to:g,cast:false});
  /* its keyboard */const k=c.g(0,0,.32,0,g);k.rotation.x=.07;c.add(B(.42,.025,.16),b,0,.018,0,{to:k});parts(c,k,KM('#e8e2d0'),[0,1,2,3].flatMap(r=>[...Array(11).keys()].map(i=>[B(.026,.01,.024),-.165+i*.033+(r%2)*.006,.035,-.05+r*.031])),{cast:false});return g}
const greenScr=()=>ctex('crtg',32,24,(x)=>{x.fillStyle='#062a12';x.fillRect(0,0,32,24);x.fillStyle='#38e070';for(let j=0;j<6;j++)for(let i=0;i<10;i++)if(Math.random()<.6)x.fillRect(2+i*3,2+j*4,2,2)});
function mFlat(c,w,h,tex,x0,y0,z0,ry=0){return c.add(PL(w,h),MC({map:tex,transparent:true,alphaTest:.1,side:THREE.DoubleSide}),x0,y0,z0,{ry,cast:false})}
const MSCENE={
 lab(c){/* 1993, night: the research lab. Two island benches with reagent shelves, the ceiling open to its ducts, one strip light still on */
  const R=mRoom(c,6,7,3,{exposed:1,strip:1,lamps:[[0,-2],[0,-4.6]],off:[0],li:.75,ld:6,fog:'#0d1016',fn:4,ff:13,hemi:.16,sky:'#7a8494'});
  labCeiling(c,6,7,3,{reels:[[-1.75,-3],[-1.75,-4.8],[1.75,-3.4],[1.75,-5.2]]});
  labBench(c,-1.75,-4.1,2.6,PI/2,{shelf:1});labBench(c,1.75,-4.1,2.6,-PI/2,{shelf:1,knee:1});
  mCrt(c,-1.7,.92,-3.4,PI/2,greenScr());mCrt(c,1.7,.92,-4.8,-PI/2,greenScr());
  mDesk(c,0,-1.6,1.8,.8,.78,LP.lgray);[[-.25,-1.6],[.12,-1.5],[.38,-1.68]].forEach(([x0,z0],i)=>labMug(c,undefined,x0,.8,z0,i===2?LP.copper:'#efece4'));/* three coffees; the third one is mine */
  c.add(B(.21,.003,.29),KM('#f0eee6'),-.6,.81,-1.5,{ry:.3,cast:false});c.add(B(.18,.02,.25),KM('#2a3a5a'),.7,.8,-1.7,{ry:-.2});
  const win=ctex('win',16,16,(x)=>{x.fillStyle='#0a1222';x.fillRect(0,0,16,16);x.fillStyle='#1b2740';x.fillRect(0,0,16,1);x.fillRect(7,0,2,16)});mFlat(c,1.6,1.1,win,-2.98,1.7,-2.2,PI/2);
  for(let i=0;i<5;i++)c.add(B(1.1,.04,.32),KM(LP.lgray),-.2,.5+i*.42,-6.8);for(let i=0;i<14;i++)c.add(B(.05,.3,.22),KM(['#5a2a2a','#2a3a5a','#e8e4d8','#2a4a3a'][i%4]),-.7+i*.075,.67+((i*7)%4)*.42,-6.78);
  fumeHood(c,1.95,-6.55,0);labDoor(c,-2.2,-6.97,0,{plate:1});coatHooks(c,-2.97,-5.2,PI/2,3);labBoard(c,2.97,1.5,-2.4,-PI/2);wallClock(c,.9,2.35,-6.95,0);pinboard(c,-2.97,1.55,-3.8,PI/2);
  stool(c,-1.05,-3.3);stool(c,-1.1,-5.1);stool(c,1.05,-4.2);officeChair(c,1.3,-1.9,PI+.9);bin(c,2.5,-1.2);cardboard(c,-2.5,-1.3);cardboard(c,-2.55,-1.35,.7);filing(c,2.6,-5.6,-PI/2);
  const a=cast(c,'hano',-.45,-3.7,PI/2+.15,{after:CASTMOVE.laugh(0)}),b=cast(c,'cain',.5,-3.85,-PI/2-.1,{after:CASTMOVE.talk(1.3)});c.anim((dt,t)=>{b.rotation.y=-PI/2-.1+Math.sin(t*.5)*.08;return true});/* 所長 and 0001, laughing between the benches */
  return{cam:[.85,1.55,-.6],at:[-.05,1.3,-3.8],nk:[0,-6.1],R}},
 exam(c){const R=mRoom(c,5,5.6,2.8,{wall:LP.white,base:LP.white2,floor:['#e4e4e2','#d8d8d6'],lamps:[[-.9,-2.4],[1.1,-3.6]],hemi:.3,li:.55,fog:'#9a9c9a',fn:6,ff:20});
  /* the examination room, the morning after: 所長 on a chair by the desk, the recorder's paper laid out beside his coffee */
  mDesk(c,.55,-2.75,1.5,.7,.74,LP.blueD);officeChair(c,-.62,-3.15,.55);
  cast(c,'hano',-.62,-3.15,.55,{sit:.48,after:(b,t)=>{b.head.rotation.x+=.05+Math.max(0,Math.sin(t*.6))*.05;b.head.rotation.z+=Math.sin(t*.37)*.035;b.chest.rotation.x+=.03+Math.sin(t*1.5)*.006}});
  /* seventeen seconds of line, on a strip of chart paper that runs off the desk */
  const ch=ctex('chart17',160,32,x=>{x.fillStyle='#f4f0e2';x.fillRect(0,0,160,32);x.fillStyle='rgba(200,90,70,.28)';for(let i=0;i<160;i+=5)x.fillRect(i,0,1,32);for(let j=0;j<32;j+=4)x.fillRect(0,j,160,1);x.strokeStyle='#1a2040';for(let k=0;k<3;k++){x.beginPath();for(let i=0;i<118;i++){const y=6+k*10+(i>18?rr(-4.5,4.5):rr(-.8,.8));x[i?'lineTo':'moveTo'](i,y)}x.stroke()}});
  c.add(new THREE.PlaneGeometry(1.25,.24),MC({map:ch}),.42,.79,-2.58,{rx:-PI/2,rz:.06,cast:false});
  const ft=new THREE.TextureLoader().load(FEATHER_PNG);ft.encoding=THREE.sRGBEncoding;c.add(B(.26,.004,.2),KM('#15161a'),.98,.785,-2.85,{ry:-.2});c.add(new THREE.PlaneGeometry(.22,.16),new THREE.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false,color:'#c8c8c8'}),.98,.792,-2.85,{rx:-PI/2,rz:-.2,cast:false});/* a print of what he touched */
  /* his coffee, still steaming */
  labMug(c,undefined,.06,.74,-2.9,'#f0efe8');const sm=ctex('steam',16,32,x=>{x.clearRect(0,0,16,32);for(let i=0;i<32;i++){const g=x.createRadialGradient(8+Math.sin(i*.35)*3,i,0,8+Math.sin(i*.35)*3,i,4);g.addColorStop(0,`rgba(255,255,255,${(.3*Math.sin(i/32*Math.PI)).toFixed(3)})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,16,32)}});
  const st=[0,1,2].map(i=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:sm,transparent:true,depthWrite:false}));c.sc.add(s);return s});c.anim((dt,t)=>{st.forEach((s,i)=>{const k=(t*.28+i/3)%1;s.position.set(.06+Math.sin(t*.9+i*2)*.018*k,.9+k*.2,-2.9);s.scale.set(.09+k*.07,.2+k*.08,1);s.material.opacity=Math.sin(k*Math.PI)*.8});return true});
  {/* the cuff of a blood-pressure gauge, and its column */const g=c.g(1.3,.74,-2.55,-.35);c.add(B(.12,.3,.07),KM('#d8dad8'),0,.15,0,{to:g});c.add(B(.02,.24,.01),KM('#26282c'),0,.16,.04,{to:g});c.add(C(.06,.06,.16,12),KM('#2c3a5c'),-.2,.06,.05,{to:g,rz:PI/2})}
  recorder(c,1.75,-4.55,-.35);filing(c,-2.2,-4.9,PI/2);coatHooks(c,-2.48,-2.2,PI/2);wallClock(c,.2,2.15,-5.57,0);labDoor(c,-1.2,-5.57,0,{plate:1});bin(c,1.6,-2.1);stool(c,-1.75,-2.1);
  return{cam:[.5,1.52,-1.25],at:[-.05,.98,-3.2],nk:[-.1,-4.7],R}},
 board(c){const R=mRoom(c,8,9,3.4,{wall:LP.white2,base:LP.blueD,floor:['#9c9e9e','#929494'],gloss:1,lamps:[[-2,-3],[2,-3],[0,-7]],li:.5,fog:'#6d6a62',fn:8,ff:26});
  const st=ctex('stone',256,128,(x,w,h)=>{x.fillStyle='#7d7b74';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rr(.04,.12).toFixed(2)})`;x.fillRect(rr(0,w)|0,rr(0,h)|0,rr(1,5)|0,1)}for(let i=0;i<5;i++){x.strokeStyle='rgba(235,232,222,.16)';x.beginPath();x.moveTo(rr(0,w),0);x.bezierCurveTo(rr(0,w),h*.3,rr(0,w),h*.6,rr(0,w),h);x.stroke()}
    /* ten plates screwed to the stone, each with a line or two cut into it; the tenth is the newest */for(let r=0;r<2;r++)for(let i=0;i<5;i++){const nw=r===1&&i===4,X=17+i*46.4|0,Y=22+r*50,PW=38,PH=34;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(X+2,Y+2,PW,PH);const g=x.createLinearGradient(X,Y,X+PW,Y+PH);g.addColorStop(0,nw?'#e8dcb0':'#c2ab78');g.addColorStop(.5,nw?'#d6c48c':'#a48c5a');g.addColorStop(1,nw?'#c4b078':'#8e784a');x.fillStyle=g;x.fillRect(X,Y,PW,PH);x.fillStyle='rgba(255,248,220,.5)';x.fillRect(X,Y,PW,1);x.fillRect(X,Y,1,PH);x.fillStyle='#4a3a20';for(const[a,b]of[[3,3],[PW-5,3],[3,PH-5],[PW-5,PH-5]])x.fillRect(X+a,Y+b,2,2);
      x.fillStyle='rgba(44,32,16,.85)';let q=X+8;for(let n=0;n<3+(i+r)%2;n++){for(let k=0;k<6;k++)x.fillRect(q+(rnd()*5|0),Y+9+(rnd()*6|0),rnd()<.5?3:1,1);q+=7}x.fillStyle='rgba(44,32,16,.55)';x.fillRect(X+8,Y+21,22,1);x.fillRect(X+8,Y+25,15,1)}});
  c.add(B(3.4,1.7,.16),MC({map:st}),0,1.95,-8.9);
  const p=[cast(c,'arbiter',-1.3,-6.6,PI),cast(c,'hano',.3,-6.9,PI,{after:CASTMOVE.vote(3)}),cast(c,'makino',1.5,-6.4,PI+.3)];/* アルビテル, 所長 reaching up to the board, 槙野 */
  /* the opening day: more people in the hall than it will ever have again */
  worker(c,31,-3,-4.2,PI*.8,{walk:0});worker(c,32,2.9,-3.4,-PI*.6);worker(c,33,-.9,-2.9,PI);cast(c,'shimizu',2.4,-5.5,PI+.5);cast(c,'hayase',2.9,-5.1,PI+.9,{after:CASTMOVE.talk(.4)});
  reception(c,c.g(-2.6,0,-1.6,0),{clean:1,w:2});
  for(const x of[-3.4,3.4])pottedPlant(c,x,-8.4,{h:1.35,n:26});for(const x of[-2.35,2.35])orchids(c,x,-8.45);/* plants and the flowers that were sent */
  c.add(B(3.6,.05,.05),KM(LP.copper),0,2.86,-8.82,{cast:false});c.add(B(3.6,.05,.05),KM(LP.copper),0,1.06,-8.82,{cast:false});/* a copper frame round the board */
  waitBench(c,3.55,-4.6,-PI/2,1.9);
  return{cam:[0,1.62,-2.4],at:[0,1.7,-8.9],nk:[-2.6,-7.6],R}},
 kids(c){const R=mRoom(c,5,6,2.7,{wall:LP.white,base:LP.copperD,floor:['#b8b6ae','#aeaca4'],fog:'#d8d4c8',fn:6,ff:18});
  for(let i=0;i<3;i++)kidBed(c,-2.05,-1.35-i*1.62,0,['#d48a7a','#8aa4d4','#a8c48a'][i]);playroom(c);
  const dr=(k,f)=>ctex('draw'+k,32,24,(x)=>{x.fillStyle='#f4f0e4';x.fillRect(0,0,32,24);f(x)});
  mFlat(c,.5,.38,dr(1,x=>{x.fillStyle='#e8a020';x.fillRect(3,3,6,6);x.fillStyle='#3060c0';x.fillRect(14,10,2,9);x.fillRect(12,12,6,1);x.fillRect(22,11,2,8);x.fillStyle='#c02020';x.fillRect(13,7,4,4);x.fillRect(21,8,4,4)}),-.8,1.5,-5.98);
  mFlat(c,.5,.38,dr(2,x=>{x.fillStyle='#202020';for(let i=0;i<9;i++)x.fillRect(4+i*3,6,2,12);x.fillStyle='#c02020';x.fillRect(4,19,26,2)}),.1,1.55,-5.98);
  mFlat(c,.5,.38,dr(3,x=>{x.fillStyle='#40a040';x.fillRect(0,18,32,6);x.fillStyle='#202020';x.fillRect(15,4,3,14);x.fillRect(11,2,11,3)}),1,1.45,-5.98);
  child(c,.42,-2.25,.28,{seed:1,cm:112,col:'#8fb0c8',hair:'short',hc:'#2e2420',pose:KIDPOSE.pull,tick:(t,k)=>{const q=Math.max(0,Math.sin(t*1.7));k.arms[1].rotation.x=.09*q;k.r.position.y=.012*q}});/* pulling at the sleeve of whoever is remembering this */
  child(c,-.5,-3.95,.25,{seed:2,cm:104,col:'#d8a8a0',toe:'#b8483c',hair:'plain',hc:'#241e1e',tails:1,cs:.75,cz:.15,pose:KIDPOSE.sit});{const q=c.g(-.5,0,-3.95,.25);rabbit(c,q,0,.165,.165,0,.82)}
  child(c,1.25,-3.9,-.75,{seed:3,cm:110,col:'#c8b06a',toe:'#3a5a90',hair:'soft',hc:'#4a3426',cs:.7,pose:KIDPOSE.squat,tick:(t,k)=>{k.arms[1].rotation.x=.12*Math.sin(t*1.1)}});
  return{cam:[0,1.18,-.6],at:[.3,.75,-4],nk:[1.7,-5.3],R}},
 door(c){const R=mRoom(c,2.4,11,2.7,{wall:LP.white2,lamps:[[0,-2],[0,-6],[0,-9.6]],fog:'#9aa09c',fn:5,ff:18});
  sealedDoor(c,0,-10.97);
  const gm=new THREE.MeshBasicMaterial({color:'#30ff70'});const gl=c.add(new THREE.SphereGeometry(.035,6,4),gm,1.0,1.68,-10.9,{cast:false});const lt=new THREE.PointLight('#30ff70',.4,2,2);lt.position.set(1.0,1.68,-10.6);c.sc.add(lt);
  toolCase(c,.8,-9.4,-.5);
  labDoor(c,-1.19,-3.5,PI/2,{plate:1});labDoor(c,1.19,-6.5,-PI/2,{plate:1});pinboard(c,-1.19,1.5,-6.2,PI/2);waitBench(c,-.93,-8.2,PI/2,1.0);/* a bench to wait on */
  extinguisher(c,1.05,-3.7,-PI/2,{wall:.145});bin(c,1.0,-2.4);
  return{cam:[-.35,1.55,-1.2],at:[.1,1.25,-10.9],nk:[0,-9.7],R}},
 tanks(c){const R=mRoom(c,7,10,3.2,{exposed:1,strip:1,wall:LP.white2,base:LP.blueD,floor:['#a6aaaa','#9ca0a0'],lc:'#d8fff0',fog:'#7c8c88',fn:6,ff:20,lamps:[[0,-2.5],[0,-6],[0,-9]]});
  /* two rows of the culture pods (pod.js): most bodies still small; the near one on the right nearly grown, the one whose eyes open */
  const pods=[];for(const sx of[-1.9,1.9])for(let i=0;i<4;i++){const z0=-2.4-i*2,big=sx>0&&i===0;const g=c.g(sx,0,z0,sx>0?-PI/2:PI/2);const pm=podMesh({figScale:big?.7:rr(.32,.5),lamp:i<2,no:17+i+(sx>0?4:0),phase:big?0:rnd()*7,rod:big?.75:.2,face:sx>0?1.75:-1.2});pm.scale.setScalar(.82);g.add(pm);pm.traverse(o=>{if(o.isMesh)o.raycast=()=>{}});pods.push(pm)}
  c.anim((dt,t)=>{pods.forEach(p=>p.userData.tick(t));return true});
  mDesk(c,0,-9.3,1.6,.7,.78,LP.lgray);mCrt(c,-.4,.8,-9.4,0,greenScr());c.add(B(.4,.03,.3),KM('#f0eee6'),.35,.8,-9.2,{ry:.2,cast:false});labMug(c,undefined,.6,.8,-9.4);officeChair(c,0,-8.75,PI);
  worker(c,41,0,-8.75,PI,{sit:.48});filing(c,3.1,-9.4,-PI/2);bin(c,-3.1,-1.2);trolley(c,-2.95,-9.3,.1);/* a trolley of feed bags */
  labCeiling(c,7,10,3.2,{});
  return{cam:[0,1.6,-.6],at:[1.2,1.15,-3],nk:[0,-9],R}},
 transfer(c){const R=mRoom(c,5,5.5,2.7,{wall:LP.white,lamps:[[0,-2.6]],li:.55,fog:'#5a6460',fn:4,ff:15,hemi:.45});
  mDesk(c,.9,-4.6,2,.7);mCrt(c,.4,.8,-4.7,0,greenScr());mCrt(c,1.4,.8,-4.7,0,greenScr());
  const tch=transferChair(c,-.35,-3.25,.35);recorder(c,-1.45,-4.75,.42);
  officeChair(c,.9,-3.9,PI+.2);filing(c,2.2,-2.6,-PI/2);binders(c,undefined,1.3,.8,-4.75,6);labBoard(c,-2.47,1.5,-2.6,PI/2);wallClock(c,-.4,2.25,-5.45,0);bin(c,1.9,-3.9);labDoor(c,-1.6,-.03,PI);
  for(let i=0;i<4;i++)c.add(B(.21,.003,.29),KM('#f0eee6'),.2+i*.25,.81,-4.4,{ry:rr(-.3,.3),cast:false});labMug(c,undefined,1.7,.8,-4.5);
  strapIn(c,tch,'patient',[-1.2,1.71,-4.68]);/* strapped in, waiting for the copy to finish */
  return{cam:[-1.3,1.55,-.6],at:[.1,1.1,-3.8],nk:[1.6,-5],R}},
 meeting(c){const R=mRoom(c,5,8,2.7,{wall:LP.white2,base:LP.blueD,floor:['#8e9090','#868888'],lamps:[[0,-2.6],[0,-5.6]],fog:'#a69e90',fn:6,ff:20});
  mDesk(c,0,-4.4,1.3,4.6,.76,LP.black);
  for(const [x0,z0] of[[-.45,-3.4],[.45,-3.6],[-.45,-5.2],[.3,-6.4]]){c.add(B(.21,.003,.29),KM('#f0eee6'),x0,.79,z0,{ry:rr(-.2,.2),cast:false});labMug(c,undefined,x0+(x0<0?.18:-.18),.78,z0+.1,'#f0ece0')}
  c.add(C(.06,.05,.22,8),KM('#cfe0e4',{transparent:true,opacity:.6}),0,.89,-4.4,{cast:false});labBoard(c,-2.47,1.5,-5.6,PI/2);wallClock(c,0,2.3,-7.95,0);binders(c,undefined,-.3,.78,-6.9,5);
  const ps=[['curator',-1.02,-3.4,PI/2,6],['scrutator',1.02,-3.6,-PI/2,6.6],['magister',-1.02,-5.2,PI/2,7.1]].map(([id,x0,z0,ry,d])=>{officeChair(c,x0,z0,ry);return cast(c,id,x0,z0,ry,{sit:.48,after:CASTMOVE.vote(d)})});/* seated round the table: three hands go up, and the speaker's own makes four */
  officeChair(c,0,-7.15,0);const one=cast(c,'cain',0,-7.15,0,{sit:.48});/* the one hand that stays down */const pl=ctex('plate0',32,8,(x)=>{x.fillStyle='#e8e2d0';x.fillRect(0,0,32,8);x.fillStyle='#555';for(let i=0;i<14;i++)x.fillRect(4+rr(0,24)|0,2+rr(0,4)|0,2,1)});mFlat(c,.3,.08,pl,0,.84,-6.62);
  c.anim((dt,t)=>{one.rotation.y=Math.sin(t*.2)*.05;return true});
  return{cam:[0,1.55,-1.3],at:[0,1.3,-6.8],nk:[1.9,-7.3],R}},
 gate(c){const R=mRoom(c,8,12,3.4,{wall:LP.white2,base:LP.blueD,floor:['#6e7072','#66686a'],gloss:1,lamps:[[-2,-3],[2,-6],[0,-9]],off:[0],li:.7,fog:'#101520',fn:6,ff:22,hemi:.35,sky:'#8a94a8'});
  const gdoor=glassEntrance(c,-11.97);
  reception(c,c.g(-2.5,0,-4,PI/2),{clean:1,w:2.2});mCrt(c,-2.62,1.0,-4.45,-PI/2-.3,greenScr());labMug(c,undefined,-2.6,1.0,-3.3);keyBoard(c,-3.98,-4,PI/2);officeChair(c,-3.3,-4,PI/2);/* the guard desk */
  {const us=c.g(2.8,0,-10.8,0);c.add(C(.17,.15,.5,12,1,true),KM(LP.dgray,{side:THREE.DoubleSide}),0,.25,0,{to:us});c.add(ring(.17,.01,5,16),KM(LP.silver),0,.5,0,{to:us,rx:H2});[['#22242c',-.07,.05,.1,.1],['#2a3a6a',.06,.06,.14,-.1],['#6a2a2a',.02,-.07,-.12,-.04],['#e8e8e4',-.05,-.04,-.08,.14]].forEach(q=>umbrella(c,us,q[1],q[2],q[0],q[3],q[4]))}/* umbrellas, after the rain */
  wetSign(c,1.7,-8.6,-.35);pottedPlant(c,-3.5,-11.2,{h:1.3});waitBench(c,3.55,-6,-PI/2,1.9);extinguisher(c,3.82,-8.6,-PI/2,{wall:.17});
  const h=cast(c,'hano',0,-3.2,PI,{pose:'walk'});const t0=E.t;c.anim((dt,t)=>{const k=Math.min(1,(t-t0)/34);h.position.z=-3.2-k*8.3;h.position.x=Math.sin(t*1.7)*.03;h.position.y=Math.abs(Math.sin(t*3.4))*.02;h.visible=k<1;const op=Math.min(1,Math.max(0,(-9.3-h.position.z)/1.1));gdoor.userData.slide(op*op*(3-2*op));return true});
  return{cam:[0,1.62,-1],at:[0,1.4,-11],nk:[-1.6,-10.2],R}},
 fire(c){const R=mRoom(c,2.4,14,2.7,{wall:LP.white2,base:LP.blueD,floor:['#857c70','#7c7468'],lamps:[[0,-2],[0,-6],[0,-10]],li:.25,lc:'#ffb070',fog:'#2a1006',fn:3,ff:14,hemi:.25,sky:'#ff9a50',gnd:'#200800'});
  const fl=[0,1,2].map(i=>{const l=new THREE.PointLight('#ff7a2a',1.4,7,2);l.position.set(i%2?.8:-.8,.6,-3-i*4);c.sc.add(l);return l});
  c.anim(()=>{fl.forEach(l=>l.intensity=rr(.7,1.9));return true});
  for(let i=0;i<14;i++)c.paper(rr(-.9,.9),rr(-12,-1),rr(0,3));
  labDoor(c,-1.19,-4,PI/2,{plate:1});labDoor(c,1.19,-8,-PI/2,{plate:1});{const ch=officeChair(c,.6,-5,1.2);ch.rotation.z=1.4;ch.position.y=.25}/* a chair knocked over in the rush */cardboard(c,-.8,-9.5);extinguisher(c,1.05,-6.6,-PI/2,{wall:.145});flames(c,[[-1.0,-7.2,.6,.9],[1.0,-9.2,.7,1.2],[-.95,-10.8,.9,1.7],[.9,-12.2,1.0,2.1],[-.5,-13.4,1.3,2.3],[.6,-13.6,1.3,2.4]]);
  const a=cast(c,'makino',-.2,-6,PI,{pose:'walk',after:(b,t)=>{b.armL.rotation.x=-.9;b.armR.rotation.x=-.9;b.foreL.rotation.x=-.9;b.foreR.rotation.x=-.9;b.chest.rotation.x+=.25}}),b=c.g(0,0,0);a.add(b);b.position.set(.05,1.22,-.16);/* 槙野, carrying someone burnt on his back */b.rotation.set(0,PI/2,PI/2);lowHuman(c,b,snapM(new THREE.MeshLambertMaterial({vertexColors:true,map:cloth()})),false,OUTFIT.soot);b.scale.setScalar(.8);const t0=E.t;
  c.anim((dt,t)=>{const k=Math.min(1,(t-t0)/16);a.position.z=-6-k*7;a.position.y=Math.abs(Math.sin(t*6))*.04;a.visible=k<1;return true});
  return{cam:[0,1.5,-1],at:[0,1.25,-10],nk:[0,-12.6],R,grade:['#2a0a02','#ffc080',.5]}}};
function memLoc(m){let info=null;return{type:'view',name:'記憶',fov:50,far:40,exp:.72,grade:['#1e1c0a','#efe8b4',.5],
  place(cam,g){if(!info)return;const[px,py,pz]=info.cam,[ax2,ay,az]=info.at,t=E.t;cam.position.set(px+Math.sin(t*.31)*.05,py+Math.sin(t*.53)*.015,pz+Math.sin(t*.23)*.04);cam.lookAt(ax2+Math.sin(t*.17)*.25,ay+Math.sin(t*.29)*.06,az)},
  build(c){tseed=hash(m.id)|1;info=MSCENE[m.scene](c);if(info.grade)E.grade=info.grade;const[nx,nz]=info.nk;const g=c.billboard(m.form,nx,0,nz,2.25,{glow:'#2a2a2a',nk:2.8});g.visible=false;g.userData.hideMe=1;info.g=g;this._info=info}}}
/* MEMGEN: bumped by memStop() (debug panel) so a memory cut off half way stops typing and never calls back */
let MEMGEN=0;function memStop(){MEMGEN++;memoEl.hidden=true;memoEl.onclick=null;memAmb(null);stage.classList.remove('nohint')}
function playMemory(m,fresh,done){const GEN=MEMGEN,alive=()=>GEN===MEMGEN;const lc=memLoc(m);hideScreen();E.gaze.x=E.gaze.y=E.gaze.tx=E.gaze.ty=0;
  /* the nk group starts hidden; billboard() makes it visible once it is built, so keep forcing it off */
  buildLoc(lc);const info=lc._info;E.anims.push(()=>{if(info.g&&!info.reveal)info.g.visible=false;return false});cut(0);
  const hum=snd(t=>{})();memAmb(m.scene==='fire'?'fire':'hum');sndPlay('whisper',{vol:.7});
  const lines=fresh?m.lines:[m.lines[0],m.lines[1+((Math.random()*(m.lines.length-2))|0)],m.lines[m.lines.length-1]];
  stage.classList.add('nohint');memoEl.hidden=false;memoEl.querySelector('.mh').textContent=`記憶　${m.who}　${m.role}　${m.when}`;const ml=memoEl.querySelector('.ml');ml.textContent='';
  let i=-1,typing=null,auto=null,over=false,flick=null;
  /* a name the memory will not give back: where a line has \u0000, static stands in its place and keeps changing */
  const NZ='▓▒░█▚▞',nzs=()=>{let o='';for(let q=0;q<3;q++)o+=NZ[Math.random()*NZ.length|0];return o},show=str=>{ml.textContent=str.replace(/\u0000/g,nzs)};
  const next=()=>{clearInterval(typing);clearTimeout(auto);clearInterval(flick);flick=null;if(!alive())return;i++;if(i>=lines.length){finish();return}const ch=[...lines[i]];let k=0;ml.textContent='';ml.classList.toggle('q',/^「/.test(lines[i]));
    if(lines[i].includes('\u0000')){flick=setInterval(()=>{if(!typing)show(lines[i])},70);sfx.static&&sfx.static()}
    typing=setInterval(()=>{if(!alive()){clearInterval(typing);return}k++;show(ch.slice(0,k).join(''));if(k>=ch.length){clearInterval(typing);typing=null;auto=setTimeout(next,1900+ch.length*35)}},48)};
  memoEl.onclick=()=>{if(over)return;if(typing){clearInterval(typing);typing=null;show(lines[i]);auto=setTimeout(next,1600)}else next()};
  /* the end of every memory: the lights go, and the thing that ate them is standing there */
  const finish=()=>{if(over||!alive())return;over=true;clearInterval(flick);ml.textContent='';memoEl.onclick=null;memAmb(null);sfx.reveal();const R=info.R;
    let n=0;const fl=setInterval(()=>{n++;R.lights.forEach(o=>{const on=n<9&&Math.random()<.5;o.l.intensity=on?o.b:0;o.pm.color.set(on?'#fffdf2':'#55554f')});R.hm.intensity*=.88;E.dirty=true;if(n>=10)clearInterval(fl)},110);
    setTimeout(()=>{info.reveal=1;if(info.g){info.g.visible=true;nkNear(info.g)}const sp=new THREE.PointLight('#d8d0c4',1.1,5,2);const[nx,nz]=info.nk;sp.position.set(nx,2.4,nz+1.2);E.sc.add(sp);E.dirty=true},900);
    setTimeout(()=>{if(!alive())return;memoEl.hidden=true;jumpscare(info.g,2.25,()=>{E.grade=null;done()})},2700)};
  setTimeout(next,1100)}
/* the sound of the building before the fire: the lights hum */
const MA={n:[]};function memAmb(kind){const c=ac();MA.n.forEach(n=>{try{n.stop()}catch(e){}});MA.n=[];if(!c||!kind)return;const g=c.createGain();g.gain.value=kind==='fire'?.16:.05;g.connect(AU.m);
  if(kind==='hum'){[100,200,300].forEach((f,i)=>{const o=c.createOscillator();o.type=i?'sine':'sawtooth';o.frequency.value=f;const gg=c.createGain();gg.gain.value=[.25,.12,.05][i];o.connect(gg);gg.connect(g);o.start();MA.n.push(o)})}
  else{const s=c.createBufferSource();s.buffer=AU.nb;s.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=700;s.connect(f);f.connect(g);s.start();MA.n.push(s);const o=c.createOscillator();o.type='sawtooth';o.frequency.value=38;const gg=c.createGain();gg.gain.value=.3;o.connect(gg);gg.connect(g);o.start();MA.n.push(o)}}

/* ---------- the one that watches (鳴瀬's なにか). It stands in a corridor; its neck follows you.
   Being looked at fills you with static; meeting its eyes fills you faster. It never moves while you can see it,
   but each time you come back into the corridor it is a little closer to the door you came in by. ---------- */
const STK={g:null,seenT:0};
const STK_DEF={'0:b1':{z:-15.6,x:.5},'1:hall2':{z:-20.6,x:.5},'2:hall3':{z:-17,x:-.5}};
const _build=buildLoc;buildLoc=function(lc){if(S&&S.stk&&STK.key&&S.stk[STK.key])S.stk[STK.key].left=Date.now();STK.g=null;STK.key=null;BODY.X=0;humSet(0);_build(lc);
  if(!S||lc.type!=='hall'||S.seed===20041||S.oneLife&&false)return;const key=S.layer+':'+S.room,def=STK_DEF[key];if(!def)return;
  S.stk=S.stk||{};const st=S.stk[key]||(S.stk[key]={z:def.z,x:def.x,X:0,hit:0,seen:0,left:0});
  if(st.left){st.X=Math.max(0,st.X-(Date.now()-st.left)/9000);if(st.seen){const pz=E.P.z;if(Math.abs(pz-st.z)>4.5)st.z+=Math.sign(pz-st.z)*2.2;st.x=-st.x}}
  st.z=clamp(st.z,lc.z1+1.2,lc.z0-3);const c=makeCtx(E.sc,S.layer,S.flags);const g=c.billboard('n5',st.x,0,st.z,2.3,{glow:'#2a2a2a',nk:3.4});c.contact(.9,.7,st.x,st.z,.9);c.block(st.x-.35,st.z-.3,st.x+.35,st.z+.3);
  STK.g=g;STK.key=key;BODY.X=st.X};
function stalkTick(dt,live){const g=STK.g,st=S&&S.stk&&S.stk[STK.key];if(!g||!st||!g.parent||g.parent!==E.sc){humSet(0);return}
  const cp=E.cam.position,wp=g.getWorldPosition(new THREE.Vector3());wp.y+=1.7;const d=wp.distanceTo(cp);
  if(live){const fw=new THREE.Vector3(0,0,-1).applyQuaternion(E.cam.quaternion),v=wp.clone().sub(cp).normalize(),dot=fw.dot(v);
    if(d<17){const look=dot>.9,rate=look?.03+.13*Math.min(1,(dot-.9)/.06):d<2.4?.03:-.09;st.X=clamp(st.X+rate*dt,0,1);if(st.X>.22&&look||st.X>.5)peril('gaze',{is:'なにかと、目が合っている',act:'目をそらす',v:1-st.X,dir:dirOf(wp.x,wp.z)});else perilOff('gaze')}else perilOff('gaze');
    if(!st.seen&&d<11&&dot>.6){st.seen=1;sfx.scrape();say('……廊下の先に、何かが立っている。首だけが、ゆっくりこちらを向いた。……見つめてはいけない。',6000)}
    if(st.X>.55&&!st.hit){st.hit=1;corrHit(1);say('目が合った。……皮膚の下で、何かが向きを変えた。',5000)}
    if(st.X>=1){die('gaze');return}
    HUM.beat-=dt;if(st.X>.42&&HUM.beat<=0){HUM.beat=1.05-st.X*.7;sfx.thud()}}
  BODY.X=st.X;humSet(Math.max(0,1-d/18)*.6+st.X*.5)}

/* ---------- things that happen for no reason: footsteps behind you, a knock, a lamp, someone crossing far away ---------- */
const FAKE={t:25,cross:null};
function fakeTick(dt,live){if(!live||!S||E.kind!=='hall'&&E.kind!=='room')return;FAKE.t-=dt*(E.kind==='room'?.45:1);if(FAKE.t>0)return;FAKE.t=rr(22,48);
  const r=Math.random();if(BODY.X>.3)return;
  if(r<.28)steps(rr(-.6,.6),3+(Math.random()*3|0));
  else if(r<.48)knock(rr(-.9,.9));
  else if(r<.62){const ls=E.lamps.filter(l=>l.lit||l.light);const l=ls[(Math.random()*ls.length)|0];if(l){sfx.spark();l.flash=0;l.f=0;if(l.tube&&l.tube.emissiveIntensity!==undefined)l.tube.emissiveIntensity=0;if(l.light)l.light.intensity=0;E.dirty=true}}
  else if(r<.78&&E.kind==='hall'&&!FAKE.cross){const lc=E.loc,P=E.P,ahead=Math.abs(Math.cos(P.yaw))>.8;const z=P.z+(Math.cos(P.yaw)>0?-1:1)*rr(8,11);if(!ahead||z<lc.z1+1||z>lc.z0-1)return;
    const c=makeCtx(E.sc,S.layer,S.flags),g=c.g(-1.3,0,z,PI/2);lowHuman(c,g,new THREE.MeshBasicMaterial({color:'#050505'}));const t0=E.t;FAKE.cross=g;
    c.anim((dt2,t)=>{const k=(t-t0)/.85;g.position.x=-1.3+2.6*k;if(k>=1){g.parent&&g.parent.remove(g);FAKE.cross=null;return false}return true})}
  else{whisper(rr(-.8,.8));if(Math.random()<.4)say('……今、名前を呼ばれた気がした。誰の名前だったのかは、分からない。',4500)}}

/* ---------- memory list (the chip on the top bar) ---------- */
{const b=document.createElement('button');b.className='chip';b.id='btn-mem';b.type='button';b.innerHTML='記憶 <b id="mem-n">0</b>/'+MEMS.length;const r=$('#btn-rec');r.parentNode.insertBefore(b,r);
  b.addEventListener('click',()=>{if(!S||S.dead)return;sfx.paper();openOv(`<div class="panel memlist"><p class="pt">記憶</p><ol>${MEMS.map(m=>SAVE.mem.includes(m.id)?`<li class="got"><b>${m.who}</b><small>${m.role}　${m.when}</small><span>${m.lines[m.lines.length-1]}</span></li>`:`<li><b>？？？</b></li>`).join('')}</ol><p class="note">なにかに喰われた人の、最期の記憶。体を替えても、頭の中に残っている。</p><button class="btn" type="button" data-close>閉じる</button></div>`)})}
const _hud=hud;hud=function(){_hud();const n=$('#mem-n');if(n)n.textContent=SAVE.mem.length;const st=corrStage();stage.dataset.corr=st};

/* ---------- every frame ---------- */
function loopFrame(dt,live){if(E.kind==='hall')stalkTick(dt,live);else humSet(0);fakeTick(dt,live);nkLOD();bodyFrame(dt);
  /* stage 4: the tube in the arm makes running harder */
  if(corrStage()>=4&&E.st&&E.kind==='hall'&&E.keys.has('run')&&!E.st.ex&&live)E.st.v=Math.max(0,E.st.v-dt*.14)}
/* build the なにか that kill you ahead of time, a few at a time, so a death never waits on one */
setTimeout(function pre(){const q=['n5','n3','n7','n15','n2','n9','n21','n14','n18','n24','n23','n11','n16','n17','n25','n4','n6'];let i=0;const go=()=>{if(i>=q.length)return;nkGeo(q[i++]);setTimeout(go,700)};go()},4000);

/* the picture sits in an old television: dark rounded corners and faint scanlines */
{const d=document.createElement('div');d.id='crt';d.setAttribute('aria-hidden','true');stage.appendChild(d);const upd=()=>d.hidden=!(CFG.retro&&CFG.crt);upd();const _ap=applyCfg;applyCfg=function(){_ap();upd()}}

/* ---------- small things you can take, built from a handful of polygons like everything else ---------- */
function lpKey(c,x0,y0,z0,to,col,s=1){const g=c.g(x0,y0,z0,0,to);const m=retro(new THREE.MeshPhongMaterial({color:col,shininess:60,specular:new THREE.Color('#a08a60'),emissive:new THREE.Color(col).multiplyScalar(.25),flatShading:true}));
  c.add(new THREE.TorusGeometry(.024,.008,4,7),m,-.05,0,0,{to:g,rx:PI/2,cast:false});c.add(B(.07,.01,.012),m,.0,0,0,{to:g,cast:false});
  c.add(B(.01,.01,.022),m,.026,0,.012,{to:g,cast:false});c.add(B(.01,.01,.016),m,.012,0,.01,{to:g,cast:false});g.scale.setScalar(s*1.25);return g}

/* ---------- maps: the one on the wall and the one you read are drawn from the same plan of the floor ---------- */
function svgInto(svg,c,done){const img=new Image();img.onload=()=>{c.getContext('2d').drawImage(img,0,0,c.width,c.height);done&&done()};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))}
function mapDirt(c){const x=c.getContext('2d'),w=c.width,h=c.height;for(let i=0;i<w*h*.05;i++){x.fillStyle=`rgba(30,22,14,${rr(.05,.25).toFixed(2)})`;x.fillRect(rr(0,w)|0,rr(0,h)|0,1,1)}const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(20,14,8,.35)');g.addColorStop(.3,'rgba(20,14,8,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
function hallMapTex(L,hid,here){const key='hmap'+L+hid,had=TC.has(key+'||1');const t=TX(key,()=>{const[c,x]=cv(150,250);x.fillStyle='#d9d1bd';x.fillRect(0,0,150,250);return c},{lowK:1});
  if(!had)svgInto(mapSVG(hid,here),t.image,()=>{mapDirt(t.image);t.needsUpdate=true;E.dirty=true});return t}
function floorSVG(L){const hs=Object.keys(LOC[L]).filter(k=>LOC[L][k].type==='hall');const n=hs.length;let inner='';
  hs.forEach((h,i)=>{inner+=`<text x="${i*300+150}" y="30" text-anchor="middle" font-size="15" font-weight="700" fill="#2a241e">${LOC[L][h].name}</text>`+mapSVG(h).replace('<svg class="fmap"',`<svg x="${i*300}" y="40" width="300" height="500"`)});
  return `<svg class="fmap wide" viewBox="0 0 ${n*300} 545" role="img" aria-label="この階の案内図"><rect width="${n*300}" height="545" fill="#e6dfcc"/>${inner}</svg>`}
function floorMapTex(L){const key='fmapT'+L,had=TC.has(key+'||1');const n=Object.keys(LOC[L]).filter(k=>LOC[L][k].type==='hall').length||1;
  const t=TX(key,()=>{const[c,x]=cv(Math.round(110*n*.9),180);x.fillStyle='#d9d1bd';x.fillRect(0,0,c.width,c.height);return c},{lowK:1});if(!had)svgInto(floorSVG(L),t.image,()=>{mapDirt(t.image);t.needsUpdate=true;E.dirty=true});return t}
function floorMapOv(){S.flags.maps=S.flags.maps||{};Object.keys(LOC[S.layer]).forEach(k=>{if(LOC[S.layer][k].type==='hall')S.flags.maps[S.layer+':'+k]=1});sfx.paper();
  openOv(`<div class="panel mapp wide"><p class="pt">この階の案内図</p>${floorSVG(S.layer)}<p class="note">額に入った避難経路図。廊下の案内図と同じものが、ひとつにまとめてある。（Mキーで廊下の図を見られる）</p><button class="btn" type="button" data-close>閉じる</button></div>`)}

/* ---------- documents, photographs and item icons get the same fat pixels as the picture ---------- */
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
 <filter id="px2" x="0" y="0" width="1" height="1"><feFlood x="1" y="1" height="1" width="1"/><feComposite width="2" height="2"/><feTile result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/><feMorphology operator="dilate" radius="1"/></filter>
 <filter id="px3" x="0" y="0" width="1" height="1"><feFlood x="1" y="1" height="1" width="1"/><feComposite width="3" height="3"/><feTile result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/><feMorphology operator="dilate" radius="1"/></filter>
 <filter id="px4" x="0" y="0" width="1" height="1"><feFlood x="2" y="2" height="1" width="1"/><feComposite width="4" height="4"/><feTile result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/><feMorphology operator="dilate" radius="2"/></filter></defs></svg>`);

/* ---------- sounds: nothing high and bright. The building creaks, drips and settles, low down ---------- */
Object.assign(sfx,{
  click:snd(t=>{nz(t,.001,.035,.14,'lowpass',700);tn('sine',150,t,.001,.05,.06,120)}),
  blip:snd(t=>tn('triangle',240,t,.002,.09,.045,190)),
  pickup:snd(t=>{nz(t,.002,.09,.22,'lowpass',500);tn('sine',147,t,.01,.8,.14,140);tn('sine',220,t+.07,.01,.7,.07,214)}),
  unlock:snd(t=>{nz(t,.002,.05,.3,'bandpass',800,3);tn('square',150,t+.08,.002,.05,.04);nz(t+.14,.002,.1,.35,'bandpass',520,3)}),
  sting:snd(t=>{[55,58,82.4,116.5].forEach(f=>tn('sawtooth',f,t,.01,2.3,.08,f*.68));nz(t,.005,1.9,.6,'lowpass',1400,1,160)}),
  spark:snd(t=>{for(let k=0;k<6;k++)nz(t+k*.04+Math.random()*.02,.001,.04,.35,'bandpass',1800,1.5)})});
startAmb=function(L){stopAmb();const c=ac();if(!c)return;
  const g=c.createGain();g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(1,c.currentTime+2);g.connect(AU.m);AU.ambG=g;const add=n=>(AU.amb.push(n),n);
  [[55,55.6],[49,49.35],[36.7,37.05]][L].forEach(f=>{const o=add(c.createOscillator());o.type=L===2?'sawtooth':'sine';o.frequency.value=f;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=L===2?170:380;const og=c.createGain();og.gain.value=L===2?.03:.05;o.connect(lp);lp.connect(og);og.connect(g);o.start()});
  const s=add(c.createBufferSource());s.buffer=AU.nb;s.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=[220,300,180][L];const ng=c.createGain();ng.gain.value=[.06,.08,.06][L];s.connect(f);f.connect(ng);ng.connect(g);s.start();
  const tick=()=>{if(!AU.ambG)return;const t=c.currentTime,r=Math.random();
    if(r<.35){const f0=rr(48,76);tn('sawtooth',f0,t,.4,1.6,.022,f0*.82,g);nz(t,.3,1.4,.05,'bandpass',rr(180,320),6,120,g)}/* a slow metal creak */
    else if(r<.6){const f0=rr(170,240);tn('sine',f0,t,.002,.2,.035,f0*.6,g);nz(t,.001,.05,.05,'lowpass',500,1,null,g)}/* a drip, low */
    else if(r<.8){tn('sine',38,t,.01,.5,.1,30,g);nz(t,.005,.3,.12,'lowpass',160,1,null,g)}/* something settles, far off */
    else nz(t,.6,2.2,.05,'lowpass',rr(250,420),1,140,g);/* air through a vent */
    AU.ambT=setTimeout(tick,3000+Math.random()*[5000,6000,7000][L])};AU.ambT=setTimeout(tick,1500)};

/* ---------- papers: drawn small on a canvas (paper fibres, folds, stains, a burnt edge) and blown up with hard pixels,
   so a document looks like the rest of the game but its writing stays dark and readable ---------- */
const PAPER_W=300;
function docSegs(l){const out=[];const re=/<span class="hf-([\w-]+)">([\s\S]*?)<\/span>/g;let m,last=0;const strip=t=>t.replace(/<[^>]+>/g,'');
  while((m=re.exec(l))){if(m.index>last)out.push({t:strip(l.slice(last,m.index))});out.push({t:strip(m[2]),hf:m[1]});last=re.lastIndex}if(last<l.length)out.push({t:strip(l.slice(last))});return out}
function docCanvas(o){const W=PAPER_W,pad=22,term=o.term;const bodyF=o.hand?((o.hf&&HF[o.hf])||HAND):'"Shippori Mincho B1","Noto Serif JP",serif',fs=o.hand?14:13,lh=Math.round(fs*1.62);
  const fontOf=hf=>term?`${fs}px ${MONO}`:`${o.hand||hf?500:500} ${fs}px ${hf?(HF[hf.replace(/^s?/,'s')]||HF[hf]||HAND):bodyF}`;
  /* lay the text out first, so the paper is as long as it needs to be */
  const[mc,mx]=cv(4,4);const rows=[];const wrapW=W-pad*2;
  o.lines.forEach(l=>{let row=[],x=0;const segs=docSegs(l);if(!segs.length||segs.every(s=>!s.t)){rows.push([]);return}
    for(const s of segs){mx.font=fontOf(s.hf);for(const ch of s.t){const w=mx.measureText(ch).width;if(x+w>wrapW&&!/[、。」）]/.test(ch)){rows.push(row);row=[];x=0}row.push({ch,f:fontOf(s.hf),x,w,red:!!s.hf});x+=w}}rows.push(row)});
  const H=Math.max(200,pad+28+14+rows.length*lh+pad+6);const[c,x]=cv(W,H);
  if(term){x.fillStyle='#061208';x.fillRect(0,0,W,H);for(let y=0;y<H;y+=2){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,y,W,1)}}
  else{/* the sheet: yellowed, fibrous, folded in three, stained, scorched at the edges */
    x.fillStyle=o.tone||'#d8cdb4';x.fillRect(0,0,W,H);
    for(let i=0;i<W*H*.18;i++){const v=rnd();x.fillStyle=v<.5?`rgba(90,70,40,${rr(.03,.09).toFixed(3)})`:`rgba(255,250,235,${rr(.03,.1).toFixed(3)})`;x.fillRect(rr(0,W)|0,rr(0,H)|0,rr(1,4)|0,1)}
    for(let i=0;i<6;i++)blot(x,rr(0,W),rr(0,H),rr(20,70),rr(15,50),`rgba(150,110,60,${rr(.05,.12).toFixed(2)})`);
    if(rnd()<.6){const cx=rr(40,W-40),cy=rr(H*.5,H-30),r=rr(18,30);x.strokeStyle='rgba(110,70,30,.22)';x.lineWidth=3;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke()}/* a cup ring */
    [H/3,H*2/3].forEach(fy=>{x.fillStyle='rgba(60,45,25,.16)';x.fillRect(0,fy|0,W,1);x.fillStyle='rgba(255,250,235,.22)';x.fillRect(0,(fy|0)+1,W,1)});
    if(o.hand){x.fillStyle='rgba(70,90,130,.14)';for(let y=pad+42;y<H-pad;y+=lh)x.fillRect(pad-6,y+4,W-pad*2+12,1)}
    const sg=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);sg.addColorStop(0,'rgba(40,24,10,0)');sg.addColorStop(1,'rgba(40,24,10,.55)');x.fillStyle=sg;x.fillRect(0,0,W,H)}
  /* words */
  let y=pad+4;x.textBaseline='top';
  x.fillStyle=term?'#5ef08a':'rgba(60,40,30,.75)';x.font=term?`${fs-1}px ${MONO}`:`600 10px ${SANS}`;x.fillText(o.no||'',pad,y);y+=16;
  x.fillStyle=term?'#7dffa4':'#1e1610';x.font=term?`${fs+1}px ${MONO}`:`700 ${fs+2}px "Shippori Mincho B1","Noto Serif JP",serif`;
  {let tx=pad;for(const ch of o.title){const w=x.measureText(ch).width;if(tx+w>W-pad)break;x.fillText(ch,tx,y);tx+=w+(term?0:1.2)}}y+=fs+10;
  if(!term){x.fillStyle='rgba(60,40,30,.4)';x.fillRect(pad,y-4,W-pad*2,1)}
  for(const row of rows){for(const g of row){x.font=g.f;x.fillStyle=term?'#5ef08a':g.red?'#2a1408':(o.hand?'#1c2234':'#1e1610');x.fillText(g.ch,pad+g.x,y)}y+=lh}
  if(!term){/* a scorched, ragged outline: paint the outside away, then a brown burn just inside it */
    const pts=[],N=40,r=rng(hash(o.title));for(let i=0;i<N;i++){const t=i/N;let px,py;if(t<.25){px=t*4*W;py=0}else if(t<.5){px=W;py=(t-.25)*4*H}else if(t<.75){px=W-(t-.5)*4*W;py=H}else{px=0;py=H-(t-.75)*4*H}
      const nx=px<1?1:px>W-1?-1:0,ny=py<1?1:py>H-1?-1:0,d=2+r()*(r()<.15?16:6);pts.push([px+nx*d,py+ny*d])}
    x.save();x.globalCompositeOperation='destination-in';x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();x.restore();
    x.save();x.globalCompositeOperation='source-atop';x.strokeStyle='rgba(60,30,10,.7)';x.lineWidth=5;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.stroke();x.strokeStyle='rgba(20,10,4,.85)';x.lineWidth=2;x.stroke();x.restore()}
  return c}
function paperOv(o){const draw=()=>{const c=docCanvas(o);/* fit the whole sheet on screen, as large as it will go */const k=Math.min(2.4,stage.clientHeight*.84/c.height,stage.clientWidth*.9/c.width);
    return`<figure class="pxdoc${o.term?' term':''}" role="document" aria-label="${o.title}"><img alt="" src="${c.toDataURL()}" style="width:${Math.round(c.width*k)}px;height:${Math.round(c.height*k)}px"><figcaption class="sr">${o.title}。${o.lines.map(l=>l.replace(/<[^>]+>/g,'')).join(' ')}</figcaption><p class="tip">クリックで閉じる</p></figure>`};
  openOv(draw(),()=>closeOv());
  /* handwriting fonts may still be arriving: draw it again once they are here */
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{const im=ov.querySelector('.pxdoc img');if(im){const c=docCanvas(o);im.src=c.toDataURL()}})}
readDoc=function(id){const d=DOCS[id],isNew=!S.records.includes(id);if(isNew)S.records.push(id);sfx.paper();
  tseed=hash(id)|1;paperOv({no:`記録 ${ORDER.indexOf(id)+1}　／　9`,title:d.t,lines:d.b,hand:d.hand,hf:d.hf,term:d.term});
  if(isNew){hud();say(S.records.length===1?'記録を手に入れた。記録だけは、死んでも失われない。':`記録を手に入れた（${S.records.length}／9）。`);saveRun()}};
showNote=function(t,lines,hand){sfx.paper();tseed=hash(t)|1;paperOv({no:hand?'メモ':'記録外',title:t,lines,hand})};
termNote=function(t,ls){sfx.blip();tseed=hash(t)|1;paperOv({no:'SYSTEM OUTPUT',title:t,lines:ls,term:true})};

/* maps and photographs: drawn small, shown with hard pixels, like the papers */
function pxFit(w,h,mx=2.6){return Math.min(mx,stage.clientHeight*.7/h,stage.clientWidth*.86/w)}
function svgPanel(title,svg,w,h,note){const c=document.createElement('canvas');c.width=w;c.height=h;const k=pxFit(w,h);
  openOv(`<div class="panel mapp px"><p class="pt">${title}</p><img class="pximg" alt="${title}" style="width:${Math.round(w*k)}px;height:${Math.round(h*k)}px"><p class="note">${note}</p><button class="btn" type="button" data-close>閉じる</button></div>`);
  svgInto(svg,c,()=>{mapDirt(c);const im=ov.querySelector('.pximg');if(im)im.src=c.toDataURL()})}
mapOv=function(hid){S.flags.maps=S.flags.maps||{};S.flags.maps[S.layer+':'+hid]=1;sfx.paper();const lc=LOC[S.layer][hid];
  svgPanel(`${lc.name}　案内図`,mapSVG(hid),210,350,'壁に貼られた避難経路図。ところどころ焼けている。（Mキーでもう一度見られる）')};
floorMapOv=function(){S.flags.maps=S.flags.maps||{};Object.keys(LOC[S.layer]).forEach(k=>{if(LOC[S.layer][k].type==='hall')S.flags.maps[S.layer+':'+k]=1});sfx.paper();
  const n=Object.keys(LOC[S.layer]).filter(k=>LOC[S.layer][k].type==='hall').length||1;svgPanel('この階の案内図',floorSVG(S.layer),210*n,382,'額に入った避難経路図。廊下の案内図と同じものが、ひとつにまとめてある。（Mキーで廊下の図を見られる）')};
picOv=function(t,canvas,note){sfx.paper();const w=300,h=Math.round(canvas.height*w/canvas.width);const[c,x]=cv(w,h);x.imageSmoothingEnabled=true;x.drawImage(canvas,0,0,w,h);const k=pxFit(w,h,2.4);
  openOv(`<div class="panel pic px"><p class="pt">${t}</p><img class="pximg" alt="${t}" src="${c.toDataURL()}" style="width:${Math.round(w*k)}px;height:${Math.round(h*k)}px"><p class="note">${note||''}</p><button class="btn" type="button" data-close>閉じる</button></div>`)};
