import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// 画質。high＝きれい（初期値：なめらかな輪郭と、にじむ光）、light＝軽い。重いときは自動で軽いほうへ落ちる
let q = location.hash.slice(1); if (q !== 'high' && q !== 'light') { try { q = localStorage.getItem('sffs-q2'); } catch { } } if (q !== 'light' && q !== 'high') { try { q = localStorage.getItem('sffs-auto'); } catch { } } if (q !== 'light') q = 'high';
// 遅いPCだと分かったら覚えておき、次からは軽い設定で始める
export const remember = v => { try { localStorage.setItem('sffs-auto', v); } catch { } };
export const QUALITY = q, LIGHT = q === 'light';
export function setQuality(v) { try { localStorage.setItem('sffs-q2', v); } catch { } location.hash = v; location.reload(); }
// 明るい所だけをなだらかに丸める。白や看板の色がくすまない
const TONE = `vec3 shoulder(vec3 c){c.g+=max(0.,c.r-1.)*.30;c.b+=max(0.,c.g-1.)*.12;float m=max(c.r,max(c.g,c.b));if(m<=.72)return c;float n=.72+.28*(1.-exp(-(m-.72)/.28));vec3 d=c*(n/m);return mix(d,vec3(n),clamp((m-1.)*.16,0.,.75));}`;
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', TONE + 'vec3 CustomToneMapping( vec3 color ) { return shoulder(color*toneMappingExposure); }');
// 店と人物と食べ物が共有する光の情報。火を吹くと fire が光り、周りが照らされる
export const U = { lamp: { value: new THREE.Color(1, 1, 1) }, day: { value: new THREE.Color(1, 1, 1) }, sky: { value: new THREE.Color('#9cc7e8') }, open: { value: 0 }, night: { value: 0 }, fireP: { value: new THREE.Vector3(0, 1.5, 0) }, fireC: { value: new THREE.Color(0, 0, 0) }, env: { value: null }, eye: { value: new THREE.Vector3() }, k: { value: 1 } };
export const ENVFN = `vec3 envAt(vec3 d,float lod){vec3 c=textureLod(env,vec2(.5+atan(d.x,-d.z)*.1591549,.5+asin(clamp(d.y,-1.,1.))*.3183099),lod).rgb;return c*c*6.;}`;
// 普通の部品の材質。つや・映り込み・縁の明るさ・火の照り返しを足す
function dress(m, gloss, metal, soft) {
  m.onBeforeCompile = s => {
    for (const n of ['lamp', 'day', 'sky', 'open', 'fireP', 'fireC', 'env']) s.uniforms[n] = U[n];
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D env;uniform vec3 lamp,day,sky,fireP,fireC;uniform float open;${ENVFN}`).replace('#include <opaque_fragment>', `{vec3 wn=inverseTransformDirection(normal,viewMatrix),wv=inverseTransformDirection(normalize(vViewPosition),viewMatrix),wp=cameraPosition-inverseTransformDirection(vViewPosition,viewMatrix);if(dot(wn,wv)<0.)wn=-wn;vec3 wr=reflect(-wv,wn);float nv=clamp(dot(wn,wv),0.,1.),fr=pow(1.-nv,4.);vec3 mood=lamp*.75+day*.25;
vec3 e=mix(envAt(wr,${(6.5 - gloss * 4.5).toFixed(2)})*mood,sky*(.35+.65*smoothstep(-.3,.6,wr.y)),open*.8);float ao=.35+.65*smoothstep(-1.,.3,wn.y);
outgoingLight+=e*ao*(mix(vec3(.02+${(gloss * .06).toFixed(3)}),diffuseColor.rgb,${metal.toFixed(2)})+fr*${(.10 + gloss * .30).toFixed(3)});
outgoingLight+=diffuseColor.rgb*${soft.toFixed(2)}*(lamp*.13+mix(day*.05,sky*.18,open))*fr*2.;
vec3 L=fireP-wp;float d2=dot(L,L);outgoingLight+=diffuseColor.rgb*fireC*(.22+.78*max(0.,dot(wn,L*inversesqrt(d2))))/(.35+d2);}
#include <opaque_fragment>`);
  }; m.clone = () => dress(new THREE.MeshPhongMaterial().copy(m), gloss, metal, soft); m.customProgramCacheKey = () => 'd' + gloss.toFixed(2) + metal.toFixed(2) + soft.toFixed(2); return m;
}
export function mat(o) { const { roughness = .7, metalness = 0, ...r } = o, gloss = Math.max(0, Math.min(1, 1 - roughness)); return dress(new THREE.MeshPhongMaterial({ ...r, shininess: 6 + gloss * gloss * 90, specular: new THREE.Color().setScalar(.03 + gloss * .22) }), gloss, metalness, 1); }

// 動かない部品を材質ごとに1つのメッシュへまとめ、描画回数を減らす
export function mergeStatic(root, skip = new Set()) {
  root.updateMatrixWorld(true); const inv = root.isScene ? new THREE.Matrix4() : root.matrixWorld.clone().invert(), G = new Map(), done = [];
  const walk = o => { if (skip.has(o)) return; if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.material.transparent && !o.userData.keep) { const g = o.geometry, k = [o.material.uuid, o.castShadow, !!g.index, Object.keys(g.attributes).sort()].join('|'); if (!G.has(k)) G.set(k, []); G.get(k).push(o); } o.children.forEach(walk); }; walk(root);
  for (const L of G.values()) { const geo = mergeGeometries(L.map(m => m.geometry.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)))); const m = new THREE.Mesh(geo, L[0].material); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; done.push(m); L.forEach(x => x.removeFromParent()); }
  if (done.length) root.add(...done); if (root.isScene) done.forEach(m => { m.matrixAutoUpdate = false; m.updateMatrix(); }); return done;
}
// 足もとの影。足の下の濃い影と、体の周りの淡い影の2重（全部で描画1回）
export class Blobs {
  constructor(scene, n = 110) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (const [x, y, rx, ry, a] of [[64, 64, 62, 62, .34], [64, 64, 36, 30, .42], [47, 64, 15, 21, .5], [81, 64, 15, 21, .5]]) { g.save(); g.translate(x, y); g.scale(rx, ry); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(18,9,5,${a})`); r.addColorStop(.5, `rgba(18,9,5,${a * .55})`); r.addColorStop(1, 'rgba(18,9,5,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); } const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    this.m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), n); this.m.frustumCulled = false; this.n = n; this.x = new THREE.Matrix4(); scene.add(this.m); }
  begin() { this.i = 0; } add(x, y, z, w, d = w) { if (this.i < this.n) this.m.setMatrixAt(this.i++, this.x.makeScale(w, 1, d).setPosition(x, y + .008, z)); } end() { this.m.count = this.i; this.m.instanceMatrix.needsUpdate = true; }
}
// 仕上げ：なめらかな輪郭（MSAA）、明るい所のにじみ、色の調整、四隅の落ち込み
export class Post {
  constructor(r) {
    this.r = r; this.on = !LIGHT && r.capabilities.isWebGL2; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); const V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', M = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: 'varying vec2 v;' + f, depthTest: false, depthWrite: false, toneMapped: false }), o = { type: THREE.HalfFloatType, depthBuffer: false };
    this.a = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.b = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, o));
    this.cut = M({ t: { value: null }, p: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 q=min(texture2D(t,v+p*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb,vec3(6.));c+=q*smoothstep(.9,1.7,max(q.r,max(q.g,q.b)));}gl_FragColor=vec4(c*.25,1.);}');
    this.blur = M({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){gl_FragColor=vec4(texture2D(t,v).rgb*.227+(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316+(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703,1.);}');
    this.mix = M({ t: { value: null }, b0: { value: null }, b1: { value: null }, e: { value: 1 } }, `uniform sampler2D t,b0,b1;uniform float e;${TONE}void main(){vec3 c=texture2D(t,v).rgb+texture2D(b0,v).rgb*.30+texture2D(b1,v).rgb*.34;c*=e;vec2 q=v-.5;c*=1.-dot(q,q)*.42;c=shoulder(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c=mix(c,c*c*(3.-2.*c),.20);c=mix(c*vec3(.97,.99,1.05),c*vec3(1.025,1.,.965),smoothstep(.05,.6,l));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`);
  }
  size(w, h) { this.a.setSize(w, h); const f = (d, t) => t.setSize(Math.max(2, w / d | 0), Math.max(2, h / d | 0)); f(4, this.b[0]); f(4, this.b[1]); f(16, this.b[2]); f(16, this.b[3]); }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.s, this.cam); }
  render(scene, cam) {
    const r = this.r; if (!this.on) { r.render(scene, cam); return; } const v = r.getDrawingBufferSize(new THREE.Vector2()); if (v.x !== this.w || v.y !== this.h) this.size(this.w = v.x, this.h = v.y); r.setRenderTarget(this.a); r.render(scene, cam); this.info = { ...r.info.render }; const [a, b, c, d] = this.b, B = this.blur.uniforms;
    this.cut.uniforms.t.value = this.a.texture; this.cut.uniforms.p.value.set(1 / v.x, 1 / v.y); this.pass(this.cut, a); const bl = (s, t, x, y) => { B.t.value = s.texture; B.d.value.set(x, y); this.pass(this.blur, t); }; bl(a, b, 1 / a.width, 0); bl(b, a, 0, 1 / a.height); bl(a, c, 1 / c.width, 0); bl(c, d, 0, 1 / c.height); bl(d, c, 2 / c.width, 0); bl(c, d, 0, 2 / c.height);
    const X = this.mix.uniforms; X.t.value = this.a.texture; X.b0.value = a.texture; X.b1.value = d.texture; X.e.value = r.toneMappingExposure; this.pass(this.mix, null);
  }
}
// GPUが使われているか（ブラウザのハードウェアアクセラレーションが切れていると極端に重い）
export function gpuName(r) { try { const gl = r.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch { return ''; } }
export const isSoftware = n => /swiftshader|software|basic render|llvmpipe/i.test(n);
