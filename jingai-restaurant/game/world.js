"use strict";
/* ============================================================
   3D の店内。光は前もって計算したもの（ライトマップ）を使い、
   金属や床の映り込み、炎のゆらぎ、影の客への光はその場で計算する
   座標は「部屋の中の x=右, y=奥, z=上（m）」で書き、W() で変換する
   ============================================================ */
const World = (() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const OFF = { reception: [0, 0], dining: [0, 0], dining2: [0, 0], kitchen: [7.7, .55], butchery: [14.2, .55] };
  const BOX = { reception: [-3.4, -5.4, 3.4, .25, 3.6], dining: [-4.6, .12, 4.6, 8, 3.9], dining2: [-4.6, .12, 4.6, 9.8, 3.9], kitchen: [-2.9, 0, 2.9, 4.7, 3.3], butchery: [-3.3, 0, 3.3, 5.9, 3.5] };
  const PANO = { reception: [0, -2.4, 1.5], dining: [0, 2.6, 1.5], dining2: [0, 4.9, 1.6], kitchen: [0, 1.6, 1.5], butchery: [0, 2.0, 1.5] };
  const EXPO = { reception: 2.05, dining: 2.1, dining2: 2.1, kitchen: 1.55, butchery: 1.7 };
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
    uniform sampler2D uMap, uLM, uEnv, uMirror; uniform vec3 uCol, uTint, uB0, uB1, uC; uniform float uTile, uRough, uExp, uT, uFlick, uLv, uGl, uFlash, uFd;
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
      if(uFd>0.&&h1(floor(gl_FragCoord.xy))<uFd) discard;   // だんだん消える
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
      uExp: { value: EXPO[r] }, uLM: { value: o.lm ? R.lm : null }, uEnv: { value: R.env }, uB0: { value: R.b0 }, uB1: { value: R.b1 }, uC: { value: R.c }, uPP: { value: R.pp }, uPC: { value: R.pc }, uCut: { value: new T.Vector2(-9, 9) }, uFd: { value: 0 }, uW: { value: r.startsWith("dining") ? new T.Vector2(1.0, 2.6) : new T.Vector2(.7, 1.9) }, ...shared } });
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
    R.own = new Set(R.g.children);
  }
  /* 店を広げる：奥行きのある客席に入れかえる。飾りは引っこし、奥の壁のものは壁といっしょに下がる */
  let big = false; const DIN = [], DEEP = 1.8;
  async function loadBig() { if (DIN[1]) return; await loadRoom("dining2"); const A = rooms.dining, B = rooms.dining2; delete rooms.dining2; B.dust = A.dust; B.g.visible = false; scene.remove(B.g); B.fl.forEach(f => { f.r = "off"; f.g.visible = false; if (f.f) f.f.visible = false }); DIN[0] = A; DIN[1] = B }
  function setBig(b) {
    b = !!b; if (b === big || !DIN[1]) return big; const A = rooms.dining, B = DIN[+b], dz = b ? -DEEP : DEEP, back = p => p.z < -7.4 - (b ? 0 : DEEP); rooms.dining = B; big = b;
    for (const c of [...A.g.children]) if (!A.own.has(c) && c !== A.rec) { B.g.add(c); if (back(c.position)) c.position.z += dz; setRoom(c, "dining") }
    for (const e of eyes) if (e.r === "dining" && back(e.m.position)) e.m.position.z += dz;
    A.fl.forEach(f => { f.r = "off"; f.g.visible = false; if (f.f) f.f.visible = false }); B.fl.forEach(f => f.r = "dining"); scene.remove(A.g); scene.add(B.g); B.g.visible = A.g.visible; B.on = A.on; PL.dining = PLD[+b]; seats(TBS[+b]); World.back = b ? 9.8 : 8; return big;
  }
  /* 手元で動かす物。種（元の形）を持っておき、use() で部屋の光に合わせた写しを作る */
  async function loadAsset(k) { const s = await glb("a_" + k + ".glb"), L = []; s.updateMatrixWorld(true); s.traverse(o => { if (o.isMesh) { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); const [part, n] = (o.name || o.parent.name).split("|"); L.push({ g, part, n: (n || part).replace(/_\d+$/, "") }) } }); asset[k] = L }
  /* 絵のタッチを薄める物。1＝食べ物（ほとんど、そのままの質感）、.5＝手で触れる道具 */
  const lite = k => /^(raw|dish|hang|i)_|^(yolk|breads|slice|sprig|bonebox|eggbowl)$/.test(k) ? 1 : /^(pan|pot|fryer|spoon|sauceboat|herbpot|saltbox|crumbtray|board|vial|cloche|cleaver|saw|tinbox|eggshell|pail|icebox|iceboxd)$/.test(k) ? .5 : 0;
  function use(k, r, o = {}) {
    const G = new T.Group(); G.userData.mats = [];
    for (const a of asset[k]) { const m = material(a.n, r, { vc: !!a.g.attributes.color && !(MATS[a.n]?.m > .5), cut: o.cut }), e = new T.Mesh(a.g, m); e.name = a.part; if (lite(k)) { e.userData.lite = [lite(k), r, k]; e.layers.enable(4) } m.uniforms.uCol.value.setRGB(...(MATS[a.n]?.c || [.6, .6, .6])); G.userData.mats.push(m); G.add(e) }
    if (/^(raw|dish)_/.test(k) && !o.cut || o.sh) { const s = new T.Mesh(new T.PlaneGeometry(o.sh || .62, (o.sh || .62) * (/^raw/.test(k) ? .62 : 1)), new T.MeshBasicMaterial({ map: tSoft, color: 0, transparent: true, opacity: .62, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = .003; s.name = "sh"; G.add(s) }
    if (o.at) { G.position.copy(W(r, ...o.at)); scene.add(G) } return G;
  }
  const setRoom = (G, r) => G.traverse(o => { if (o.isMesh && o.material.uniforms?.uEnv) { const u = o.material.uniforms, R = rooms[r]; u.uEnv.value = R.env; u.uB0.value = R.b0; u.uB1.value = R.b1; u.uC.value = R.c; u.uPP.value = R.pp; u.uPC.value = R.pc; u.uExp.value = EXPO[r] } });

  /* ---------- 炎・光の粒 ---------- */
  function canvasTex(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t }
  const radial = (stops) => canvasTex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(0, 0, 128, 128) });
  let tFlame, tGlow, tSoft, tSmoke;
  function mkTex() {
    tFlame = canvasTex(64, 128, (g) => { const q = g.createRadialGradient(32, 92, 2, 32, 74, 58); q.addColorStop(0, "#fff"); q.addColorStop(.3, "#ffe9a8"); q.addColorStop(.62, "#ff9a30"); q.addColorStop(1, "rgba(200,40,0,0)"); g.fillStyle = q; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(40, 44, 54, 66, 52, 92); g.bezierCurveTo(50, 118, 14, 118, 12, 92); g.bezierCurveTo(10, 66, 26, 44, 32, 4); g.filter = "blur(2px)"; g.fill() });
    tGlow = radial([[0, "rgba(255,190,110,.55)"], [.18, "rgba(255,140,60,.2)"], [.5, "rgba(200,60,30,.05)"], [1, "rgba(0,0,0,0)"]]);
    tSoft = radial([[0, "rgba(255,255,255,1)"], [.4, "rgba(255,255,255,.45)"], [1, "rgba(255,255,255,0)"]]); tSmoke = radial([[0, "rgba(255,240,225,.5)"], [.5, "rgba(255,235,215,.16)"], [1, "rgba(255,255,255,0)"]]);
  }
  const spr = (map, o = {}) => { const s = new T.Sprite(new T.SpriteMaterial({ map, blending: o.n ? T.NormalBlending : T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, color: o.c ?? 0xffffff, opacity: o.a ?? 1 })); if (map === tFlame || map === tSmoke) s.layers.set(1); return s };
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
    const f = FIG[k], u = { uA: { value: figTex[k] }, uT: shared.uT, uIn: { value: 0 }, uL: { value: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] }, uK: { value: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] }, uE0: { value: new T.Vector2(f.eyes[0][0] / 400, 1 - f.eyes[0][1] / 600) }, uE1: { value: f.eyes[1] ? new T.Vector2(f.eyes[1][0] / 400, 1 - f.eyes[1][1] / 600) : new T.Vector2(9, 9) }, uBl: { value: 1 }, uGlow: { value: 0 }, uAng: { value: 0 }, uMo: { value: 0 }, uGold: { value: 0 }, uEc: { value: V(1.5, 1.08, .51) }, uS: { value: Math.random() * 50 }, uFade: { value: .16 } };
    const g = new T.PlaneGeometry(FW, FH, 1, 1); g.translate(0, FH / 2, 0);
    const vsF = `varying vec2 u;varying vec3 p;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`;
    const noise = `float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}vec2 wob(vec2 u,float t,float s){float k=.006+.05*pow(1.-u.y,3.);return u+vec2(n(vec2(u.x*7.+s,u.y*9.-t*.9))-.5,n(vec2(u.x*8.-s,u.y*7.-t*.7+9.))-.5)*k*2.;}`;
    const body = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: u, vertexShader: vsF, fragmentShader: `uniform sampler2D uA;uniform float uT,uIn,uBl,uGlow,uS,uFade,uAng,uMo,uGold;uniform vec3 uEc,uL[3],uK[3];uniform vec2 uE0,uE1;varying vec2 u;varying vec3 p;${noise}
      float eye(vec2 e){vec2 q=vec2(abs(u.x-.5),u.y)-e;q.y/=max(.08,uBl);return smoothstep(.0125,.004,length(q*vec2(1.,1.5)*1.));}
      float gl(vec2 e){vec2 q=vec2(abs(u.x-.5),u.y)-e;return exp(-length(q*vec2(1.,1.5))*38.);}
      float ex(float i){vec2 c=vec2(.5+(h(vec2(i,uS))-.5)*.34,uE0.y-.10-.34*h(vec2(uS,i+3.)));vec2 q=(u-c)*vec2(1.,1.5);float bl=smoothstep(.0,.12,abs(sin(uT*.8+i*2.3)));q.y/=max(.1,bl);return smoothstep(.0105,.003,length(q));}
      void main(){vec2 w=wob(u+vec2(sin(u.y*70.+uT*31.),0.)*.004*uAng*uAng,uT,uS);vec3 a=texture2D(uA,w).rgb;float A=a.r*smoothstep(0.,uFade,u.y)*uIn;
        vec2 e=vec2(.007,.0047);vec2 gr=vec2(texture2D(uA,w+vec2(e.x,0.)).g-texture2D(uA,w-vec2(e.x,0.)).g,texture2D(uA,w+vec2(0.,e.y)).g-texture2D(uA,w-vec2(0.,e.y)).g);
        vec2 nn=-gr*vec2(1.,1.)/(length(gr)+.02);float rim=smoothstep(.95,.40,a.g)*smoothstep(.0,.03,length(gr));
        vec3 c=vec3(.0018,.0006,.001)+vec3(.0045,.001,.0018)*n(w*vec2(9.,14.)+uT*.12);
        for(int i=0;i<3;i++){vec3 l=uL[i];float d=dot(l,l);vec2 ld=normalize(l.xy+1e-4);c+=uK[i]/(d+.12)*(max(dot(nn,ld),0.)*rim*.5+rim*.012);}
        c+=vec3(1.,.45,.2)*uGlow*rim*.5;
        float E=max(eye(uE0),eye(uE1)),H=max(gl(uE0),gl(uE1));c=mix(c,vec3(1.,.72,.34)*1.5,E*uIn);c+=vec3(.9,.32,.1)*H*.3*uBl*min(1.,uEc.x*uEc.x);
        vec2 mq=vec2(u.x-.5,u.y-(uE0.y-.052));float mw=.052+.012*uMo,arcy=mq.x*mq.x*7.5;float op=.003+.030*uMo;float my=mq.y-arcy;float mth=smoothstep(mw,mw-.008,abs(mq.x))*smoothstep(op*(1.-pow(abs(mq.x)/mw,2.))+.0015,op*(1.-pow(abs(mq.x)/mw,2.))-.0015,abs(my));
        float tt=abs(fract(mq.x*62.)-.5)*2.;float gap=op*(1.-pow(abs(mq.x)/mw,2.));float teeth=step(gap*(.25+.75*tt),abs(my)+gap*.12);float show=smoothstep(.02,.2,uMo);c=mix(c,mix(vec3(.10,.004,.004),vec3(.62,.46,.26),teeth),mth*show*uIn);
        float X=0.;if(uAng>.02){for(int i=0;i<7;i++)X=max(X,ex(float(i))*smoothstep(float(i)*.1,float(i)*.1+.2,uAng));}
        vec3 ec=mix(uEc,vec3(1.7,.10,.04),uAng);c=mix(c,ec,max(E,X*a.r)*uIn);c+=vec3(1.,.05,.02)*rim*uAng*.55;c+=vec3(1.,.50,.13)*rim*uGold*(.55+.12*n(vec2(uT*3.,u.y*4.)));
        gl_FragColor=vec4(c,max(A,E*uIn));
        #include <colorspace_fragment>
      }` }));
    /* 床に落ちる影と、壁の大きな影 */
    const sm = (o, lod) => new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: T.DoubleSide, uniforms: { uA: u.uA, uB: { value: figTex[k] }, uMix: { value: 0 }, uO: { value: o }, uIn: u.uIn, uT: shared.uT, uS: u.uS }, vertexShader: vsF, fragmentShader: `uniform sampler2D uA,uB;uniform float uMix,uO,uIn,uT,uS;varying vec2 u;varying vec3 p;${noise}void main(){vec2 w=wob(u,uT,uS+3.);float a=mix(texture2D(uA,w,${lod}).g,texture2D(uB,w,2.).b,uMix);float f=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x)*smoothstep(1.,.9,u.y);gl_FragColor=vec4(.012,.003,.005,a*uO*uIn*mix(1.,f,step(.5,uMix)));}` });
    const floor = new T.Mesh(g.clone(), sm(.62, "3.")), wall = new T.Mesh(g.clone(), sm(0, "2."));
    const G = new T.Group(); G.add(body); scene.add(G, floor, wall); body.renderOrder = 3; body.layers.set(1); floor.renderOrder = 1; wall.renderOrder = 1;
    const s = { k, G, body, floor, wall, u, r, seat: 0, ang: 0, mo: 0, big: 1, vis: 1, bl: Math.random() * 5, headY: () => FH * (1 - Math.min(...f.half.map(p => p[1])) / 600) * G.scale.y, bob: Math.random() * 9, lean: 0, wallO: 0, wallY: 0, dispose() { for (const o of [G, floor, wall]) scene.remove(o); s.dead = true; shades.delete(s) } };
    shades.add(s); return s;
  }
  const shades = new Set(), tmp = V(0, 0, 0), qi = new T.Quaternion();
  function stepShade(s, dt) {
    if (FIG[s.k].blank) s.mo = s.ang = 0; const p = s.G.position, a = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); s.G.rotation.y = a; s.G.rotation.z = Math.sin(clock * .7 + s.bob) * .012;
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
  function iconTex(k) { if (icon[k]) return icon[k]; const P = { leg: "M170 520C120 470 118 360 168 300 200 262 214 220 214 170 214 150 200 130 216 118 236 106 244 124 252 124 262 112 282 118 278 138 276 158 258 160 256 176 254 226 270 262 298 304 340 368 330 480 270 524 238 546 200 544 170 520Z", shoulder: "M110 420C96 330 150 262 230 262 306 256 344 320 330 402 320 482 254 514 196 506 150 500 118 470 110 420Z", rib: "M96 300L304 268 316 470 104 498ZM120 300L108 180 134 176 146 296ZM168 294L160 172 186 168 194 290ZM216 288L212 164 238 160 242 284ZM264 282L262 156 288 154 292 278Z", liver: "M84 402C90 318 190 288 262 304 330 316 352 356 330 384 304 414 262 404 238 430 206 470 88 484 84 402Z", cheek: "M82 420a56 48 0 1 0 112 0a56 48 0 1 0 -112 0ZM206 440a54 46 0 1 0 108 0a54 46 0 1 0 -108 0ZM146 344a54 48 0 1 0 108 0a54 48 0 1 0 -108 0Z", steak: "M84 430C78 370 130 336 210 330 290 322 336 352 332 408 328 462 276 492 200 496 128 498 90 476 84 430ZM232 318L262 236 276 242 250 324ZM276 326L318 250 330 258 296 336Z", katsu: "M96 330L304 318 310 356 100 368ZM92 378L314 366 316 432 96 446ZM98 456L310 444 306 488 102 500Z", yukke: "M88 470C96 400 140 350 200 346 262 350 306 400 314 470 300 506 104 508 88 470ZM166 326a34 30 0 1 0 68 0a34 30 0 1 0 -68 0Z", blood: "M78 392L322 392C318 452 276 494 238 500L240 516 160 516 162 500C124 494 82 452 78 392ZM200 236C222 276 236 300 236 324 236 348 220 362 200 362 180 362 164 348 164 324 164 300 178 276 200 236Z", bone: "M96 460C74 440 86 414 108 418 104 394 134 384 150 406L262 316C250 294 270 272 292 288 306 268 336 284 326 308 346 320 332 350 306 342L192 434C204 456 178 480 160 464 148 486 112 484 96 460Z" }[k];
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
    const len = o.len, R0 = o.rad, face = o.face ?? .55, pos = [], nor = [], along = [], kind = [], idx = [], N = 54, M = 12, rad = s => R0 * (Math.pow(1 - s, .82) * .97 + .03);
    for (let i = 0; i <= N; i++) { const s = i / N, q = rad(s); for (let j = 0; j <= M; j++) { const a = j / M * 6.2832, bump = 1 + .035 * Math.sin(s * 190 + Math.sin(a * 2) * 2); pos.push(Math.cos(a) * q * bump, 0, Math.sin(a) * q * bump); nor.push(Math.cos(a), .12, Math.sin(a)); along.push(s); kind.push(0) } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1) }
    let s = .03, side = 1, n = 0; const prof = [[.55, -.25], [.96, .05], [1.08, .34], [.92, .52], [.42, .22], [0, .12]], K = 9;
    while (s < .985) { const q = rad(s), sz = q * .43, th = Math.PI / 2 + side * face + (o.turn || 0), ox = Math.cos(th), oz = Math.sin(th), base = pos.length / 3; // 吸盤の軸は外向き (ox,0,oz)
      prof.forEach(([pr, h], u) => { for (let j = 0; j <= K; j++) { const a = j / K * 6.2832, c = Math.cos(a) * pr * sz, d = Math.sin(a) * pr * sz, out = q * .93 + h * sz; pos.push(ox * out - oz * c, 0, oz * out + ox * c); along.push(Math.min(.999, s + d / len)); const rim = u < 3 ? 1 : -.7; nor.push(-oz * Math.cos(a) * rim * .8 + ox * .6, Math.sin(a) * rim * .8, ox * Math.cos(a) * rim * .8 + oz * .6); kind.push(u >= 4 ? 2 : 1) } });
      for (let u = 0; u < prof.length - 1; u++) for (let j = 0; j < K; j++) { const a = base + u * (K + 1) + j, b = a + K + 1; idx.push(a, b, a + 1, a + 1, b, b + 1) } side = -side; if (++n % 2 === 0) s += sz * 2.25 / len }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("s", new T.Float32BufferAttribute(along, 1)); g.setAttribute("k", new T.Float32BufferAttribute(kind, 1)); g.setIndex(idx);
    const u = { uT: shared.uT, uFlash: shared.uFlash, len: { value: len }, a0: { value: o.dir }, cu: { value: o.curl }, sd: { value: o.seed }, hit: { value: 0 }, amp: { value: o.amp ?? 1 }, cold: { value: o.cold ? 1 : 0 } };
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: `attribute float s,k;uniform float uT,len,a0,cu,sd,hit,amp;varying vec3 p,n;varying float K,S;
      float an(float q){return a0+cu*q*q*(1.+.22*sin(uT*.43+sd))+amp*q*(.42*sin(uT*.62+sd-q*3.4)+.16*sin(uT*1.35+sd*2.-q*7.));}
      void main(){vec3 c=vec3(0.);float d=s/9.;for(int i=0;i<9;i++){float q=(float(i)+.5)*d;float a=an(q);c.xy+=vec2(sin(a),cos(a))*d*len;}c.z=s*s*(.16*sin(uT*.37+sd*3.+s*2.)*amp+.10)+hit*s*.55;float a=an(s);vec3 X=vec3(cos(a),-sin(a),0.),Y=vec3(sin(a),cos(a),0.),Z=vec3(0.,0.,1.);
      vec4 w=modelMatrix*vec4(c+X*position.x+Z*position.z,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*(X*normal.x+Y*normal.y+Z*normal.z));K=k;S=s;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `uniform float uFlash,uT,cold;varying vec3 p,n;varying float K,S;float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 N=normalize(n),V=normalize(cameraPosition-p);if(dot(N,V)<0.)N=-N;float m=ns(vec2(S*60.,p.x*26.))*.6+ns(vec2(S*150.,p.x*70.))*.4;vec3 al=mix(vec3(.050,.010,.018),vec3(.15,.030,.040),m);if(K>.5)al=mix(vec3(.26,.070,.070),vec3(.15,.030,.036),m);if(K>1.5)al=vec3(.055,.012,.014);
      vec3 L=normalize(vec3(.15,.35,1.)),B=normalize(vec3(-.2,-.55,-.8));float f=pow(1.-max(dot(N,V),0.),2.6);vec3 c=al*(vec3(1.,.42,.26)*(.30*max(dot(N,L),0.)+.05)+vec3(1.8,.42,.07)*max(dot(N,B),0.)*1.6);c+=vec3(1.5,.22,.03)*f*.6;c+=vec3(1.,.62,.4)*(pow(max(dot(N,normalize(L+V)),0.),70.)*.55+pow(max(dot(N,normalize(L+V)),0.),14.)*.05);c+=al*vec3(1.6,.6,.3)*uFlash*2.;
      if(cold>.5){float d1=max(dot(N,normalize(vec3(.1,.9,.6))),0.);c=al*(vec3(1.5,1.45,1.3)*(.62*d1+.10)+vec3(.7,.12,.05)*max(dot(N,B),0.)*.5)*1.5+vec3(.95,1.,.9)*(pow(max(dot(N,normalize(normalize(vec3(.1,.9,.6))+V)),0.),60.)*.5)+al*f*.8;}
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.position.set(at[0], at[2], -at[1]); rooms[r].g.add(m); tents.push({ m, u, r, hit: 0 }); return tents.at(-1);
  }
  function stepTents(dt) { for (const t of tents) t.m.visible = t.r === cur || !!rig.path; for (const t of tents) { t.hit *= Math.exp(-dt * 1.5); t.u.hit.value += (t.hit - t.u.hit.value) * Math.min(1, dt * 11) } }

  /* 悪魔の紋様。古い図版の線を目でたどって写したもの。g は 1024 の画布で、中心が原点
     beel ＝『グリモリウム・ウェルム』にあるベルゼブートの印章（A. E. ウェイト『儀式魔術の書』の図版より）
     satan＝ エリファス・レヴィ「黒い降霊と契約の円」（同書 図版IX）。中央下の署名は、1634年ルーダンの契約書にある Satanas（鏡文字） */
  function crest(g, kind) {
    const P2 = Math.PI * 2, cir = (x, y, r, w) => { g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, P2); g.stroke() }, line = (w, ...p) => { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.stroke() };
    /* 点のあいだをなめらかにつなぐ（ペンの線） */
    const pen = (w, s) => { const p = s.split(" ").map(q => q.split(",").map(Number)); g.lineWidth = w; g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) { const [x, y] = p[i], [u, v] = p[i + 1], e = i === p.length - 2; g.quadraticCurveTo(x, y, e ? u : (x + u) / 2, e ? v : (y + v) / 2) } if (p.length === 2) g.lineTo(...p[1]); g.stroke() };
    g.lineCap = "round"; g.lineJoin = "round";
    if (kind === "beel") {
      g.save(); g.scale(1.13, 1.13); g.translate(-449, -461); cir(449, 461, 431, 8); cir(449, 461, 312, 8); const W = 9;
      // 内側の五つのしるし
      line(W, [419, 184], [426, 278]); line(W, [370, 256], [458, 200]); line(W, [377, 212], [455, 224]); line(W, [386, 238], [400, 206]);
      pen(W, "245,260 285,290 304,335 298,380 268,402 236,392 226,362 240,338 262,342 264,360"); line(W, [590, 260], [618, 257]); pen(W, "604,258 602,330 600,372 612,400 640,404 660,380 654,356 634,354");
      line(12, [306, 534], [630, 514]); pen(W, "247,512 252,488 280,480 302,496 306,534"); pen(W, "606,467 580,484 574,518 588,550 622,565"); line(12, [438, 526], [441, 642]); pen(W, "441,642 470,628 506,646 516,684 498,716 466,726 448,712 456,692 470,694"); pen(W, "566,692 540,676 506,686 482,712 484,744 500,772");
      // 輪の中の文字
      pen(W, "424,62 440,48 470,56 536,62"); line(W, [536, 64], [462, 120]); line(W, [462, 120], [556, 126]); line(6, [550, 114], [560, 132]);
      pen(W, "586,144 592,162 614,160 636,132 664,112 690,116 694,136"); pen(W, "746,172 774,218 768,222"); pen(W, "772,220 734,214 726,232"); line(W, [728, 226], [708, 244]); cir(771, 270, 11, 6);
      line(W, [822, 300], [836, 370]); line(W, [836, 370], [758, 326]); line(W, [758, 326], [776, 382]); pen(W, "834,396 852,412 846,440 822,440 800,412 790,424 792,452"); line(18, [784, 494], [856, 498]); line(7, [780, 478], [782, 512]); line(7, [860, 480], [856, 516]);
      pen(W, "840,592 830,550 800,536 776,548 776,574 798,580 812,562 802,544"); pen(W, "744,652 734,622 752,606 772,622 772,640"); pen(W, "772,628 794,612 818,628 812,654 800,658"); pen(W, "766,716 716,682 706,686"); line(W, [712, 686], [722, 730]); pen(W, "722,730 690,708 674,718 672,736");
      line(W, [576, 798], [646, 780]); line(W, [598, 774], [620, 816]); pen(W, "646,780 632,812 660,792 680,792"); line(W, [472, 804], [524, 794]); line(W, [524, 794], [540, 862]); line(W, [540, 862], [488, 870]);
      pen(W, "404,802 390,808 392,828 414,832 396,838 390,858 402,880 428,884 446,872"); line(W, [280, 806], [340, 818]); line(W, [316, 786], [306, 846]); line(W, [290, 836], [334, 794]);
      line(W, [232, 732], [266, 758]); line(W, [266, 758], [236, 812]); line(W, [236, 812], [198, 778]); pen(W, "190,676 172,674 162,690 176,706 158,698 144,706 148,722 134,718 132,736 148,740");
      pen(W, "134,602 130,626 150,640 132,652 104,642 94,660 106,678 130,680"); pen(W, "128,566 116,546 94,548 86,566 66,546 46,552 50,580 70,598"); line(16, [40, 484], [118, 466]); line(7, [116, 458], [120, 486]); line(7, [36, 416], [44, 492]); line(7, [40, 424], [56, 430]); line(7, [84, 474], [80, 446]); cir(84, 436, 9, 6);
      line(W, [66, 318], [54, 374]); pen(W, "66,318 84,352 108,398"); line(W, [108, 398], [126, 338]); cir(124, 267, 11, 6);
      pen(W, "168,176 166,150 188,138 212,152 218,176 206,212"); pen(W, "206,212 262,164 298,130 322,128 348,132 364,98"); line(7, [264, 116], [272, 184]); g.restore(); return;
    }
    g.save(); g.scale(1.02, 1.02); g.translate(-515, -458); cir(515, 458, 390, 6); cir(515, 458, 362, 5); cir(515, 458, 318, 3); cir(520, 455, 285, 4);
    // 山羊の皮の輪。細かい毛と、四本の釘
    let sd = 11; const R1 = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 190; i++) { const t = i / 190 * P2, r = 322 + R1() * 8, q = 344 + R1() * 16, d = .012 + R1() * .02; line(2.4, [515 + Math.cos(t) * r, 458 + Math.sin(t) * r], [515 + Math.cos(t + d) * q, 458 + Math.sin(t + d) * q]) }
    for (const [x, y, t] of [[175, 500, 0], [880, 500, 0], [521, 94, 1.57], [396, 792, 1.9]]) { g.save(); g.translate(x, y); g.rotate(t); g.beginPath(); g.ellipse(0, 0, 25, 15, 0, 0, P2); g.fill(); g.restore() }
    line(6, [512, 188], [310, 588], [742, 588], [512, 188]);                                                      // 契約の三角
    cir(508, 405, 56, 14); cir(418, 507, 56, 14); cir(605, 503, 56, 14); line(12, [512, 314], [512, 344]); line(12, [512, 466], [512, 588]); line(12, [478, 523], [545, 523]);   // 術者と、二人の供の座
    g.lineWidth = 15; g.beginPath(); g.arc(511, 256, 56, -.25, Math.PI + .25); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(511, 300, 68, .25, Math.PI - .25); g.stroke();   // 火鉢と炎
    for (const s of ["462,242 446,200 466,166 456,128", "560,242 578,196 556,160 572,120", "478,238 474,190 490,150 482,104", "546,238 548,186 532,148 544,102", "500,176 502,150 512,112 512,84", "524,176 522,150 512,112 512,84"]) pen(5, s);
    for (const x of [325, 700]) { g.lineWidth = 17; g.beginPath(); g.arc(x, 362, 42, -.35, Math.PI + .35); g.stroke(); line(4, [x - 9, 400], [x - 9, 326], [x + 9, 326], [x + 9, 400]); pen(4, `${x},322 ${x - 14},300 ${x},266`); pen(4, `${x},322 ${x + 14},300 ${x},266`); for (let i = 0; i <= 14; i++) { const t = -.2 + i / 14 * (Math.PI + .4); cir(x + Math.cos(t) * 70, 386 + Math.sin(t) * 66, 9, 4) } }   // 燭台と草の冠
    // Satanas の署名
    g.save(); g.translate(414, 614); g.scale(.50, .50); pen(9, "30,90 90,78 190,62 300,42 382,34"); pen(12, "38,96 32,122 36,150"); pen(9, "80,112 58,108 54,134 74,146 84,122 82,112 86,148"); pen(12, "100,48 102,100 106,164"); pen(12, "146,118 122,126 146,146 126,162"); pen(13, "166,120 180,146 188,166 206,104 246,22"); pen(12, "222,112 196,140 202,156 224,138 232,112 234,154"); cir(276, 120, 19, 11); pen(20, "282,98 320,72 366,58 408,50"); pen(8, "56,222 80,230 100,244 122,238 138,222 160,238 184,230 204,206 226,206 244,216 264,196 292,202 318,192 332,170 358,176 378,156 380,126 398,106 416,108"); g.beginPath(); g.arc(416, 112, 10, 0, P2); g.fill(); g.restore();
    // 円の外の四つの名
    g.font = `700 50px "Times New Roman",Times,serif`; g.textAlign = "center"; g.textBaseline = "middle"; for (const [s, d] of [["BERKAIAC", -55], ["AMASARAC", 55], ["ASARADEL", 128], ["AKIBEEC", -140]]) [...s].forEach((c, i) => { g.save(); g.translate(515, 458); g.rotate((d + (i - (s.length - 1) / 2) * 5.9) * Math.PI / 180); g.fillText(c, 0, -442); g.restore() });
    g.restore();
  }
  const crestT = {}, crestU = {}, crestTex = k => crestT[k] ||= canvasTex(1024, 1024, g => { g.translate(512, 512); g.strokeStyle = g.fillStyle = "#fff"; crest(g, k) });
  /* 紙に刷るときの紋様（透ける一色の絵） */
  function crestURL(k, col, n = 420) { return crestU[k + col] ||= (() => { const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"); g.scale(n / 1024, n / 1024); g.translate(512, 512); g.strokeStyle = g.fillStyle = col; crest(g, k); return c.toDataURL("image/png") })() }
  const sigils = [], SIG = { satan: [[1, .13, .015], [1, .55, .15]], beel: [[.34, .42, .03], [.85, .80, .28]] };
  /* 焼きついた紋様。to を 1 にすると、火が線をたどって一周し、浮かびあがる */
  function sigil(kind, R, o = {}) {
    const u = { m: { value: null }, uT: shared.uT, v: { value: o.on ? 1 : 0 }, a: { value: new T.Vector3() }, b: { value: new T.Vector3() }, dim: { value: o.dim ?? 1 } };
    const m = new T.Mesh(new T.PlaneGeometry(R * 2, R * 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: u, vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform sampler2D m;uniform float uT,v,dim;uniform vec3 a,b;varying vec2 u;float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 q=u+(vec2(ns(u*90.),ns(u*90.+7.))-.5)*.003,p=u-.5;float w=fract(atan(p.x,p.y)/6.28318+1.),lim=v*1.12,on=smoothstep(0.,.09,lim-w-.02),hd=smoothstep(.07,0.,abs(lim-w-.05))*step(.001,v)*step(v,.985);on=mix(on,1.,smoothstep(.95,1.,v));
      float x=texture2D(m,q).r,g=texture2D(m,q,3.5).r;float e=ns(u*9.+uT*.22)*.7+ns(u*31.-uT*.3)*.3;float pl=.55+.45*sin(uT*.9);vec3 c=(a*x*(.22+smoothstep(.25,.75,e))*(.7+.6*pl)+b*x*smoothstep(.62,.9,e)*.8+a*vec3(.7,.6,.6)*g*.30*pl)*dim*on+(b*x*.9+a*g*.4)*dim*hd;float al=clamp(x*.92+g*.5,0.,.92)*max(on,hd);gl_FragColor=vec4(c,al);}` }));
    const s = { m, u, to: o.on ? 1 : 0, kind: null, set(k) { if (s.kind === k) return; s.kind = k; u.m.value = crestTex(k); u.a.value.set(...SIG[k][0]); u.b.value.set(...SIG[k][1]); u.dim.value = (o.dim ?? 1) * (k === "beel" ? 1.6 : 1) } }; s.set(kind); if (!o.wall) m.rotation.x = -Math.PI / 2; m.renderOrder = o.order ?? 2; m.visible = !!o.on; scene.add(m); noMirror.push(m); sigils.push(s); s.room = o.room; return s;
  }
  function stepSigils(dt) { for (const s of sigils) { const v = s.u.v; v.value += clampN((s.to - v.value), dt * (s.to ? .62 : 1.1)); s.m.visible = v.value > .004 && (!s.room || rooms[s.room].on !== false) } }
  const clampN = (x, k) => Math.max(-k, Math.min(k, x));
  /* 額の絵：顔のわからない肖像（仮） */
  const paints = [];
  /* canvas に描いた板（品書き、敷物）。明かりに合わせて暗くなる */
  function board(r, x, y, z, w, h, face, f, px = 256) { const t = canvasTex(px, Math.round(px * h / w), f), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.copy(W(r, x, y, z)); if (face === "z") m.rotation.x = -Math.PI / 2; else m.rotation.y = { y: 0, r: Math.PI, x: -Math.PI / 2, "-x": Math.PI / 2 }[face]; scene.add(m); paints.push(m); if (face === "z") noMirror.push(m); return m }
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
  /* 壁の目。絵は img の目の素材をそのまま使い、まぶたの開け閉めと、瞳がこちらを追う動きだけを足す */
  function addEye(r, x, y, z, face, s = .17, always) {
    s *= 1.9;
    const u = { o: { value: 0 }, l: { value: new T.Vector2() }, t: shared.uT, m: { value: tex.t_eye } }, m = new T.Mesh(new T.PlaneGeometry(s, s * .7595), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: u, vertexShader: `varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform float o,t;uniform vec2 l;uniform sampler2D m;varying vec2 u;
      void main(){float k=.93*(1.-pow(abs(u.x),1.75));float lid=smoothstep(.0,.05,k*o+.015-abs(u.y+.02*(1.-o)));vec4 a=texture2D(m,u*.5+.5);vec2 q=u-l*vec2(.15,.10);vec3 c=texture2D(m,q*.5+.5).rgb*step(max(abs(q.x),abs(q.y)),.995);
      float soft=a.a*smoothstep(.0,.35,o);gl_FragColor=vec4(c*lid*1.15,mix(soft*.55*smoothstep(.5,.0,abs(u.y)-k*o),a.a,lid));
      #include <colorspace_fragment>
      }` })); m.position.copy(W(r, x, y, z)); m.rotation.y = { y: r === "reception" ? Math.PI : 0, x: -Math.PI / 2, "-x": Math.PI / 2 }[face]; m.rotation.z = (Math.random() - .5) * .5; m.renderOrder = 2; scene.add(m); eyes.push({ m, u, r, to: 0, t: 1 + Math.random() * 6, q: new T.Quaternion(), al: always }); return eyes.at(-1);
  }
  function stepEyes(dt) {
    const wt = World.watch; if (wt != null) for (const e of eyes) if (e.r === "reception") { e.t = 1; e.to = 0 } const dark = Math.max(0, 1 - level), rate = World.dread ?? 0; for (const e of eyes) {
      e.t -= dt; if (e.t < 0) { e.t = e.to ? 4 + Math.random() * 9 : 1.6 + Math.random() * 3.5; e.to = Math.random() < (e.al || 0) + rate + dark * .75 ? 1 : 0 } if (e.to && Math.random() < dt * .22) e.bl = .16; if (e.bl > 0) e.bl -= dt;
      const o = e.u.o, wm = wt != null && e.r === "reception"; o.value += ((wm ? wt : e.bl > 0 ? 0 : e.to) - o.value) * Math.min(1, dt * (wm ? 11 : e.bl > 0 ? 30 : 4.5)); e.m.visible = o.value > .02 && rooms[e.r].on !== false; if (e.m.visible) { const d = tmp.copy(cam.position).sub(e.m.position).applyQuaternion(e.q.copy(e.m.quaternion).invert()).normalize(); e.u.l.value.set(d.x, d.y) }
    }
  }

  /* ---------- カメラ：歩いて移動する ---------- */
  const ST = {
    reception: [["reception", .1, -.85, 1.56], ["reception", 0, -4.4, 1.22], 56], dining: [["dining", 0, .7, 1.62], ["dining", 0, 4.7, 1.12], 56], kitchen: [["kitchen", 0, .92, 1.72], ["kitchen", 0, 3.7, .98], 56], butchery: [["butchery", .24, .36, 1.64], ["butchery", .2, 3.4, 1.46], 58],
    cut: [["butchery", -.46, 1.3, 1.6], ["butchery", .02, 1.96, .96], 40], plate: [["kitchen", .1, 1.5, 1.6], ["kitchen", .22, 2.34, .93], 46], title: [["dining", -1.5, .75, 1.35], ["dining", .7, 5.6, 1.5], 52]
  };
  [0, -.52, -1.04].forEach((x, i) => ST["fin" + i] = [["kitchen", x + .1, 1.6, 1.5], ["kitchen", x + .06, 2.36, .96], 45]);
  const TBS = [[[-2.35, 3.7], [.1, 5.35], [2.45, 3.9]], [[-2.35, 3.7], [-1.3, 6.55], [2.45, 3.9], [1.5, 6.8]]], TB = []; function seats(L) { TB.length = 0; TB.push(...L); ST.dining = big ? [["dining", 0, .62, 1.72], ["dining", 0, 5.2, 1.06], 58] : [["dining", 0, .7, 1.62], ["dining", 0, 4.7, 1.12], 56];
  TB.forEach(([x, y], i) => { ST["table" + i] = [["dining", x + .28, y - 1.5, 1.42], ["dining", x, y + .75, 1.12], 50]; ST["plate" + i] = [["dining", x + .16, y - 1.38, 1.56], ["dining", x, y + .32, .95], 50] }) }
  seats(TBS[0]);
  const BURN = [-.95, -.32, .32, .95, 1.95]; BURN.forEach((x, i) => ST["burn" + i] = [["kitchen", x * .8, 3.0, 1.62], ["kitchen", x, 4.12, 1.0], 48]);
  const HALL = { "reception>dining": [["reception", 0, .1, 1.58]], "dining>kitchen": [["dining", 2.4, 1.45, 1.6], ["dining", 4.7, 1.75, 1.6], ["kitchen", -1.4, 1.2, 1.62]], "kitchen>butchery": [["kitchen", 1.4, 1.2, 1.62], ["kitchen", 3.0, 1.2, 1.6], ["butchery", -1.9, 1.0, 1.6]] };
  const rig = { p: V(0, 1.5, 0), t: V(0, 1.2, -3), fov: 56, path: null, k: 1, yaw: 0, pit: 0, my: 0, mp: 0, dyaw: 0, dpit: 0, st: "reception", bob: 0, shake: 0 };
  const roomOf = s => ST[s][0][0];
  let calm = true, veil = null, veilT = 0;   // calm：いまの絵が薄れて、つぎの場所が現れる。画面は流れない
  function snap() {
    if (World.dry) return; veil = veil || document.getElementById("blink"); if (!veil) return; const c = renderer.domElement, k = Math.min(1, 900 / Math.max(c.width, c.height)), w = Math.round(c.width * k), h = Math.round(c.height * k); if (veil.width !== w || veil.height !== h) { veil.width = w; veil.height = h }
    render(); veil.getContext("2d").drawImage(c, 0, 0, w, h); veilT = 1; veil.style.opacity = 1;
  }
  function stepVeil(dt) { if (veilT <= 0) return; veilT = Math.max(0, veilT - dt / .3); veil.style.opacity = veilT * veilT * (3 - 2 * veilT) }
  /* その場で向きを変える。calm なら首を振らずに切りかえる */
  function turnTo(y, p = 0) { if (calm && Math.hypot(y - rig.yaw, p - rig.pit) > .03) { snap(); rig.yaw = y; rig.pit = p } rig.dyaw = y; rig.dpit = p }
  function moveTo(st, o = {}) {
    const a = roomOf(rig.st), b = roomOf(st), P = [rig.p.clone()]; let i = ORDER.indexOf(a), j = ORDER.indexOf(b); const pass = [];
    if (o.cut) { rig.st = st; rig.p.copy(W(...ST[st][0])); rig.t.copy(W(...ST[st][1])); rig.fov = ST[st][2]; rig.path = rig.gl = null; rig.yaw = rig.pit = rig.dyaw = rig.dpit = 0; cur = b; vis([b]); return Promise.resolve() }
    World.moved = clock; rig.gl = null;
    if (calm) {
      const to = W(...ST[st][0]); if (rig.path) rig.path.done(); if (rig.st === st && to.distanceTo(rig.p) < .02) { rig.path = null; return Promise.resolve() }
      snap(); const hops = i !== j ? 1 : 0; rig.st = st; cur = b; rig.p.copy(to); rig.t.copy(W(...ST[st][1])); rig.fov = ST[st][2]; rig.yaw = rig.pit = rig.dyaw = rig.dpit = 0; vis([b]); World.onCut?.(); if (hops) { World.onStep?.(); setTimeout(() => World.onStep?.(), 170) }
      return new Promise(done => { rig.path = { still: 1, hops, k: 0, d: .3, done } });
    }
    while (i !== j) { const n = i < j ? i + 1 : i - 1, key = i < j ? ORDER[i] + ">" + ORDER[n] : ORDER[n] + ">" + ORDER[i], h = HALL[key].map(q => W(...q)); if (i > j) h.reverse(); P.push(...h); pass.push(ORDER[n]); i = n }
    P.push(W(...ST[st][0])); const from = rig.t.clone(), hops = pass.length; let len = 0; for (let k = 1; k < P.length; k++) len += P[k].distanceTo(P[k - 1]);
    const curve = P.length > 2 ? new T.CatmullRomCurve3(P, false, "centripetal") : new T.LineCurve3(P[0], P[P.length - 1]); if (rig.path) rig.path.done();
    return new Promise(done => { rig.path = { curve, from, to: W(...ST[st][1]), f0: rig.fov, f1: ST[st][2], k: 0, d: hops ? Math.min(4.2, 1.5 + len * .27) : Math.max(1.1, o.d ?? 0), hops, done, step: 0 }; rig.st = st; cur = b; vis([a, b, ...pass]) });
  }
  /* 立ったまま、p のほうへゆっくり向く（p がなければ、もとの向きへ）。会話で、話している相手を見るときに使う */
  function glance(p, k = 1) {
    let y = 0, t = 0; if (p) { const a = V(0, 0, 0).copy(rig.t).sub(rig.p), b = V(0, 0, 0).copy(p).sub(rig.p), el = v => Math.atan2(v.y, Math.hypot(v.x, v.z)); y = Math.atan2(b.x, -b.z) - Math.atan2(a.x, -a.z); while (y > Math.PI) y -= 2 * Math.PI; while (y < -Math.PI) y += 2 * Math.PI; y *= k; t = -(el(b) - el(a)) * k }
    const d = Math.hypot(y - rig.yaw, t - rig.pit); if (d < .01) return; rig.gl = { y0: rig.yaw, p0: rig.pit, y1: y, p1: t, k: 0, d: 1.1 + d * 1.1 };
  }
  /* その場で p の方を向く角度 */
  function yawTo(p, lim = 1.1, now) { const a = Math.atan2(rig.t.x - rig.p.x, -(rig.t.z - rig.p.z)), b = Math.atan2(p.x - rig.p.x, -(p.z - rig.p.z)); let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; d = T.MathUtils.clamp(d, -lim, lim); if (now) rig.yaw = rig.dyaw = d; else turnTo(d) }
  function vis(L) { if (L.includes("reception") || L.includes("dining")) L = [...L, "reception", "dining"]; for (const r of ORDER) { const on = L.includes(r); rooms[r].g.visible = on; rooms[r].dust && (rooms[r].dust.visible = on); rooms[r].on = on } }
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const look = V(0, 0, 0), dir = V(0, 0, 0), side = V(0, 0, 0);
  function stepCam(dt) {
    stepVeil(dt);
    const q = rig.path;
    if (q?.still) { q.k += dt / q.d; if (q.k >= 1) { rig.path = null; q.done() }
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
    if (rig.gl) { const g = rig.gl; g.k = Math.min(1, g.k + dt / g.d); const e = g.k * g.k * g.k * (g.k * (6 * g.k - 15) + 10); rig.yaw = rig.dyaw = g.y0 + (g.y1 - g.y0) * e; rig.pit = rig.dpit = g.p0 + (g.p1 - g.p0) * e; if (g.k >= 1) rig.gl = null }
    rig.yaw += (rig.dyaw + (calm ? 0 : rig.my * .055) - rig.yaw) * Math.min(1, dt * 7); rig.pit += (rig.dpit + (calm ? 0 : rig.mp * .035) - rig.pit) * Math.min(1, dt * 7); rig.shake *= Math.exp(-dt * 9);
cam.position.copy(rig.p); if (!calm) cam.position.y += (Math.random() - .5) * rig.shake * .02;
    look.copy(rig.t).sub(cam.position); look.applyAxisAngle(V(0, 1, 0), -rig.yaw); side.set(-look.z, 0, look.x).normalize(); look.applyAxisAngle(side, -rig.pit); cam.lookAt(look.add(cam.position));
    const as = cam.aspect, h = rig.fov * Math.PI / 180, need = 2 * Math.atan(Math.tan(h / 2) * 1.32); let f = as > 1.32 ? h : 2 * Math.atan(Math.tan(need / 2) / as * .80); cam.fov = Math.min(86, f * 180 / Math.PI); cam.updateProjectionMatrix();
  }
  function turn(a, b, k) { if (k <= 0) return; const y1 = Math.atan2(a.x, a.z); let y2 = Math.atan2(b.x, b.z); while (y2 - y1 > Math.PI) y2 -= 2 * Math.PI; while (y2 - y1 < -Math.PI) y2 += 2 * Math.PI; const y = y1 + (y2 - y1) * k, p = Math.asin(a.y) + (Math.asin(b.y) - Math.asin(a.y)) * k; a.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)) }

  /* ---------- 明かり ---------- */
  const PLD = [[[-2.68, 3.9, 1.05, .06], [-.23, 5.55, 1.05, .06], [2.12, 4.1, 1.05, .06], [0, 3.7, 2.75, 1.4]], [[-2.68, 3.9, 1.05, .06], [2.12, 4.1, 1.05, .06], [.1, 6.8, 1.6, .16], [0, 5.0, 2.8, 1.8]]];
  const PL = { reception: [[2.35, -1.15, 1.5, 1.4], [-2.2, -.2, 2.2, .8], [2.2, -.2, 2.2, .8], [0, -4.6, 1.8, 0]], dining: [[-2.68, 3.9, 1.05, .06], [-.23, 5.55, 1.05, .06], [2.12, 4.1, 1.05, .06], [0, 3.7, 2.75, 1.4]], kitchen: [[-1, 2.35, 2.25, 1.6], [1, 2.35, 2.25, 1.6], [0, 3.55, .5, .35], [0, 4.0, 1.05, 0]], butchery: [[0, 2.1, 2.7, 1.8], [-1.0, 5.5, 1.3, .2], [1.95, 3.3, 2.7, .95], [-1.8, 4.0, 2.7, .85]] };
  let level = 1, levelTo = 1;
  function stepLight(dt) {
    level += (levelTo - level) * Math.min(1, dt * 3.2); shared.uLv.value = level; shared.uFlick.value = 1 + .022 * Math.sin(clock * 9.1) * Math.sin(clock * 3.3) + .014 * Math.sin(clock * 17); shared.uFlash.value *= Math.exp(-dt * 5);
    for (const f of flames) {
      const n = .5 + .5 * Math.sin(clock * 7.3 + f.s) * Math.sin(clock * 11.9 + f.s * 3) , on = f.r !== "off" && rooms[f.r].on !== false; f.k = f.kind === "bulb" ? 1 : .86 + .2 * n; const to = f.on ? (f.always ? 1 : f.kind === "bulb" ? level : 1) : 0; f.lv += (to - f.lv) * Math.min(1, dt * 5);
      if (f.f) { f.f.visible = on && f.lv > .02; f.f.scale.set(.028 * (.6 + .4 * f.lv), .054 * f.lv * (.86 + .28 * n), 1); f.f.material.rotation = Math.sin(clock * 3.1 + f.s) * .07 }
      f.g.visible = on && f.lv > .02; f.g.material.opacity = f.lv * (f.kind === "bulb" ? .8 : .55 + .3 * n); f.g.position.copy(f.p); if (f.f) f.f.position.copy(f.p);
    }
    for (const r of ORDER) PL[r].forEach(([x, y, z, e], i) => { const R = rooms[r], a = r === "dining" && i < (big ? 2 : 3) ? 1 : level, k = e * a * (1 + .1 * Math.sin(clock * 8 + i * 2) * Math.sin(clock * 5.3 + i)); R.pp[i].copy(R.lpos?.[i] || W(r, x, y, z)); if (R.lcol?.[i]) R.pc[i].copy(R.lcol[i]); else r === "butchery" ? R.pc[i].set(k, k * (i === 1 ? .25 : .97), k * (i === 1 ? .1 : .84)) : R.pc[i].set(k, k * .6, k * .3) });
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
  /* canvas の大きさを変えると、中身が消えて真っ黒になる。変わるときだけ変え、すぐに描きなおす */
  let szKey = "";
  function size() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio, fx.k ? Math.min(q, 1.1) : q), key = [w, h, pr].join(); if (key === szKey || !w || !h) return; const first = !szKey; szKey = key; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); cam.aspect = w / h; shift = 0; cam.clearViewOffset(); cam.updateProjectionMatrix(); renderer.getDrawingBufferSize(shared.uRes.value); const s = mobile ? .3 : .5; if (!noMir) mir.setSize(Math.round(shared.uRes.value.x * s), Math.round(shared.uRes.value.y * s)); mirN = 99; if (!first && !World.dry) { stepCam(0); render() } }
  let shift = 0, mirN = 99, mirR = "";
  let last = 0, slow = 0, noMir = false, held = false;
  function frame(dt) {
    { const to = World.shiftTo || 0; if (Math.abs(shift - to) > .3 || shift && !to) { shift = Math.abs(shift - to) < .6 ? to : shift + (to - shift) * Math.min(1, dt * 7); if (shift) cam.setViewOffset(innerWidth, innerHeight, 0, shift, innerWidth, innerHeight); else cam.clearViewOffset() } }   // スマホでは、下の札に隠れるぶんだけ景色を上へずらす
    clock += dt; shared.uT.value = clock; tick?.(dt); stepCam(dt); stepLight(dt); for (const s of shades) stepShade(s, dt); stepEyes(dt); stepTents(dt); stepSigils(dt); for (const e of rooms.butchery.g.children) if (e.userData.n === "ember") e.material.uniforms.uGl.value = (.8 + .14 * Math.sin(clock * 5.3) * Math.sin(clock * 3.1)) * (1 - .85 * Math.min(1, (World.peep || 0) * 2)); World.peep = Math.max(0, (World.peep || 0) - dt * .4); if (World.door) World.door.material.opacity = .3 * (1 - Math.min(1, World.peep * 2)); for (const m of paints) m.material.color.setScalar(.12 + .5 * level);
    if (pool) { let o = 0; for (const s of shades) o = Math.max(o, s.wallO); pool.material.opacity += (o * (.62 + .05 * Math.sin(clock * 9)) - pool.material.opacity) * Math.min(1, dt * 1.8); pool.visible = pool.material.opacity > .01 }
    for (const s of shades) { const u = s.wall.material.uniforms.uMix; u.value += ((s.iconTo || 0) - u.value) * Math.min(1, dt * 1.3) }
    for (let i = puffs.length; i--;) { const p = puffs[i]; p.t += dt; const k = p.t / p.l; if (k >= 1) { scene.remove(p.s); p.s.material.dispose(); puffs.splice(i, 1); continue } p.v.y -= p.gr * dt; p.s.position.addScaledVector(p.v, dt); p.s.scale.setScalar(p.z + p.g * k); p.s.material.opacity = p.a * Math.sin(Math.PI * Math.min(1, k * 1.05)) * (.35 + .65 * level) }
    for (let i = bits.length; i--;) { const b = bits[i], d = b.userData; d.l -= dt; if (!d.rest) { d.v.y -= 3.2 * dt; b.position.addScaledVector(d.v, dt); b.rotation.x += dt * 6; if (b.position.y < d.y) { b.position.y = d.y; d.rest = true } } if (d.l < 0 && !d.stay) { scene.remove(b); bits.splice(i, 1) } }
    const rc = rooms.dining; if (rc.shellac && rc.on) { if (!rc.rec) { rc.rec = new T.Group(); const b = new T.Box3().setFromObject(rc.shellac).getCenter(V(0, 0, 0)); rc.g.worldToLocal(b); rc.rec.position.copy(b); rc.g.add(rc.rec); for (const m of [rc.shellac, rc.label]) if (m) rc.rec.attach(m) } rc.rec.rotation.y -= dt * 8.17 * (World.spin ?? 1) }
    if (!World.dry) render();
  }
  function render() {
    cam.layers.enableAll(); const mr = (mobile ? 3 : 2) * (/kitchen|butchery/.test(cur) ? 3 : 1); if (!noMir && (rig.path || cur !== mirR || ++mirN >= mr)) { mirN = 0; mirR = cur; // 床に映る店内。動いていないときは、数こまに一度だけ描く
      mcam.copy(cam, false); const e = cam.matrixWorld.clone(), R = new T.Matrix4().makeScale(1, -1, 1); cam.updateMatrixWorld(); mcam.matrixAutoUpdate = false; mcam.matrixWorldAutoUpdate = false; mcam.matrixWorld.multiplyMatrices(R, cam.matrixWorld); mcam.matrixWorldInverse.copy(mcam.matrixWorld).invert(); mcam.projectionMatrix.copy(cam.projectionMatrix);
      const hide = []; for (const r of ORDER) for (const n of ["check", "carpet", "trim", "kfl", "bfl"]) { const m = rooms[r][n]; if (m && m.visible) { m.visible = false; hide.push(m) } } for (const m of noMirror) if (m.visible) { m.visible = false; hide.push(m) } for (const s of shades) { s.floor.userData.v = s.floor.visible; s.floor.visible = false }
      const tm = renderer.toneMapping; shared.uMirror.value = null; renderer.setRenderTarget(mir); flip(true); renderer.clear(); renderer.render(scene, mcam); flip(false); renderer.setRenderTarget(null); hide.forEach(m => m.visible = true); for (const s of shades) s.floor.visible = s.floor.userData.v; shared.uMirror.value = mir.texture;
    }
    const hi = World.aid && (World.aid.sel.length || World.aid.need.length); if (!fx.k && !hi) return renderer.render(scene, cam);
    cam.layers.set(0); renderer.render(scene, cam); paint(hi); renderer.autoClear = false; cam.layers.set(1); renderer.render(scene, cam); renderer.autoClear = true; cam.layers.enableAll();   // 客と炎は、描きなおした絵の上に、そのままの姿で重ねる（奥行きは残っている）
  }
  /* ---------- 絵のタッチ ----------
     描き終えた画面を一枚の絵として受けとり、筆や版画の調子に描きなおす。文字や札（HTML）にはかからない
     pen＝ペンと淡彩 oil＝油彩（向きにそって伸びる Kuwahara と、筆の毛の跡）。客・サタン・キールと炎にはかけない。
     World.aid に入れた道具には、縁取りをつける（sel＝選べる、need＝いま要る） */
  const fx = { k: "" }, FXN = { oil: 1, pen: 2 };
  const FXV = "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }", FXT = `
    precision highp float; varying vec2 v; uniform sampler2D t; uniform vec2 px; float l(vec2 o){ return dot(sqrt(texture2D(t,v+o*px).rgb),vec3(.35,.5,.15)); }
    void main(){ float a=l(vec2(-1.,-1.)),b=l(vec2(0.,-1.)),c=l(vec2(1.,-1.)),d=l(vec2(-1.,0.)),e=l(vec2(1.,0.)),f=l(vec2(-1.,1.)),g=l(vec2(0.,1.)),h=l(vec2(1.,1.));
      float x=(c+2.*e+h-a-2.*d-f)*.5,y=(f+2.*g+h-a-2.*b-c)*.5; gl_FragColor=vec4(x*x,y*y,x*y,1.); }`, FXB = `
    precision highp float; varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec4 s=vec4(0.); float w=0.; for(int i=-5;i<=5;i++){ float k=exp(-float(i*i)/12.); s+=texture2D(t,v+px*float(i))*k; w+=k; } gl_FragColor=s/w; }`;
  const FXM = R => `
    precision highp float; varying vec2 v; uniform sampler2D t,g,mk; uniform vec2 px; uniform float mode,sc,calmR,hi,pu;
    float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float nz(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y); }
    float lu(vec3 c){ return dot(c,vec3(.35,.5,.15)); }
    vec4 dir(){ vec3 q=texture2D(g,v).xyz; float k=sqrt((q.x-q.y)*(q.x-q.y)+4.*q.z*q.z),l1=.5*(q.x+q.y+k),l2=.5*(q.x+q.y-k); vec2 d=vec2(l1-q.x,-q.z); d=length(d)>1e-6?normalize(d):vec2(.8,.6); return vec4(d,l1+l2>1e-7?(l1-l2)/(l1+l2):0.,l1); }
    vec3 kuwa(vec4 d,float rad){ float A=d.z,a=rad*clamp(1.+A,.6,2.),b=rad/clamp(1.+A,1.,2.); vec4 m[4]; vec3 s[4]; for(int i=0;i<4;i++){ m[i]=vec4(0.); s[i]=vec3(0.); }
      for(int y=-${R};y<=${R};y++) for(int x=-${R};x<=${R};x++){ vec2 u=vec2(float(x),float(y))/float(${R}); float q=dot(u,u); if(q>1.) continue; vec2 o=d.xy*u.x*a+vec2(-d.y,d.x)*u.y*b; vec3 c=texture2D(t,v+o*px).rgb; float w=exp(-1.6*q);
        for(int i=0;i<4;i++){ float an=float(i)*1.5708+.7854; float k=max(0.,dot(u,vec2(cos(an),sin(an)))+.18); k*=k*w; m[i]+=vec4(c*k,k); s[i]+=c*c*k; } }
      vec4 o=vec4(0.); for(int i=0;i<4;i++){ vec3 c=m[i].rgb/m[i].w; float e=dot(abs(s[i]/m[i].w-c*c),vec3(1.)); float w=1./(1.+pow(260.*e/(.06+lu(c)),4.)); w+=1e-5; o+=vec4(c*w,w); } return o.rgb/o.w; }
    float hair(vec2 p,vec2 d,float f){ float s=0.; for(int i=-6;i<=6;i++) s+=nz((p+d*float(i)*2.2*sc)*f); return s/13.; }
    float hatch(vec2 p,float an,float per,float w,float wob){ vec2 d=vec2(cos(an),sin(an)); p+=wob*(vec2(nz(p*.018/sc),nz(p*.018/sc+9.))-.5); float x=dot(p,vec2(-d.y,d.x))/per; float n=nz(vec2(floor(x)*7.3,dot(p,d)*.03/sc)); w*=.72+.56*n; float q=abs(fract(x)-.5)*2.; return smoothstep(1.-w-.28,1.-w+.12,q); }
    void main(){ vec2 p=v/px,M=hi>.5?texture2D(mk,v).rg:vec2(0.); vec4 d=dir(); vec3 c,o,o0=texture2D(t,v).rgb;
      if(mode<.5) o=texture2D(t,v).rgb;
      else if(mode<1.5){ c=kuwa(d,5.*sc); vec2 T=normalize(mix(vec2(.86,.5),d.xy*sign(d.x+.001),clamp(d.z*1.4,0.,1.))); vec2 N=vec2(-T.y,T.x); float a=hair(p,T,.26/sc),b=hair(p+N*1.8*sc,T,.26/sc),m=hair(p,T,.09/sc);
        float gr=clamp((a-b),-.35,.35); float lit=1.-.45*smoothstep(.45,.85,lu(c)); o=c*(1.+gr*.55*lit+(m-.5)*.30*lit); o=mix(vec3(lu(o)),o,1.2); o=pow(o,vec3(.93)); o+=gr*.022; }
      else { c=kuwa(d,4.*sc); float L=lu(c),rd=smoothstep(.30,.75,(c.r-max(c.g,c.b))/(c.r+.04))*calmR,K=pow(L,mix(.62,.80,rd)); float st=floor(K*6.+.5+.5*(nz(p*.03/sc)-.5))/6.; K=mix(K,st,.6); o=c*(K/max(.02,L)); o=mix(vec3(lu(o)),o,1.05); o=mix(o,vec3(lu(o))*vec3(1.62,.80,.70)+vec3(.012,.0,.004),.62*rd); o=mix(o,o/(1.+.55*max(0.,o.r-.35)),rd); float pp=.93+.1*nz(p*.5/sc)+.05*nz(p*.07/sc); o=mix(o,o*vec3(1.06,1.,.9),.6)*pp+.035;
        float ha=0.; float tn=pow(lu(texture2D(t,v).rgb),.6); ha=max(ha,hatch(p,.75,5.2*sc,.34,14.*sc)*smoothstep(.40,.26,tn)); ha=max(ha,hatch(p,2.3,5.8*sc,.32,14.*sc)*smoothstep(.27,.14,tn)); float lx=lu(texture2D(t,v+vec2(px.x,0.)*1.3*sc).rgb)-lu(texture2D(t,v-vec2(px.x,0.)*1.3*sc).rgb),ly=lu(texture2D(t,v+vec2(0.,px.y)*1.3*sc).rgb)-lu(texture2D(t,v-vec2(0.,px.y)*1.3*sc).rgb); float ln=smoothstep(.10,.34,length(vec2(lx,ly))/(.12+tn*.7))*(.7+.5*nz(p*.12/sc)); o=mix(o,vec3(.055,.03,.03),clamp(max(ha*.72*(1.-.85*max(M.r,M.g)),ln*(1.-smoothstep(.70,.90,tn))),0.,.94)); }
      if(mode>.5){ float W=texture2D(mk,v).b,a=0.,b=1.; for(int i=0;i<8;i++){ float an=float(i)*.7854,q=texture2D(mk,v+vec2(cos(an),sin(an))*1.5*sc*px).b; a=max(a,q); b=min(b,q); }
        vec3 f=pow(o0,vec3(mix(.84,.70,smoothstep(.5,1.,W)))); f=mix(vec3(lu(f)),f,1.+.32*W); f*=vec3(1.04,1.,.95); f+=smoothstep(.62,.95,lu(f))*.07*W; f=mix(o,f,W*.86); if(mode>1.5) f=mix(f,vec3(.055,.03,.03),smoothstep(.2,.6,a-b)*.8); o=f; }
      if(hi>.5){ float A=0.,B=0.; for(int i=0;i<16;i++){ float an=float(i)*.3927; vec2 q=vec2(cos(an),sin(an))*sc*px; A=max(A,texture2D(mk,v+q*2.6).r); B=max(B,texture2D(mk,v+q*(3.4+pu)).g); }
        o*=1.+.10*M.r+(.12+.10*pu)*M.g; float br=smoothstep(.50,.72,lu(texture2D(t,v).rgb)); o=mix(o,mix(vec3(.97,.90,.74),vec3(.36,.05,.08),br),smoothstep(.25,.75,A)*(1.-smoothstep(.3,.8,max(M.r,M.g)))*.80); o=mix(o,mix(vec3(1.,.76,.26),vec3(.93,.45,.04),br),smoothstep(.25,.75,B)*(1.-smoothstep(.3,.8,M.g))*(.86+.14*pu)); }
      gl_FragColor=vec4(clamp(o,0.,1.),1.); }`;
  /* 覆い：赤＝選べる物、緑＝いま要る物、青＝タッチを薄める物。切った肉は、切れた形のまま写す */
  const maxB = { depthTest: false, depthWrite: false, toneMapped: false, side: T.DoubleSide, transparent: true, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor };
  const maskM = [0xff0000, 0x00ff00].map(c => new T.MeshBasicMaterial({ color: c, ...maxB })), liteM = new T.ShaderMaterial({ ...maxB, uniforms: { w: { value: 0 }, c: { value: new T.Vector2(-9, 9) } }, vertexShader: "varying float x; void main(){ x=position.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "precision highp float; varying float x; uniform float w; uniform vec2 c; void main(){ if(w<=0.||x<c.x||x>c.y) discard; gl_FragColor=vec4(0.,0.,w,1.); }" });
  liteM.onBeforeRender = (_, __, ___, ____, o) => { const [w, r, k] = o.userData.lite || [0], u = liteM.uniforms, q = o.material?.uniforms?.uCut; u.w.value = r === cur && !(/^(pan|pot|fryer)$/.test(k) && !/^(fire|burn)/.test(rig.st)) ? w : 0; q ? u.c.value.copy(q.value) : u.c.value.set(-9, 9); liteM.uniformsNeedUpdate = true };
  function mask(w, h) {
    if (!fx.m) fx.m = new T.WebGLRenderTarget(4, 4, { samples: mobile ? 0 : 4, depthBuffer: false }); fx.m.setSize(w, h); const L = [[], []]; [World.aid?.sel || [], World.aid?.need || []].forEach((a, i) => a.forEach(o => o.visible && o.traverse(m => { if (m.isMesh && m.name !== "sh" && !m.material.transparent) { m.layers.enable(2 + i); L[i].push(m) } })));
    const draw = (n, m) => { cam.layers.set(n); scene.overrideMaterial = m; renderer.render(scene, cam) }; renderer.setRenderTarget(fx.m); renderer.setClearColor(0, 1); renderer.clear(); renderer.autoClear = false; L.forEach((a, i) => { if (!a.length) return; draw(2 + i, maskM[i]); a.forEach(m => m.layers.disable(2 + i)) }); if (fx.k) draw(4, liteM); scene.overrideMaterial = null; renderer.autoClear = true; renderer.setRenderTarget(null); renderer.setClearColor(0x030102);
  }
  function paint(hi) {
    const w = shared.uRes.value.x, h = shared.uRes.value.y; if (!fx.sc) { fx.sc = new T.Scene(); fx.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); fx.q = new T.Mesh(new T.PlaneGeometry(2, 2)); fx.q.frustumCulled = false; fx.sc.add(fx.q); const M = f => new T.ShaderMaterial({ vertexShader: FXV, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, g: { value: null }, px: { value: new T.Vector2() }, mode: { value: 0 }, sc: { value: 1 }, mk: { value: null }, hi: { value: 0 }, pu: { value: 0 }, calmR: { value: 1 } } }); fx.mt = M(FXT); fx.mb = M(FXB); fx.mm = M(FXM(mobile ? 3 : 4)); const o = { type: T.HalfFloatType, depthBuffer: false }; fx.a = new T.WebGLRenderTarget(4, 4, o); fx.b = new T.WebGLRenderTarget(4, 4, o) }
    if (fx.w !== w || fx.h !== h) { fx.w = w; fx.h = h; fx.src?.dispose(); fx.src = new T.FramebufferTexture(w, h); fx.src.minFilter = fx.src.magFilter = T.LinearFilter; const k = [Math.ceil(w / 2), Math.ceil(h / 2)]; fx.a.setSize(...k); fx.b.setSize(...k) }
    const run = (m, src, tg, x, y) => { m.uniforms.t.value = src; m.uniforms.px.value.set(x, y); fx.q.material = m; renderer.setRenderTarget(tg); if (!tg) renderer.autoClear = false; renderer.render(fx.sc, fx.cam); renderer.autoClear = true };
    renderer.copyFramebufferToTexture(fx.src); if (hi || fx.k) mask(Math.ceil(w / 1.5), Math.ceil(h / 1.5)); if (fx.k) run(fx.mt, fx.src, fx.a, 2 / w, 2 / h); if (fx.k) { run(fx.mb, fx.a.texture, fx.b, 2 / w, 0); run(fx.mb, fx.b.texture, fx.a, 0, 2 / h) }
    const u = fx.mm.uniforms; u.g.value = fx.a.texture; u.mode.value = FXN[fx.k] || 0; u.mk.value = fx.m?.texture || null; u.hi.value = hi ? 1 : 0; u.pu.value = .5 + .5 * Math.sin(clock * 4); u.calmR.value = /dining|reception/.test(cur) && !/^plate/.test(rig.st) ? 1 : .35; u.sc.value = h / innerHeight; run(fx.mm, fx.src, null, 1 / w, 1 / h);
  }
  const gl = () => renderer.getContext(); function flip(on) { const G = gl(); /* 上下を裏返すと面の表裏も入れ替わる */ scene.traverseVisible(o => { if (o.isMesh && o.material.uniforms?.uExp && o.material.side !== T.DoubleSide) { o.material.side = on ? T.BackSide : T.FrontSide } }) }
  function loop(t) { requestAnimationFrame(loop); if (held) return; const fps = World.fps || 0; if (fps && t - last < 1000 / fps - 4) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (document.hidden) return; frame(dt); if (dt > (fps ? 1.4 / fps : .034)) slow++; else slow = Math.max(0, slow - .5); if (slow > 50) { slow = 0; if (q > 1) { q = Math.max(.8, q * .8); size(); if (fx.k && q > 1.1) slow = 40 } else noMir = true, mir.setSize(4, 4) } }
  return { fade: (G, k) => G.traverse(o => { const m = o.material; if (!m) return; if (m.uniforms?.uFd) m.uniforms.uFd.value = k; else if (m.uniforms?.k) m.uniforms.k.value = 1 - k; else if (m.transparent) { o.userData.op ??= m.opacity; m.opacity = o.userData.op * (1 - k) } }), board, morph: (s, k) => { s.u.uA.value = figTex[k] }, lite: (m, r) => { m.userData.lite = [1, r, ""]; m.layers.enable(4) }, blood, deco, tentacle, tents, sigil, crestURL, painting, addEye, eyes, setFx(k) { fx.k = FXN[k] ? k : ""; if (renderer) size() }, setCalm(v) { calm = v }, get calm() { return calm }, init, W, V, T, rooms, use, setRoom, shade, wallShadow, wallIcon, moveTo, glance, yawTo, turnTo, loadBig, setBig, get big() { return big }, back: 8, moved: -9, rig, hit, unhit, pick, planeAt, toScreen, puff, bit, addFlame, flames, spr, TB, BURN, ST, scene: () => scene, cam: () => cam, get room() { return cur }, get time() { return clock }, onTick(f) { tick = f }, setLevel(v) { levelTo = v }, get level() { return level }, flash(v = 1) { shared.uFlash.value = v }, tex: () => ({ tGlow, tSoft, tFlame, tSmoke }), frame, hold(v) { held = v }, spin: 1, mobile, info: () => renderer.info, get stats() { return { q, noMir, calls: renderer.info.render.calls, tri: renderer.info.render.triangles } } };
})();
