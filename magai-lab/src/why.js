/* ═════ why he burnt it ═════
   Three things, in three places, that only make a line when they are put side by side:
   the seal's ledger in the observation room (what was taken from it, and what it cost), the letter in 羽野's room that was never
   sent, and the night before the fire, which plays once when the tape is heard. His name and the old city's are never said. */
DAILY.observe=[...(DAILY.observe||[]),c=>dailyNote(c,'dseal',[-1.28,1.42,.5],'綴じ込みの台帳','第一収容区画　封印具台帳',
  ['品名：羽根（白）　一枚','用途：収容対象の封印','――――','1995年　研究のため搬出。行き先、封鎖区画。','承認：羽野　／　<span class="hf-0001">■■■</span>','同日　対象の呼吸に、はじめて乱れ。','三日後　体表から小型の個体が離れる。職員一名、戻らず。以後、対象は静まる。',
   '翌週　羽根を戻す。効果なし。一度ほどけた封は、もう閉じない。','――――','以後の対応は「安定化処置」として別に定める。'])];
DAILY.room0000=[...(DAILY.room0000||[]),c=>dailyNote(c,'dunsent',[.88,1.5,-1.2],'封のされていない手紙','（宛名だけの封筒の中身）',
  ['羽野へ。','「明日には戻る」と言ったお前は、まだ戻らない。','あの羽根を封から外していいと言ったのは、私だ。お前に見せたかった。それだけだった。','あれが誰かを呑んで静かになると分かってから、みんな、それを方法と呼ぶようになった。',
   '槽の前に立つと、昔を思い出す。私も同じ羽根で、人の形を造って、増やした。あのときは、終わるまで見ていた。','残すことが、私の役目だと思ってきた。でも、やり方が残れば、誰かがまた始める。','だから、燃やす。お前の帰る場所まで燃やすことになる。','すまない。'],{hf:'s0001',hand:true,no:'メモ'})];
/* DAILY wrapped its rooms when it was read; these two are added to theirs here */
for(const id of['observe','room0000']){const L=LOC[0][id],ob=L.build,fn=DAILY[id][DAILY[id].length-1];L.build=function(c,f){ob.call(this,c,f);fn(c,f);E.hs[E.hs.length-1].obj.position.y=.768/* on the desk */}}

const ASKED={id:'g13',who:'',role:'',when:'',form:'n5',scene:'gAsked',lines:['四月十三日の夜。養育室の灯りは、もう消えている。','ひとりだけ、起きていた。','「ねえ。わたしって、なに？」','答えてはいけない、と壁に貼ってある。','その人は貼り紙を見て、それから、寝台の端に腰を下ろした。',
  '「……昔、同じことを訊かれた。大勢に。何も言わなかった」','「じゃあ、いまは？」','「わからない。……でも、それを訊いたのはお前だ。誰かの記憶じゃない」','「またきいてもいい？」','「ああ。何度でも」','処置の予定表には、明日の日付と、その子の番号があった。']};
MSCENE.gAsked=function(c){const R=mRoom(c,5,6,2.7,{wall:LP.white,base:LP.copperD,floor:['#b8b6ae','#aeaca4'],lamps:[[0,-2]],off:[0],fog:'#0c1018',fn:4,ff:14,hemi:.16,sky:'#7a8cb0'});
  ['#d48a7a','#8aa4d4','#a8c48a'].forEach((k,i)=>kidBed(c,-1.95+i*1.95,-5.05,0,k));kidBed(c,-1.0,-3.0,0,'#8aa4d4');
  /* a night light by the wall, low and warm */const nl=c.add(new THREE.SphereGeometry(.06,10,8),new THREE.MeshBasicMaterial({color:'#ffd8a0'}),1.55,.32,-3.6,{cast:false});c.add(C(.05,.07,.26,8),KM(LP.copperD),1.55,.13,-3.6);const l=new THREE.PointLight('#ffb870',1.35,6.5,1.8);l.position.set(1.45,.62,-3.35);c.sc.add(l);
  const win=ctex('gask',16,16,x=>{x.fillStyle='#141c30';x.fillRect(0,0,16,16);x.fillStyle='#8a9ac0';x.fillRect(4,3,1,1);x.fillRect(11,6,1,1);x.fillStyle='#2a2e38';x.fillRect(7,0,2,16);x.fillRect(0,7,16,2)});mFlat(c,1.1,.9,win,-1.4,1.75,-5.98,0);
  /* the rules, on the wall */const nt=ctex('gaskn',48,64,x=>{x.fillStyle='#e8e2d0';x.fillRect(0,0,48,64);x.fillStyle='#8a2a20';x.fillRect(6,5,36,5);x.fillStyle='#3a3832';for(let i=0;i<7;i++)x.fillRect(6,16+i*6,i===2?36:22+(i*7)%14,2)});mFlat(c,.42,.56,nt,.55,1.6,-5.98,0);
  cast(c,'cain',-.64,-2.95,PI/2-.12,{sit:.4,after:(b,t)=>{b.neck.rotation.x+=.3;b.chest.rotation.x+=.14+Math.sin(t*1.1)*.008}});
  child(c,.42,-2.9,-PI/2+.35,{seed:5,cm:106,col:'#c8ccd4',toe:'#6a7a9a',hair:'plain',hc:'#1e1a1c',cs:.75,pose:KIDPOSE.sit});{const q=c.g(.42,0,-2.9,-PI/2+.35);rabbit(c,q,0,.165,.165,0,.82)}
  return{cam:[.75,1.2,-.55],at:[-.12,.72,-3.1],nk:[0,-40],grade:['#0c1220','#f0e4d0',.45],R}};
/* the tape: once it has been heard through, the night it was made comes back */
function afterTape(){const iv=setInterval(()=>{if(!S||S.dead){clearInterval(iv);return}if(!ov.hidden)return;clearInterval(iv);if(SAVE.asked||S.inMem)return;SAVE.asked=1;persist();
  setTimeout(()=>{if(!S||S.dead||S.inMem||S.room!=='culture'){SAVE.asked=0;return}msgEl.textContent='';replayMemory(ASKED);const G=MEMGEN;setTimeout(()=>{if(G!==MEMGEN)return;const h=memoEl.querySelector('.mh');if(h)h.textContent='1997年4月13日'},800)},500)},200)}
