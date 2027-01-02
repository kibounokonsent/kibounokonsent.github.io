/* ═════ when something is coming: how it is told ═════
   Not a panel: soot closes in from the side it comes from, and across it the ones before you have scratched what to do. The time left is the
   tally they kept on the cell wall, 正 and 正, and a stroke is rubbed out for each tenth that goes by. */
{const r=rng(4131);
  /* soot, drawn small and blown up: thick at the edge, licking inwards */
  const soot=(f,seed)=>{const W=160,H=90,[c,x]=cv(W,H),im=x.createImageData(W,H),b=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=pf(i*.045+seed,j*.06+seed*2),m=pf(i*.16+seed,j*.16),v=f(i/W,j/H)+(n-.5)*1.15+(m-.5)*.35,q=Math.max(0,Math.min(1,v)),s=Math.floor(q*5+b[(j&3)*4+(i&3)]/16)/5,p=(j*W+i)*4;im.data[p]=9+14*(1-s);im.data[p+1]=7+4*(1-s);im.data[p+2]=8+3*(1-s);im.data[p+3]=s*238}x.putImageData(im,0,0);return`url(${c.toDataURL()})`};
  const all=soot((x,y)=>Math.max(Math.pow(Math.abs(x-.5)*2,2.6),Math.pow(Math.abs(y-.5)*2,3.2))*1.25-.18,3),left=soot(x=>1.75-x*3.3,9),back=soot((x,y)=>1.7-(1-y)*3.2,21);
  /* the smear the words are scratched into */
  const[sc,sx]=cv(220,70),sm=sx.createImageData(220,70);for(let j=0;j<70;j++)for(let i=0;i<220;i++){const u=(i/219-.5)*2,v=(j/69-.5)*2,st=pn(i*.035,j*.42+3),e=1.12-Math.pow(Math.abs(u),5)*1.1-Math.pow(Math.abs(v),4)*1.1+(st-.55)*1.15+(pn(i*.3,j*.3)-.5)*.3,p=(j*220+i)*4,a=Math.max(0,Math.min(1,e*1.9));sm.data[p]=10;sm.data[p+1]=8;sm.data[p+2]=9;sm.data[p+3]=Math.floor(a*5+.5)/5*222}sx.putImageData(sm,0,0);
  /* 正 正: ten strokes in the order they are written, each a scratch of uneven width */
  const ST=[[4,5,26,4],[15,5,15,27],[16,15,25,14.5],[7,14,7.5,27],[2,28,28,27]],scr1=([a,b,c,d],ox)=>{const dx=c-a,dy=d-b,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,P=[],Q=[];for(let i=0;i<=6;i++){const t=i/6,w=(.55+r()*.8)*(1-.55*t),o=(r()-.5)*.9,X=ox+a+dx*t+nx*o,Y=b+dy*t+ny*o;P.push([X+nx*w,Y+ny*w]);Q.unshift([X-nx*w,Y-ny*w])}return'M'+P.concat(Q).map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z'};
  const tally=[0,38].map(ox=>ST.map(s=>`<path d="${scr1(s,ox)}"/>`).join('')).join('');
  const claw=`<svg class="pa" viewBox="0 0 60 60" aria-hidden="true">${[[46,10,12,29],[13,30,45,50],[14,30,56,29]].map(s=>`<path d="${scr1(s,0)}"/>`).join('')}</svg>`;
  perilEl.innerHTML=`<i class="pe"></i>${claw}<div class="pb"><p class="pt1"></p><p class="pt2"><b></b><kbd></kbd></p><svg class="ptl" viewBox="0 0 68 32" aria-hidden="true">${tally}</svg></div>`;
  const R=document.documentElement.style;R.setProperty('--soot',all);R.setProperty('--sootL',left);R.setProperty('--sootB',back);R.setProperty('--smear',`url(${sc.toDataURL()})`);
  const tl=[...perilEl.querySelectorAll('.ptl path')];let was=-1;const _pf=perilFrame;perilFrame=function(dt){_pf(dt);if(!PERIL.id){was=-1;return}const v=PERIL.T?PERIL.t/PERIL.T:PERIL.v,n=Math.max(0,Math.min(10,Math.ceil(v*10)));if(n!==was){was=n;tl.forEach((p,i)=>p.classList.toggle('off',i>=n))}}}
