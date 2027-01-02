/* ═════ paper, as paper ═════
   Sheets are cut straight and have been through a fire and damp years: browned from the edges inward, folded to fit a pocket, crumpled and
   flattened again, a tide line where water dried, small rust-brown spots, a corner burnt away black, then brown, then yellow. They are drawn
   at the size they are shown, so neither the sheet nor the writing has steps in it. Screens (term) keep their fat pixels. */
const PNOISE=(()=>{const n=128,a=new Float32Array(n*n);let s=90210;for(let i=0;i<a.length;i++){s=Math.imul(s^s>>>15,2246822519)+i|0;s^=s>>>13;a[i]=((s>>>0)%4096)/4095}return a})();
function pn(x,y){const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v),x0=X&127,x1=X+1&127,y0=(Y&127)<<7,y1=(Y+1&127)<<7;return(PNOISE[y0+x0]*(1-a)+PNOISE[y0+x1]*a)*(1-b)+(PNOISE[y1+x0]*(1-a)+PNOISE[y1+x1]*a)*b}
const pf=(x,y)=>pn(x,y)*.53+pn(x*2.1+7,y*2.1+3)*.27+pn(x*4.3+1,y*4.3+9)*.14+pn(x*9+5,y*9+2)*.06;
let PGRAIN=null;function paperGrain(){if(PGRAIN)return PGRAIN;const n=256,[c,x]=cv(n,n),d=x.createImageData(n,n),r=rng(77);for(let i=0;i<n*n;i++){const v=128+(r()+r()+r()-1.5)*52;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0);
  for(let i=0;i<900;i++){const a=r()*7,l=4+r()*13,X=r()*n,Y=r()*n;x.strokeStyle=r()<.55?`rgba(70,55,38,${(.08+r()*.2).toFixed(2)})`:`rgba(255,255,250,${(.1+r()*.24).toFixed(2)})`;x.lineWidth=.5+r()*.6;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*l*.5+r()*4-2,Y+Math.sin(a)*l*.5+r()*4-2,X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()}return PGRAIN=c}
/* W×H in the units the writing is laid out in, K pixels to a unit, ink(x): draws what is on it. kind: 'form' (office sheet, filed), 'note' (torn off a pad), 'plan' (was framed) */
function paperSheet(W,H,K,o,ink){const r=rng(hash(o.key||'')|1),w=Math.round(W*K),h=Math.round(H*K),[c,x]=cv(w,h),q=.5,lw=Math.ceil(w*q),lh=Math.ceil(h*q),[lc,lx]=cv(lw,lh),im=lx.createImageData(lw,lh),D=im.data,ox=r()*90,oy=r()*90,u=1/(K*q);
  const tone=new THREE.Color(o.tone||(o.kind==='note'?'#dcd2b8':'#dbd3be')),T=[tone.r*255,tone.g*255,tone.b*255];
  /* crumpled flat again: each old crease parts the sheet into two faces that lean a little differently */
  const cr=[];for(let i=0;i<(o.kind==='note'?15:9);i++){const a=r()*Math.PI,px=r()*W,py=r()*H;cr.push([Math.cos(a),Math.sin(a),px*Math.cos(a)+py*Math.sin(a),(r()-.5)*(o.kind==='note'?.055:.036),px,py,70+r()*150])}
  const fy=o.kind==='note'?[H*.5+r()*6-3]:[H/3+r()*4-2,H*2/3+r()*4-2],fx=o.kind==='note'?[W*.5+r()*6-3]:[];
  const tx=r()<.5?W*(.1+r()*.2):W*(.7+r()*.25),ty=H*(.25+r()*.75),tr=45+r()*50,hasT=r()<.75;
  for(let j=0;j<lh;j++)for(let i=0;i<lw;i++){const X=(i+.5)*u,Y=(j+.5)*u,e=Math.min(X,Y,W-X,H-Y),n=pf(X*.022+ox,Y*.022+oy),n2=pf(X*.075+oy,Y*.075+ox);
    let sh=1+(n-.5)*.13+(n2-.5)*.06;
    for(const k of cr){const dd=X*k[0]+Y*k[1]-k[2]+(n2-.5)*5,f=Math.max(0,1-Math.hypot(X-k[4],Y-k[5])/k[6]);if(f>0){sh+=(dd>1.5?1:dd<-1.5?-1:dd/1.5)*k[3]*f;if(dd>-1&&dd<1)sh-=.035*f}}
    for(const f of fy){const dd=Y-f+(n2-.5)*1.6;sh+=dd>0?.055*Math.exp(-dd/16):-.05*Math.exp(dd/16);if(Math.abs(dd)<.7)sh+=(n2>.47?.1:-.12)}
    for(const f of fx){const dd=X-f+(n2-.5)*1.6;sh+=dd>0?.05*Math.exp(-dd/16):-.045*Math.exp(dd/16);if(Math.abs(dd)<.7)sh+=(n2>.47?.1:-.12)}
    /* browned from the edges */let br=Math.exp(-e/(11+n*26))*.62+Math.max(0,n-.56)*1.1;
    if(hasT){const d=Math.hypot(X-tx,(Y-ty)*1.15)-tr*(.72+n*.62);if(d<0)br+=.1;br+=.42*Math.exp(-Math.abs(d)/(d<0?3.6:1))*(.35+n2)}
    br=Math.min(.95,br);const p=(j*lw+i)*4;D[p]=T[0]*sh*(1-br*.27);D[p+1]=T[1]*sh*(1-br*.43);D[p+2]=T[2]*sh*(1-br*.64);D[p+3]=255}
  lx.putImageData(im,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(lc,0,0,w,h);
  x.save();x.globalCompositeOperation='overlay';x.globalAlpha=.42;x.fillStyle=x.createPattern(paperGrain(),'repeat');x.fillRect(0,0,w,h);x.restore();
  x.save();x.scale(K,K);
  /* spots: a few together, soft, rust-brown */for(let g=0;g<4;g++){const X=r()*W,Y=r()*H;for(let i=0;i<9;i++){const a=X+(r()-.5)*70,b=Y+(r()-.5)*60,R=.5+r()*r()*3.2,G=x.createRadialGradient(a,b,0,a,b,R);G.addColorStop(0,`rgba(128,72,30,${(.16+r()*.3).toFixed(2)})`);G.addColorStop(1,'rgba(128,72,30,0)');x.fillStyle=G;x.fillRect(a-R,b-R,R*2,R*2)}}
  /* soot rubbed on by a thumb */{const X=W*(.55+r()*.4),Y=H*(.6+r()*.35);x.save();x.translate(X,Y);x.rotate(r()*2);x.scale(1,.62);const G=x.createRadialGradient(0,0,1,0,0,15);G.addColorStop(0,'rgba(20,16,14,.2)');G.addColorStop(.7,'rgba(20,16,14,.1)');G.addColorStop(1,'rgba(20,16,14,0)');x.fillStyle=G;x.fillRect(-16,-16,32,32);x.restore()}
  if(o.kind==='form'&&r()<.6){/* a clip was here, and rusted */x.strokeStyle='rgba(122,62,24,.34)';x.lineWidth=1.1;x.lineJoin='round';x.beginPath();const X=W-46-r()*30;x.moveTo(X,0);x.lineTo(X,15);x.quadraticCurveTo(X+3.5,20,X+7,15);x.lineTo(X+7,0);x.moveTo(X+2,0);x.lineTo(X+2,11);x.stroke()}
  x.restore();
  /* the writing sits in the paper: thinner where the sheet is worn */
  {const[tc,t]=cv(w,h);t.scale(K,K);ink(t);t.setTransform(1,0,0,1,0,0);t.globalCompositeOperation='destination-out';t.globalAlpha=.5;const[gc,g]=cv(w,h);g.fillStyle=g.createPattern(paperGrain(),'repeat');g.fillRect(0,0,w,h);const B=t.getImageData(0,0,w,h),Gd=g.getImageData(0,0,w,h).data;for(let i=3;i<B.data.length;i+=4)if(B.data[i])B.data[i]*=.8+Math.min(.2,Gd[i-3]/640);t.globalCompositeOperation='source-over';t.globalAlpha=1;t.putImageData(B,0,0);x.save();x.globalCompositeOperation='multiply';x.drawImage(tc,0,0);x.restore()}
  /* the outline: straight cuts with small losses, one or two corners burnt. Alpha is worked out per pixel, so the edge is smooth */
  const I=x.getImageData(0,0,w,h),A=I.data,cs=[[W,0],[0,H],[W,H]].sort(()=>r()-.5).slice(0,o.kind==='plan'?1:r()<.55?2:1).map(([a,b])=>[a,b,20+r()*11]),band=64*K,torn=o.kind==='note';
  const holes=o.kind==='form'?[[9,H/2-38],[9,H/2+38]]:[];
  for(let j=0;j<h;j++){const Y=(j+.5)/K,mid=Y>64&&Y<H-64;for(let i=0;i<w;i++){if(mid&&i===Math.ceil(14*K))i=Math.max(i,w-Math.ceil((cs.length?8:8)*K));const X=(i+.5)/K,p=(j*w+i)*4;
      const nn=pn(X*.9+ox,Y*.9+oy);let a=Math.min(X,W-X,H-Y)-.5-Math.pow(Math.max(0,pf(X*.05+oy,Y*.05+ox)-.6)*2.5,2)*22-pn(X*.2+ox,Y*.2)*.7-nn*.45;
      a=Math.min(a,torn?Y-2.2-pf(X*.32+ox,3)*5-nn*1.1:Y-.5-nn*.5);
      let s=99;for(const[cx,cy,R]of cs){const d=Math.hypot(X-cx,Y-cy);if(d<R*2.9)s=Math.min(s,d-R*(.5+pf(X*.06+cx+ox,Y*.06+cy)*.95)-nn*1.3)}
      for(const[hx,hy]of holes)a=Math.min(a,Math.hypot(X-hx,Y-hy)-3.3);
      if(torn&&a<1.4&&Y<14&&s>2){A[p]=A[p]*.4+238*.6;A[p+1]=A[p+1]*.4+230*.6;A[p+2]=A[p+2]*.4+212*.6}/* torn fibres show white */
      if(s<34){const b=Math.exp(-Math.max(0,s-1)/3.1),y=Math.exp(-Math.max(0,s)/11);A[p]=A[p]*(1-y*.5)*(1-b)+22*b;A[p+1]=A[p+1]*(1-y*.66)*(1-b)+15*b;A[p+2]=A[p+2]*(1-y*.82)*(1-b)+12*b}
      const al=Math.max(0,Math.min(1,Math.min(a,s)*K));if(al<1)A[p+3]=al*255}}
  x.putImageData(I,0,0);return c}

/* the last few sheets are kept: a paper is often picked up twice */const PKEEP=new Map();
const _docCanvas=docCanvas;
docCanvas=function(o){if(o.term)return _docCanvas(o);const W=PAPER_W,pad=23,fs=o.hand?14:12.5,lh=Math.round(fs*1.66),body=o.hand?((o.hf&&HF[o.hf])||HAND):'"Shippori Mincho B1","Noto Serif JP",serif',fontOf=hf=>`500 ${fs}px ${hf?(HF[hf.replace(/^s?/,'s')]||HF[hf]||HAND):body}`;
  const[,mx]=cv(4,4),rows=[],wrapW=W-pad*2;
  o.lines.forEach(l=>{let row=[],x=0;const segs=docSegs(l);if(!segs.length||segs.every(s=>!s.t)){rows.push([]);return}
    for(const s of segs){mx.font=fontOf(s.hf);for(const ch of s.t){const wd=mx.measureText(ch).width;if(x+wd>wrapW&&!/[、。」）]/.test(ch)){rows.push(row);row=[];x=0;/* an opening bracket goes down with what it opens */const pr=rows[rows.length-1],lt=pr[pr.length-1];if(lt&&/[「（『]/.test(lt.ch)&&pr.length>1){pr.pop();row.push({...lt,x:0});x=lt.w}}row.push({ch,f:fontOf(s.hf),x,w:wd,red:!!s.hf});x+=wd}}rows.push(row)});
  const H=Math.max(o.hand?215:300,pad+46+rows.length*lh+pad+6),fit=Math.min(2.4,stage.clientHeight*.86/H,stage.clientWidth*.9/W),K=Math.max(1.4,Math.min(2,fit*Math.min(2,window.devicePixelRatio||1))),ck=[o.title,o.no,o.tone,o.hand,o.hf,K.toFixed(2),o.lines.join('|')].join('~'),hit=PKEEP.get(ck);if(hit){hit.fit=fit;return hit}
  const jr=rng(hash(o.title)+5|1);
  const c=paperSheet(W,H,K,{key:o.title+(o.no||''),tone:o.tone,kind:o.hand?'note':'form'},x=>{x.textBaseline='top';
    if(o.hand){x.fillStyle='rgba(74,98,140,.3)';for(let y=pad+44+fs+3;y<H-10;y+=lh)x.fillRect(4,y,W-8,.6)}
    let y=pad+3;x.fillStyle='rgba(62,46,36,.85)';x.font=`600 9.5px ${SANS}`;x.fillText(o.no||'',pad,y);y+=15;
    x.fillStyle=o.hand?'#1b2136':'#17120e';x.font=o.hand?`600 ${fs+2}px ${body}`:`700 ${fs+2.5}px "Shippori Mincho B1","Noto Serif JP",serif`;
    {let tx=pad;for(const ch of o.title){const wd=x.measureText(ch).width;if(tx+wd>W-pad+6)break;x.fillText(ch,tx,y);tx+=wd+.9}}y+=fs+12;if(!o.hand){x.fillStyle='rgba(50,36,28,.55)';x.fillRect(pad,y-5,W-pad*2,.7)}
    y=pad+44;for(const row of rows){for(const g of row){x.font=g.f;const hw=o.hand||g.red;x.fillStyle=g.red?'#2a1408':o.hand?'#1b2136':'#17120e';if(hw){/* nobody writes two letters quite alike */x.save();x.translate(pad+g.x+g.w/2,y+fs/2+(jr()-.5)*.9);x.rotate((jr()-.5)*.05);x.fillText(g.ch,-g.w/2,-fs/2);x.restore()}else x.fillText(g.ch,pad+g.x,y+(jr()-.5)*.25)}y+=lh}});
  c.fit=fit;c.uw=W;c.uh=H;if(!document.fonts||document.fonts.status!=='loading'){PKEEP.set(ck,c);if(PKEEP.size>6)PKEEP.delete(PKEEP.keys().next().value)}return c};

paperOv=function(o){const put=first=>{const f=ov.querySelector('.pxdoc');if(!f)return;const c=docCanvas(o),k=c.fit||Math.min(2.4,stage.clientHeight*.84/c.height,stage.clientWidth*.9/c.width),w=(c.uw||c.width)*k,h=(c.uh||c.height)*k;c.style.width=Math.round(w)+'px';c.style.height=Math.round(h)+'px';c.setAttribute('aria-hidden','true');const old=f.querySelector('canvas');old?old.replaceWith(c):f.prepend(c)};
  openOv(`<figure class="pxdoc${o.term?' term':''}" role="document" aria-label="${o.title}"><figcaption class="sr">${o.title}。${o.lines.map(l=>l.replace(/<[^>]+>/g,'')).join(' ')}</figcaption><p class="tip">クリックで閉じる</p></figure>`,()=>closeOv());/* the dark comes first, then the sheet: a click is answered at once */requestAnimationFrame(()=>setTimeout(put,0));
  /* the handwriting may still be on its way */const miss=document.fonts&&document.fonts.status==='loading';if(miss)document.fonts.ready.then(()=>put())};
/* the plans on the walls, held in the hand, are on the same paper */
svgPanel=function(title,svg,w,h,note){const k=pxFit(w,h),K=Math.max(1.5,Math.min(2.2,k*Math.min(2,window.devicePixelRatio||1)));openOv(`<div class="panel mapp px"><p class="pt">${title}</p><div class="sheet" style="width:${Math.round(w*k)}px;height:${Math.round(h*k)}px"></div><p class="note">${note}</p><button class="btn" type="button" data-close>閉じる</button></div>`);
  const t=document.createElement('canvas');t.width=Math.round(w*K);t.height=Math.round(h*K);svgInto(svg,t,()=>{const d=ov.querySelector('.sheet');if(!d)return;const c=paperSheet(w,h,K,{key:title,kind:'plan'},x=>{x.drawImage(t,0,0,w,h)});c.setAttribute('role','img');c.setAttribute('aria-label',title);d.appendChild(c)})};
