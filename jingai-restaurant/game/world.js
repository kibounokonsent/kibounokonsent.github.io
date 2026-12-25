"use strict";
/* ============================================================
   3D の店内。光は前もって計算したもの（ライトマップ）を使い、
   金属や床の映り込み、炎のゆらぎ、影の客への光はその場で計算する
   座標は「部屋の中の x=右, y=奥, z=上（m）」で書き、W() で変換する
   ============================================================ */
const World = (() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const OFF = { reception: [0, 0], dining: [0, 0], kitchen: [7.7, .55], butchery: [13.5, .55] };
  const BOX = { reception: [-3.4, -5.4, 3.4, .25, 3.6], dining: [-4.6, .12, 4.6, 8, 3.9], kitchen: [-2.9, 0, 2.9, 4.7, 3.3], butchery: [-2.7, 0, 2.7, 4.7, 3.2] };
  const PANO = { reception: [0, -2.4, 1.5], dining: [0, 2.6, 1.5], kitchen: [0, 1.6, 1.5], butchery: [0, 1.3, 1.5] };
  const EXPO = { reception: 2.05, dining: 2.1, kitchen: 1.55, butchery: 1.5 };
  const W = (r, x, y, z) => V(OFF[r][0] + x, z, -(OFF[r][1] + y));
  const ORDER = ["reception", "dining", "kitchen", "butchery"];
  const mobile = matchMedia("(pointer:coarse)").matches;
  let renderer, scene, cam, clock = 0, cur = "reception";
  const rooms = {}, asset = {}, tex = {}, flames = [], shared = { uT: { value: 0 }, uFlick: { value: 1 }, uLv: { value: 1 }, uMirror: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uFlash: { value: 0 } };
  const PN = 4;

  /* ---------- 読み込み ---------- */
  const bytes = k => Uint8Array.from(atob(PACK[k]), c => c.charCodeAt(0));
  function image(k) { return new Promise((ok, ng) => { const im = new Image(); im.onload = () => ok(im); im.onerror = ng; im.src = "data:image/webp;base64," + PACK[k] }) }
  async function texture(k, o = {}) {
    const t = new T.Texture(await image(k)); t.colorSpace = o.srgb ? T.SRGBColorSpace : T.NoColorSpace; t.flipY = o.flip !== false;
    t.wrapS = o.wx || T.ClampToEdgeWrapping; t.wrapT = o.wy || T.ClampToEdgeWrapping; t.generateMipmaps = !o.nm; t.minFilter = o.nm ? T.LinearFilter : T.LinearMipmapLinearFilter; t.anisotropy = o.an || 1; t.needsUpdate = true; delete PACK[k]; return t;
  }
  const loader = new T.GLTFLoader(); loader.setMeshoptDecoder(T.MeshoptDecoder);
  const glb = k => new Promise((ok, ng) => loader.parse(bytes(k).buffer, "", g => { delete PACK[k]; ok(g.scene) }, ng));

  /* ---------- 質感：すべてこの一つで描く ---------- */
  const vs = `
    #ifdef LM
    attribute vec2 uv1;
    #endif
    #ifdef VC
    attribute vec4 color; varying vec3 vC;
    #endif
    #ifdef CUT
    varying vec3 vL;
    #endif
    varying vec2 vU, vM; varying vec3 vP, vN; varying vec4 vS;
    void main(){
      #ifndef VC
      vU = uv;
      #endif
      #ifdef LM
      vM = uv1;
      #endif
      #ifdef VC
      vC = color.rgb;
      #endif
      #ifdef CUT
      vL = position;
      #endif
      vec4 p = modelMatrix * vec4(position,1.); vP = p.xyz; vN = normalize(mat3(modelMatrix)*normal);
      gl_Position = projectionMatrix * viewMatrix * p; vS = gl_Position; }`;
  const fs = `
    precision highp float;
    uniform sampler2D uMap, uLM, uEnv, uMirror; uniform vec3 uCol, uTint, uB0, uB1, uC; uniform float uTile, uRough, uExp, uT, uFlick, uLv, uGl, uFlash;
    uniform vec2 uRes; uniform vec2 uW; uniform vec3 uPP[${PN}], uPC[${PN}];
    #ifdef CUT
    uniform vec2 uCut; varying vec3 vL;
    #endif
    #ifdef VC
    varying vec3 vC;
    #endif
    varying vec2 vU, vM; varying vec3 vP, vN; varying vec4 vS;
    float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
    vec3 env(vec3 d, float lod){            // 部屋の箱に合わせて映り込みの位置を直す
      vec3 a=(uB0-vP)/d, b=(uB1-vP)/d, m=max(a,b); float k=min(min(m.x,m.y),m.z); vec3 q=normalize(vP+d*max(k,0.)-uC);
      vec2 u=vec2(.5+atan(q.x,-q.z)/6.28318, .5+asin(clamp(q.y,-1.,1.))/3.14159); vec3 c=textureLod(uEnv,u,lod).rgb; return c*c*16.; }
    void main(){
      vec3 N=normalize(vN), Vd=normalize(cameraPosition-vP); if(!gl_FrontFacing) N=-N;
      #ifdef CUT
      if(vL.x<uCut.x||vL.x>uCut.y) discard;
      #endif
      vec3 al=uCol;
      #ifdef TILE
      vec3 tx=texture2D(uMap,vU/uTile).rgb; al=tx*uCol;
      #endif
      #ifdef VC
      al=vC;
      #endif
      al*=uTint;
      #ifdef CUT
      if(!gl_FrontFacing){ al=mix(vec3(.42,.035,.04),vec3(.62,.2,.17),smoothstep(.4,.8,sin(vL.y*90.+sin(vL.z*70.)*2.)*.5+.5)*.6)*uTint; N=vec3(gl_FrontFacing?0.:1.,.2,.4); }
      #endif
      vec3 col=vec3(0.); float NV=max(dot(N,Vd),0.);
      #ifdef EMIT
        col=al*uGl*mix(uLv,1.,.0);
        #ifdef RAIN
          vec2 q=vP.xy; float up=(q.y-uW.x)/uW.y; float w=h1(floor(q*150.));
          float n=sin(q.x*2.1+uT*.17)*sin(q.y*1.7-uT*.23+q.x)+.6*sin(q.x*5.3-uT*.13)*sin(q.y*4.1-uT*.4)+.3*sin(q.x*13.+q.y*7.+uT*.3);
          col=mix(vec3(.50,.050,.008),vec3(.022,.002,.004),smoothstep(-.12,.62,up+n*.13)); col+=vec3(.16,.012,.004)*smoothstep(.55,1.15,n)*smoothstep(1.1,.3,up);
          for(int L=0;L<3;L++){ float fl=float(L),sc=1.25+fl*.75,X=q.x*sc+fl*7.3; float cx=floor(X),fx=fract(X)-.5,th=h1(vec2(cx,fl+2.)),t2=h1(vec2(cx,fl+5.));
            float ridge=.10+.07*sin(q.x*1.9+fl*2.)+.045*sin(q.x*5.7+fl)+.02*sin(q.x*17.+fl*4.)-fl*.05; float wd=.10+.13*t2,tw=(.50-fl*.13)*(.45+.55*th); float ax=abs(fx+(up-.1)*.10*(th-.5));
            float body=step(ax,wd*(1.-.35*up/tw))*step(.35,th); float crown=.05*step(.5,fract(fx*26.))+.13*t2*smoothstep(.045,.0,abs(ax-wd*.55)); float sp=max(ridge,body*(tw+crown)); float m=smoothstep(.008,-.008,up-sp);
            vec3 tc=mix(vec3(.105,.010,.004),vec3(.004,.0008,.001),fl*.5); float wn=step(.90,h1(floor(vec2(X*15.,up*34.))+fl*3.))*step(up,tw*.92)*body; tc+=vec3(1.,.27,.03)*wn*.55*(.55+.45*sin(uT*1.7+cx*3.)); col=mix(col,tc,m); }
          float rv=smoothstep(.05,.0,abs(up-.05-.02*sin(q.x*3.+uT*.2))); col+=vec3(1.3,.26,.025)*rv*(.5+.4*sin(q.x*9.-uT*1.3));
          for(int i=0;i<3;i++){ float fi=float(i); vec2 g=vec2(q.x*(9.+fi*7.)+sin(uT*.5+q.y*3.+fi)*.5,q.y*(4.+fi*2.)-uT*(.45+fi*.25)); vec2 c=floor(g); float e=h1(c+fi*9.); vec2 o=fract(g)-vec2(.2+.6*h1(c+3.),.2+.6*h1(c+7.)); col+=vec3(1.9,.6,.12)*step(.86,e)*smoothstep(.11,.0,length(o*vec2(1.,2.2)))*(.5+.5*sin(uT*4.+e*40.)); }
          for(int i=0;i<9;i++){ float fi=float(i),px=mod(fi*1.13+uT*.07,10.2)-5.1; float s1=q.x-px, zb=uW.x+uW.y*(.24-.018*px)+.012*sin(uT*2.+fi*2.); float hd=length(vec2(s1,(q.y-zb)))-.045, bd=max(abs(s1)-.075+.05*smoothstep(-.25,-.02,q.y-zb),max(q.y-zb+.03,zb-.42-q.y)); col*=1.-.9*smoothstep(.012,-.006,min(hd,bd)); }
          col*=.82+.10*w; col+=vec3(1.5,.35,.1)*uFlash*(1.1+w)*smoothstep(-.2,.9,up);
        #endif
      #else
        #ifdef LM
          vec3 lm=texture2D(uLM,vM).rgb; vec3 li=lm*lm*12.*uLv*uFlick;
        #else
          vec3 li=env(N,5.5)*1.15*uLv+vec3(.012);
        #endif
        vec3 sp=vec3(0.);
        for(int i=0;i<${PN};i++){ vec3 L=uPP[i]-vP; float d2=dot(L,L); L/=sqrt(d2); float a=1./(d2+.04); vec3 c=uPC[i]*a; li+=c*max(dot(N,L),0.)
            #ifndef LM
            +c*.12
            #endif
            ; vec3 H=normalize(L+Vd); float g=mix(420.,14.,sqrt(uRough)); sp+=c*pow(max(dot(N,H),0.),g)*(g+8.)*.03; }
        li+=vec3(1.,.28,.1)*uFlash*max(dot(N,normalize(vec3(0.,.25,1.))),0.)*.5;
        #ifdef METAL
          vec3 e=env(reflect(-Vd,N),uRough*7.)*uLv*uFlick; vec3 F=al+(1.-al)*pow(1.-NV,5.); col=F*(e*1.25+sp*.9)+al*li*.10;
        #else
          float F=(.028+.26*pow(1.-NV,5.))*(1.-uRough); col=al*li+sp*.05*(1.-uRough);
          #ifdef GLOSS
          col+=env(reflect(-Vd,N),uRough*7.)*F*uLv;
          #endif
          #ifdef FLOOR
          if(N.y>.5){ vec2 s=vS.xy/vS.w*.5+.5; vec3 m=vec3(0.); float j=h1(gl_FragCoord.xy)*.006; for(int k=0;k<5;k++){ float o=(float(k)-2.)*.0045; m+=texture2D(uMirror,vec2(s.x+o*.6+j*.3,s.y+abs(o)*1.4+j)).rgb; } m/=5.; float dirt=.55+.45*dot(al,vec3(1.)); col+=m*m*(.10+.75*pow(1.-NV,3.))*dirt*FLOOR; }
          #endif
        #endif
      #endif
      col*=uExp; float fd=length(cameraPosition-vP); col=mix(vec3(.010,.004,.005),col,exp(-fd*.035));
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      gl_FragColor.rgb=mix(vec3(dot(gl_FragColor.rgb,vec3(.3,.55,.15))),gl_FragColor.rgb,1.12); gl_FragColor.rgb=pow(max(gl_FragColor.rgb,0.),vec3(1.22))*1.06;
      #include <colorspace_fragment>
    }`;
  function material(name, r, o = {}) {
    const m = MATS[name] || { c: [.5, .5, .5], r: .5, m: 0, e: 0, tile: 0 }, R = rooms[r], d = {}, tile = m.tile && o.lm;
    if (o.lm) d.LM = 1; if (o.vc) d.VC = 1; if (tile) d.TILE = 1; if (o.cut) d.CUT = 1;
    if (m.e) { d.EMIT = 1; if (name === "frost") d.RAIN = 1 } else if (m.m > .5 || name === "mirror") d.METAL = 1; else if (m.r < .5) d.GLOSS = 1;
    if (o.lm && name === "check") d.FLOOR = ".9"; if (o.lm && name === "bfl") d.FLOOR = ".8"; if (o.lm && name === "kfl") d.FLOOR = ".45";
    const mt = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, defines: d, side: o.cut || !/^(paper|check|ktile|btile|kfl|bfl|ceil|plaster)$/.test(name) ? T.DoubleSide : T.FrontSide, uniforms: {
      uMap: { value: tile ? tex["t_" + name] : null }, uTile: { value: m.tile || 1 }, uCol: { value: tile ? new T.Color(1, 1, 1) : new T.Color(...m.c) }, uTint: { value: new T.Color(1, 1, 1) }, uRough: { value: name === "mirror" ? .16 : Math.max(.05, m.r) }, uGl: { value: Math.min(m.e, 6) * (name === "shade" ? .8 : 1) },
      uExp: { value: EXPO[r] }, uLM: { value: o.lm ? R.lm : null }, uEnv: { value: R.env }, uB0: { value: R.b0 }, uB1: { value: R.b1 }, uC: { value: R.c }, uPP: { value: R.pp }, uPC: { value: R.pc }, uCut: { value: new T.Vector2(-9, 9) }, uW: { value: r === "dining" ? new T.Vector2(1.0, 2.6) : new T.Vector2(.7, 1.9) }, ...shared } });
    mt.toneMapped = true; return mt;
  }
  const glass = new T.MeshBasicMaterial({ color: 0xffd9b0, transparent: true, opacity: .14, depthWrite: false });

  async function loadRoom(r) {
    const R = rooms[r] = { g: new T.Group(), pp: Array.from({ length: PN }, () => V(0, -50, 0)), pc: Array.from({ length: PN }, () => V(0, 0, 0)), fl: [] };
    const b = BOX[r], a0 = W(r, b[0], b[3], 0), a1 = W(r, b[2], b[1], b[4]); R.b0 = a0; R.b1 = a1; R.c = W(r, ...PANO[r]);
    [R.lm, R.env] = await Promise.all([texture(r + "_lm.webp", { flip: false, nm: 1 }), texture(r + "_env.webp", { wx: T.RepeatWrapping })]);
    const s = await glb(r + ".glb"), list = []; s.traverse(o => o.isMesh && list.push(o));
    for (const o of list) {
      let n = o.name || o.parent.name; n = n.replace(/_\d+$/, ""); const lm = !!o.geometry.attributes.uv1;
      o.material = /glass|crystal/.test(n) ? glass : material(n, r, { lm }); o.userData.n = n; R[n] = o;
      o.updateWorldMatrix(true, false); const m = o.matrixWorld.clone(); o.removeFromParent(); m.decompose(o.position, o.quaternion, o.scale); R.g.add(o);
    }
    R.g.position.copy(W(r, 0, 0, 0)); scene.add(R.g);
    for (const f of FLAMES[r]) if (f[2] > 0) R.fl.push(addFlame(r, W(r, ...f), (r === "kitchen" || r === "butchery") && f[2] > 2 ? "bulb" : "candle"));
  }
  /* 手元で動かす物。種（元の形）を持っておき、use() で部屋の光に合わせた写しを作る */
  async function loadAsset(k) { const s = await glb("a_" + k + ".glb"), L = []; s.updateMatrixWorld(true); s.traverse(o => { if (o.isMesh) { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); const [part, n] = (o.name || o.parent.name).split("|"); L.push({ g, part, n: (n || part).replace(/_\d+$/, "") }) } }); asset[k] = L }
  function use(k, r, o = {}) {
    const G = new T.Group(); G.userData.mats = [];
    for (const a of asset[k]) { const m = material(a.n, r, { vc: !!a.g.attributes.color && !(MATS[a.n]?.m > .5), cut: o.cut }), e = new T.Mesh(a.g, m); e.name = a.part; m.uniforms.uCol.value.setRGB(...(MATS[a.n]?.c || [.6, .6, .6])); G.userData.mats.push(m); G.add(e) }
    if (/^(raw|dish)_/.test(k) && !o.cut || o.sh) { const s = new T.Mesh(new T.PlaneGeometry(o.sh || .62, (o.sh || .62) * (/^raw/.test(k) ? .62 : 1)), new T.MeshBasicMaterial({ map: tSoft, color: 0, transparent: true, opacity: .62, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = .003; s.name = "sh"; G.add(s) }
    if (o.at) { G.position.copy(W(r, ...o.at)); scene.add(G) } return G;
  }
  const setRoom = (G, r) => G.traverse(o => { if (o.isMesh && o.material.uniforms) { const u = o.material.uniforms, R = rooms[r]; u.uEnv.value = R.env; u.uB0.value = R.b0; u.uB1.value = R.b1; u.uC.value = R.c; u.uPP.value = R.pp; u.uPC.value = R.pc; u.uExp.value = EXPO[r] } });

  /* ---------- 炎・光の粒 ---------- */
  function canvasTex(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t }
  const radial = (stops) => canvasTex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(0, 0, 128, 128) });
  let tFlame, tGlow, tSoft, tSmoke;
  function mkTex() {
    tFlame = canvasTex(64, 128, (g) => { const q = g.createRadialGradient(32, 92, 2, 32, 74, 58); q.addColorStop(0, "#fff"); q.addColorStop(.3, "#ffe9a8"); q.addColorStop(.62, "#ff9a30"); q.addColorStop(1, "rgba(200,40,0,0)"); g.fillStyle = q; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(40, 44, 54, 66, 52, 92); g.bezierCurveTo(50, 118, 14, 118, 12, 92); g.bezierCurveTo(10, 66, 26, 44, 32, 4); g.filter = "blur(2px)"; g.fill() });
    tGlow = radial([[0, "rgba(255,190,110,.55)"], [.18, "rgba(255,140,60,.2)"], [.5, "rgba(200,60,30,.05)"], [1, "rgba(0,0,0,0)"]]);
    tSoft = radial([[0, "rgba(255,255,255,1)"], [.4, "rgba(255,255,255,.45)"], [1, "rgba(255,255,255,0)"]]); tSmoke = radial([[0, "rgba(255,240,225,.5)"], [.5, "rgba(255,235,215,.16)"], [1, "rgba(255,255,255,0)"]]);
  }
  const spr = (map, o = {}) => new T.Sprite(new T.SpriteMaterial({ map, blending: o.n ? T.NormalBlending : T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, color: o.c ?? 0xffffff, opacity: o.a ?? 1 }));
  function addFlame(r, p, kind = "candle", parent = scene) {
    const f = { r, p: p.clone(), kind, on: true, s: Math.random() * 9, k: 1, lv: 1 };
    if (kind === "candle") { f.f = spr(tFlame); f.f.scale.set(.028, .056, 1); f.f.position.copy(p); f.f.center.set(.5, .2); parent.add(f.f) }
    f.g = spr(tGlow, kind === "bulb" ? { c: 0xffe2b8 } : {}); f.g.scale.setScalar(kind === "bulb" ? 1.5 : .8); f.g.position.copy(p); parent.add(f.g); flames.push(f); return f;
  }
  const dust = [];
  function addDust(r, n) {
    const b = BOX[r], g = new T.BufferGeometry(), a = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { const q = W(r, b[0] + Math.random() * (b[2] - b[0]), b[1] + Math.random() * (b[3] - b[1]), .3 + Math.random() * 2.6); a.set([q.x, q.y, q.z], i * 3); s[i] = Math.random() * 99 }
    g.setAttribute("position", new T.BufferAttribute(a, 3)); g.setAttribute("s", new T.BufferAttribute(s, 1));
    const p = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: shared.uT, uLv: shared.uLv, uRes: shared.uRes }, vertexShader: `attribute float s;uniform float uT;uniform vec2 uRes;varying float a;void main(){vec3 p=position+vec3(sin(uT*.13+s)*.35,sin(uT*.09+s*2.)*.3,cos(uT*.11+s)*.35);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=uRes.y*.0032/max(.35,-m.z);a=(.4+.6*sin(uT*.7+s))*smoothstep(.3,.9,-m.z);}`, fragmentShader: `uniform float uLv;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.72,.45)*smoothstep(.5,.1,d)*a*.34*uLv,1.);}` })); p.frustumCulled = false; scene.add(p); rooms[r].dust = p;
  }
  /* 湯気・煙・しずくなどの短い粒 */
  const puffs = [];
  function puff(p, o = {}) { const s = spr(tSmoke, { n: o.add ? 0 : 1, c: o.c ?? 0xffffff, a: 0 }); s.position.copy(p); scene.add(s); puffs.push({ s, t: 0, l: o.l ?? 2, v: V((Math.random() - .5) * .08, o.vy ?? .28, (Math.random() - .5) * .08), a: o.a ?? .5, z: o.z ?? .12, g: o.g ?? .3, gr: o.gr ?? 0 }) }
  const bits = [];
  function bit(p, v, o = {}) { const m = new T.Mesh(o.geo || new T.BoxGeometry(o.s ?? .006, o.s ?? .006, o.s ?? .006), new T.MeshBasicMaterial({ color: o.c ?? 0xffffff })); m.position.copy(p); m.userData = { v, y: o.y ?? 0, l: o.l ?? 3, stay: o.stay }; scene.add(m); bits.push(m); return m }

  /* ---------- 影の客：2D の絵を立てる ---------- */
  const figTex = {};
  /* ぼかし。Safari の canvas では filter が使えないので自前で行う（箱ぼかし三回） */
  function blur(src, w, h, r) {
    let a = src, n = 2 * r + 1; for (let pass = 0; pass < 3; pass++) for (const [L, S, step, jump] of [[h, w, 1, w], [w, h, w, 1]]) { const o = new Float32Array(a.length); for (let l = 0; l < L; l++) { const b = l * jump; let s = 0; for (let i = -r; i <= r; i++) if (i >= 0 && i < S) s += a[b + i * step]; for (let i = 0; i < S; i++) { o[b + i * step] = s / n; if (i - r >= 0) s -= a[b + (i - r) * step]; if (i + r + 1 < S) s += a[b + (i + r + 1) * step] } } a = o } return a;
  }
  async function loadFig(k) {
    const svg = figure(k, true), im = await new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg) });
    // R：形、G：ぼかした形（縁の向きを出すため）
    const w = 512, h = 768, c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); const px = g.getImageData(0, 0, w, h).data, A = new Float32Array(w * h); for (let i = 0; i < A.length; i++) A[i] = px[i * 4 + 3];
    const B = blur(A, w, h, 12), C = blur(A, w, h, 3), d = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) { d[i * 4] = A[i]; d[i * 4 + 1] = B[i]; d[i * 4 + 2] = C[i]; d[i * 4 + 3] = 255 }
    const t = new T.DataTexture(d, w, h); t.flipY = true; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.needsUpdate = true; figTex[k] = t;
  }
  const FH = 1.98, FW = 1.32;   // 絵の高さ・幅（m）
  function shade(k, r) {
    const f = FIG[k], u = { uA: { value: figTex[k] }, uT: shared.uT, uIn: { value: 0 }, uL: { value: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] }, uK: { value: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] }, uE0: { value: new T.Vector2(f.eyes[0][0] / 400, 1 - f.eyes[0][1] / 600) }, uE1: { value: f.eyes[1] ? new T.Vector2(f.eyes[1][0] / 400, 1 - f.eyes[1][1] / 600) : new T.Vector2(9, 9) }, uBl: { value: 1 }, uGlow: { value: 0 }, uAng: { value: 0 }, uMo: { value: 0 }, uGold: { value: 0 }, uS: { value: Math.random() * 50 }, uFade: { value: .16 } };
    const g = new T.PlaneGeometry(FW, FH, 1, 1); g.translate(0, FH / 2, 0);
    const vsF = `varying vec2 u;varying vec3 p;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`;
    const noise = `float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}vec2 wob(vec2 u,float t,float s){float k=.006+.05*pow(1.-u.y,3.);return u+vec2(n(vec2(u.x*7.+s,u.y*9.-t*.9))-.5,n(vec2(u.x*8.-s,u.y*7.-t*.7+9.))-.5)*k*2.;}`;
    const body = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: u, vertexShader: vsF, fragmentShader: `uniform sampler2D uA;uniform float uT,uIn,uBl,uGlow,uS,uFade,uAng,uMo,uGold;uniform vec3 uL[3],uK[3];uniform vec2 uE0,uE1;varying vec2 u;varying vec3 p;${noise}
      float eye(vec2 e){vec2 q=vec2(abs(u.x-.5),u.y)-e;q.y/=max(.08,uBl);return smoothstep(.0125,.004,length(q*vec2(1.,1.5)*1.));}
      float gl(vec2 e){vec2 q=vec2(abs(u.x-.5),u.y)-e;return exp(-length(q*vec2(1.,1.5))*38.);}
      float ex(float i){vec2 c=vec2(.5+(h(vec2(i,uS))-.5)*.34,uE0.y-.10-.34*h(vec2(uS,i+3.)));vec2 q=(u-c)*vec2(1.,1.5);float bl=smoothstep(.0,.12,abs(sin(uT*.8+i*2.3)));q.y/=max(.1,bl);return smoothstep(.0105,.003,length(q));}
      void main(){vec2 w=wob(u+vec2(sin(u.y*70.+uT*31.),0.)*.004*uAng*uAng,uT,uS);vec3 a=texture2D(uA,w).rgb;float A=a.r*smoothstep(0.,uFade,u.y)*uIn;
        vec2 e=vec2(.007,.0047);vec2 gr=vec2(texture2D(uA,w+vec2(e.x,0.)).g-texture2D(uA,w-vec2(e.x,0.)).g,texture2D(uA,w+vec2(0.,e.y)).g-texture2D(uA,w-vec2(0.,e.y)).g);
        vec2 nn=-gr*vec2(1.,1.)/(length(gr)+.02);float rim=smoothstep(.95,.40,a.g)*smoothstep(.0,.03,length(gr));
        vec3 c=vec3(.0018,.0006,.001)+vec3(.0045,.001,.0018)*n(w*vec2(9.,14.)+uT*.12);
        for(int i=0;i<3;i++){vec3 l=uL[i];float d=dot(l,l);vec2 ld=normalize(l.xy+1e-4);c+=uK[i]/(d+.12)*(max(dot(nn,ld),0.)*rim*.5+rim*.012);}
        c+=vec3(1.,.45,.2)*uGlow*rim*.5;
        float E=max(eye(uE0),eye(uE1)),H=max(gl(uE0),gl(uE1));c=mix(c,vec3(1.,.72,.34)*1.5,E*uIn);c+=vec3(.9,.32,.1)*H*.3*uBl;
        vec2 mq=vec2(u.x-.5,u.y-(uE0.y-.052));float mw=.052+.012*uMo,arcy=mq.x*mq.x*7.5;float op=.003+.030*uMo;float my=mq.y-arcy;float mth=smoothstep(mw,mw-.008,abs(mq.x))*smoothstep(op*(1.-pow(abs(mq.x)/mw,2.))+.0015,op*(1.-pow(abs(mq.x)/mw,2.))-.0015,abs(my));
        float tt=abs(fract(mq.x*62.)-.5)*2.;float gap=op*(1.-pow(abs(mq.x)/mw,2.));float teeth=step(gap*(.25+.75*tt),abs(my)+gap*.12);float show=smoothstep(.02,.2,uMo);c=mix(c,mix(vec3(.10,.004,.004),vec3(.62,.46,.26),teeth),mth*show*uIn);
        float X=0.;if(uAng>.02){for(int i=0;i<7;i++)X=max(X,ex(float(i))*smoothstep(float(i)*.1,float(i)*.1+.2,uAng));}
        vec3 ec=mix(vec3(1.,.72,.34)*1.5,vec3(1.7,.10,.04),uAng);c=mix(c,ec,max(E,X*a.r)*uIn);c+=vec3(1.,.05,.02)*rim*uAng*.55;c+=vec3(1.,.50,.13)*rim*uGold*(.55+.12*n(vec2(uT*3.,u.y*4.)));
        gl_FragColor=vec4(c,max(A,E*uIn));
        #include <colorspace_fragment>
      }` }));
    /* 床に落ちる影と、壁の大きな影 */
    const sm = (o, lod) => new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: T.DoubleSide, uniforms: { uA: u.uA, uB: { value: figTex[k] }, uMix: { value: 0 }, uO: { value: o }, uIn: u.uIn, uT: shared.uT, uS: u.uS }, vertexShader: vsF, fragmentShader: `uniform sampler2D uA,uB;uniform float uMix,uO,uIn,uT,uS;varying vec2 u;varying vec3 p;${noise}void main(){vec2 w=wob(u,uT,uS+3.);float a=mix(texture2D(uA,w,${lod}).g,texture2D(uB,w,2.).b,uMix);float f=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x)*smoothstep(1.,.9,u.y);gl_FragColor=vec4(.012,.003,.005,a*uO*uIn*mix(1.,f,step(.5,uMix)));}` });
    const floor = new T.Mesh(g.clone(), sm(.62, "3.")), wall = new T.Mesh(g.clone(), sm(0, "2."));
    const G = new T.Group(); G.add(body); scene.add(G, floor, wall); body.renderOrder = 3; floor.renderOrder = 1; wall.renderOrder = 1;
    const s = { k, G, body, floor, wall, u, r, seat: 0, ang: 0, mo: 0, big: 1, vis: 1, bl: Math.random() * 5, headY: () => FH * (1 - Math.min(...f.half.map(p => p[1])) / 600) * G.scale.y, bob: Math.random() * 9, lean: 0, wallO: 0, wallY: 0, dispose() { for (const o of [G, floor, wall]) scene.remove(o); s.dead = true; shades.delete(s) } };
    shades.add(s); return s;
  }
  const shades = new Set(), tmp = V(0, 0, 0), qi = new T.Quaternion();
  function stepShade(s, dt) {
    const p = s.G.position, a = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); s.G.rotation.y = a; s.G.rotation.z = Math.sin(clock * .7 + s.bob) * .012;
    const br = 1 + Math.sin(clock * 1.3 + s.bob) * .008; s.body.scale.set(1 / br, br, 1); s.body.rotation.x = s.lean;
    s.u.uAng.value += (s.ang - s.u.uAng.value) * Math.min(1, dt * 3); s.u.uMo.value += (s.mo - s.u.uMo.value) * Math.min(1, dt * 8); s.bigv = (s.bigv ?? 1) + (s.big - (s.bigv ?? 1)) * Math.min(1, dt * 4); s.body.scale.multiplyScalar(s.bigv);
    s.u.uIn.value += (s.vis - s.u.uIn.value) * Math.min(1, dt * 2.6); s.bl -= dt; if (s.bl < 0) s.bl = 2.5 + Math.random() * 5; s.u.uBl.value = s.bl < .14 ? .05 : 1; s.floor.visible = !s.seat;
    // 近い炎を三つ選んで縁を照らす
    const L = flames.filter(f => f.r === s.r && f.lv > .05).map(f => [f, f.p.distanceToSquared(tmp.set(p.x, 1.2, p.z))]).sort((x, y) => x[1] - y[1]).slice(0, 3); qi.setFromAxisAngle(V(0, 1, 0), -a);
    for (let i = 0; i < 3; i++) { const f = L[i]?.[0], l = s.u.uL.value[i], k = s.u.uK.value[i]; if (!f) { k.set(0, 0, 0); continue } l.copy(f.p).sub(tmp.set(p.x, p.y + 1.15, p.z)).applyQuaternion(qi); const e = (f.kind === "bulb" ? 2.6 : 1.25) * f.lv * f.k; k.set(e, e * .43, e * .13) }
    if (!s.seat && L[0]) { const f = L[0][0].p, d = Math.atan2(p.x - f.x, p.z - f.z); s.floor.position.set(p.x, .022, p.z); s.floor.rotation.set(0, 0, 0); s.floor.quaternion.setFromEuler(new T.Euler(-Math.PI / 2, 0, d + Math.PI, "YXZ")); s.floor.rotation.order = "YXZ"; s.floor.rotation.set(-Math.PI / 2, d + Math.PI, 0); s.floor.scale.set(1, .62 + .02 * L[0][0].k, 1) }
    const w = s.wall.material.uniforms; w.uO.value += (s.wallO - w.uO.value) * Math.min(1, dt * 1.6); s.wall.visible = w.uO.value > .01;
  }
  /* 壁の影。x,y は部屋の中の位置、sc は大きさ */
  let pool = null;
  function wallShadow(s, r, x, y, z, sc, o) { s.wall.position.copy(W(r, x, y, z)); s.wall.scale.set(sc, sc * .92, 1); s.wall.rotation.y = 0; s.wallO = o; if (!pool) { pool = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tSoft, color: 0xff8a45, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); pool.renderOrder = 0; scene.add(pool) } pool.position.copy(W(r, x, y + .02, z + sc * .92)); pool.scale.set(sc * 2.9, sc * 2.7, 1) }
  /* 影の形を、品物の形に変える */
  const icon = {};
  function iconTex(k) { if (icon[k]) return icon[k]; const P = { leg: "M170 520C120 470 118 360 168 300 200 262 214 220 214 170 214 150 200 130 216 118 236 106 244 124 252 124 262 112 282 118 278 138 276 158 258 160 256 176 254 226 270 262 298 304 340 368 330 480 270 524 238 546 200 544 170 520Z", shoulder: "M110 420C96 330 150 262 230 262 306 256 344 320 330 402 320 482 254 514 196 506 150 500 118 470 110 420Z", rib: "M96 300L304 268 316 470 104 498ZM120 300L108 180 134 176 146 296ZM168 294L160 172 186 168 194 290ZM216 288L212 164 238 160 242 284ZM264 282L262 156 288 154 292 278Z", liver: "M84 402C90 318 190 288 262 304 330 316 352 356 330 384 304 414 262 404 238 430 206 470 88 484 84 402Z", cheek: "M82 420a56 48 0 1 0 112 0a56 48 0 1 0 -112 0ZM206 440a54 46 0 1 0 108 0a54 46 0 1 0 -108 0ZM146 344a54 48 0 1 0 108 0a54 48 0 1 0 -108 0Z", bone: "M96 460C74 440 86 414 108 418 104 394 134 384 150 406L262 316C250 294 270 272 292 288 306 268 336 284 326 308 346 320 332 350 306 342L192 434C204 456 178 480 160 464 148 486 112 484 96 460Z" }[k];
    const c = document.createElement("canvas"); c.width = 512; c.height = 768; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 512, 768); g.filter = "blur(5px)"; g.setTransform(1.28, 0, 0, 1.28, 0, 0); g.fillStyle = "#fff"; g.fill(new Path2D(P)); const t = new T.CanvasTexture(c); t.minFilter = T.LinearMipmapLinearFilter; return icon[k] = t }
  function wallIcon(s, k, m) { const u = s.wall.material.uniforms; if (k) u.uB.value = iconTex(k); s.iconTo = m }

  /* ---------- 血のあと：下の色に掛け合わせて重ねる。縁は濃く、まんなかは厚く、濡れたところは光る ---------- */
  const noMirror = [], btex = {};
  function bloodTex(kind, seed) {
    const key = kind + seed; if (btex[key]) return btex[key]; let sd = seed * 7919 + 17; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, n = 512, c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d", { willReadFrequently: true }); g.fillStyle = "#000"; g.fillRect(0, 0, n, n); g.globalCompositeOperation = "lighter";
    const dot = (x, y, r, a = 1, sx = 1, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, 1); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(.55, `rgba(255,255,255,${a * .62})`); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore() };
    if (kind === "pool") { for (let i = 0; i < 26; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * 120; dot(256 + Math.cos(a) * d * 1.25, 256 + Math.sin(a) * d, 40 + R() * 62, .5) } for (let i = 0; i < 70; i++) { const a = R() * 6.28, d = 150 + R() * 100; dot(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 3 + R() * R() * 15, .9) } }
    if (kind === "spat") { const cx = 256, cy = 330; for (let i = 0; i < 620; i++) { const a = -Math.PI / 2 + (R() + R() - 1) * 1.9, d = Math.pow(R(), .6) * 250, r = 1.3 + Math.pow(R(), 9) * 15 * (1 - d / 330); dot(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 1.6, 1, 1 + d / 260, a) } for (let i = 0; i < 12; i++) dot(cx + (R() - .5) * 120, cy - R() * 90, 14 + R() * 26, .42); for (let i = 0; i < 9; i++) { const x = cx + (R() - .5) * 260; let y = cy - 120 + R() * 150; const L = 60 + R() * 190, w = 4 + R() * 5; for (let k = 0; k < L; k += 3) dot(x + Math.sin(k * .05) * 1.6, y + k, w * (1 - .45 * k / L), .7); dot(x, y + L, w * 1.5, 1) } }
    if (kind === "drip") { for (let x = 6; x < n; x += 7) { const L = 40 + 90 * R() + (R() < .3 ? 260 * R() : 0), w = 7 + R() * 5; for (let y = 0; y < L; y += 4) dot(x + Math.sin(y * .03 + x) * 2, y, w * (y < 40 ? 1.5 : 1 - .4 * y / L), .55); dot(x, L, w * 1.2, .9) } }
    if (kind === "drag") { for (let j = 0; j < 46; j++) { const y0 = 256 + (R() - .5) * 210, a = .25 + R() * .55, w = 5 + R() * 13, x0 = R() * 70, x1 = 380 + R() * 130; for (let x = x0; x < x1; x += 5) if (R() > .13) dot(x, y0 + Math.sin(x * .011) * 26, w, a * .5 * (1 - .55 * x / 512)) } }
    if (kind === "hand") { const F = [[-62, -30, -118, -70], [-34, -70, -58, -172], [0, -78, -4, -200], [34, -72, 46, -184], [62, -50, 92, -138]]; for (let i = 0; i < 16; i++) dot(256 + (R() - .5) * 90, 300 + (R() - .5) * 90, 34 + R() * 20, .34); for (const [a, b, c2, d] of F) for (let k = 0; k <= 14; k++) if (R() > .1) dot(256 + a + (c2 - a) * k / 14, 300 + b + (d - b) * k / 14, 17 + (k > 11 ? 4 : 0), .5); for (let j = 0; j < 7; j++) { const x = 200 + R() * 110, L = 60 + R() * 130; for (let y = 0; y < L; y += 4) dot(x, 335 + y, 8 * (1 - .6 * y / L), .4) } }
    const px = g.getImageData(0, 0, n, n).data, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { d[i * 4] = px[i * 4]; d[i * 4 + 3] = 255 } const t = new T.DataTexture(d, n, n); t.flipY = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return btex[key] = t;
  }
  /* at：中心、size：[横, 縦]、face："z" 床・台、"y" 奥の壁、"x" 右の壁、"-x" 左の壁 */
  function blood(r, kind, at, size, face, o = {}) {
    const G = new T.Group(), g = new T.PlaneGeometry(size[0], size[1]), un = { m: { value: bloodTex(kind, o.seed ?? 1) }, k: { value: o.k ?? 1 }, L: { value: W(r, ...(o.lamp || [0, 2, 2.3])) }, wet: { value: o.wet ?? 1 }, uLv: shared.uLv };
    const v = `varying vec2 u;varying vec3 p,n;varying vec3 tx,ty;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;n=normalize(mat3(modelMatrix)*normal);tx=normalize(mat3(modelMatrix)*vec3(1.,0.,0.));ty=normalize(mat3(modelMatrix)*vec3(0.,1.,0.));gl_Position=projectionMatrix*viewMatrix*q;}`;
    const h = `uniform sampler2D m;uniform float k,wet,uLv;uniform vec3 L;varying vec2 u;varying vec3 p,n,tx,ty;float h1(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float th(vec2 q){return texture2D(m,q).r*k+(ns(q*38.)-.5)*.10+(ns(q*110.)-.5)*.05;}`;
    const mul = new T.Mesh(g, new T.ShaderMaterial({ uniforms: un, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, vertexShader: v, fragmentShader: h + `void main(){float t=th(u);float a=smoothstep(.17,.23,t);float rim=1.-smoothstep(.2,.36,t);vec3 c=mix(vec3(.60,.075,.05),vec3(.24,.014,.012),smoothstep(.22,.75,t));c=mix(c,vec3(.30,.03,.022),rim*.75);gl_FragColor=vec4(mix(vec3(1.),c,a),1.);}` }));
    const sp = new T.Mesh(g, new T.ShaderMaterial({ uniforms: un, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, blending: T.AdditiveBlending, vertexShader: v, fragmentShader: h + `void main(){float t=th(u);float a=smoothstep(.3,.5,t)*wet;float e=.008;vec2 d=vec2(texture2D(m,u+vec2(e,0.)).r-texture2D(m,u-vec2(e,0.)).r,texture2D(m,u+vec2(0.,e)).r-texture2D(m,u-vec2(0.,e)).r)*.5+(vec2(ns(u*26.),ns(u*26.+9.))-.5)*.10;vec3 N=normalize(n-tx*d.x-ty*d.y),V=normalize(cameraPosition-p),H=normalize(V+normalize(L-p));float s=pow(max(dot(N,H),0.),190.)*.9+pow(max(dot(N,H),0.),24.)*.05;gl_FragColor=vec4(vec3(1.,.86,.74)*s*a*uLv+vec3(.05,.004,.003)*a*uLv*.5,1.);}` }));
    G.add(mul, sp); mul.renderOrder = 1; sp.renderOrder = 2; const [x, y, z] = at; if (o.free) { G.position.copy(W(r, x, y, z)); scene.add(G) } else { G.position.set(x, z, -y); rooms[r].g.add(G) }
    if (face === "z") { G.rotation.order = "YXZ"; G.rotation.set(-Math.PI / 2, o.rot || 0, 0) } else { G.rotation.y = { y: 0, x: -Math.PI / 2, "-x": Math.PI / 2 }[face]; mul.rotation.z = sp.rotation.z = o.rot || 0 } noMirror.push(G); return G;
  }
  /* 部屋に置く飾り。部屋ごとに見え隠れする */
  function deco(k, r, x, y, z, rot = 0, sc = 1) { const G = use(k, r); G.position.set(x, z, -y); G.rotation.y = rot; G.scale.setScalar(sc); rooms[r].g.add(G); if (mobile) noMirror.push(G); return G }

  /* ---------- 触手：太さが先へ細くなり、内側に吸盤が二列。根もとから波が伝わる ---------- */
  const tents = [];
  function tentacle(r, at, o) {
    const len = o.len, R0 = o.rad, face = o.face ?? .55, pos = [], nor = [], along = [], kind = [], idx = [], N = 72, M = 16, rad = s => R0 * (Math.pow(1 - s, .82) * .97 + .03);
    for (let i = 0; i <= N; i++) { const s = i / N, q = rad(s); for (let j = 0; j <= M; j++) { const a = j / M * 6.2832, bump = 1 + .035 * Math.sin(s * 190 + Math.sin(a * 2) * 2); pos.push(Math.cos(a) * q * bump, 0, Math.sin(a) * q * bump); nor.push(Math.cos(a), .12, Math.sin(a)); along.push(s); kind.push(0) } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1) }
    let s = .03, side = 1, n = 0; const prof = [[.55, -.25], [.96, .05], [1.08, .34], [.92, .52], [.66, .46], [.42, .22], [0, .12]], K = 14;
    while (s < .985) { const q = rad(s), sz = q * .43, th = Math.PI / 2 + side * face + (o.turn || 0), ox = Math.cos(th), oz = Math.sin(th), base = pos.length / 3; // 吸盤の軸は外向き (ox,0,oz)
      prof.forEach(([pr, h], u) => { for (let j = 0; j <= K; j++) { const a = j / K * 6.2832, c = Math.cos(a) * pr * sz, d = Math.sin(a) * pr * sz, out = q * .93 + h * sz; pos.push(ox * out - oz * c, 0, oz * out + ox * c); along.push(Math.min(.999, s + d / len)); const rim = u < 3 ? 1 : -.7; nor.push(-oz * Math.cos(a) * rim * .8 + ox * .6, Math.sin(a) * rim * .8, ox * Math.cos(a) * rim * .8 + oz * .6); kind.push(u >= 4 ? 2 : 1) } });
      for (let u = 0; u < prof.length - 1; u++) for (let j = 0; j < K; j++) { const a = base + u * (K + 1) + j, b = a + K + 1; idx.push(a, b, a + 1, a + 1, b, b + 1) } side = -side; if (++n % 2 === 0) s += sz * 2.25 / len }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("s", new T.Float32BufferAttribute(along, 1)); g.setAttribute("k", new T.Float32BufferAttribute(kind, 1)); g.setIndex(idx);
    const u = { uT: shared.uT, uFlash: shared.uFlash, len: { value: len }, a0: { value: o.dir }, cu: { value: o.curl }, sd: { value: o.seed }, hit: { value: 0 }, amp: { value: o.amp ?? 1 } };
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: `attribute float s,k;uniform float uT,len,a0,cu,sd,hit,amp;varying vec3 p,n;varying float K,S;
      float an(float q){return a0+cu*q*q*(1.+.22*sin(uT*.43+sd))+amp*q*(.42*sin(uT*.62+sd-q*3.4)+.16*sin(uT*1.35+sd*2.-q*7.));}
      void main(){vec3 c=vec3(0.);float d=s/16.;for(int i=0;i<16;i++){float q=(float(i)+.5)*d;float a=an(q);c.xy+=vec2(sin(a),cos(a))*d*len;}c.z=s*s*(.16*sin(uT*.37+sd*3.+s*2.)*amp+.10)+hit*s*.55;float a=an(s);vec3 X=vec3(cos(a),-sin(a),0.),Y=vec3(sin(a),cos(a),0.),Z=vec3(0.,0.,1.);
      vec4 w=modelMatrix*vec4(c+X*position.x+Z*position.z,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*(X*normal.x+Y*normal.y+Z*normal.z));K=k;S=s;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `uniform float uFlash,uT;varying vec3 p,n;varying float K,S;float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 N=normalize(n),V=normalize(cameraPosition-p);if(dot(N,V)<0.)N=-N;float m=ns(vec2(S*60.,p.x*26.))*.6+ns(vec2(S*150.,p.x*70.))*.4;vec3 al=mix(vec3(.050,.010,.018),vec3(.15,.030,.040),m);if(K>.5)al=mix(vec3(.26,.070,.070),vec3(.15,.030,.036),m);if(K>1.5)al=vec3(.055,.012,.014);
      vec3 L=normalize(vec3(.15,.35,1.)),B=normalize(vec3(-.2,-.55,-.8));float f=pow(1.-max(dot(N,V),0.),2.6);vec3 c=al*(vec3(1.,.42,.26)*(.30*max(dot(N,L),0.)+.05)+vec3(1.8,.42,.07)*max(dot(N,B),0.)*1.6);c+=vec3(1.5,.22,.03)*f*.6;c+=vec3(1.,.62,.4)*(pow(max(dot(N,normalize(L+V)),0.),70.)*.55+pow(max(dot(N,normalize(L+V)),0.),14.)*.05);c+=al*vec3(1.6,.6,.3)*uFlash*2.;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.position.set(at[0], at[2], -at[1]); rooms[r].g.add(m); tents.push({ m, u, r, hit: 0 }); return tents.at(-1);
  }
  function stepTents(dt) { for (const t of tents) { t.hit *= Math.exp(-dt * 1.5); t.u.hit.value += (t.hit - t.u.hit.value) * Math.min(1, dt * 11) } }

  /* 床に焼きついた印 */
  function sigil(r, x, y, R) {
    const n = 1024, t = canvasTex(n, n, g => { g.translate(n / 2, n / 2); g.strokeStyle = "#fff"; g.lineCap = "round"; const ring = (q, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke() }; ring(490, 9); ring(470, 3); ring(384, 6); ring(236, 4); g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 7; i++) { const a = i * 3 / 7 * 6.2832 - 1.5708; g[i ? "lineTo" : "moveTo"](Math.cos(a) * 384, Math.sin(a) * 384) } g.stroke(); let sd = 5; const R1 = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 28; i++) { g.save(); g.rotate(i / 28 * 6.2832); g.translate(0, -427); g.lineWidth = 6; g.beginPath(); for (let k = 0; k < 3; k++) { g.moveTo((R1() - .5) * 38, (R1() - .5) * 52); g.lineTo((R1() - .5) * 38, (R1() - .5) * 52) } if (R1() < .5) g.arc((R1() - .5) * 14, (R1() - .5) * 20, 8 + R1() * 8, 0, 3 + R1() * 3); g.stroke(); g.restore() } for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832 - 1.5708; g.lineWidth = 5; g.beginPath(); g.arc(Math.cos(a) * 384, Math.sin(a) * 384, 30, 0, 7); g.stroke() } });
    const m = new T.Mesh(new T.PlaneGeometry(R * 2, R * 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { m: { value: t }, uT: shared.uT }, vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform sampler2D m;uniform float uT;varying vec2 u;float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 q=u+(vec2(ns(u*90.),ns(u*90.+7.))-.5)*.004;float a=texture2D(m,q).r,b=texture2D(m,q,3.5).r;float e=ns(u*9.+uT*.22)*.7+ns(u*31.-uT*.3)*.3;float pl=.55+.45*sin(uT*.9);vec3 c=vec3(1.,.13,.015)*a*smoothstep(.25,.75,e)*(.7+.6*pl)+vec3(1.,.55,.15)*a*smoothstep(.62,.9,e)*.8+vec3(.7,.05,.01)*b*.28*pl;gl_FragColor=vec4(c,clamp(a*.9+b*.6,0.,.9));}` })); m.rotation.x = -Math.PI / 2; m.position.set(x, .0065, -y); m.renderOrder = 2; rooms[r].g.add(m); noMirror.push(m); return m;
  }
  /* 額の絵：顔のわからない肖像（仮） */
  const paints = [];
  function painting(r, x, y, z, w, h, face, seed) {
    let sd = seed * 7717 + 13; const Q = () => (sd = sd * 16807 % 2147483647) / 2147483647, t = canvasTex(256, 352, (g, W2, H2) => {
      const bg = g.createRadialGradient(128, 130, 10, 128, 170, 260); bg.addColorStop(0, ["#4a2616", "#3a2a18", "#3c1a18"][seed % 3]); bg.addColorStop(1, "#080403"); g.fillStyle = bg; g.fillRect(0, 0, W2, H2);
      for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${120 + Q() * 60 | 0},${60 + Q() * 30 | 0},${30 + Q() * 20 | 0},${.03 + Q() * .05})`; g.lineWidth = 2 + Q() * 7; const x0 = Q() * 256, y0 = Q() * 352; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + (Q() - .5) * 60, y0 + (Q() - .5) * 60, x0 + (Q() - .5) * 90, y0 + (Q() - .5) * 60); g.stroke() }
      const sh = 74 + Q() * 22; g.fillStyle = "#0b0506"; g.beginPath(); g.moveTo(128 - sh, 352); g.bezierCurveTo(128 - sh, 262, 96, 236, 112, 205); g.lineTo(144, 205); g.bezierCurveTo(160, 236, 128 + sh, 262, 128 + sh, 352); g.fill();
      const col = g.createLinearGradient(0, 210, 0, 262); col.addColorStop(0, "#9a8a70"); col.addColorStop(1, "#3a2c20"); g.fillStyle = col; g.beginPath(); g.moveTo(108, 212); g.lineTo(148, 212); g.lineTo(158, 246); g.lineTo(128, 262); g.lineTo(98, 246); g.fill();
      const f = g.createRadialGradient(118, 138, 4, 128, 152, 62); f.addColorStop(0, "#b59676"); f.addColorStop(.55, "#76543e"); f.addColorStop(1, "#1a0d0a"); g.fillStyle = f; g.beginPath(); g.ellipse(128, 150, 36 + Q() * 8, 52 + Q() * 8, 0, 0, 7); g.fill();
      if (seed % 3 !== 1) for (const e of [-1, 1]) { g.fillStyle = "#120908"; g.beginPath(); g.moveTo(128 + e * 18, 108); g.bezierCurveTo(128 + e * 46, 92, 128 + e * (54 + seed * 3 % 20), 62, 128 + e * 40, 34); g.bezierCurveTo(128 + e * 74, 60, 128 + e * 70, 104, 128 + e * 33, 122); g.fill() }
      for (let i = 0; i < 34; i++) { const x0 = 96 + Q() * 64, y0 = 118 + Q() * 60; g.strokeStyle = `rgba(20,8,6,${.12 + Q() * .2})`; g.lineWidth = 3 + Q() * 6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (Q() - .3) * 46, y0 + (Q() - .5) * 16); g.stroke() }
      g.strokeStyle = "rgba(0,0,0,.28)"; g.lineWidth = .7; for (let i = 0; i < 60; i++) { let a = Q() * 256, b = Q() * 352; g.beginPath(); g.moveTo(a, b); for (let k = 0; k < 4; k++) g.lineTo(a += (Q() - .5) * 26, b += (Q() - .5) * 26); g.stroke() }
    }); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(x, z, -y); m.rotation.y = { y: 0, x: -Math.PI / 2, "-x": Math.PI / 2 }[face]; rooms[r].g.add(m); paints.push(m); return m;
  }

  /* 壁の目：暗いときや、だれも見ていないところで開く */
  const eyes = [];
  function addEye(r, x, y, z, face, s = .17) {
    s *= 2.1;
    const u = { o: { value: 0 }, l: { value: new T.Vector2() }, t: shared.uT }, m = new T.Mesh(new T.PlaneGeometry(s, s), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: u, vertexShader: `varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform float o,t;uniform vec2 l;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(41.,289.)))*4375.5);}
      void main(){float k=1.-pow(abs(u.x),2.2);float top=.50*k*o,bot=.36*k*o;float in1=smoothstep(.03,-.03,max(u.y-top,-u.y-bot))*step(abs(u.x),1.);float edge=smoothstep(.17,.0,abs(max(u.y-top,-u.y-bot)))*step(abs(u.x),1.)*smoothstep(0.,.25,o);
      vec2 c=u-l*.26;float r=length(c),a=atan(c.y,c.x);vec3 w=vec3(.20,.105,.07)*(1.-.75*dot(u*vec2(.8,1.2),u*vec2(.8,1.2)));float vein=smoothstep(.86,1.,sin(a*13.+sin(r*21.)*1.4))*smoothstep(.3,.8,r);w=mix(w,vec3(.30,.012,.01),vein*.8+.25*smoothstep(.4,1.,abs(u.x)));
      vec3 ir=mix(vec3(.75,.30,.03),vec3(.22,.02,.01),smoothstep(.1,.31,r))*(.7+.3*sin(a*40.));w=mix(w,ir,smoothstep(.33,.30,r));w=mix(w,vec3(0.),smoothstep(.34,.30,r)*smoothstep(.27,.33,r)*.8);w=mix(w,vec3(0.),smoothstep(.02,-.015,abs(c.x)-.055*sqrt(max(0.,1.-pow(c.y/.27,2.)))));w+=vec3(.55)*smoothstep(.055,.03,length(u-l*.12-vec2(-.1,.13)));w*=1.-.6*smoothstep(.16,.0,top-u.y);
      vec3 cc=mix(vec3(.012,.001,.002),w,in1);gl_FragColor=vec4(cc,max(in1,edge*.8));
      #include <colorspace_fragment>
      }` })); m.position.copy(W(r, x, y, z)); m.rotation.y = { y: 0, x: -Math.PI / 2, "-x": Math.PI / 2 }[face]; m.renderOrder = 2; scene.add(m); eyes.push({ m, u, r, to: 0, t: 2 + Math.random() * 8, q: new T.Quaternion() }); return eyes.at(-1);
  }
  function stepEyes(dt) {
    const dark = Math.max(0, 1 - level), rate = World.dread ?? 0; for (const e of eyes) {
      e.t -= dt; if (e.t < 0) { e.t = e.to ? 4 + Math.random() * 9 : 1.6 + Math.random() * 3.5; e.to = Math.random() < rate + dark * .75 ? 1 : 0 } if (e.to && Math.random() < dt * .22) e.bl = .16; if (e.bl > 0) e.bl -= dt;
      const o = e.u.o; o.value += ((e.bl > 0 ? 0 : e.to) - o.value) * Math.min(1, dt * (e.bl > 0 ? 30 : 4.5)); e.m.visible = o.value > .02 && rooms[e.r].on !== false; if (e.m.visible) { const d = tmp.copy(cam.position).sub(e.m.position).applyQuaternion(e.q.copy(e.m.quaternion).invert()).normalize(); e.u.l.value.set(d.x, d.y) }
    }
  }

  /* ---------- カメラ：歩いて移動する ---------- */
  const ST = {
    reception: [["reception", .1, -.85, 1.56], ["reception", 0, -4.4, 1.22], 56], dining: [["dining", 0, .7, 1.62], ["dining", 0, 4.7, 1.12], 56], kitchen: [["kitchen", 0, .92, 1.72], ["kitchen", 0, 3.7, .98], 56], butchery: [["butchery", 0, .5, 1.6], ["butchery", 0, 3.2, 1.42], 58],
    cut: [["butchery", -.46, 1.3, 1.6], ["butchery", .02, 1.96, .96], 40], plate: [["kitchen", .1, 1.5, 1.6], ["kitchen", .22, 2.34, .93], 46], title: [["dining", -1.5, .75, 1.35], ["dining", .7, 5.6, 1.5], 52]
  };
  [0, -.52, -1.04].forEach((x, i) => ST["fin" + i] = [["kitchen", x + .1, 1.6, 1.5], ["kitchen", x + .06, 2.36, .96], 45]);
  const TB = [[-2.35, 3.7], [.1, 5.35], [2.45, 3.9]];
  TB.forEach(([x, y], i) => { ST["table" + i] = [["dining", x + .28, y - 1.5, 1.42], ["dining", x, y + .75, 1.12], 50]; ST["plate" + i] = [["dining", x + .1, y - 1.02, 1.5], ["dining", x, y - .05, .78], 48] });
  const BURN = [-.95, -.32, .32, .95]; BURN.forEach((x, i) => ST["burn" + i] = [["kitchen", x * .8, 3.0, 1.62], ["kitchen", x, 4.12, 1.0], 48]);
  const HALL = { "reception>dining": [["reception", 0, .1, 1.58]], "dining>kitchen": [["dining", 2.4, 1.45, 1.6], ["dining", 4.7, 1.75, 1.6], ["kitchen", -1.4, 1.2, 1.62]], "kitchen>butchery": [["kitchen", 1.4, 1.2, 1.62], ["kitchen", 3.0, 1.2, 1.6], ["butchery", -1.3, 1.0, 1.6]] };
  const rig = { p: V(0, 1.5, 0), t: V(0, 1.2, -3), fov: 56, path: null, k: 1, yaw: 0, pit: 0, my: 0, mp: 0, dyaw: 0, dpit: 0, st: "reception", bob: 0, shake: 0 };
  const roomOf = s => ST[s][0][0];
  let calm = true, blinkEl = null;   // calm：目を閉じて開くあいだに移る（画面が流れない）
  function blinkTo(v) { blinkEl = blinkEl || document.getElementById("blink"); if (blinkEl) blinkEl.style.opacity = v }
  function moveTo(st, o = {}) {
    const a = roomOf(rig.st), b = roomOf(st), P = [rig.p.clone()]; let i = ORDER.indexOf(a), j = ORDER.indexOf(b); const pass = [];
    if (o.cut) { rig.st = st; rig.p.copy(W(...ST[st][0])); rig.t.copy(W(...ST[st][1])); rig.fov = ST[st][2]; rig.path = null; rig.yaw = rig.pit = rig.dyaw = rig.dpit = 0; cur = b; vis([b]); return Promise.resolve() }
    if (calm && !o.slide) {
      const to = W(...ST[st][0]), tt = W(...ST[st][1]), d0 = rig.t.clone().sub(rig.p).normalize(), d1 = tt.clone().sub(to).normalize(), far = to.distanceTo(rig.p) > .55 || d0.dot(d1) < .97 || Math.abs(rig.yaw) > .25; if (rig.path) rig.path.done();
      if (rig.st === st && !far) { rig.path = null; return Promise.resolve() }
      return new Promise(done => { const hops = i !== j ? 1 : 0; rig.path = far ? { blink: 1, to: tt, p1: to, f1: ST[st][2], k: 0, d: hops ? .52 : .34, done, step: 0, hops } : { curve: new T.LineCurve3(P[0], to), from: rig.t.clone(), to: tt, f0: rig.fov, f1: ST[st][2], k: 0, d: .5, hops: 0, done }; rig.st = st; cur = b; if (!far) vis([a, b]) });
    }
    while (i !== j) { const n = i < j ? i + 1 : i - 1, key = i < j ? ORDER[i] + ">" + ORDER[n] : ORDER[n] + ">" + ORDER[i], h = HALL[key].map(q => W(...q)); if (i > j) h.reverse(); P.push(...h); pass.push(ORDER[n]); i = n }
    P.push(W(...ST[st][0])); const from = rig.t.clone(), hops = pass.length; let len = 0; for (let k = 1; k < P.length; k++) len += P[k].distanceTo(P[k - 1]);
    const curve = P.length > 2 ? new T.CatmullRomCurve3(P, false, "centripetal") : new T.LineCurve3(P[0], P[P.length - 1]); if (rig.path) rig.path.done();
    return new Promise(done => { rig.path = { curve, from, to: W(...ST[st][1]), f0: rig.fov, f1: ST[st][2], k: 0, d: hops ? Math.min(4.2, 1.5 + len * .27) : Math.max(1.1, o.d ?? 0), hops, done, step: 0 }; rig.st = st; cur = b; vis([a, b, ...pass]) });
  }
  /* その場で p の方を向く角度 */
  function yawTo(p, lim = 1.1) { const a = Math.atan2(rig.t.x - rig.p.x, -(rig.t.z - rig.p.z)), b = Math.atan2(p.x - rig.p.x, -(p.z - rig.p.z)); let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; rig.dyaw = T.MathUtils.clamp(d, -lim, lim) }
  function vis(L) { if (L.includes("reception") || L.includes("dining")) L = [...L, "reception", "dining"]; for (const r of ORDER) { const on = L.includes(r); rooms[r].g.visible = on; rooms[r].dust && (rooms[r].dust.visible = on); rooms[r].on = on } }
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const look = V(0, 0, 0), dir = V(0, 0, 0), side = V(0, 0, 0);
  function stepCam(dt) {
    const q = rig.path;
    if (q?.blink) {
      q.k = Math.min(1, q.k + dt / q.d); if (q.k >= .42 && !q.sw) { q.sw = 1; rig.p.copy(q.p1); rig.t.copy(q.to); rig.fov = q.f1; rig.yaw = rig.pit = 0; if (!q.keep) rig.dyaw = rig.dpit = 0; vis([cur]); if (q.hops) { World.onStep?.(); setTimeout(() => World.onStep?.(), 170) } }
      blinkTo(q.k < .42 ? Math.min(1, q.k / .36) : q.k < .5 ? 1 : Math.max(0, 1 - (q.k - .5) / .45)); if (q.k >= 1) { blinkTo(0); rig.path = null; q.done() }
    } else if (q) {
      q.k = Math.min(1, q.k + dt / q.d); const e = q.hops ? (q.k < .5 ? 2 * q.k * q.k : 1 - Math.pow(-2 * q.k + 2, 2) / 2) : ease(q.k); q.curve.getPointAt(e, rig.p);
      if (q.hops) { // 進む方を見てから、行き先を見る
        const tg = q.curve.getTangentAt(Math.min(.999, e)), ah = dir.copy(rig.p).addScaledVector(tg, 3); ah.y = 1.35; const a = T.MathUtils.smoothstep(e, .0, .3), b = T.MathUtils.smoothstep(e, .62, 1);
        const d1 = q.from.clone().sub(rig.p).normalize(), d2 = ah.clone().sub(rig.p).normalize(), d3 = q.to.clone().sub(rig.p).normalize(); turn(d1, d2, a); turn(d1, d3, b); rig.t.copy(rig.p).addScaledVector(d1, 3);
        const s = Math.floor(q.k * q.d / .52); if (s !== q.step && q.k < .95) { q.step = s; World.onStep?.() }
      } else rig.t.lerpVectors(q.from, q.to, e);
      rig.fov = q.f0 + (q.f1 - q.f0) * e; rig.dyaw *= .9; rig.dpit *= .9;
      if (q.k >= 1) { rig.t.copy(q.to); rig.path = null; vis([cur]); q.done() }
    }
    rig.yaw += (rig.dyaw + (calm ? 0 : rig.my * .055) - rig.yaw) * Math.min(1, dt * 7); rig.pit += (rig.dpit + (calm ? 0 : rig.mp * .035) - rig.pit) * Math.min(1, dt * 7); rig.shake *= Math.exp(-dt * 9);
cam.position.copy(rig.p); if (!calm) cam.position.y += (Math.random() - .5) * rig.shake * .02;
    look.copy(rig.t).sub(cam.position); look.applyAxisAngle(V(0, 1, 0), -rig.yaw); side.set(-look.z, 0, look.x).normalize(); look.applyAxisAngle(side, -rig.pit); cam.lookAt(look.add(cam.position));
    const as = cam.aspect, h = rig.fov * Math.PI / 180, need = 2 * Math.atan(Math.tan(h / 2) * 1.32); let f = as > 1.32 ? h : 2 * Math.atan(Math.tan(need / 2) / as * .80); cam.fov = Math.min(86, f * 180 / Math.PI); cam.updateProjectionMatrix();
  }
  function turn(a, b, k) { if (k <= 0) return; const y1 = Math.atan2(a.x, a.z); let y2 = Math.atan2(b.x, b.z); while (y2 - y1 > Math.PI) y2 -= 2 * Math.PI; while (y2 - y1 < -Math.PI) y2 += 2 * Math.PI; const y = y1 + (y2 - y1) * k, p = Math.asin(a.y) + (Math.asin(b.y) - Math.asin(a.y)) * k; a.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)) }

  /* ---------- 明かり ---------- */
  const PL = { reception: [[2.35, -1.15, 1.5, 1.4], [-2.2, -.2, 2.2, .8], [2.2, -.2, 2.2, .8], [0, -4.6, 1.8, 0]], dining: [[-2.68, 3.9, 1.05, .06], [-.23, 5.55, 1.05, .06], [2.12, 4.1, 1.05, .06], [0, 3.7, 2.75, 1.4]], kitchen: [[-1, 2.35, 2.25, 1.6], [1, 2.35, 2.25, 1.6], [0, 3.55, .5, .35], [0, 4.0, 1.05, 0]], butchery: [[0, 2.0, 2.2, 1.8], [-1.0, 4.3, 1.3, .22], [0, 2.98, .25, .9], [.4, 4.1, 1.15, .35]] };
  let level = 1, levelTo = 1;
  function stepLight(dt) {
    level += (levelTo - level) * Math.min(1, dt * 3.2); shared.uLv.value = level; shared.uFlick.value = 1 + .022 * Math.sin(clock * 9.1) * Math.sin(clock * 3.3) + .014 * Math.sin(clock * 17); shared.uFlash.value *= Math.exp(-dt * 5);
    for (const f of flames) {
      const n = .5 + .5 * Math.sin(clock * 7.3 + f.s) * Math.sin(clock * 11.9 + f.s * 3) , on = rooms[f.r].on !== false; f.k = f.kind === "bulb" ? 1 : .86 + .2 * n; const to = f.on ? (f.always ? 1 : f.kind === "bulb" ? level : 1) : 0; f.lv += (to - f.lv) * Math.min(1, dt * 5);
      if (f.f) { f.f.visible = on && f.lv > .02; f.f.scale.set(.028 * (.6 + .4 * f.lv), .054 * f.lv * (.86 + .28 * n), 1); f.f.material.rotation = Math.sin(clock * 3.1 + f.s) * .07 }
      f.g.visible = on && f.lv > .02; f.g.material.opacity = f.lv * (f.kind === "bulb" ? .8 : .55 + .3 * n); f.g.position.copy(f.p); if (f.f) f.f.position.copy(f.p);
    }
    for (const r of ORDER) PL[r].forEach(([x, y, z, e], i) => { const R = rooms[r], a = r === "dining" && i < 3 ? 1 : level, k = e * a * (1 + .1 * Math.sin(clock * 8 + i * 2) * Math.sin(clock * 5.3 + i)); R.pp[i].copy(R.lpos?.[i] || W(r, x, y, z)); if (R.lcol?.[i]) R.pc[i].copy(R.lcol[i]); else r === "butchery" ? R.pc[i].set(k, k * (i ? .33 : .62), k * (i ? .08 : .34)) : R.pc[i].set(k, k * .6, k * .3) });
  }

  /* ---------- 選ぶ ---------- */
  const hits = [], ray = new T.Raycaster();
  function hit(name, r, x, y, z, sx, sy, sz, d) { const m = new T.Mesh(new T.BoxGeometry(sx, sz, sy)); m.position.copy(W(r, x, y, z)); m.userData = { name, ...d }; m.updateMatrixWorld(); hits.push(m); return m }
  const unhit = f => { for (let i = hits.length; i--;) if (f(hits[i].userData)) hits.splice(i, 1) };
  function pick(cx, cy) { const b = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2), cam); hits.forEach(h => h.updateMatrixWorld()); return ray.intersectObjects(hits, false)[0]?.object.userData }
  function planeAt(cx, cy, y) { const b = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2), cam); return ray.ray.intersectPlane(new T.Plane(V(0, 1, 0), -y), V(0, 0, 0)) }
  function toScreen(p) { const v = p.clone().project(cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, ok: v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.1 } }

  /* ---------- 始まり ---------- */
  let mir, mcam, tick = null;
  async function init(cv, prog) {
    renderer = new T.WebGLRenderer({ canvas: cv, antialias: !mobile, powerPreference: "high-performance" }); renderer.toneMapping = T.AgXToneMapping; renderer.toneMappingExposure = 1; renderer.setClearColor(0x030102); renderer.info.autoReset = true;
    scene = new T.Scene(); cam = new T.PerspectiveCamera(56, 1, .04, 40); scene.add(cam); mkTex();
    mir = new T.WebGLRenderTarget(512, 512, { samples: 0 }); mcam = new T.PerspectiveCamera(); shared.uMirror.value = null;
    const jobs = []; let n = 0; const add = p => { jobs.push(p); p.then(() => prog(++n / jobs.length * .98)) };
    for (const k of Object.keys(PACK).filter(k => k.startsWith("t_"))) add(texture(k, { srgb: true, wx: /paper/.test(k) ? T.RepeatWrapping : T.MirroredRepeatWrapping, wy: /paper/.test(k) ? T.RepeatWrapping : T.MirroredRepeatWrapping, an: 8 }).then(t => tex[k.replace(".webp", "")] = t));
    for (const k of Object.keys(PACK).filter(k => k.startsWith("a_"))) add(loadAsset(k.slice(2, -4))); for (const k of Object.keys(FIG)) add(loadFig(k)); await Promise.all(jobs);
    for (const r of ORDER) { await loadRoom(r); prog(.98) } addDust("dining", 130); addDust("reception", 90); addDust("butchery", 60); addDust("kitchen", 50);
    size(); addEventListener("resize", size); moveTo("title", { cut: true }); requestAnimationFrame(loop);
  }
  let q = mobile ? 1.25 : 1.6;
  function size() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, q)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.getDrawingBufferSize(shared.uRes.value); const s = mobile ? .3 : .5; mir.setSize(Math.round(shared.uRes.value.x * s), Math.round(shared.uRes.value.y * s)) }
  let last = 0, slow = 0, noMir = false, held = false;
  function frame(dt) {
    clock += dt; shared.uT.value = clock; tick?.(dt); stepCam(dt); stepLight(dt); for (const s of shades) stepShade(s, dt); stepEyes(dt); stepTents(dt); for (const e of rooms.butchery.g.children) if (e.userData.n === "ember") e.material.uniforms.uGl.value = (.8 + .14 * Math.sin(clock * 5.3) * Math.sin(clock * 3.1)) * (1 - .85 * Math.min(1, (World.peep || 0) * 2)); World.peep = Math.max(0, (World.peep || 0) - dt * .4); if (World.door) World.door.material.opacity = .3 * (1 - Math.min(1, World.peep * 2)); for (const m of paints) m.material.color.setScalar(.12 + .5 * level);
    if (pool) { let o = 0; for (const s of shades) o = Math.max(o, s.wallO); pool.material.opacity += (o * (.62 + .05 * Math.sin(clock * 9)) - pool.material.opacity) * Math.min(1, dt * 1.8); pool.visible = pool.material.opacity > .01 }
    for (const s of shades) { const u = s.wall.material.uniforms.uMix; u.value += ((s.iconTo || 0) - u.value) * Math.min(1, dt * 1.3) }
    for (let i = puffs.length; i--;) { const p = puffs[i]; p.t += dt; const k = p.t / p.l; if (k >= 1) { scene.remove(p.s); p.s.material.dispose(); puffs.splice(i, 1); continue } p.v.y -= p.gr * dt; p.s.position.addScaledVector(p.v, dt); p.s.scale.setScalar(p.z + p.g * k); p.s.material.opacity = p.a * Math.sin(Math.PI * Math.min(1, k * 1.05)) * (.35 + .65 * level) }
    for (let i = bits.length; i--;) { const b = bits[i], d = b.userData; d.l -= dt; if (!d.rest) { d.v.y -= 3.2 * dt; b.position.addScaledVector(d.v, dt); b.rotation.x += dt * 6; if (b.position.y < d.y) { b.position.y = d.y; d.rest = true } } if (d.l < 0 && !d.stay) { scene.remove(b); bits.splice(i, 1) } }
    const rc = rooms.dining; if (rc.shellac && rc.on) { if (!rc.rec) { rc.rec = new T.Group(); const b = new T.Box3().setFromObject(rc.shellac).getCenter(V(0, 0, 0)); rc.g.worldToLocal(b); rc.rec.position.copy(b); rc.g.add(rc.rec); for (const m of [rc.shellac, rc.label]) if (m) rc.rec.attach(m) } rc.rec.rotation.y -= dt * 8.17 * (World.spin ?? 1) }
    if (!World.dry) render();
  }
  function render() {
    if (!noMir) { // 床に映る店内
      mcam.copy(cam, false); const e = cam.matrixWorld.clone(), R = new T.Matrix4().makeScale(1, -1, 1); cam.updateMatrixWorld(); mcam.matrixAutoUpdate = false; mcam.matrixWorldAutoUpdate = false; mcam.matrixWorld.multiplyMatrices(R, cam.matrixWorld); mcam.matrixWorldInverse.copy(mcam.matrixWorld).invert(); mcam.projectionMatrix.copy(cam.projectionMatrix);
      const hide = []; for (const r of ORDER) for (const n of ["check", "carpet", "trim", "kfl", "bfl"]) { const m = rooms[r][n]; if (m && m.visible) { m.visible = false; hide.push(m) } } for (const m of noMirror) if (m.visible) { m.visible = false; hide.push(m) } for (const s of shades) { s.floor.userData.v = s.floor.visible; s.floor.visible = false }
      const tm = renderer.toneMapping; shared.uMirror.value = null; renderer.setRenderTarget(mir); flip(true); renderer.clear(); renderer.render(scene, mcam); flip(false); renderer.setRenderTarget(null); hide.forEach(m => m.visible = true); for (const s of shades) s.floor.visible = s.floor.userData.v; shared.uMirror.value = mir.texture;
    }
    renderer.render(scene, cam);
  }
  const gl = () => renderer.getContext(); function flip(on) { const G = gl(); /* 上下を裏返すと面の表裏も入れ替わる */ scene.traverseVisible(o => { if (o.isMesh && o.material.uniforms?.uExp && o.material.side !== T.DoubleSide) { o.material.side = on ? T.BackSide : T.FrontSide } }) }
  function loop(t) { requestAnimationFrame(loop); if (held) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (document.hidden) return; frame(dt); if (dt > .034) slow++; else slow = Math.max(0, slow - .5); if (slow > 50) { slow = 0; if (q > 1) { q = Math.max(.8, q * .8); size() } else noMir = true, mir.setSize(4, 4) } }
  return { blood, deco, tentacle, tents, sigil, painting, addEye, eyes, setCalm(v) { calm = v }, get calm() { return calm }, init, W, V, T, rooms, use, setRoom, shade, wallShadow, wallIcon, moveTo, yawTo, rig, hit, unhit, pick, planeAt, toScreen, puff, bit, addFlame, flames, spr, TB, BURN, ST, scene: () => scene, cam: () => cam, get room() { return cur }, get time() { return clock }, onTick(f) { tick = f }, setLevel(v) { levelTo = v }, get level() { return level }, flash(v = 1) { shared.uFlash.value = v }, tex: () => ({ tGlow, tSoft, tFlame, tSmoke }), frame, hold(v) { held = v }, spin: 1, mobile, get stats() { return { q, noMir, calls: renderer.info.render.calls, tri: renderer.info.render.triangles } } };
})();
